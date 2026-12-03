"use client";

import { useState } from "react";

/**
 * 口コミの下書き作成。回答はブラウザの中だけで文章にする（送信・保存しない）。
 * Googleの投稿ポリシーに合わせ、特典は付けない・星の数で行き先を分けない・
 * 選択肢は良い／ふつう／悪いをそろえる・答えていないことは書き足さない。
 * 文章は本人が直して、本人が投稿する。
 */
const GOOGLE_REVIEW_URL = "https://g.page/r/CZR4sU95b9iqEAE/review";
const NICKNAME_HELP_URL = "https://support.google.com/maps/answer/15294714?hl=ja";

/** 選択肢ラベルと、下書きに入れる文（言い回し違いを複数） */
type Choice = { label: string; lines: string[] };

const VISITS: Choice[] = [
  { label: "初めて", lines: ["初めて利用しました。", "今回、初めて伺いました。"] },
  { label: "2回目以上", lines: ["何度か利用しています。", "今回が初めてではなく、また利用しました。"] },
];

const MENUS = ["カット", "シェービング", "ヘッドスパ", "フェイシャル", "育毛ケア"];
const REASONS = ["疲れ", "頭皮や髪", "肌", "ひげや顔そり", "身だしなみ"];

const TOPICS: { name: string; choices: Choice[] }[] = [
  {
    name: "ヘッドスパの満足度",
    choices: [
      { label: "とても満足", lines: ["ヘッドスパには、とても満足しています。", "ヘッドスパはとても満足できる内容でした。"] },
      { label: "ふつう", lines: ["ヘッドスパは、ふつうという感想です。", "ヘッドスパの満足度は、ふつうでした。"] },
      { label: "物足りない", lines: ["ヘッドスパは、少し物足りなく感じました。", "ヘッドスパには、もう少し期待していました。"] },
    ],
  },
  {
    name: "施術",
    choices: [
      { label: "丁寧だった", lines: ["施術はひとつひとつ丁寧でした。", "丁寧に施術してもらいました。"] },
      { label: "ふつう", lines: ["施術の内容は、ふつうという印象です。", "施術はふつうでした。"] },
      { label: "物足りない", lines: ["施術は少し物足りなく感じました。", "施術には、もう少し期待していました。"] },
    ],
  },
  {
    name: "店の雰囲気",
    choices: [
      { label: "落ち着けた", lines: ["店内は落ち着ける雰囲気でした。", "お店の雰囲気は落ち着いていて、ゆっくり過ごせました。"] },
      { label: "ふつう", lines: ["店内の雰囲気は、ふつうだと感じました。", "お店の雰囲気はふつうでした。"] },
      { label: "落ち着かない", lines: ["店内の雰囲気は、あまり落ち着きませんでした。", "お店では少し落ち着かない感じがしました。"] },
    ],
  },
  {
    name: "会話の量",
    choices: [
      { label: "ちょうどよい", lines: ["会話の量もちょうどよかったです。", "話しかけられる量は、自分にはちょうどよく感じました。"] },
      { label: "もっと話したい", lines: ["もう少し会話があってもよかったです。", "個人的には、もう少し話せるとうれしいです。"] },
      { label: "静かがよい", lines: ["もう少し静かに過ごせるとよかったです。", "個人的には、会話はもう少し少なめがよいです。"] },
    ],
  },
  {
    name: "かかった時間",
    choices: [
      { label: "ちょうどよい", lines: ["所要時間はちょうどよく感じました。", "かかった時間も自分には合っていました。"] },
      { label: "長い", lines: ["時間は少し長く感じました。", "所要時間は、自分には少し長めでした。"] },
      { label: "短い", lines: ["時間は少し短く感じました。", "もう少し時間があるとよいと感じました。"] },
    ],
  },
  {
    name: "料金",
    choices: [
      { label: "内容に合う", lines: ["料金は内容に見合っていると感じました。", "内容を考えると、納得できる料金でした。"] },
      { label: "ふつう", lines: ["料金は、ふつうくらいだと感じました。", "料金の印象はふつうです。"] },
      { label: "高い", lines: ["料金は少し高く感じました。", "自分には料金がやや高めに思えました。"] },
    ],
  },
  {
    name: "予約",
    choices: [
      { label: "取りやすい", lines: ["予約は取りやすかったです。", "希望に合わせて予約が取りやすかったです。"] },
      { label: "ふつう", lines: ["予約の取りやすさは、ふつうでした。", "予約は特に気になる点はありませんでした。"] },
      { label: "取りにくい", lines: ["予約は少し取りにくかったです。", "希望の日時で予約を取るのは少し難しかったです。"] },
    ],
  },
  {
    name: "駐車場",
    choices: [
      { label: "停めやすい", lines: ["駐車場は停めやすかったです。", "車で行きましたが、駐車は楽でした。"] },
      { label: "ふつう", lines: ["駐車場は、ふつうに利用できました。", "駐車場の使い勝手はふつうでした。"] },
      { label: "停めにくい", lines: ["駐車場は少し停めにくく感じました。", "車を停めるときに、少し分かりにくさがありました。"] },
    ],
  },
];

