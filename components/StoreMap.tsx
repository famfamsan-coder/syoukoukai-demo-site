"use client";

/**
 * 地図コンポーネント（React Leaflet）
 * SSR対応のため StoreMapWrapper から dynamic({ ssr: false }) で読み込む
 */

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { StoreWithDistance } from "@/types/store";
import { formatDistance } from "@/lib/distance";
import { getCategoryIcon, getCategoryPinColor } from "@/lib/categoryIcons";

// Leaflet デフォルトアイコンのパス修正
// eslint-disable-next-line @typescript-eslint/no-explicit-any
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:       "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:     "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// ----------------------------------------------------------------
// 業種別ピンアイコンを生成
// ----------------------------------------------------------------
function createCategoryPin(category?: string, active = false): L.DivIcon {
  const emoji = getCategoryIcon(category);
  const color = getCategoryPinColor(category);
  const size   = active ? 42 : 34;
  const border = active ? "3.5px solid #fbbf24" : "2.5px solid white";
  const shadow = active
    ? "0 0 0 3px rgba(251,191,36,0.4), 0 6px 16px rgba(0,0,0,0.35)"
    : "0 4px 12px rgba(0,0,0,0.25)";
  const fontSize = active ? 20 : 16;

  return L.divIcon({
    className: "",
    html: `
      <div style="
        background: ${color};
        border-radius: 50% 50% 50% 0;
        width: ${size}px;
        height: ${size}px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: ${fontSize}px;
        transform: rotate(-45deg);
        box-shadow: ${shadow};
        border: ${border};
      ">
        <span style="transform: rotate(45deg); line-height: 1;">${emoji}</span>
      </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -(size + 4)],
  });
}

// 現在地アイコン
const userIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width: 18px; height: 18px;
      background: #ef4444;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 0 0 4px rgba(239,68,68,0.2), 0 2px 8px rgba(0,0,0,0.2);
    "></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  popupAnchor: [0, -12],
});

// ----------------------------------------------------------------
// ビュー移動ヘルパー
// ----------------------------------------------------------------
function MapController({ center, zoom }: { center: [number, number] | null; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, zoom, { animate: true });
  }, [center, zoom, map]);
  return null;
}

// ----------------------------------------------------------------
// メインコンポーネント
// ----------------------------------------------------------------
const DEFAULT_CENTER: [number, number] = [35.748, 139.24];
const DEFAULT_ZOOM = 13;

type Props = {
  stores: StoreWithDistance[];
  userLocation: { lat: number; lng: number } | null;
  onStoreClick: (store: StoreWithDistance) => void;
  activeStoreId?: string | null;
};

export default function StoreMap({ stores, userLocation, onStoreClick, activeStoreId }: Props) {
  // 座標ありの店舗のみ（型ガード）
  const mappableStores = stores.filter(
    (s): s is StoreWithDistance & { lat: number; lng: number } =>
      s.lat !== null && s.lng !== null
  );

  const userCenter: [number, number] | null = userLocation
    ? [userLocation.lat, userLocation.lng]
    : null;

  return (
    <MapContainer
      center={DEFAULT_CENTER}
      zoom={DEFAULT_ZOOM}
      style={{ height: "100%", width: "100%" }}
      scrollWheelZoom={false}
      aria-label="店舗マップ"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />

      <MapController center={userCenter} zoom={DEFAULT_ZOOM} />

      {/* 業種別カラーピン */}
      {mappableStores.map((store) => (
        <Marker
          key={store.id}
          position={[store.lat, store.lng]}
          icon={createCategoryPin(store.category, store.id === activeStoreId)}
          zIndexOffset={store.id === activeStoreId ? 500 : 0}
          eventHandlers={{ click: () => onStoreClick(store) }}
        >
          <Popup minWidth={190} maxWidth={240}>
            <div style={{ fontFamily: "sans-serif", padding: "2px 0" }}>
              <p style={{ fontWeight: "800", fontSize: "14px", margin: "0 0 3px", color: "#0f172a" }}>
                {getCategoryIcon(store.category)} {store.name}
              </p>
              <p style={{ fontSize: "11px", color: "#64748b", margin: "0 0 2px", lineHeight: "1.4" }}>
                {store.address}
              </p>
              {store.distance !== undefined && (
                <p style={{ fontSize: "12px", color: "#059669", margin: "4px 0 0", fontWeight: "700" }}>
                  📍 {formatDistance(store.distance)}
                </p>
              )}
            </div>
          </Popup>
        </Marker>
      ))}

      {/* 現在地 */}
      {userLocation && (
        <Marker
          position={[userLocation.lat, userLocation.lng]}
          icon={userIcon}
          zIndexOffset={1000}
        >
          <Popup>
            <span style={{ fontSize: "13px", fontWeight: "bold" }}>📍 現在地</span>
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
