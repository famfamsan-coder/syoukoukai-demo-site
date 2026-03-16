"use client";

/**
 * メインページ
 */

import { useState, useMemo, useCallback } from "react";
import Header from "@/components/Header";
import VoucherBanner from "@/components/VoucherBanner";
import SearchFilters from "@/components/SearchFilters";
import StoreMapWrapper from "@/components/StoreMapWrapper";
import StoreList from "@/components/StoreList";
import StoreDetailSheet from "@/components/StoreDetailSheet";

import rawStores from "@/data/stores.json";
import { Store, StoreWithDistance, FilterState } from "@/types/store";
import {
  getPublishedStores,
  addDistanceAndSort,
  filterStores,
  getDistricts,
  getCategories,
} from "@/lib/storeFilters";
import { useFavorites } from "@/hooks/useFavorites";

type LocationStatus = "idle" | "loading" | "success" | "denied" | "error";
type ViewMode = "both" | "map" | "list";

const EMPTY_FILTER: FilterState = {
  keyword: "", district: "", category: "", openNow: false, favoritesOnly: false,
};

export default function HomePage() {
  const allStores = useMemo(() => getPublishedStores(rawStores as Store[]), []);

  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>("idle");

  const [filter, setFilter] = useState<FilterState>(EMPTY_FILTER);
  const [selectedStore, setSelectedStore] = useState<StoreWithDistance | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("both");

  const { favorites, toggleFavorite } = useFavorites();

  const districts  = useMemo(() => getDistricts(allStores),  [allStores]);
  const categories = useMemo(() => getCategories(allStores), [allStores]);

  const sortedStores: StoreWithDistance[] = useMemo(() => {
    if (userLocation) return addDistanceAndSort(allStores, userLocation.lat, userLocation.lng);
    return allStores.map((s) => ({ ...s, distance: undefined }));
  }, [allStores, userLocation]);

  const filteredStores = useMemo(() => {
    const base = filterStores(sortedStores, filter);
    if (!filter.favoritesOnly) return base;
    return base.filter((s) => favorites.has(s.id));
  }, [sortedStores, filter, favorites]);

  const handleRequestLocation = useCallback(() => {
    if (!navigator.geolocation) { setLocationStatus("error"); return; }
    setLocationStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocationStatus("success");
      },
      (err) => setLocationStatus(err.code === err.PERMISSION_DENIED ? "denied" : "error"),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  const handleStoreClick  = useCallback((store: StoreWithDistance) => setSelectedStore(store), []);
  const handleCloseDetail = useCallback(() => setSelectedStore(null), []);
  const handleReset = useCallback(() => setFilter(EMPTY_FILTER), []);

  const mapHeight = viewMode === "map" ? 520 : 280;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col max-w-2xl mx-auto">
      {/* ヒーローヘッダー */}
      <Header
        locationStatus={locationStatus}
        onRequestLocation={handleRequestLocation}
        totalCount={allStores.length}
      />

      {/* 商品券有効期間バナー */}
      <VoucherBanner />

      {/* 検索・フィルタ */}
      <SearchFilters
        filter={filter}
        onFilterChange={setFilter}
        districts={districts}
        categories={categories}
        totalCount={allStores.length}
        filteredCount={filteredStores.length}
      />

      {/* 表示切替タブ */}
      <div className="flex items-center gap-1.5 px-3 pt-3">
        {(["both", "map", "list"] as ViewMode[]).map((mode) => {
          const labels: Record<ViewMode, { text: string; icon: React.ReactNode }> = {
            both: {
              text: "地図＋一覧",
              icon: (
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
              ),
            },
            map: {
              text: "地図のみ",
              icon: (
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
              ),
            },
            list: {
              text: "一覧のみ",
              icon: (
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              ),
            },
          };
          const active = viewMode === mode;
          return (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all
                ${active
                  ? "bg-indigo-500 text-white shadow-sm"
                  : "bg-white text-slate-500 border border-slate-200 hover:border-indigo-200 hover:text-indigo-500"
                }`}
            >
              {labels[mode].icon}
              {labels[mode].text}
            </button>
          );
        })}
      </div>

      {/* 地図カード */}
      {viewMode !== "list" && (
        <div className="px-3 pt-3">
          <div className="rounded-2xl overflow-hidden shadow-md ring-1 ring-slate-200 bg-white">
            {/* 地図ヘッダー */}
            <div className="flex items-center justify-between px-3 py-2 bg-white border-b border-slate-100">
              <div className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
                <span className="text-xs font-semibold text-slate-600">店舗マップ</span>
              </div>
              <span className="text-[11px] text-slate-400">
                ピン表示: {filteredStores.filter(s => s.lat !== null).length}件
              </span>
            </div>
            {/* 地図本体 */}
            <div style={{ height: `${mapHeight}px`, transition: "height 0.3s ease" }}>
              <StoreMapWrapper
                stores={filteredStores}
                userLocation={userLocation}
                onStoreClick={handleStoreClick}
                activeStoreId={selectedStore?.id}
              />
            </div>
          </div>
        </div>
      )}

      {/* 店舗一覧セクション */}
      {viewMode !== "map" && (
        <div className="flex-1 pt-3">
          {/* セクションヘッダー */}
          <div className="flex items-center justify-between px-4 pb-2">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-700">店舗一覧</h2>
              <span className="text-xs font-semibold bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full">
                {filteredStores.length}件
              </span>
            </div>
            {locationStatus === "success" && (
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700
                              bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                近い順
              </div>
            )}
          </div>

          <StoreList
            stores={filteredStores}
            onStoreClick={handleStoreClick}
            activeStoreId={selectedStore?.id}
            filter={filter}
            onReset={handleReset}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
          />
        </div>
      )}

      {/* 詳細シート */}
      <StoreDetailSheet store={selectedStore} onClose={handleCloseDetail} />
    </div>
  );
}
