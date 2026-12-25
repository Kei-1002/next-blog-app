"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import dayjs from "dayjs";
import DOMPurify from "isomorphic-dompurify";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner, faArrowLeft } from "@fortawesome/free-solid-svg-icons";

// 自作API (GET /api/posts/[id]) のレスポンス型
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

// 投稿記事の詳細表示 /posts/[id]
const Page: React.FC = () => {
  const [post, setPost] = useState<PostApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const { id } = useParams() as { id: string };

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await fetch(`/api/posts/${id}`, {
          method: "GET",
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error(
            `指定idの投稿の取得に失敗しました。(ステータス: ${response.status})`,
          );
        }
        const data = (await response.json()) as PostApiResponse;
        setPost(data);
      } catch (e) {
        setFetchError(
          e instanceof Error ? e.message : "予期せぬエラーが発生しました",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-red-400">
        <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
        <span className="font-mono tracking-widest">LOADING ARCHIVE...</span>
      </div>
    );
  }

  if (fetchError || !post) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-red-800/80 bg-red-950/40 p-4 text-sm text-red-200 shadow-md">
          {fetchError ?? "指定idの投稿の取得に失敗しました。"}
        </div>
        <Link
          href="/"
          className="inline-flex items-center rounded-md border border-red-800/60 bg-stone-900 px-4 py-2 text-sm font-medium text-red-300 transition hover:border-red-500 hover:bg-red-950/40"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="mr-2" />
          一覧へ戻る
        </Link>
      </div>
    );
  }

  const safeHTML = DOMPurify.sanitize(post.content, {
    ALLOWED_TAGS: ["p", "b", "strong", "i", "em", "u", "br", "ul", "ol", "li"],
  });

  const dtFmt = "YYYY.MM.DD";

  return (
    <main>
      <article className="space-y-5 rounded-xl border border-red-900/60 bg-gradient-to-br from-stone-900 via-neutral-900 to-red-950/30 p-6 shadow-xl">
        {/* メタ情報（投稿日・カテゴリ） */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-900/40 pb-3 text-xs">
          <div className="font-mono tracking-wider text-amber-400/90">
            {dayjs(post.createdAt).format(dtFmt)}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {post.categories.map(({ category }) => (
              <div
                key={category.id}
                className="rounded border border-red-700/70 bg-red-950/90 px-2.5 py-0.5 text-xs font-medium text-red-200"
              >
                {category.name}
              </div>
            ))}
          </div>
        </div>

        {/* 記事タイトル */}
        <h1 className="text-2xl font-bold tracking-wide text-stone-100">
          {post.title}
        </h1>

        {/* カバー画像 */}
        {post.coverImageURL && (
          <div className="overflow-hidden rounded-lg border border-red-900/50">
            <Image
              src={post.coverImageURL}
              alt={post.title}
              width={1000}
              height={600}
              priority
              className="h-auto w-full object-cover"
            />
          </div>
        )}

{/* 本文 */}
        <div
          className="space-y-3 pt-2 text-left leading-loose whitespace-pre-wrap break-words text-stone-200"
          dangerouslySetInnerHTML={{ __html: safeHTML }}
        />
        </article>

      {/* 一覧へ戻るボタン */}
      <div className="mt-6">
        <Link
          href="/"
          className="inline-flex items-center rounded-md border border-red-800/60 bg-stone-900 px-4 py-2 text-sm font-medium text-red-300 transition hover:border-red-500 hover:bg-red-950/40"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="mr-2" />
          一覧へ戻る
        </Link>
      </div>
    </main>
  );
};

export default Page;