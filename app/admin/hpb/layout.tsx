import HpbTabs from "@/components/admin/HpbTabs";

export default function HpbLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-6">
      <div className="space-y-3 border-b border-beige pb-4">
        <div>
          <p className="mb-1 text-[10px] tracking-[0.2em] text-greige">HOT PEPPER BEAUTY</p>
          <h1 className="font-serif-jp text-[20px] tracking-wide text-ink">ホットペッパービューティー</h1>
          <p className="mt-1 text-[12.5px] text-charcoal-light">
            サロンレポート（毎月のPDF）とリボン（担当者から届く比較資料）を分けて見る。運用ガイド: `scripts/hpb/GUIDE.md`
          </p>
        </div>
        <HpbTabs />
      </div>
      {children}
    </div>
  );
}
