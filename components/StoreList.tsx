"use client";

/**
 * 店舗一覧コンポーネント
 */

import { StoreWithDistance } from "@/types/store";
import StoreCard from "./StoreCard";

type Props = {
  stores: StoreWithDistance[];
  onStoreClick: (store: StoreWithDistance) => void;
};

export default function StoreList({ stores, onStoreClick }: Props) {
  if (stores.length === 0) {
    return (
      <div className="px-4 py-16 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <p className="text-sm font-bold text-slate-500">該当する店舗がありません</p>
        <p className="text-xs text-slate-400 mt-1">検索条件を変更してお試しください</p>
      </div>
    );
  }

  return (
    <div className="px-3 py-3 space-y-3 pb-12">
      {stores.map((store) => (
        <StoreCard key={store.id} store={store} onClick={onStoreClick} />
      ))}
    </div>
  );
}
