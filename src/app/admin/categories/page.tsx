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
          className="rounded-md bg-indigo-500 px-4 py-1.5 text-sm font-bold text-white hover:bg-indigo-600"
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
                  className={cn(
                    "rounded-md px-3 py-1 text-sm font-bold",
                    "bg-indigo-500 text-white hover:bg-indigo-600"
                  )}
                >
                  編集
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(category.id, category.name)}
                  className={cn(
                    "rounded-md px-3 py-1 text-sm font-bold",
                    "bg-red-500 text-white hover:bg-red-600"
                  )}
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