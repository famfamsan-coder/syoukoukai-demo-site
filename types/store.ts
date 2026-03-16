/**
 * 店舗データの型定義
 * CSVや管理画面への拡張を考慮した構造
 */

export type Store = {
  id: string;
  name: string;
  address: string;
  /** 地区名 例: "平井", "大久野" */
  district: string;
  /** 業種 例: "飲食", "美容・理容" */
  category?: string;
  phone?: string;
  /**
   * 緯度・経度
   * null の場合は座標未設定（地図ピン・距離計算・Googleマップボタンは非表示）
   * 後から数値を入れるだけで自動的に有効化される
   */
  lat: number | null;
  lng: number | null;
  /** 備考 */
  note?: string;
  /**
   * 営業時間 例: "10:00-18:00"
   * 複数記載も可 例: "平日 9:00-17:00 / 土日 10:00-16:00"
   */
  hours?: string;
  /** 公開フラグ（falseの場合は一覧非表示） */
  published: boolean;
};

/** 店舗データに距離情報を付加した型 */
export type StoreWithDistance = Store & {
  distance?: number; // メートル単位
};

/** フィルタ状態 */
export type FilterState = {
  keyword: string;
  district: string;
  category: string;
  openNow: boolean;
  favoritesOnly: boolean;
};
