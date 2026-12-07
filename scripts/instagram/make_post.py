# -*- coding: utf-8 -*-
"""Instagram 投稿画像を固定テンプレート「墨」で作り、承認依頼まで送る（PLAN.md 段階1）。

    # 文字カード（写真なし）。dry-run は Discord送信・Storage保存・DB書き込みをせず、ローカルにJPEGを出すだけ
    python scripts/instagram/make_post.py --phrase "月に一度、自分を整える。" --caption-file cap.txt --dry-run
    # 写真差し込みカード（--image はパスかURL。--owner-note <id> なら owner_notes.image_urls から）
    python scripts/instagram/make_post.py --phrase "..." --caption "..." --image shop.jpg
    # 見出し＋3項目のリストカード
    python scripts/instagram/make_post.py --template list --phrase "疲れの置き場所" --items "..." "..." "..." --caption "..."

型は3つ（text / photo / list）。写真が無ければ text。配置・色・書体は下の定数だけで決まり、1か所を変えれば全部の型が変わる。
画像は 1080x1350（4:5）・JPEG品質88・sRGB。写真そのものを生成AIで作ることはしない（店舗の事実の捏造になる）。

文面は scripts/threads/check_article.py のチェックを phrase と caption の両方に通し、NGなら何も登録しない。
キャプション: 本文3〜5段落（空行で区切る。段落の中の改行は自由）・最後は「ご予約・ご相談はプロフィールのLINEから」・URLなし・
ハッシュタグは5個以内（scripts/threads/tags.md の候補と #前橋 #前橋理容室）。ハッシュタグは本文の後ろに空行を空けて置く。

登録（dry-run以外）: Supabase Storage site-images/instagram/YYYYMMDD-<slug>.jpg → instagram_posts(pending_approval)
→ content_drafts(channel_type='instagram') → Discordに画像つきの承認依頼（承認／却下）。
承認後に出る「投稿済み」ボタンは app/api/discord/interactions/route.ts が処理する。
環境変数（.env.local）: NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY / DISCORD_BOT_TOKEN /
DISCORD_CHANNEL_INSTAGRAM（無ければ DISCORD_CHANNEL_THREADS → DISCORD_CHANNEL_NOTICE）。
"""
import argparse
import io
import json
import re
import sys
import urllib.request
from datetime import datetime
from pathlib import Path
from uuid import uuid4

from PIL import Image, ImageCms, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "hpb"))
sys.path.insert(0, str(HERE.parent / "threads"))
from hpb_db import JST, connect, env  # noqa: E402
import check_article  # noqa: E402
import threads_notify  # noqa: E402

# ───────────────────────── 見た目の定数（ここを変えれば全部の型が変わる） ─────────────────────────
W, H = 1080, 1350                      # 4:5
JPEG_QUALITY = 88

# サイトの色（app/globals.css の @theme）
BG = (0x2e, 0x2c, 0x2a)                # charcoal  背景
TEXT = (0xfa, 0xf8, 0xf5)              # paper     本文
SUB = (0xb8, 0xaf, 0xa4)               # greige    小見出し・社名
RULE = (0x6b, 0x55, 0x45)              # brown     細い罫線

MX = 86                                # 左右余白（8%）
TOP_FREE = H // 3                      # 上1/3には文字を置かない（アプリのUIと重なる）
KICKER = "MEN'S GROOMING"              # 小見出し
LOGO = "MEN'S GROOMING SPA  umbrella"  # 右下の社名
FONT_REG = HERE / "fonts" / "ShipporiMincho-Regular.ttf"
FONT_MED = HERE / "fonts" / "ShipporiMincho-Medium.ttf"

KICKER_SIZE, KICKER_SPACING = 26, 6
LOGO_SIZE, LOGO_SPACING = 26, 4
KICKER_BASE_Y = 770                    # 小見出しのベースライン
RULE_Y = 812                           # 罫線のY
RULE_LEN = 72
PHRASE_BASE_Y = 920                    # 1行目のベースライン
PHRASE_SIZE, PHRASE_PITCH, PHRASE_SPACING = 88, 128, 2
PHRASE_MIN_SIZE = 72                   # 長い見出しはここまで縮めてよい
LIST_HEAD_SIZE = 76                    # リスト型の見出し
LIST_ITEM_SIZE, LIST_ITEM_PITCH = 40, 82
LIST_ITEM_MAX = 16
BOTTOM_MARGIN = 86                     # 社名のベースラインは下端からこの距離

