import { revalidatePath, revalidateTag } from "next/cache";
import { after } from "next/server";
import { verifyKey } from "discord-interactions";
import { CACHE_TAGS } from "@/lib/cms";
import { editDiscordMessage } from "@/lib/discord";
import { publishLinkedPost } from "@/lib/publish-draft";
import {
  describeInstagramSync,
  markInstagramPosted,
  postedButton,
  syncLinkedInstagram,
} from "@/lib/sync-linked-instagram";
import { describeTrialSync, syncLinkedTrial } from "@/lib/sync-linked-trial";
import { getServiceClient } from "@/lib/supabase/service";
import { SITE_URL } from "@/lib/seo";

export const runtime = "nodejs";

const STATUS_LABEL: Record<string, string> = {
  approved: "✅ 承認済み",
  rejected: "❌ 却下",
};

/**
 * Discordは3秒以内の応答を要求するが、サーバーレスの起動遅延で
 * 間に合わないことがある。そのため「受け取った」ことだけ即座に返し
 * （DEFERRED応答）、実際の処理はレスポンス送信後にafter()で行い、
 * 完了後にWebhook経由で元のメッセージを編集する。
 */
async function editOriginalInteractionResponse(
  interactionToken: string,
  payload: Record<string, unknown>,
) {
  const applicationId = process.env.DISCORD_APPLICATION_ID!;
  await fetch(
    `https://discord.com/api/v10/webhooks/${applicationId}/${interactionToken}/messages/@original`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );
}

