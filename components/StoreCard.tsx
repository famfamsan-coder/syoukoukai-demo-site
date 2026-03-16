"use client";

/**
 * 店舗カード
 */

import { StoreWithDistance } from "@/types/store";
import { formatDistance } from "@/lib/distance";
import { buildGoogleMapsUrl } from "@/lib/googleMaps";
import { getCategoryIcon, getCategoryColor } from "@/lib/categoryIcons";

type Props = {
  store: StoreWithDistance;
  onClick: (store: StoreWithDistance) => void;
  isActive?: boolean;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
};

export default function StoreCard({ store, onClick, isActive = false, isFavorite = false, onToggleFavorite }: Props) {
  const icon = getCategoryIcon(store.category);
  const colorClass = getCategoryColor(store.category);

  return (
    <div
      className={`group bg-white rounded-2xl border shadow-sm
                 hover:shadow-lg hover:-translate-y-0.5
                 transition-all duration-200 cursor-pointer active:scale-[0.99]
                 overflow-hidden
                 ${isActive
                   ? "border-indigo-400 ring-2 ring-indigo-300 shadow-indigo-100"
                   : "border-slate-100 hover:border-indigo-100"
                 }`}
      onClick={() => onClick(store)}
    >
      {/* カード上部 */}
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* カテゴリアイコン */}
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0 ${colorClass}`}>
            {icon}
          </div>

          {/* 名前・バッジ */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="text-[15px] font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-indigo-700 transition-colors">
                {store.name}
              </h3>
              <div className="flex items-center gap-1.5 shrink-0">
                {/* お気に入りボタン */}
                {onToggleFavorite && (
                  <button
                    onClick={(e) => { e.stopPropagation(); onToggleFavorite(store.id); }}
                    aria-label={isFavorite ? "お気に入りから削除" : "お気に入りに追加"}
                    className={`w-7 h-7 rounded-full flex items-center justify-center transition-all
                      ${isFavorite
                        ? "text-rose-500 bg-rose-50"
                        : "text-slate-300 hover:text-rose-400 hover:bg-rose-50"
                      }`}
                  >
                    <svg className="w-4 h-4" fill={isFavorite ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                )}
                  {/* 距離バッジ */}
                {store.distance !== undefined && (
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-bold
                                   text-emerald-700 bg-emerald-50 border border-emerald-200
                                   px-2 py-0.5 rounded-full whitespace-nowrap">
                    <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
                    </svg>
                    {formatDistance(store.distance)}
                  </span>
                )}
              </div>
            </div>

            {/* タグ行 */}
            <div className="flex flex-wrap items-center gap-1.5">
              {store.category && store.category !== "未分類" && (
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${colorClass}`}>
                  {store.category}
                </span>
              )}
              <span className="text-[11px] font-medium bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                {store.district}
              </span>
            </div>
          </div>
        </div>

        {/* 住所 */}
        <div className="mt-3 flex items-start gap-2">
          <svg className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <p className="text-xs text-slate-500 leading-relaxed">{store.address}</p>
        </div>

        {/* 電話番号 */}
        {store.phone && (
          <div className="mt-1.5 flex items-center gap-2">
            <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <a
              href={`tel:${store.phone}`}
              className="text-xs text-indigo-500 font-medium hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              {store.phone}
            </a>
          </div>
        )}

        {/* 営業時間 */}
        {store.hours && (
          <div className="mt-1.5 flex items-center gap-2">
            <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xs text-slate-500">{store.hours}</p>
          </div>
        )}
      </div>

      {/* Googleマップボタン */}
      <div className="px-4 pb-4">
        <a
          href={buildGoogleMapsUrl(store.lat, store.lng, store.address)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="w-full py-2.5 rounded-xl font-bold text-[13px]
                     bg-gradient-to-r from-indigo-500 to-violet-500 text-white
                     flex items-center justify-center gap-1.5
                     hover:from-indigo-600 hover:to-violet-600
                     active:scale-[0.98] transition-all duration-150
                     shadow-sm shadow-indigo-200/60"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
          Googleマップで開く
          <svg className="w-3 h-3 ml-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      </div>
    </div>
  );
}
