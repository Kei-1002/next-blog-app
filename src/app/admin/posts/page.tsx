"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import dayjs from "dayjs";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";

type PostApiResponse = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  categories: {
    category: {
      id: string;
      name: string;
    };
  }[];
};

const Page: React.FC = () => {
  const [posts, setPosts] = useState<PostApiResponse[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);

  const fetchPosts = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/posts", { cache: "no-store" });
      if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
      const data = (await res.json()) as PostApiResponse[];
      setPosts(data);
      setFetchErrorMsg(null);
    } catch (error) {
      setPosts(null);
      setFetchErrorMsg(
        error instanceof Error
          ? `投稿記事の取得に失敗しました\n${error.message}`
          : "予期せぬエラーが発生しました"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`投稿記事「${title}」を本当に削除しますか？`)) return;
    try {
      const res = await fetch(`/api/admin/posts/${id}`, {
        method: "DELETE",
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
      await fetchPosts();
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

  if (!posts) {
    return <div className="text-red-500">{fetchErrorMsg}</div>;
  }

  return (
    <main>
      <div className="mb-4 flex items-center justify-between">
        <div className="text-2xl font-bold">投稿記事の管理</div>
        <Link
          href="/admin/posts/new"
          className="rounded-md bg-indigo-500 px-4 py-1.5 text-sm font-bold text-white hover:bg-indigo-600"
        >
          新規作成
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="text-gray-500">
          （投稿記事は1件も作成されていません）
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <div
              key={post.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-300 px-4 py-3"
            >
              <div className="space-y-1">
                <Link
                  href={`/admin/posts/${post.id}`}
                  className="text-lg font-bold hover:underline"
                >
                  {post.title}
                </Link>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span>{dayjs(post.createdAt).format("YYYY/MM/DD")}</span>
                  {post.categories.map(({ category }) => (
                    <span
                      key={category.id}
                      className="rounded border border-slate-400 px-1.5 py-0.5"
                    >
                      {category.name}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex space-x-2">
                <Link
                  href={`/admin/posts/${post.id}`}
                  className={cn(
                    "rounded-md px-3 py-1 text-sm font-bold",
                    "bg-indigo-500 text-white hover:bg-indigo-600"
                  )}
                >
                  編集
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(post.id, post.title)}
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