export async function POST(req: Request) {
  const signature = req.headers.get("x-signature-ed25519");
  const timestamp = req.headers.get("x-signature-timestamp");
  const rawBody = await req.text();

  const publicKey = process.env.DISCORD_PUBLIC_KEY!;
  const isValid =
    signature &&
    timestamp &&
    (await verifyKey(rawBody, signature, timestamp, publicKey));

  if (!isValid) {
    return new Response("invalid request signature", { status: 401 });
  }

  const body = JSON.parse(rawBody);

  // PING（Discord側の疎通確認）
  if (body.type === 1) {
    return Response.json({ type: 1 });
  }

  // ボタンクリック
  if (body.type === 3) {
    const customId: string = body.data.custom_id;
    const [action, draftId] = customId.split(":");

    if (action === "approve" || action === "reject") {
      const status = action === "approve" ? "approved" : "rejected";
      const originalContent: string = body.message?.content ?? "";
      const interactionToken: string = body.token;

      after(async () => {
        const supabase = getServiceClient();
        // pendingのときだけ更新する（二重クリックで後勝ちになるのを防ぐ）
        const { data: updated } = await supabase
          .from("content_drafts")
          .update({ status, updated_at: new Date().toISOString() })
          .eq("id", draftId)
          .eq("status", "pending")
          .select("status, post_id, trial_id, instagram_post_id")
          .maybeSingle();

        if (!updated) {
          // 既に決定済みだった場合は現在の状態を取り直して表示する
          const { data: current } = await supabase
            .from("content_drafts")
            .select("status")
            .eq("id", draftId)
            .single();
          const currentStatus = current?.status;
          const label = currentStatus ? STATUS_LABEL[currentStatus] : undefined;
          if (label) {
            await editOriginalInteractionResponse(interactionToken, {
              content: `${label}（すでに決定済みです）\n\n${originalContent}`,
              components: [],
            });
          }
          return;
        }

        // ブログ記事に紐づく下書きは、承認された時点でそのまま公開する
        let published = "";
        if (status === "approved" && updated.post_id) {
          const result = await publishLinkedPost(supabase, updated.post_id);
          if (result.published) {
            revalidateTag(CACHE_TAGS.posts, "max");
            revalidatePath("/", "layout");
            published = `\n\n公開しました：${SITE_URL}/blog/${result.slug}`;
          }
        }

        // Threadsの投稿案（井上さんのメモ由来）に紐づく下書きは、承認/却下を台帳に反映する（lib/sync-linked-trial.ts に一本化）。
        // 承認＝予定の時刻にスケジューラが自動投稿する状態（status='draft'）に戻すだけで、ここでは投稿しない。
        // 結果はDiscordのメッセージに必ず書く（反映できなかったときに黙って止まらないように）
        let trialNote = "";
        if (updated.trial_id) {
          trialNote = describeTrialSync(
            await syncLinkedTrial(supabase, updated.trial_id, status),
          );
        }

        // Instagram投稿に紐づく下書きは、承認/却下を台帳に反映する（lib/sync-linked-instagram.ts に一本化）。
        // 段階1は手動投稿なので、承認したら「投稿済み」ボタンを出す。反映できなかったときは文面に警告を出す
        let instagramNote = "";
        let components: unknown[] = [];
        if (updated.instagram_post_id) {
          const result = await syncLinkedInstagram(
            supabase,
            updated.instagram_post_id,
            status,
          );
          instagramNote = describeInstagramSync(result);
          if (result.synced && result.status === "approved") {
            components = postedButton(updated.instagram_post_id);
          }
        }

        await editOriginalInteractionResponse(interactionToken, {
          content: `${STATUS_LABEL[status]}${published}${trialNote}${instagramNote}\n\n${originalContent}`,
          components,
        });
      });

      return Response.json({ type: 6 }); // DEFERRED_UPDATE_MESSAGE
    }

    // Instagram: 井上さんがアプリから投稿し終えたときの「投稿済み」ボタン（posted:<instagram_posts.id>）
    if (action === "posted") {
      const originalContent: string = body.message?.content ?? "";
      const interactionToken: string = body.token;
      const postId = Number(draftId);

      after(async () => {
        const result = await markInstagramPosted(getServiceClient(), postId);
        const note = result.synced
          ? "📮 投稿済み"
          : `⚠️ 投稿済みにできませんでした（${result.reason}）`;
        await editOriginalInteractionResponse(interactionToken, {
          content: `${note}\n\n${originalContent}`,
          components: result.synced ? [] : postedButton(postId),
        });
      });

      return Response.json({ type: 6 }); // DEFERRED_UPDATE_MESSAGE
    }

    if (action === "edit") {
      // モーダル表示は非同期処理なしで即座に返せるのでそのまま
      return Response.json({
        type: 9, // MODAL
        data: {
          custom_id: `edit_modal:${draftId}`,
          title: "修正内容を入力",
          components: [
            {
              type: 1,
              components: [
                {
                  type: 4,
                  custom_id: "edit_text",
                  style: 2,
                  label: "どう直してほしいか教えてください",
                  required: true,
                  max_length: 1000,
                },
              ],
            },
          ],
        },
      });
    }
  }

  // 修正モーダルの送信
  if (body.type === 5) {
    const customId: string = body.data.custom_id;
    const [, draftId] = customId.split(":");
    const editNote: string =
      body.data.components[0].components[0].value ?? "";
    const interactionToken: string = body.token;

    after(async () => {
      const supabase = getServiceClient();
      const { data: draft } = await supabase
        .from("content_drafts")
        .select("discord_channel_id, discord_message_id, content_text")
        .eq("id", draftId)
        .single();

      await supabase
        .from("content_drafts")
        .update({
          status: "editing",
          edit_note: editNote,
          updated_at: new Date().toISOString(),
        })
        .eq("id", draftId);

      if (draft?.discord_channel_id && draft?.discord_message_id) {
        await editDiscordMessage(draft.discord_channel_id, draft.discord_message_id, {
          content: `✏️ 修正依頼あり：${editNote}\n\n${draft.content_text}`,
          components: [],
        });
      }

      await editOriginalInteractionResponse(interactionToken, {
        content: "修正リクエストを受け付けました。反映して改めてお送りします。",
      });
    });

    return Response.json({
      type: 5, // DEFERRED_CHANNEL_MESSAGE_WITH_SOURCE
      data: { flags: 64 }, // ephemeral（本人にだけ見える）
    });
  }

  return new Response("unhandled interaction type", { status: 400 });
}
