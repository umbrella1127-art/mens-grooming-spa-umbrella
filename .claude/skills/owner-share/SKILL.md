---
name: owner-share
description: 井上さんのメモ（Discord「#今日の店」）1件を、GBP「最新情報」とInstagramの下書きに広げる手順。承認依頼まで。投稿はしない。
user-invocable: true
---

# 今日の出来事を広げる（1回書いたものを複数の場所へ）

井上さんがスマホからDiscord「#今日の店」に書いたメモ（1〜3行＋あれば写真）を、
**GBP「最新情報」** と **Instagram** の下書きにして承認依頼を送る。投稿は承認後に井上さんが行う（自動投稿しない）。
Threads への展開は別の流れ（threads-research → threads-validate）が担当するので、ここでは触らない。

## 最初に読む
- `.claude/skills/threads-blog-rules/SKILL.md`（絶対ルール1〜8と「井上さん本人のメモ由来の投稿」）
- AGENTS.md「コンテンツ上の絶対ルール」

## 手順

1. 新着を取り込んでから一覧を見る
   ```
   python scripts/threads/owner_notes.py fetch
   python scripts/threads/owner_share.py list
   ```
   何も出なければ「広げるメモなし」と報告して終わる。

2. メモごとに、出してよいかを判断する。次のどれかに当たれば **見送る**（`skip --reason`）:
   - お客様が特定できる（職業＋年齢＋来店日など、本人や知人が読めば分かる組み合わせ）
   - 他店・同業・行きつけの話（ルール8）
   - 愚痴・体調不良・売上など、店の外に出す内容ではないもの
   - 1行に満たず、文章にするには推測で膨らませるしかないもの
   迷ったら見送り、理由を書く。

3. GBP「最新情報」の文面を書く（80〜400字。`scripts/threads/_work/share/gbp-<note_id>.txt` に保存）
   - 一人称（「私」）でよい。前橋・その日の天気や店の様子に触れてよい
   - **メモに書かれていない事実を書き足さない**。お客様の発言は、メモにある範囲で、個人が分からない形にする
   - 1文目に「何の話か」が分かるようにする（一覧では冒頭しか表示されない）
   - 最後に「ご予約・ご相談は公式LINEから」程度の案内を **1回だけ**。URL・電話番号・ハッシュタグは書かない
   - 「前橋」「メンズ」「理容室」のどれかを自然に1回入れる（検索で見つけてもらうため。詰め込まない）
   ```
   python scripts/threads/owner_share.py gbp --note-id <ID> --text-file <path> --dry-run   # まず確認
   python scripts/threads/owner_share.py gbp --note-id <ID> --text-file <path>
   ```

4. Instagram の画像の文字（15文字以内）とキャプションを書く（`scripts/threads/_work/share/ig-<note_id>.txt`）
   - 規則は `scripts/instagram/make_post.py` 冒頭の説明どおり（本文3〜5行・最後の行は「ご予約・ご相談はプロフィールのLINEから」・
     ハッシュタグは空行を空けて5個以内、`scripts/threads/tags.md` の候補と #前橋 #前橋理容室）
   - 写真があれば写真カード、無ければ文字カードになる（スクリプトが自動で選ぶ）。**写真を生成AIで作らない**
   ```
   python scripts/threads/owner_share.py instagram --note-id <ID> --phrase "..." --caption-file <path> --dry-run
   python scripts/threads/owner_share.py instagram --note-id <ID> --phrase "..." --caption-file <path>
   ```
   Instagram は週2〜3本まで（PLAN.md）。直近7日にすでに3本あるときは GBP だけにする。

5. 写真にお客様が写っている・写っているか判断できないときは `--no-image` を付ける
   （GBP は文章だけ、Instagram は文字カード）。最終確認は承認画面で井上さんがする。

6. メモを処理済みにする
   ```
   python scripts/threads/owner_share.py done --note-id <ID> --result "GBP・Instagram"
   python scripts/threads/owner_share.py skip --note-id <ID> --reason "..."
   ```

7. スクリプトが NG を返したら文面を直して再実行する。3回直しても通らなければ見送り、理由を残す。

## やらないこと
- GBP・Instagram への投稿、承認の代行
- サイト（posts）への保存。短いメモを1件ずつページにしない（薄いページが増えるため）
- メモに無い事実・数字・価格・設備・お客様の属性を足すこと
