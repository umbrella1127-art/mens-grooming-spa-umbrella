"use client";

import { useEffect, useMemo, useState } from "react";
import LineCtaLink from "@/components/analytics/LineCtaLink";
import AfterHoursCard from "@/components/reserve/AfterHoursCard";
import {
  CONSULT_TEXT,
  EXCLUSIVE_MENUS,
  RESERVE_HEAD,
  RESERVE_MENUS,
  bandText,
  lineTalkUrl,
  reserveDays,
  type ReserveDay,
} from "@/lib/reserve-form";

type Wish = { day: string; band: string };

const chip = (on: boolean) =>
  `rounded-xl border-2 px-1 py-3 text-[15px] leading-tight transition-colors ${
    on
      ? "border-line-green bg-[#e8f9ef] font-bold text-[#057a37]"
      : "border-beige bg-white text-charcoal"
  }`;

/**
 * LINEの予約相談の入力画面。選んだ内容を1通にまとめ、トーク画面に入れた状態でLINEへ戻す。
 * お店に届くのは、お客様が送信を押した1通だけ。
 */
export default function ReserveForm() {
  // 日にちは開いた人の「今日」から作る（ページ自体は静的なので、画面に出てから計算する）
  const [days, setDays] = useState<ReserveDay[]>([]);
  useEffect(() => setDays(reserveDays(new Date())), []);

  const [kind, setKind] = useState("");
  const [menus, setMenus] = useState<string[]>([]);
  const [wishes, setWishes] = useState<Wish[]>([{ day: "", band: "" }]);
  const [name, setName] = useState("");

  const dayOf = (label: string) => days.find((d) => d.label === label);

  function toggleMenu(m: string) {
    setMenus((cur) => {
      if (cur.includes(m)) return cur.filter((x) => x !== m);
      const rest = EXCLUSIVE_MENUS.includes(m)
        ? cur.filter((x) => !EXCLUSIVE_MENUS.includes(x))
        : cur;
      // 画面の並び順にそろえる
      return RESERVE_MENUS.filter((x) => x === m || rest.includes(x));
    });
  }

  function setWish(i: number, patch: Partial<Wish>) {
    setWishes((cur) =>
      cur.map((w, k) => {
        if (k !== i) return w;
        const next = { ...w, ...patch };
        // 日にちを変えたら、その日に無い時間帯は外す
        const d = days.find((x) => x.label === next.day);
        if (next.band && d && !d.bands.some((b) => bandText(b) === next.band)) next.band = "";
        return next;
      }),
    );
  }

  const done = wishes.filter((w) => w.day && w.band);
  const half = wishes.some((w) => (w.day || w.band) && !(w.day && w.band));
  const cleanName = name.replace(/\s+/g, " ").trim();

  const left: string[] = [];
  if (!kind) left.push("①");
  if (!menus.length) left.push("②");
  if (!done.length || half) left.push("③");
  if (!cleanName) left.push("④");

  const summary = useMemo(() => {
    const lines = [
      RESERVE_HEAD,
      `${kind || "（①を選ぶ）"}／${menus.length ? menus.join("・") : "（②を選ぶ）"}`,
    ];
    done.forEach((w, i) => lines.push(`第${i + 1}希望：${w.day} ${w.band}`));
    if (!done.length) lines.push("（③を選ぶ）");
    lines.push(`お名前：${cleanName || "（④を入れる）"}`);
    return lines.join("\n");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, menus, wishes, cleanName]);

  const q = "mb-2.5 mt-7 text-[17px] font-bold text-ink";
  const em = "text-[#06a94a]";

  return (
    <div className="mx-auto w-full max-w-[520px] px-4 pb-12 pt-5 text-charcoal">
      <h1 className="font-sans text-xl font-bold leading-relaxed text-ink">
        ご予約のご相談
        <br />
        <span className={`text-2xl ${em}`}>1分</span>で入力できます。
      </h1>
      <p className="mt-1 text-[13px] leading-loose">
        下の4つを選んで、最後に「この内容で送る」を押してください。
      </p>

      <div className={q}>
        ① <span className={em}>はじめて</span>のご来店ですか？
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {["はじめて", "2回目以降"].map((k) => (
          <button key={k} type="button" className={chip(kind === k)} onClick={() => setKind(k)}>
            {k}
          </button>
        ))}
      </div>

      <div className={q}>
        ② メニュー（<span className={em}>いくつでも</span>選べます）
      </div>
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
        {RESERVE_MENUS.map((m, i) => {
          const on = menus.includes(m);
          return (
            <button
              key={m}
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() => toggleMenu(m)}
              className={`flex w-full items-center gap-3.5 px-4 py-3.5 text-left text-[17px] ${
                i ? "border-t border-paper-dark" : ""
              } ${on ? "font-bold" : ""}`}
            >
              <span
                className={`flex h-7 w-7 flex-none items-center justify-center rounded-md border-2 text-lg font-bold text-white ${
                  on ? "border-line-green bg-line-green" : "border-greige bg-white"
                }`}
              >
                {on ? "✓" : ""}
              </span>
              {m}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-[13px] leading-relaxed text-charcoal-light">
        ヘッドスパは「月」35分か「浄」50分のどちらかを選べます。
      </p>

      <div className={q}>
        ③ ご希望の日にち・時間帯（<span className={em}>第3希望まで</span>）
      </div>
      <p className="mb-2 text-[13px] leading-loose">
        平日は13時〜23時、土・日・祝は10時〜19時です。候補が多いほどご案内しやすいです。
      </p>
      {wishes.map((w, i) => {
        const d = dayOf(w.day);
        return (
          <div key={i} className="mb-3 rounded-2xl bg-white p-3.5 shadow-sm">
            <h3 className="mb-2.5 font-sans text-[15px] font-bold text-[#057a37]">第{i + 1}希望</h3>
            <div className="grid grid-cols-3 gap-2">
              {days.map((x) => (
                <button
                  key={x.key}
                  type="button"
                  className={chip(w.day === x.label)}
                  onClick={() => setWish(i, { day: w.day === x.label ? "" : x.label })}
                >
                  {x.label}
                </button>
              ))}
            </div>
            <p className="mb-2 mt-3 text-[13px] font-bold text-charcoal-light">
              時間帯{d ? "" : "（先に日にちを選んでください）"}
            </p>
            {d && (
              <div className="grid grid-cols-2 gap-2">
                {d.bands.map((b) => {
                  const v = bandText(b);
                  return (
                    <button
                      key={v}
                      type="button"
                      className={chip(w.band === v)}
                      onClick={() => setWish(i, { band: w.band === v ? "" : v })}
                    >
                      {b.label}
                      <span className="mt-0.5 block text-[11px] font-normal">{b.hours}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
      {wishes.length < 3 && (
        <button
          type="button"
          className="w-full rounded-xl border-2 border-dashed border-greige py-3 text-[15px] font-bold text-charcoal-light"
          onClick={() => setWishes((cur) => [...cur, { day: "", band: "" }])}
        >
          ＋ 第{wishes.length + 1}希望を足す
        </button>
      )}

      <div className={q}>④ お名前</div>
      <input
        className="w-full rounded-xl border-2 border-beige bg-white p-3.5 text-[17px] outline-none focus:border-line-green"
        maxLength={20}
        autoComplete="name"
        placeholder="例：山田"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <p className="mb-2 mt-7 text-sm font-bold">お店に届く内容</p>
      <div className="whitespace-pre-wrap rounded-xl border-2 border-dashed border-greige bg-white p-3.5 text-[15px] leading-loose">
        {summary}
      </div>
      <p className="mt-3 min-h-[1.4em] text-sm font-bold text-[#e11d48]">
        {left.length
          ? `あと ${left.join("・")} を入れてください。${half ? "（③は日にちと時間帯の両方を選びます）" : ""}`
          : ""}
      </p>
      {left.length ? (
        <button
          type="button"
          disabled
          className="mt-2.5 w-full rounded-full bg-[#b7c0cc] py-4 text-lg font-bold text-white"
        >
          この内容で送る
        </button>
      ) : (
        <LineCtaLink
          href={lineTalkUrl(summary)}
          ctaType="line_reserve_form"
          section="reserve_form_send"
          menu={menus.join("・")}
          newTab={false}
          className="mt-2.5 block w-full rounded-full bg-line-green py-4 text-center text-lg font-bold text-white"
        >
          この内容で送る
        </LineCtaLink>
      )}
      <p className="mt-3 text-[13px] leading-loose">
        押すとトーク画面に戻ります。そのまま「送信」を押すと、お店に届きます。
        空きを確認して、LINEでご連絡します。
      </p>

      <div className="mt-10 rounded-2xl border border-beige bg-white p-4">
        <h2 className="font-sans text-[17px] font-bold text-ink">予約以外のご相談</h2>
        <p className="mt-2 text-[14px] leading-loose">
          メニューが決まっていない方や、髪・頭皮・肌のことを聞いてみたい方は、こちらからどうぞ。
        </p>
        <LineCtaLink
          href={lineTalkUrl(CONSULT_TEXT)}
          ctaType="line_reserve_form"
          section="reserve_form_consult"
          newTab={false}
          className="mt-3 block w-full rounded-full border-2 border-ink bg-white py-3 text-center text-[15px] font-bold text-ink"
        >
          予約以外の相談をする
        </LineCtaLink>
      </div>

      <AfterHoursCard className="mt-4" />
    </div>
  );
}
