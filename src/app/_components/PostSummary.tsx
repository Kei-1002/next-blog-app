"use client";
import Link from "next/link";
import dayjs from "dayjs";
import type { Post } from "@/app/_types/Post";

type Props = {
  post: Post;
};

const PostSummary: React.FC<Props> = (props) => {
  const { post } = props;
  const dtFmt = "YYYY.MM.DD";

  return (
    <div className="group rounded-lg border border-red-900/60 bg-gradient-to-br from-stone-900 via-neutral-900 to-red-950/40 p-5 shadow-lg shadow-black/50 transition-all duration-200 hover:border-red-500/80 hover:from-red-950/50 hover:to-stone-900">
      <div className="mb-2 flex items-center justify-between text-xs">
        <div className="font-mono tracking-wider text-amber-400/90">
          {dayjs(post.createdAt).format(dtFmt)}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {post.categories.map((category) => (
            <div
              key={category.id}
              className="rounded border border-red-700/70 bg-red-950/90 px-2.5 py-0.5 text-xs font-medium text-red-200"
            >
              {category.name}
            </div>
          ))}
        </div>
      </div>
      <Link href={`/posts/${post.id}`} className="block">
        <div className="mb-2 text-lg font-bold tracking-wide text-stone-100 transition-colors group-hover:text-red-400">
          {post.title}
        </div>
        <div
          className="line-clamp-3 text-sm leading-relaxed text-stone-300"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </Link>
    </div>
  );
};

export default PostSummary;