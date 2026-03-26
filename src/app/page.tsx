"use client";

import { useState, useEffect } from "react";
import { MapPin, Search, Navigation, Utensils, AlertCircle, Loader2 } from "lucide-react";

export default function Home() {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [shops, setShops] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [range, setRange] = useState("3"); // デフォルト1000m

  const getLocationAndFetchShops = () => {
    setLoading(true);
    setError(null);
    if (!navigator.geolocation) {
      setError("お使いのブラウザは位置情報システムをサポートしていません。");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ lat: latitude, lng: longitude });
        fetchShops(latitude, longitude, range);
      },
      (err) => {
        setError("位置情報の取得に失敗しました。スマホの設定等で位置情報を許可してください。");
        setLoading(false);
      }
    );
  };

  const fetchShops = async (lat: number, lng: number, rng: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/shops?lat=${lat}&lng=${lng}&range=${rng}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "エラーが発生しました");
      }
      setShops(data.shop || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRangeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRange = e.target.value;
    setRange(newRange);
    if (location) {
      fetchShops(location.lat, location.lng, newRange);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-gray-800 font-sans pb-20">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-10 border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold bg-gradient-to-r from-orange-500 to-rose-500 bg-clip-text text-transparent flex items-center gap-2">
            <Utensils className="w-5 h-5 text-orange-500" />
            近くの美味しいお店
          </h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
        {/* Controls */}
        <div className="bg-white rounded-2xl shadow-[0_2px_20px_-4px_rgba(0,0,0,0.05)] p-5 mb-8 space-y-4">
          <p className="text-sm font-medium text-gray-500">
            現在地からすぐ行けるお店を探します。
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={getLocationAndFetchShops}
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white py-3.5 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.98] disabled:opacity-70 disabled:pointer-events-none"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <MapPin className="w-5 h-5" />}
              {loading ? "検索中..." : "現在地から探す"}
            </button>
            <select
              value={range}
              onChange={handleRangeChange}
              disabled={loading}
              className="px-4 py-3.5 rounded-xl border-2 border-gray-100 bg-gray-50 font-medium text-gray-700 focus:outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all disabled:opacity-70"
            >
              <option value="1">300m</option>
              <option value="2">500m</option>
              <option value="3">1km</option>
              <option value="4">2km</option>
              <option value="5">3km</option>
            </select>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl flex items-start gap-3 mb-6 shadow-sm border border-red-100">
            <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && shops.length === 0 && location && (
          <div className="text-center py-12 text-gray-500 bg-white rounded-2xl shadow-sm border border-gray-50">
            <p className="font-medium">近くにお店が見つかりませんでした。</p>
            <p className="text-sm mt-2">検索範囲を広げてみてください。</p>
          </div>
        )}

        {/* Initial Empty State */}
        {!loading && !error && shops.length === 0 && !location && (
          <div className="text-center py-20 flex flex-col items-center justify-center opacity-60">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500 font-medium tracking-wide">ボタンプッシュで<br/>周辺のお店を一発検索</p>
          </div>
        )}

        {/* Results */}
        <div className="space-y-5">
          {shops.map((shop) => (
            <div key={shop.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all transform hover:-translate-y-0.5">
              <div className="flex p-4 gap-4">
                <div className="flex-shrink-0 w-24 h-24 sm:w-28 sm:h-28 bg-gray-100 rounded-xl overflow-hidden relative shadow-inner">
                  <img
                    src={shop.photo?.pc?.l || shop.photo?.pc?.m || shop.logo_image}
                    alt={shop.name}
                    className="w-full h-full object-cover"
                  />
                  {shop.coupon_urls?.pc && (
                    <div className="absolute top-0 right-0 bg-rose-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-bl-lg">
                      クーポン
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <h2 className="font-bold text-gray-900 text-base sm:text-lg line-clamp-2 leading-snug mb-1">
                    {shop.name}
                  </h2>
                  <p className="text-[11px] sm:text-xs text-orange-600 font-medium mb-1.5 line-clamp-1">
                    {shop.genre?.name} • {shop.catch}
                  </p>
                  <p className="text-[11px] sm:text-xs text-gray-500 mb-1.5 flex items-center gap-1.5">
                    <span className="bg-gray-100 px-1.5 py-0.5 rounded text-[10px] font-medium whitespace-nowrap">予算</span>
                    {shop.budget?.name || "不明"}
                  </p>
                  <p className="text-[10px] sm:text-[11px] text-gray-400 line-clamp-1">
                    {shop.access}
                  </p>
                </div>
              </div>
              <div className="px-4 py-3 bg-gray-50/50 flex items-center justify-between border-t border-gray-100">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${shop.lat},${shop.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs sm:text-sm font-semibold text-blue-600 flex items-center gap-1.5 hover:text-blue-700 transition-colors bg-blue-50 px-3 py-1.5 rounded-lg"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  ルート案内
                </a>
                <a
                  href={shop.urls?.pc}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs sm:text-sm font-semibold text-orange-600 hover:text-orange-700 transition-colors pr-2"
                >
                  詳細を見る »
                </a>
              </div>
            </div>
          ))}
        </div>
      </main>
      
      {/* Footer credit as per Hot Pepper guidelines */}
      <footer className="mt-12 py-8 text-center text-xs text-gray-400 flex flex-col items-center justify-center gap-3 border-t border-gray-100">
        <a href="http://webservice.recruit.co.jp/" target="_blank" rel="noopener noreferrer" className="opacity-80 hover:opacity-100 transition-opacity">
          <img 
             src="http://webservice.recruit.co.jp/banner/hotpepper-s.gif" 
             alt="ホットペッパー Webサービス" 
             width="135"
             height="17"
             className="mx-auto block"
          />
        </a>
        <span className="font-medium">Powered by ホットペッパーグルメ Webサービス</span>
      </footer>
    </div>
  );
}