# 写真差し込み
PHOTO_DESATURATE = 0.62                # グレーにどれだけ寄せるか
PHOTO_DIM = 0.30                       # 背景色にどれだけ寄せるか（全体を暗めに）
GRAD_START, GRAD_FULL = 0.30, 0.64     # 下側グラデーションの開始・最大の高さ（H比）
GRAD_ALPHA = 0.88                      # 最大の濃さ。読みやすさ検査で足りなければ自動で上げる
GRAD_ALPHA_MAX = 0.97
MIN_CONTRAST = 7.0                     # 文字と背景の最低コントラスト比（WCAG AAA 相当）

PHRASE_MAX = 15
CTA_LINE = "ご予約・ご相談はプロフィールのLINEから"
CAPTION_BODY_MIN, CAPTION_BODY_MAX = 3, 5
HASHTAG_MAX = 5
FIXED_TAGS = ("前橋", "前橋理容室")
# check_article.py に無い、Instagram で追加して止める語（PLAN.md §1・§6）
EXTRA_BAN = re.compile(r"限定|メンズエステ|高級|上質|特別|ご褒美|セール")
KINSOKU_HEAD = set("、。，．・？！）」』】〉》ー゛゜ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ,.!?)")
KINSOKU_TAIL = set("（「『【〈《(")
# ─────────────────────────────────────────────────────────────────────────────────────────────


def font(path, size):
    return ImageFont.truetype(str(path), size)


def text_width(draw, text, fnt, spacing=0):
    return sum(draw.textlength(c, font=fnt) + spacing for c in text) - (spacing if text else 0)


def draw_spaced(draw, x, base_y, text, fnt, fill, spacing=0):
    for c in text:
        draw.text((x, base_y), c, font=fnt, fill=fill, anchor="ls")
        x += draw.textlength(c, font=fnt) + spacing


def split_lines(draw, phrase, size):
    """フレーズを最大2行に分ける。句読点の直後を優先し、行頭禁則を守り、行の長さをそろえる。入らなければ None。"""
    fnt = font(FONT_MED, size)
    limit = W - 2 * MX
    fits = lambda s: text_width(draw, s, fnt, PHRASE_SPACING) <= limit  # noqa: E731
    if "\n" in phrase:
        lines = [s for s in phrase.split("\n") if s]
        return lines if len(lines) <= 2 and all(fits(s) for s in lines) else None
    if fits(phrase):
        return [phrase]
    best, best_score = None, None
    for i in range(1, len(phrase)):
        a, b = phrase[:i], phrase[i:]
        if not (fits(a) and fits(b)) or b[0] in KINSOKU_HEAD or a[-1] in KINSOKU_TAIL:
            continue
        score = abs(len(a) - len(b)) - (5 if a[-1] in "、。" else 0)
        if best_score is None or score < best_score:
            best, best_score = [a, b], score
    return best


def sRGB_profile():
    try:
        return ImageCms.ImageCmsProfile(ImageCms.createProfile("sRGB")).tobytes()
    except Exception:  # noqa: BLE001 - 無くても sRGB として扱われる
        return None


# ───────────────────────── 描画 ─────────────────────────
def draw_common(img):
    """全ての型に共通の要素（小見出し・罫線・右下の社名）。"""
    d = ImageDraw.Draw(img)
    draw_spaced(d, MX, KICKER_BASE_Y, KICKER, font(FONT_REG, KICKER_SIZE), SUB, KICKER_SPACING)
    d.line([(MX, RULE_Y), (MX + RULE_LEN, RULE_Y)], fill=RULE, width=2)
    fl = font(FONT_REG, LOGO_SIZE)
    wl = text_width(d, LOGO, fl, LOGO_SPACING)
    draw_spaced(d, W - MX - wl, H - BOTTOM_MARGIN, LOGO, fl, SUB, LOGO_SPACING)
    return d


