"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";

const Page: React.FC = () => {
  const endpoint = "https://zipcloud.ibsnet.co.jp/api/search";
  const { code } = useParams() as { code: string };
  const [response, setResponse] = useState<string>("APIからデータを取得中...");

  useEffect(() => {
    const fetchAddressFromZipCode = async () => {
      const requestUrl = `${endpoint}?zipcode=${code}`;
      const response = await fetch(requestUrl, {
        method: "GET",
        cache: "no-store",
      });
      console.log("ウェブAPIからデータを取得しました");

      const parsedData = await response.json();
      setResponse(JSON.stringify(parsedData, null, 2));
    };

    fetchAddressFromZipCode();
  }, [code]);

  return (
    <main className="space-y-6">
      {/* ヘッダー部：鳥籠の灯火とパッチワークの縫い目をイメージ */}
      <div className="relative overflow-hidden rounded-xl border-2 border-dashed border-amber-500/50 bg-gradient-to-r from-stone-900 via-purple-950/50 to-teal-950/50 p-5 shadow-lg shadow-amber-950/30">
        {/* 上部のパッチワーク風カラーバー */}
        <div className="mb-3 flex h-1.5 w-full overflow-hidden rounded-full">
          <div className="w-1/5 bg-amber-400" />
          <div className="w-1/5 bg-purple-500" />
          <div className="w-1/5 bg-emerald-500" />
          <div className="w-1/5 bg-pink-500" />
          <div className="w-1/5 bg-lime-600" />
        </div>

        <div className="mb-1 flex items-center justify-between text-xs font-mono">
          <span className="rounded border border-amber-400/50 bg-amber-950/80 px-2 py-0.5 text-amber-300">
            3F FLOOR MANAGER // 配送先照会
          </span>
          <span className="text-teal-300/80">STATUS: ACTIVE</span>
        </div>

        <h1 className="mt-2 text-2xl font-bold tracking-wider text-stone-100">
          郵便番号{" "}
          <span className="font-mono text-amber-400 underline decoration-dashed decoration-amber-500/60 underline-offset-4">
            {code}
          </span>{" "}
          の検索
        </h1>
      </div>

      {/* 実行結果エリア：継ぎ接ぎの布地＋漆黒のコード領域 */}
      <div className="space-y-3 rounded-xl border border-purple-700/50 bg-stone-900/90 p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-dashed border-stone-700 pb-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-purple-300">
            <span className="inline-block h-2.5 w-2.5 rotate-45 bg-amber-400" />
            <span>実行結果（ARCHIVE DATA）</span>
          </div>
          <div className="flex gap-1.5 text-[10px] font-mono">
            <span className="rounded border border-emerald-500/40 bg-emerald-950/60 px-2 py-0.5 text-emerald-300">
              JSON
            </span>
            <span className="rounded border border-pink-500/40 bg-pink-950/60 px-2 py-0.5 text-pink-300">
              PATCHWORK
            </span>
          </div>
        </div>

        {/* 暗色背景＋明るい文字でくっきり表示 */}
        <pre className="overflow-x-auto rounded-lg border-2 border-dashed border-teal-700/60 bg-neutral-950 p-4 font-mono text-sm leading-relaxed text-emerald-300 shadow-inner">
          {response}
        </pre>
      </div>
    </main>
  );
};

export default Page;