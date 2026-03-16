"use client";

/**
 * お気に入り店舗をローカルストレージで管理するカスタムフック
 */

import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "syoukoukai_favorites";

export function useFavorites() {
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  // 初回マウント時にローカルストレージから復元
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setFavorites(new Set(JSON.parse(stored) as string[]));
    } catch {
      // ストレージが使えない環境でも動作継続
    }
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(next)));
      } catch {}
      return next;
    });
  }, []);

  return { favorites, toggleFavorite };
}
