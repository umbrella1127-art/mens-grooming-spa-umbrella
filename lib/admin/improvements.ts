// 自律改善の変更（improvement_changes）。起草は修繕担当、反映・差し戻しはローカルPCの scripts/improve/improve.py。
import { getServerClient } from "@/lib/supabase/server";

export type ChangeStatus =
  | "drafted"
  | "awaiting_approval"
  | "approved"
  | "applied"
  | "kept"
  | "reverted"
  | "rejected"
  | "stale"
  | "failed";

export const CHANGE_STATUS_LABEL: Record<ChangeStatus, string> = {
  drafted: "下書き",
  awaiting_approval: "OK待ち",
  approved: "OK済み（次の朝までに直します）",
  applied: "直しました（7日間ようすを見ています）",
  kept: "効果あり・そのまま残す",
  reverted: "効果なし・元に戻した",
  rejected: "見送り",
  stale: "直す場所が先に変わったため保留",
  failed: "直せなかった",
};

export const METRIC_LABEL: Record<string, string> = {
  run_error_rate: "工程の失敗の割合",
  issue_count: "異常の件数（1日あたり）",
  rules_ng_rate: "ルール要確認の割合",
};

/** やさしい言葉の説明（井上さんが読むのはここ）。古い行には無いことがある。 */
export interface ImprovementPlain {
  title: string;
  why?: string;
  after?: string;
  todo?: string;
}

export interface ImprovementChange {
  id: number;
  summary: string;
  plain: ImprovementPlain | null;
  /** 手順書（文章）だけの手直しか、プログラムの手直しか */
  docsOnly: boolean;
  files: string[];
  diff: string;
  gate: "auto" | "approval" | "forbidden";
  gateReasons: string[];
  status: ChangeStatus;
  watch: string;
  verifyAfter: string | null;
  note: string | null;
  proposal: string | null;
  createdAt: string;
}

const COLUMNS =
  "id, summary, plain, files, diff, gate, gate_reasons, status, watch_metric, watch_target, verify_after, note, created_at, improvement_proposals(proposal)";

/** OK待ちは全部、それ以外は新しい順に recent 件まで。 */
export async function getImprovements(recent = 15): Promise<{ available: boolean; changes: ImprovementChange[] }> {
  const supabase = await getServerClient();
  const [waiting, others] = await Promise.all([
    supabase.from("improvement_changes").select(COLUMNS).eq("status", "awaiting_approval").order("id", { ascending: false }),
    supabase
      .from("improvement_changes")
      .select(COLUMNS)
      .neq("status", "awaiting_approval")
      .order("id", { ascending: false })
      .limit(recent),
  ]);
  if (waiting.error || others.error) return { available: false, changes: [] };
  return {
    available: true,
    changes: [...(waiting.data ?? []), ...(others.data ?? [])].map((c) => {
      const p = c.improvement_proposals as { proposal?: string } | { proposal?: string }[] | null;
      const plain = c.plain as ImprovementPlain | null;
      const files: string[] = c.files ?? [];
      return {
        id: c.id,
        summary: c.summary,
        plain: plain && typeof plain.title === "string" && plain.title ? plain : null,
        docsOnly: files.length > 0 && files.every((f) => f.endsWith(".md")),
        files,
        diff: c.diff,
        gate: c.gate,
        gateReasons: c.gate_reasons ?? [],
        status: c.status as ChangeStatus,
        watch: `${METRIC_LABEL[c.watch_metric] ?? c.watch_metric}（${c.watch_target}）`,
        verifyAfter: c.verify_after,
        note: c.note,
        proposal: (Array.isArray(p) ? p[0]?.proposal : p?.proposal) ?? null,
        createdAt: c.created_at,
      };
    }),
  };
}
