"use client";

/**
 * ヘッダー / ヒーローセクション
 */

type LocationStatus = "idle" | "loading" | "success" | "denied" | "error";

type Props = {
  locationStatus: LocationStatus;
  onRequestLocation: () => void;
  totalCount: number;
};

export default function Header({ locationStatus, onRequestLocation, totalCount }: Props) {
  const isDisabled = locationStatus === "loading" || locationStatus === "success";

  const btnLabel = {
    idle:    "現在地から探す",
    loading: "位置情報を取得中...",
    success: "現在地 取得済み",
    denied:  "現在地から探す",
    error:   "現在地から探す",
  }[locationStatus];

  const statusMessage = locationStatus === "denied"
    ? "位置情報の利用が許可されていません。店舗一覧は引き続きご覧いただけます。"
    : locationStatus === "error"
    ? "現在地の取得に失敗しました。店舗一覧は引き続きご覧いただけます。"
    : null;

  return (
    <header className="relative bg-gradient-to-br from-indigo-600 via-indigo-500 to-violet-600 text-white overflow-hidden">
      {/* 背景装飾 */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/5 rounded-full" />
        <div className="absolute top-4 right-16 w-20 h-20 bg-white/5 rounded-full" />
        <div className="absolute -bottom-8 -left-6 w-36 h-36 bg-white/5 rounded-full" />
      </div>

      <div className="relative max-w-2xl mx-auto px-4 pt-6 pb-5 space-y-4">
        {/* タイトルエリア */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/15 backdrop-blur-sm rounded-2xl flex items-center justify-center text-2xl shadow-inner shrink-0">
            🗾
          </div>
          <div>
            <h1 className="text-xl font-extrabold leading-tight tracking-tight">
              商品券対象店舗マップ
            </h1>
            <p className="text-indigo-200 text-[13px] mt-0.5">
              日の出町で使える商品券加盟店を地図・一覧で確認
            </p>
          </div>
        </div>

        {/* 統計バッジ */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 bg-white/15 text-white text-xs font-semibold px-3 py-1 rounded-full">
            <span className="text-[10px]">🏪</span>
            全{totalCount}店舗
          </span>
          <span className="inline-flex items-center gap-1 bg-white/15 text-white text-xs font-semibold px-3 py-1 rounded-full">
            <span className="text-[10px]">📍</span>
            平井・大久野
          </span>
          <span className="inline-flex items-center gap-1 bg-white/15 text-white text-xs font-semibold px-3 py-1 rounded-full">
            <span className="text-[10px]">🗺</span>
            地図で確認
          </span>
        </div>

        {/* 現在地ボタン */}
        <button
          onClick={onRequestLocation}
          disabled={isDisabled}
          className={`
            w-full py-3.5 rounded-xl font-bold text-[15px]
            flex items-center justify-center gap-2
            transition-all duration-200
            ${locationStatus === "success"
              ? "bg-emerald-500/30 border border-emerald-300/40 text-white cursor-default"
              : locationStatus === "loading"
              ? "bg-white/20 text-white cursor-wait"
              : "bg-white text-indigo-600 shadow-lg shadow-indigo-900/25 hover:bg-indigo-50 active:scale-[0.98]"
            }
          `}
        >
          {locationStatus === "loading" && (
            <span className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />
          )}
          {locationStatus === "success" && (
            <span className="w-5 h-5 bg-emerald-400 rounded-full flex items-center justify-center text-[11px] font-black">✓</span>
          )}
          {(locationStatus === "idle" || locationStatus === "denied" || locationStatus === "error") && (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          )}
          {btnLabel}
        </button>

        {/* エラー・拒否メッセージ */}
        {statusMessage && (
          <div className="flex items-start gap-2 bg-amber-400/20 border border-amber-300/30 text-amber-100 rounded-xl px-3 py-2 text-xs leading-relaxed">
            <span className="shrink-0 mt-0.5">⚠️</span>
            <span>{statusMessage}</span>
          </div>
        )}
      </div>
    </header>
  );
}
