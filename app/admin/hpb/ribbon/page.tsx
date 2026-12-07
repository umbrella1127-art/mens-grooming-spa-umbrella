import { Card, Empty } from "@/components/admin/board";
import HpbRibbon from "@/components/admin/HpbRibbon";
import { getHpbData, getHpbRibbon } from "@/lib/admin/hpb";

export default async function HpbRibbonPage() {
  const hpb = await getHpbData();
  const store = hpb.stores[0]?.code;
  const ribbon = store ? await getHpbRibbon(store) : null;

  if (!ribbon || ribbon.months.length === 0) {
    return (
      <Card eyebrow="RIBBON" title="リボン">
        <Empty>
          まだリボンが取り込まれていません。HPBの担当者からリボンPDFを受け取り、`data/hpb/&lt;store&gt;/inbox/` に入れて `/hpb-collect` を実行してください。
        </Empty>
      </Card>
    );
  }
  return <HpbRibbon data={ribbon} />;
}
