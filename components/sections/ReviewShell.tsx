import ReviewHelper from "@/components/sections/ReviewHelper";

/** 店頭のQRから開くページ。サイトのメニューや計測タグは載せない。 */
export default function ReviewShell() {
  return (
    <main className="px-5 pb-16 pt-10">
      <div className="mx-auto mb-10 max-w-xl">
        <p className="mb-2 text-center text-xs tracking-widest text-brown">MEN&apos;S GROOMING SPA umbrella</p>
        <h1 className="mb-4 text-center text-2xl">ご感想の下書き</h1>
        <p className="text-sm leading-loose text-charcoal-light">
          ご来店ありがとうございました。質問に答えると、Googleの口コミの下書きができます。
          良かったことも、気になったことも、そのままお選びください。
          お礼の特典はありません。この画面の回答は、お店には送られません。
        </p>
      </div>
      <ReviewHelper />
    </main>
  );
}
