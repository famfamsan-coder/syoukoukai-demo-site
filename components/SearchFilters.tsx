"use client";

/**
 * 検索・絞り込みコンポーネント
 */

import { FilterState } from "@/types/store";

type Props = {
  filter: FilterState;
  onFilterChange: (filter: FilterState) => void;
  districts: string[];
  categories: string[];
  totalCount: number;
  filteredCount: number;
};

export default function SearchFilters({
  filter, onFilterChange, districts, categories, totalCount, filteredCount,
}: Props) {
  const hasFilter =
    filter.keyword !== "" || filter.district !== "" ||
    filter.category !== "" || filter.openNow || filter.favoritesOnly;

  const handleReset = () =>
    onFilterChange({ keyword: "", district: "", category: "", openNow: false, favoritesOnly: false });

  return (
    <div className="bg-white border-b border-slate-100 px-3 py-3 space-y-2 shadow-sm">
      {/* キーワード検索 */}
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder="店舗名で検索..."
          value={filter.keyword}
          onChange={(e) => onFilterChange({ ...filter, keyword: e.target.value })}
          className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl
                     text-[15px] placeholder:text-slate-400
                     focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent
                     transition-all"
        />
        {filter.keyword && (
          <button
            onClick={() => onFilterChange({ ...filter, keyword: "" })}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* セレクトボックス行 */}
      <div className="flex gap-2">
        {/* 地区 */}
        <div className="relative flex-1">
          <select
            value={filter.district}
            onChange={(e) => onFilterChange({ ...filter, district: e.target.value })}
            className={`w-full py-2.5 pl-3 pr-8 border rounded-xl text-[13px] font-medium
                        focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent
                        transition-all appearance-none
                        ${filter.district
                          ? "bg-indigo-50 border-indigo-300 text-indigo-700"
                          : "bg-slate-50 border-slate-200 text-slate-600"
                        }`}
          >
            <option value="">地区：すべて</option>
            {districts.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <svg className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>

        {/* 業種 */}
        <div className="relative flex-1">
          <select
            value={filter.category}
            onChange={(e) => onFilterChange({ ...filter, category: e.target.value })}
            className={`w-full py-2.5 pl-3 pr-8 border rounded-xl text-[13px] font-medium
                        focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent
                        transition-all appearance-none
                        ${filter.category
                          ? "bg-violet-50 border-violet-300 text-violet-700"
                          : "bg-slate-50 border-slate-200 text-slate-600"
                        }`}
          >
            <option value="">業種：すべて</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <svg className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* トグルボタン行 */}
      <div className="flex items-center justify-between px-0.5">
        <div className="flex items-center gap-1.5">
          {/* 今開いているトグル */}
          <button
            onClick={() => onFilterChange({ ...filter, openNow: !filter.openNow })}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition-all
              ${filter.openNow
                ? "bg-emerald-500 border-emerald-500 text-white"
                : "bg-white border-slate-200 text-slate-500 hover:border-emerald-300 hover:text-emerald-600"
              }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${filter.openNow ? "bg-white" : "bg-slate-300"}`} />
            今開いている
          </button>

          {/* お気に入りのみトグル */}
          <button
            onClick={() => onFilterChange({ ...filter, favoritesOnly: !filter.favoritesOnly })}
            className={`flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full border transition-all
              ${filter.favoritesOnly
                ? "bg-rose-500 border-rose-500 text-white"
                : "bg-white border-slate-200 text-slate-500 hover:border-rose-300 hover:text-rose-500"
              }`}
          >
            <svg className="w-3 h-3" fill={filter.favoritesOnly ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            お気に入り
          </button>
        </div>

        <div className="flex items-center gap-2">
          <p className="text-xs text-slate-500">
            {hasFilter ? (
              <>
                <span className="font-bold text-indigo-600">{filteredCount}件</span>
                <span className="text-slate-400"> / 全{totalCount}件</span>
              </>
            ) : (
              <>全 <span className="font-bold text-slate-700">{totalCount}</span> 件</>
            )}
          </p>
          {hasFilter && (
            <button
              onClick={handleReset}
              className="text-xs font-semibold text-indigo-500 bg-indigo-50 hover:bg-indigo-100
                         px-3 py-1 rounded-full transition-colors flex items-center gap-1"
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              リセット
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