const NO_CHANGE = "特に変化なし";
const FEELINGS: Choice[] = [
  { label: "眠ってしまった", lines: ["施術中は、いつの間にか眠っていました。", "途中で眠ってしまうほどでした。"] },
  { label: "気持ちがゆるんだ", lines: ["気持ちがゆるむ時間になりました。", "過ごしているうちに、気持ちがゆるみました。"] },
  { label: "さっぱりした", lines: ["終わったあとは、さっぱりした気分でした。", "帰るときには、さっぱりした感じがありました。"] },
  { label: NO_CHANGE, lines: ["自分としては、特に大きな変化は感じませんでした。", "終わったあとも、大きな変化は感じませんでした。"] },
];

const NEXT: Choice[] = [
  { label: "また利用したい", lines: ["また利用したいと思います。", "次回もお願いしたいと考えています。"] },
  { label: "まだ分からない", lines: ["次も利用するかは、まだ分かりません。", "また利用するかは、これから考えます。"] },
  { label: "たぶん利用しない", lines: ["次の利用は、たぶんないと思います。", "今のところ、再び利用する予定はありません。"] },
];

/** 星の数 − 1 が添字 */
const STARS: string[][] = [
  ["全体としては、満足できませんでした。", "総合的には、残念な結果でした。"],
  ["全体としては、いまひとつでした。", "総合的には、少し物足りない印象です。"],
  ["全体としては、ふつうという感想です。", "総合的な印象は、ふつうでした。"],
  ["全体として、満足しています。", "総合的には、利用して良かったです。"],
  ["全体として、とても満足しています。", "総合的に、とても良い時間でした。"],
];

type Answers = {
  stars: number;
  visit: number | null;
  menus: string[];
  reasons: string[];
  topics: Record<string, number>;
  feelings: string[];
  next: number | null;
  words: string;
};

const EMPTY: Answers = {
  stars: 0,
  visit: null,
  menus: [],
  reasons: [],
  topics: {},
  feelings: [],
  next: null,
  words: "",
};