def draw_phrase(d, phrase):
    """フレーズを描いて、(描いた行, 文字サイズ, 文字の外枠[x0,y0,x1,y1]) を返す。"""
    size = PHRASE_SIZE
    lines = split_lines(d, phrase, size)
    while lines is None and size > PHRASE_MIN_SIZE:
        size -= 4
        lines = split_lines(d, phrase, size)
    if lines is None:
        raise ValueError(f"フレーズが2行に収まりません（{PHRASE_MIN_SIZE}pxでも不可）: {phrase!r}")
    fnt = font(FONT_MED, size)
    pitch = round(PHRASE_PITCH * size / PHRASE_SIZE)
    y = PHRASE_BASE_Y
    xmax = MX
    for line in lines:
        draw_spaced(d, MX, y, line, fnt, TEXT, PHRASE_SPACING)
        xmax = max(xmax, MX + text_width(d, line, fnt, PHRASE_SPACING))
        y += pitch
    last = y - pitch
    return lines, size, [MX, PHRASE_BASE_Y - size, xmax, last + round(size * 0.25)]


def draw_list(d, heading, items):
    fnt_h = font(FONT_MED, LIST_HEAD_SIZE)
    draw_spaced(d, MX, PHRASE_BASE_Y, heading, fnt_h, TEXT, PHRASE_SPACING)
    fi = font(FONT_REG, LIST_ITEM_SIZE)
    y = PHRASE_BASE_Y + 96
    xmax = MX + text_width(d, heading, fnt_h, PHRASE_SPACING)
    for it in items:
        d.line([(MX, y - LIST_ITEM_SIZE - 20), (W - MX, y - LIST_ITEM_SIZE - 20)], fill=RULE, width=1)
        draw_spaced(d, MX, y, it, fi, TEXT, 2)
        xmax = max(xmax, MX + text_width(d, it, fi, 2))
        y += LIST_ITEM_PITCH
    return [MX, PHRASE_BASE_Y - LIST_HEAD_SIZE, xmax, y - LIST_ITEM_PITCH + 10]


def luminance(rgb):
    def ch(v):
        v /= 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = rgb
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)


def contrast(l1, l2):
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


