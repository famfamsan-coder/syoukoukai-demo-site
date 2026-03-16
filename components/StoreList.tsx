"use client";

/**
 * 店舗一覧コンポーネント
 */

import { useEffect, useRef } from "react";
import { StoreWithDistance, FilterState } from "@/types/store";
import StoreCard from "./StoreCard";

type Props = {
  stores: StoreWithDistance[];
  onStoreClick: (store: StoreWithDistance) => void;
  activeStoreId?: string | null;
  filter?: FilterState;
  onReset?: () => void;
  favorites?: Set<string>;
  onToggleFavorite?: (id: string) => void;
};

export default function StoreList({ stores, onStoreClick, activeStoreId, filter, onReset, favorites, onToggleFavorite }: Props) {
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  // 地図からピンが選ばれたときに対応カードへスクロール
  useEffect(() => {
    if (!activeStoreId) return;
    const el = cardRefs.current.get(activeStoreId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [activeStoreId]);

  if (stores.length === 0) {
    const hasFilter = filter && (
      filter.keyword !== "" || filter.district !== "" ||
      filter.category !== "" || filter.openNow
    );

    return (
      <div className="px-4 py-12 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <p className="text-sm font-bold text-slate-500">該当する店舗がありません</p>

        {/* 現在の絞り込み条件を表示 */}
        {hasFilter && filter && (
          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            {filter.keyword && (
              <span className="text-[11px] bg-indigo-50 text-indigo-600 font-semibold px-2.5 py-1 rounded-full">
                「{filter.keyword}」
              </span>
            )}
            {filter.district && (
              <span className="text-[11px] bg-indigo-50 text-indigo-600 font-semibold px-2.5 py-1 rounded-full">
                {filter.district}
              </span>
            )}
            {filter.category && (
              <span className="text-[11px] bg-violet-50 text-violet-600 font-semibold px-2.5 py-1 rounded-full">
                {filter.category}
              </span>
            )}
            {filter.openNow && (
              <span className="text-[11px] bg-emerald-50 text-emerald-600 font-semibold px-2.5 py-1 rounded-full">
                今開いている
              </span>
            )}
            {filter.favoritesOnly && (
              <span className="text-[11px] bg-rose-50 text-rose-500 font-semibold px-2.5 py-1 rounded-full">
                お気に入り
              </span>
            )}
          </div>
        )}

        <p className="text-xs text-slate-400 mt-2">条件を変更してお試しください</p>

        {hasFilter && onReset && (
          <button
            onClick={onReset}
            className="mt-4 text-xs font-semibold text-indigo-500 bg-indigo-50 hover:bg-indigo-100
                       px-4 py-2 rounded-full transition-colors inline-flex items-center gap-1.5"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            フィルターをリセット
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="px-3 py-3 space-y-3 pb-12">
      {stores.map((store) => (
        <div
          key={store.id}
          ref={(el) => {
            if (el) cardRefs.current.set(store.id, el);
            else cardRefs.current.delete(store.id);
          }}
        >
          <StoreCard
            store={store}
            onClick={onStoreClick}
            isActive={store.id === activeStoreId}
            isFavorite={favorites?.has(store.id)}
            onToggleFavorite={onToggleFavorite}
          />
        </div>
      ))}
    </div>
  );
}