function buildDraft(a: Answers, variant: number) {
  // 文ごとにずらして選び、「別の言い回し」で組み合わせが変わるようにする
  let n = 0;
  const pick = (lines: string[]) => lines[(variant + (variant > 1 ? n++ : 0)) % lines.length];

  const opening: string[] = [];
  if (a.visit !== null) opening.push(pick(VISITS[a.visit].lines));
  if (a.menus.length) {
    const m = a.menus.join("と");
    opening.push(pick([`今回お願いしたのは、${m}です。`, `${m}をお願いしました。`]));
  }
  if (a.reasons.length) {
    const r = a.reasons.join("や、");
    opening.push(pick([`${r}が気になっていたのがきっかけです。`, `以前より${r}が気になり、予約しました。`]));
  }

  const body = TOPICS.filter((t) => a.topics[t.name] !== undefined).map((t) =>
    pick(t.choices[a.topics[t.name]].lines),
  );
  for (const f of FEELINGS) {
    if (a.feelings.includes(f.label)) body.push(pick(f.lines));
  }

  const words = a.words.trim();
  const free = words ? (/[。！？!?]$/.test(words) ? words : `${words}。`) : "";

  const closing: string[] = [];
  if (a.stars > 0) closing.push(pick(STARS[a.stars - 1]));
  if (a.next !== null) closing.push(pick(NEXT[a.next].lines));

  return [opening.join(""), body.join(""), free, closing.join("")].filter(Boolean).join("\n\n");
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-11 rounded-full border px-4 py-2 text-sm transition-colors ${
        active ? "border-brown bg-brown text-white" : "border-beige bg-white text-charcoal"
      }`}
    >
      {children}
    </button>
  );
}

function Question({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium">{title}</legend>
      {children}
    </fieldset>
  );
}

export default function ReviewHelper() {
  const [a, setA] = useState<Answers>(EMPTY);
  const [nickname, setNickname] = useState<boolean | null>(null);
  const [variant, setVariant] = useState(0);
  const [draft, setDraft] = useState<string | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "done" | "failed">("idle");

  const flip = (list: string[], v: string) =>
    list.includes(v) ? list.filter((x) => x !== v) : [...list, v];

  const toggleFeeling = (v: string) =>
    setA((p) => {
      const next = flip(p.feelings, v);
      if (v === NO_CHANGE) return { ...p, feelings: next.includes(v) ? [v] : [] };
      return { ...p, feelings: next.filter((x) => x !== NO_CHANGE) };
    });

  // 同じ答えをもう一度押すと取り消し
  const setTopic = (name: string, i: number) =>
    setA((p) => {
      const topics = { ...p.topics };
      if (topics[name] === i) delete topics[name];
      else topics[name] = i;
      return { ...p, topics };
    });

  const make = (v: number) => {
    setVariant(v);
    setDraft(buildDraft(a, v));
    setCopyState("idle");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(draft ?? "");
      setCopyState("done");
    } catch {
      setCopyState("failed");
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-10">
      <section className="rounded border border-beige bg-paper-dark p-4">
        <Question title="はじめに：投稿に表示されるお名前">
          <div className="flex flex-wrap gap-2">
            <Chip active={nickname === false} onClick={() => setNickname(false)}>
              今の名前のままでよい
            </Chip>
            <Chip active={nickname === true} onClick={() => setNickname(true)}>
              ニックネームにしたい
            </Chip>
          </div>
        </Question>
        {nickname === true && (
          <div className="mt-4 text-xs leading-relaxed text-charcoal-light">
            <p className="mb-2">先にGoogleマップのアプリで設定してから、この画面に戻ってください。</p>
            <ol className="list-decimal space-y-1 pl-5">
              <li>Googleマップを開き、「投稿」→「プロフィールを表示」</li>
              <li>「プロフィールを編集」（鉛筆の印）を押す</li>
              <li>「投稿にカスタムの表示名と写真を使用する」にチェック</li>
              <li>「表示名」にニックネームを入れて「確認」</li>
            </ol>
            <p className="mt-2">
              過去の口コミや写真の名前も変わるとされています。Googleには、ご本人のアカウントとして記録されます。
            </p>
            <a href={NICKNAME_HELP_URL} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block underline">
              Googleの公式の説明を見る
            </a>
          </div>
        )}
      </section>

      <Question title="1. 全体の評価（星を選んでください）">
        <div className="flex justify-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`星${n}つ`}
              aria-pressed={a.stars === n}
              onClick={() => setA((p) => ({ ...p, stars: n }))}
              className={`h-14 w-14 text-4xl leading-none ${n <= a.stars ? "text-[#f5b301]" : "text-greige"}`}
            >
              {n <= a.stars ? "★" : "☆"}
            </button>
          ))}
        </div>
      </Question>

      <Question title="2. ご来店は">
        <div className="flex flex-wrap gap-2">
          {VISITS.map((c, i) => (
            <Chip
              key={c.label}
              active={a.visit === i}
              onClick={() => setA((p) => ({ ...p, visit: p.visit === i ? null : i }))}
            >
              {c.label}
            </Chip>
          ))}
        </div>
      </Question>

      <Question title="3. 今回のメニュー">
        <div className="flex flex-wrap gap-2">
          {MENUS.map((m) => (
            <Chip key={m} active={a.menus.includes(m)} onClick={() => setA((p) => ({ ...p, menus: flip(p.menus, m) }))}>
              {m}
            </Chip>
          ))}
        </div>
      </Question>

      <Question title="4. 来る前に気になっていたこと（なければ飛ばす）">
        <div className="flex flex-wrap gap-2">
          {REASONS.map((r) => (
            <Chip key={r} active={a.reasons.includes(r)} onClick={() => setA((p) => ({ ...p, reasons: flip(p.reasons, r) }))}>
              {r}
            </Chip>
          ))}
        </div>
      </Question>

      <Question title="5. どうでしたか（答えたい項目だけ）">
        <div className="space-y-4">
          {TOPICS.map((t) => (
            <div key={t.name} role="group" aria-label={t.name}>
              <p className="mb-2 text-xs text-brown">{t.name}</p>
              <div className="flex flex-wrap gap-2">
                {t.choices.map((c, i) => (
                  <Chip key={c.label} active={a.topics[t.name] === i} onClick={() => setTopic(t.name, i)}>
                    {c.label}
                  </Chip>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Question>

      <Question title="6. 過ごしてみて">
        <div className="flex flex-wrap gap-2">
          {FEELINGS.map((f) => (
            <Chip key={f.label} active={a.feelings.includes(f.label)} onClick={() => toggleFeeling(f.label)}>
              {f.label}
            </Chip>
          ))}
        </div>
      </Question>

      <Question title="7. 次のご利用は">
        <div className="flex flex-wrap gap-2">
          {NEXT.map((c, i) => (
            <Chip
              key={c.label}
              active={a.next === i}
              onClick={() => setA((p) => ({ ...p, next: p.next === i ? null : i }))}
            >
              {c.label}
            </Chip>
          ))}
        </div>
      </Question>

      <label className="block">
        <span className="mb-3 block text-sm font-medium">8. ひとこと（自由に。短くて大丈夫です）</span>
        <textarea
          value={a.words}
          onChange={(e) => setA((p) => ({ ...p, words: e.target.value }))}
          rows={3}
          className="w-full rounded border border-beige bg-white p-3 text-base"
        />
      </label>

      <div className="text-center">
        <button
          type="button"
          onClick={() => make(0)}
          disabled={a.stars === 0}
          className="min-h-12 w-full rounded bg-charcoal px-6 py-3 text-sm text-white disabled:opacity-40"
        >
          文章を作る
        </button>
        {a.stars === 0 && <p className="mt-2 text-xs text-brown-light">星を選ぶと作れます。</p>}
      </div>

      {draft !== null && (
        <section className="space-y-4 border-t border-beige pt-8">
          <label className="block">
            <span className="mb-3 block text-sm font-medium">できた文章（ご自身の言葉に直してください）</span>
            <textarea
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                setCopyState("idle");
              }}
              rows={14}
              className="w-full rounded border border-beige bg-white p-3 text-base leading-relaxed"
            />
          </label>
          <button type="button" onClick={() => make(variant + 1)} className="text-sm underline">
            別の言い回しにする（直した内容は消えます）
          </button>
          <button
            type="button"
            onClick={copy}
            className="block min-h-12 w-full rounded border border-charcoal px-6 py-3 text-sm"
          >
            文章をコピーする
          </button>
          <p role="status" className="text-center text-xs text-brown">
            {copyState === "done" && "コピーしました。次の画面で貼り付けてください。"}
            {copyState === "failed" && "コピーできませんでした。文章を長押しして選び、コピーしてください。"}
          </p>
          <a
            href={GOOGLE_REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="block min-h-12 w-full rounded bg-charcoal px-6 py-3 text-center text-sm text-white"
          >
            Googleの口コミ画面を開く
          </a>
          <p className="text-xs leading-relaxed text-brown">
            Googleの画面でもう一度、星（{a.stars}つ）を選び、文章を貼り付けて投稿してください。投稿した内容は、誰でも見られます。投稿するかどうかは自由です。
            {nickname === true && " 投稿する前に、表示名がニックネームになっているかご確認ください。"}
          </p>
        </section>
      )}
    </div>
  );
}
