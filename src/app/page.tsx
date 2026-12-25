"use client";
import { useState, useEffect } from "react";
import type { Post } from "@/app/_types/Post";
import PostSummary from "@/app/_components/PostSummary";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

// 自作API (GET /api/posts) のレスポンス型
type PostApiResponse = {
  id: string;
  title: string;
  content: string;
  coverImageURL: string;
  createdAt: string;
  updatedAt: string;
  categories: {
    category: {
      id: string;
      name: string;
    };
  }[];
};

const Page: React.FC = () => {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await fetch("/api/posts", {
          method: "GET",
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error("データの取得に失敗しました");
        }
        const data = (await response.json()) as PostApiResponse[];
        setPosts(
          data.map((rawPost) => ({
            id: rawPost.id,
            title: rawPost.title,
            content: rawPost.content,
            coverImage: {
              url: rawPost.coverImageURL,
              width: 1000,
              height: 1000,
            },
            createdAt: rawPost.createdAt,
            categories: rawPost.categories.map((c) => c.category),
          })),
        );
      } catch (e) {
        setFetchError(
          e instanceof Error ? e.message : "予期せぬエラーが発生しました",
        );
      }
    };
    fetchPosts();
  }, []);

  if (fetchError) {
    return (
      <div className="rounded-lg border border-red-800/80 bg-red-950/40 p-4 text-sm text-red-200 shadow-md">
        {fetchError}
      </div>
    );
  }

  if (!posts) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-red-400">
        <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
        <span className="font-mono tracking-widest">LOADING ARCHIVE...</span>
      </div>
    );
  }

  return (
    <main>
      <div className="mb-4 flex items-center justify-between border-b border-red-900/50 pb-2">
        <h1 className="text-2xl font-bold tracking-wider text-stone-100">
          Main
        </h1>
        <span className="font-mono text-xs tracking-widest text-amber-400/80">
          ENTRIES // {posts.length}
        </span>
      </div>
      <div className="space-y-4">
        {posts.map((post) => (
          <PostSummary key={post.id} post={post} />
        ))}
      </div>
    </main>
  );
};

export default Page;