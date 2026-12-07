// 下書き（content_drafts）の承認／却下を、紐づく Instagram 投稿（instagram_posts）に反映する処理。
// Discordのボタンからも管理画面の承認ページからも同じ結果になるよう、ここに一本化している
// （lib/sync-linked-trial.ts と同じ形）。
//
// 承認 = status を 'approved' にする。段階1では投稿しない（画像を保存して井上さんが Instagram アプリから投稿し、
//        Discordの「投稿済み」ボタンで 'posted' にする）。
// 却下 = status を 'skipped' にする。
//
// instagram_posts は authenticated ロールに update のRLSポリシーが無い（select のみ）ため、
// 呼び出し側は必ず service_role クライアント（lib/supabase/service.ts）を渡すこと。
import type { SupabaseClient } from "@supabase/supabase-js";

export type InstagramSyncResult =
  | { synced: true; status: "approved" | "skipped" | "posted" }
  | { synced: false; reason: string };

export async function syncLinkedInstagram(
  service: SupabaseClient,
  postId: number,
  decision: "approved" | "rejected",
): Promise<InstagramSyncResult> {
  const status = decision === "approved" ? "approved" : "skipped";
  const { data, error } = await service
    .from("instagram_posts")
    .update({ status })
    .eq("id", postId)
    .eq("status", "pending_approval")
    .select("id")
    .maybeSingle();

  if (error) return { synced: false, reason: error.message };
  if (!data) {
    // すでに pending_approval でない（二重操作・手で直した・投稿済みなど）
    const { data: current } = await service
      .from("instagram_posts")
      .select("status")
      .eq("id", postId)
      .maybeSingle();
    return {
      synced: false,
      reason: current ? `現在の状態は ${current.status}` : "instagram_posts に該当なし",
    };
  }
  return { synced: true, status };
}

/** 「投稿済み」ボタン: 承認済みの投稿だけを posted にして投稿日時を入れる */
export async function markInstagramPosted(
  service: SupabaseClient,
  postId: number,
): Promise<InstagramSyncResult> {
  const { data, error } = await service
    .from("instagram_posts")
    .update({ status: "posted", posted_at: new Date().toISOString() })
    .eq("id", postId)
    .eq("status", "approved")
    .select("id")
    .maybeSingle();
  if (error) return { synced: false, reason: error.message };
  if (data) return { synced: true, status: "posted" };
  const { data: current } = await service
    .from("instagram_posts")
    .select("status")
    .eq("id", postId)
    .maybeSingle();
  return {
    synced: false,
    reason: current ? `現在の状態は ${current.status}` : "instagram_posts に該当なし",
  };
}

/** Discordの元メッセージに足す1行。反映できなかったときも必ず見えるようにする（黙って止まるのを防ぐ） */
export function describeInstagramSync(result: InstagramSyncResult): string {
  if (!result.synced) {
    return `\n\n⚠️ Instagram投稿の台帳には反映できませんでした（${result.reason}）。管理画面で状態を確認してください。`;
  }
  return result.status === "approved"
    ? "\n\n承認されました。画像を保存して Instagram アプリから投稿し、投稿したら「投稿済み」を押してください。"
    : "\n\nInstagram投稿は見送ります。";
}

/** 承認後にDiscordへ出す「投稿済み」ボタン（custom_id は posted:<instagram_posts.id>） */
export function postedButton(postId: number) {
  return [
    {
      type: 1,
      components: [
        { type: 2, style: 1, label: "投稿済み", custom_id: `posted:${postId}` },
      ],
    },
  ];
}
