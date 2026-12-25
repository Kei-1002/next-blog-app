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
          className={cn(noirButtonClass, "px-4 py-1.5")}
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
                  className={cn(noirButtonClass, "px-3 py-1")}
                >
                  編集
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(post.id, post.title)}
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