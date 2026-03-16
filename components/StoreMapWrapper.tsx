"use client";

/**
 * 地図コンポーネントのSSR対応ラッパー
 * dynamic importでLeafletのSSRエラーを回避
 */

import dynamic from "next/dynamic";
import { StoreWithDistance } from "@/types/store";

// LeafletはブラウザAPI依存のためSSR無効化
const StoreMap = dynamic(() => import("./StoreMap"), {
  ssr: false,
  loading: () => (
    <div
      className="w-full bg-gray-100 flex items-center justify-center text-gray-500"
      style={{ height: "280px" }}
    >
      <div className="text-center">
        <div className="text-3xl mb-2 animate-pulse">🗾</div>
        <p className="text-sm">地図を読み込んでいます...</p>
      </div>
    </div>
  ),
});

type Props = {
  stores: StoreWithDistance[];
  userLocation: { lat: number; lng: number } | null;
  onStoreClick: (store: StoreWithDistance) => void;
  activeStoreId?: string | null;
};

export default function StoreMapWrapper(props: Props) {
  return <StoreMap {...props} />;
}
