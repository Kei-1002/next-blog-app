"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";

type CategoryApiResponse = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

// ル・ノワール（黒と金：新規作成・編集用）
const noirButtonClass =
  "inline-flex items-center justify-center rounded-md border-2 border-amber-500/80 " +
  "bg-gradient-to-b from-zinc-800 via-neutral-900 to-black text-sm font-bold " +
  "tracking-wider text-amber-200 shadow-[0_0_8px_rgba(245,158,11,0.3),inset_0_0_6px_rgba(245,158,11,0.2)] " +
  "transition-all duration-200 " +
  "hover:border-amber-400 hover:text-amber-100 hover:shadow-[0_0_14px_rgba(251,191,36,0.55),inset_0_0_8px_rgba(251,191,36,0.3)] " +
  "active:scale-95";

// ル・ルージュ（赤と金：削除用）
const rougeButtonClass =
  "inline-flex items-center justify-center rounded-md border-2 border-amber-500/80 " +
  "bg-gradient-to-b from-red-800 via-red-900 to-red-950 text-sm font-bold " +
  "tracking-wider text-amber-200 shadow-[0_0_8px_rgba(220,38,38,0.35),inset_0_0_6px_rgba(245,158,11,0.2)] " +
  "transition-all duration-200 " +
  "hover:border-amber-400 hover:from-red-700 hover:via-red-800 hover:to-red-900 hover:text-amber-100 " +
  "hover:shadow-[0_0_14px_rgba(251,191,36,0.45),inset_0_0_8px_rgba(251,191,36,0.3)] " +
  "active:scale-95";

const Page: React.FC = () => {
  const [categories, setCategories] = useState<CategoryApiResponse[] | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/categories", { cache: "no-store" });
      if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
      const data = (await res.json()) as CategoryApiResponse[];
      setCategories(data);
      setFetchErrorMsg(null);
    } catch (error) {
      setCategories(null);
      setFetchErrorMsg(
        error instanceof Error
          ? `カテゴリの取得に失敗しました\n${error.message}`
          : "予期せぬエラーが発生しました"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`カテゴリ「${name}」を本当に削除しますか？`)) return;
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
      await fetchCategories();
    } catch (error) {
      window.alert(
        error instanceof Error
          ? `削除に失敗しました\n${error.message}`
          : "予期せぬエラーが発生しました"
      );
    }
  };

  if (isLoading) {
    return (
      <div className="text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  if (!categories) {
    return <div className="text-red-500">{fetchErrorMsg}</div>;
  }

  return (
    <main>
      <div className="mb-4 flex items-center justify-between">
        <div className="text-2xl font-bold">カテゴリの管理</div>
        <Link
          href="/admin/categories/new"
          className={cn(noirButtonClass, "px-4 py-1.5")}
        >
          新規作成
        </Link>
      </div>

      {categories.length === 0 ? (
        <div className="text-gray-500">
          （カテゴリは1個も作成されていません）
        </div>
      ) : (
        <div className="space-y-2">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex items-center justify-between rounded-md border border-slate-300 px-4 py-2"
            >
              <Link
                href={`/admin/categories/${category.id}`}
                className="font-bold hover:underline"
              >
                {category.name}
              </Link>
              <div className="flex space-x-2">
                <Link
                  href={`/admin/categories/${category.id}`}
                  className={cn(noirButtonClass, "px-3 py-1")}
                >
                  編集
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(category.id, category.name)}
                  className={cn(rougeButtonClass, "px-3 py-1")}
                >
                  削除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default Page;