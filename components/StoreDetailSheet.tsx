"use client";

/**
 * 店舗詳細ボトムシート
 */

import { StoreWithDistance } from "@/types/store";
import { formatDistance } from "@/lib/distance";
import { buildGoogleMapsUrl } from "@/lib/googleMaps";
import { getCategoryIcon, getCategoryColor } from "@/lib/categoryIcons";

type Props = {
  store: StoreWithDistance | null;
  onClose: () => void;
};

export default function StoreDetailSheet({ store, onClose }: Props) {
  if (!store) return null;

  const icon = getCategoryIcon(store.category);
  const colorClass = getCategoryColor(store.category);

  return (
    <>
      {/* オーバーレイ */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* シート本体 */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl shadow-2xl max-h-[85vh] overflow-y-auto">
        <div className="max-w-2xl mx-auto">
          {/* ハンドル */}
          <div className="flex justify-center pt-3">
            <div className="w-9 h-1 bg-slate-200 rounded-full" />
          </div>

          {/* ヘッダー行 */}
          <div className="flex items-center justify-between px-5 pt-2 pb-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
              店舗詳細
            </span>
            <button
              onClick={onClose}
              className="w-7 h-7 flex items-center justify-center bg-slate-100
                         hover:bg-slate-200 rounded-full text-slate-500 transition-colors"
              aria-label="閉じる"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="px-5 pb-8 space-y-4">
            {/* 店舗名・カテゴリ */}
            <div className="flex items-start gap-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${colorClass}`}>
                {icon}
              </div>
              <div className="flex-1 min-w-0 pt-1">
                <h2 className="text-lg font-extrabold text-slate-900 leading-snug">
                  {store.name}
                </h2>
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                  {store.category && store.category !== "未分類" && (
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${colorClass}`}>
                      {store.category}
                    </span>
                  )}
                  <span className="text-xs font-medium bg-slate-100 text-slate-500 px-2.5 py-0.5 rounded-full">
                    {store.district}
                  </span>
                </div>
              </div>
            </div>

            {/* 距離 */}
            {store.distance !== undefined && (
              <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 rounded-2xl px-4 py-3">
                <div className="w-9 h-9 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
                  </svg>
                </div>
                <div>
                  <p className="text-[11px] text-emerald-600 font-semibold">現在地からの距離</p>
                  <p className="text-base font-extrabold text-emerald-700">{formatDistance(store.distance)}</p>
                </div>
              </div>
            )}

            {/* 詳細情報 */}
            <div className="space-y-2">
              {/* 住所 */}
              <div className="flex items-start gap-3 bg-slate-50 rounded-xl p-3.5">
                <div className="w-8 h-8 bg-white rounded-lg shadow-sm flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-0.5">住所</p>
                  <p className="text-sm text-slate-700 leading-relaxed">{store.address}</p>
                </div>
              </div>

              {/* 電話番号 */}
              {store.phone && (
                <div className="flex items-start gap-3 bg-slate-50 rounded-xl p-3.5">
                  <div className="w-8 h-8 bg-white rounded-lg shadow-sm flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-0.5">電話番号</p>
                    <a href={`tel:${store.phone}`} className="text-sm font-bold text-indigo-600">
                      {store.phone}
                    </a>
                  </div>
                </div>
              )}

              {/* 営業時間 */}
              {store.hours && (
                <div className="flex items-start gap-3 bg-slate-50 rounded-xl p-3.5">
                  <div className="w-8 h-8 bg-white rounded-lg shadow-sm flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-0.5">営業時間</p>
                    <p className="text-sm text-slate-700">{store.hours}</p>
                  </div>
                </div>
              )}

              {/* 備考 */}
              {store.note && (
                <div className="flex items-start gap-3 bg-slate-50 rounded-xl p-3.5">
                  <div className="w-8 h-8 bg-white rounded-lg shadow-sm flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-0.5">備考</p>
                    <p className="text-sm text-slate-700">{store.note}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Googleマップボタン */}
            <a
              href={buildGoogleMapsUrl(store.lat, store.lng, store.address)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-4 rounded-2xl font-extrabold text-[15px] text-white
                         bg-gradient-to-r from-indigo-500 to-violet-500
                         hover:from-indigo-600 hover:to-violet-600
                         active:scale-[0.98] transition-all duration-150
                         shadow-lg shadow-indigo-200/80
                         flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
              Googleマップで経路を確認
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