def prepare_photo(src, alpha):
    """中央トリミングで4:5 → 彩度を落とす → 全体を暗めに → 下側に濃いグラデーション。"""
    w, h = src.size
    if w * 5 > h * 4:                      # 横に広い → 左右を切る
        nw = round(h * 4 / 5)
        box = ((w - nw) // 2, 0, (w - nw) // 2 + nw, h)
    else:                                  # 縦に長い → 上下を切る
        nh = round(w * 5 / 4)
        box = (0, (h - nh) // 2, w, (h - nh) // 2 + nh)
    img = src.convert("RGB").crop(box).resize((W, H), Image.LANCZOS)
    img = Image.blend(img, img.convert("L").convert("RGB"), PHOTO_DESATURATE)
    img = Image.blend(img, Image.new("RGB", (W, H), BG), PHOTO_DIM)
    grad = Image.new("L", (W, H), 0)
    gd = ImageDraw.Draw(grad)
    y0, y1 = int(H * GRAD_START), int(H * GRAD_FULL)
    for y in range(y0, H):
        t = min(1.0, (y - y0) / (y1 - y0))
        t = t * t * (3 - 2 * t)            # smoothstep
        gd.line([(0, y), (W, y)], fill=round(255 * alpha * t))
    img.paste(Image.new("RGB", (W, H), (0x1c, 0x1a, 0x19)), (0, 0), grad)
    return img


def readability(img, box):
    """文字の外枠の背景（文字を描く前の画像）で、いちばん明るい部分と文字色のコントラストを返す。"""
    x0, y0, x1, y1 = (round(v) for v in box)
    region = img.crop((max(0, x0 - 12), max(0, y0 - 12), min(W, x1 + 12), min(H, y1 + 12))).convert("L")
    px = sorted(region.tobytes())
    p98 = px[int(len(px) * 0.98) - 1]      # 極端な点（ハイライトの粒）は除く
    return contrast(luminance(TEXT), luminance((p98, p98, p98))), p98


def render(template, phrase, items=None, photo=None):
    """画像を作って (Image, 報告dict) を返す。"""
    report = {}
    if template == "photo":
        alpha = GRAD_ALPHA
        while True:
            img = prepare_photo(photo, alpha)
            # 文字の外枠は、先に別の白紙へ描いて測る
            _, _, box = draw_phrase(ImageDraw.Draw(Image.new("RGB", (W, H))), phrase)
            ratio, p98 = readability(img, box)
            if ratio >= MIN_CONTRAST or alpha >= GRAD_ALPHA_MAX:
                break
            alpha = min(GRAD_ALPHA_MAX, alpha + 0.03)
        report.update(contrast=round(ratio, 1), gradient_alpha=round(alpha, 2), bg_p98=p98)
    else:
        img = Image.new("RGB", (W, H), BG)
    d = draw_common(img)
    if template == "list":
        box = draw_list(d, phrase, items)
        lines = [phrase]
    else:
        lines, size, box = draw_phrase(d, phrase)
    report.update(lines=lines, box=[round(v) for v in box])
    if box[0] < MX - 1 or box[2] > W - MX + 1:
        raise ValueError(f"文字が左右余白をはみ出しています: {box}")
    if box[1] < TOP_FREE:
        raise ValueError(f"文字が上1/3に入っています: {box}")
    if box[3] > H - BOTTOM_MARGIN - LOGO_SIZE - 20:
        raise ValueError(f"文字が社名に近すぎます: {box}")
    return img, report


# ───────────────────────── 文面チェック ─────────────────────────
def allowed_hashtags():
    """tags.md の候補表（| 柱 | a / b / c |）と #前橋 #前橋理容室。"""
    tags = set(FIXED_TAGS)
    for line in (HERE.parent / "threads" / "tags.md").read_text(encoding="utf-8").splitlines():
        if line.startswith("|") and not line.startswith("|---") and not line.startswith("| 柱"):
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if len(cells) >= 2:
                tags.update(t.strip() for t in cells[1].split("/") if t.strip())
    return tags


def validate_text(phrase, caption, items=None):
    """問題の一覧を返す（空なら通過）。"""
    errs = []
    plain = phrase.replace("\n", "")
    if not (1 <= len(plain) <= PHRASE_MAX):
        errs.append(f"phrase は1〜{PHRASE_MAX}文字（今は{len(plain)}文字）")
    if items is not None:
        if len(items) != 3:
            errs.append("list型の項目は3つ")
        for it in items:
            if not (1 <= len(it) <= LIST_ITEM_MAX):
                errs.append(f"項目は1〜{LIST_ITEM_MAX}文字: {it!r}")
    lines = [ln.rstrip() for ln in caption.strip().splitlines()]
    tag_lines = [ln for ln in lines if ln.strip() and all(t.startswith("#") for t in ln.split())]
    body = [ln for ln in lines if ln.strip() and ln not in tag_lines]
    # 本文の長さは「段落」（空行で区切ったまとまり）で数える。営業時間などを1段落の中で改行して見やすくできるように
    # （2026-11-27 オーナー指摘で、行数ではなく段落数に変更）
    paragraphs = [p for p in re.split(r"\n\s*\n", caption.strip())
                  if p.strip() and not all(ln in tag_lines for ln in p.strip().splitlines())]
    if not (CAPTION_BODY_MIN <= len(paragraphs) <= CAPTION_BODY_MAX):
        errs.append(f"キャプション本文は{CAPTION_BODY_MIN}〜{CAPTION_BODY_MAX}段落（今は{len(paragraphs)}段落）")
    if not body or body[-1].strip() != CTA_LINE:
        errs.append(f"本文の最後の行は「{CTA_LINE}」にする")
    tags = [t for ln in tag_lines for t in ln.split()]
    if len(tags) > HASHTAG_MAX:
        errs.append(f"ハッシュタグは{HASHTAG_MAX}個以内（今は{len(tags)}個）")
    ok = allowed_hashtags()
    for t in tags:
        if t.lstrip("#") not in ok:
            errs.append(f"{t} は tags.md の候補にありません")
    if any("#" in ln and ln not in tag_lines for ln in body):
        errs.append("ハッシュタグは本文の後ろに空行を空けて、独立した行に置く")
    if re.search(r"https?://|www\.|\.(com|jp|net)\b", caption):
        errs.append("URLは書かない（キャプション内では押せない）")
    if len(caption) > 2200:
        errs.append("キャプションは2,200字以内")
    for label, text in (("phrase", plain), ("caption", caption), ("items", "\n".join(items or []))):
        bad, warn = check_article.check(text)
        errs += [f"[{label}] {b}" for b in bad]
        errs += [f"[{label}] {w}" for w in warn]     # 確定外の価格の可能性も止める
        for m in EXTRA_BAN.finditer(text):
            errs.append(f"[{label}] 使わない語: 「{m.group(0)}」")
    return errs


# ───────────────────────── 保存・登録・通知 ─────────────────────────
def load_photo(spec):
    if re.match(r"https?://", spec):
        req = urllib.request.Request(spec, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=30) as r:
            return Image.open(io.BytesIO(r.read())).convert("RGB")
    return Image.open(spec).convert("RGB")


def upload_image(data, slug):
    """Supabase Storage(site-images)へ直接アップロードして公開URLを返す（owner_notes._upload_image と同じ流儀）。"""
    supa_url, key = env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY")
    if not supa_url or not key:
        sys.exit("NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY が未設定です（.env.local）")
    path = f"instagram/{datetime.now(JST):%Y%m%d}-{slug}.jpg"
    req = urllib.request.Request(
        f"{supa_url}/storage/v1/object/site-images/{path}", data=data, method="POST",
        headers={"Authorization": f"Bearer {key}", "apikey": key, "Content-Type": "image/jpeg", "x-upsert": "true"})
    with urllib.request.urlopen(req, timeout=60):
        pass
    return f"{supa_url}/storage/v1/object/public/site-images/{path}"


def approval_text(phrase, caption, template, scheduled):
    head = "📷 Instagram投稿案" + (f"（{scheduled}）" if scheduled else "")
    parts = [head, f"画像の文字: {phrase.replace(chr(10), ' ')}", "", caption.strip()]
    if template == "photo":
        parts += ["", "⚠️ 画像に お客様が写っていないか確認 してください（自動では判定できません）。"]
    parts += ["", "承認後、画像を保存して Instagram アプリから投稿し、投稿したら「投稿済み」を押してください。"]
    return "\n".join(parts)


def register(a, template, phrase, caption, items, jpeg, photo_url, owner_note_id):
    slug = re.sub(r"[^a-z0-9-]", "", (a.slug or "").lower()) or uuid4().hex[:8]
    image_url = upload_image(jpeg, slug)
    con = connect()
    row = con.execute(
        "insert into instagram_posts (scheduled_for, topic_id, trial_id, owner_note_id, template, phrase, items, "
        "caption, image_url, source_image_url, image_source, status, predicted_note) "
        "values (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,'pending_approval',%s) returning id",
        (a.scheduled, a.topic_id, a.trial_id, owner_note_id, template, phrase.replace("\n", ""),
         json.dumps(items, ensure_ascii=False) if items else None, caption.strip(), image_url, photo_url,
         "owner_photo" if template == "photo" else "template_only", a.note)).fetchone()
    summary = approval_text(phrase, caption, template, a.scheduled)
    draft = con.execute(
        "insert into content_drafts (channel_type, content_text, status, instagram_post_id) "
        "values ('instagram', %s, 'pending', %s) returning id", (summary, row["id"])).fetchone()
    con.commit()

    name, channel = threads_notify.channel_for("instagram")
    msg = None
    if channel and env("DISCORD_BOT_TOKEN"):
        from owner_notes import _discord_post  # noqa: E402 - Botヘッダ付きのPOSTを共有する
        body = {
            "content": threads_notify.with_footer(summary, "instagram"),
            "allowed_mentions": {"parse": []},
            "embeds": [{"image": {"url": image_url}}],
            "components": [{"type": 1, "components": [
                {"type": 2, "style": 3, "label": "承認", "custom_id": f"approve:{draft['id']}"},
                {"type": 2, "style": 4, "label": "却下", "custom_id": f"reject:{draft['id']}"},
            ]}],
        }
        try:
            msg = _discord_post(f"/channels/{channel}/messages", body)
        except Exception as e:  # noqa: BLE001 - 通知失敗でも登録は成立させる
            print(f"Discord送信に失敗: {e}")
    if msg:
        con.execute("update content_drafts set discord_channel_id=%s, discord_message_id=%s where id=%s",
                    (msg["channel_id"], msg["id"], draft["id"]))
        con.commit()
    print(f"登録しました: instagram_posts={row['id']} content_drafts={draft['id']}\n  画像: {image_url}\n  "
          f"Discord: {'送信済み（' + name + '）' if msg else '未送信（/admin/approvals で承認）'}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--phrase", required=True, help=f"画像に入れる1フレーズ（{PHRASE_MAX}文字以内。改行は \\n）")
    ap.add_argument("--caption")
    ap.add_argument("--caption-file")
    ap.add_argument("--template", choices=["text", "photo", "list"], help="省略時は写真があれば photo、無ければ text")
    ap.add_argument("--items", nargs=3, metavar="ITEM", help="list型の3項目")
    ap.add_argument("--image", help="写真のパスかURL")
    ap.add_argument("--owner-note", type=int, help="owner_notes.id（image_urls から写真を使う）")
    ap.add_argument("--image-index", type=int, default=0)
    ap.add_argument("--slug", help="保存ファイル名の英数字（省略時はランダム）")
    ap.add_argument("--scheduled", help="投稿予定（例: 2026-10-20 21:00）")
    ap.add_argument("--topic-id", type=int)
    ap.add_argument("--trial-id", type=int)
    ap.add_argument("--note", help="なぜこの写真とフレーズか（振り返り用）")
    ap.add_argument("--dry-run", action="store_true", help="Discord送信・Storage保存・DB書き込みをせずローカルにJPEGを出す")
    ap.add_argument("--out", default=str(HERE / "_out"), help="dry-run の出力先")
    a = ap.parse_args()

    phrase = a.phrase.replace("\\n", "\n")
    caption = a.caption or (Path(a.caption_file).read_text(encoding="utf-8") if a.caption_file else "")
    if not caption.strip():
        sys.exit("--caption か --caption-file が必要です")

    owner_note_id, photo_spec = None, a.image
    if a.owner_note:
        row = connect().execute("select image_urls from owner_notes where id=%s", (a.owner_note,)).fetchone()
        urls = (row or {}).get("image_urls") or []
        if not urls:
            sys.exit(f"owner_notes {a.owner_note} に写真がありません。写真が無い日は文字カード（--template text）にしてください")
        photo_spec, owner_note_id = urls[a.image_index], a.owner_note
    template = a.template or ("photo" if photo_spec else "text")
    if template == "photo" and not photo_spec:
        sys.exit("photo型には --image か --owner-note が必要です")
    if template == "list" and not a.items:
        sys.exit("list型には --items が3つ必要です")
    items = list(a.items) if template == "list" else None

    errs = validate_text(phrase, caption, items)
    if errs:
        print("NG: 文面を直してください（登録していません）")
        for e in errs:
            print("  -", e)
        sys.exit(1)

    photo = load_photo(photo_spec) if template == "photo" else None
    img, report = render(template, phrase, items, photo)
    buf = io.BytesIO()
    save_kw = dict(format="JPEG", quality=JPEG_QUALITY, optimize=True, subsampling=0)
    prof = sRGB_profile()
    if prof:
        save_kw["icc_profile"] = prof
    img.save(buf, **save_kw)
    jpeg = buf.getvalue()
    print(f"画像OK: {template} {W}x{H} {len(jpeg) // 1024}KB 行={report['lines']} 文字枠={report['box']}"
          + (f" コントラスト比={report['contrast']}（目標{MIN_CONTRAST}以上・グラデ{report['gradient_alpha']}）"
             if template == "photo" else ""))

    if a.dry_run:
        out = Path(a.out)
        out.mkdir(parents=True, exist_ok=True)
        path = out / f"{datetime.now(JST):%Y%m%d}-{(a.slug or template)}.jpg"
        path.write_bytes(jpeg)
        print(f"dry-run: {path}（Discord送信・Storage保存・DB書き込みはしていません）")
        return
    register(a, template, phrase, caption, items, jpeg, photo_spec if template == "photo" else None, owner_note_id)


if __name__ == "__main__":
    main()
