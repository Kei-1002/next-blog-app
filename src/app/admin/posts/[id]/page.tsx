"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";

type CategoryApiResponse = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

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

type SelectableCategory = {
  id: string;
  name: string;
  isSelect: boolean;
};

// ル・ノワール（黒と金：記事を更新）
const noirButtonClass =
  "inline-flex items-center justify-center rounded-md border-2 border-amber-500/80 " +
  "bg-gradient-to-b from-zinc-800 via-neutral-900 to-black text-sm font-bold " +
  "tracking-wider text-amber-200 shadow-[0_0_8px_rgba(245,158,11,0.3),inset_0_0_6px_rgba(245,158,11,0.2)] " +
  "transition-all duration-200 " +
  "hover:border-amber-400 hover:text-amber-100 hover:shadow-[0_0_14px_rgba(251,191,36,0.55),inset_0_0_8px_rgba(251,191,36,0.3)] " +
  "active:scale-95 disabled:cursor-not-allowed disabled:opacity-50";

// ル・ルージュ（赤と金：削除）
const rougeButtonClass =
  "inline-flex items-center justify-center rounded-md border-2 border-amber-500/80 " +
  "bg-gradient-to-b from-red-800 via-red-900 to-red-950 text-sm font-bold " +
  "tracking-wider text-amber-200 shadow-[0_0_8px_rgba(220,38,38,0.35),inset_0_0_6px_rgba(245,158,11,0.2)] " +
  "transition-all duration-200 " +
  "hover:border-amber-400 hover:from-red-700 hover:via-red-800 hover:to-red-900 hover:text-amber-100 " +
  "hover:shadow-[0_0_14px_rgba(251,191,36,0.45),inset_0_0_8px_rgba(251,191,36,0.3)] " +
  "active:scale-95 disabled:cursor-not-allowed disabled:opacity-50";

const Page: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCoverImageURL, setNewCoverImageURL] = useState("");
  const [checkableCategories, setCheckableCategories] = useState<
    SelectableCategory[] | null
  >(null);

  const { id } = useParams() as { id: string };
  const router = useRouter();

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [postRes, catRes] = await Promise.all([
          fetch(`/api/posts/${id}`, { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
        ]);

        if (!postRes.ok) {
          throw new Error(
            `投稿記事の取得に失敗しました (${postRes.status}: ${postRes.statusText})`
          );
        }
        if (!catRes.ok) {
          throw new Error(
            `カテゴリ一覧の取得に失敗しました (${catRes.status}: ${catRes.statusText})`
          );
        }

        const postData = (await postRes.json()) as PostApiResponse;
        const categoriesData = (await catRes.json()) as CategoryApiResponse[];

        setNewTitle(postData.title);
        setNewContent(postData.content);
        setNewCoverImageURL(postData.coverImageURL);

        const selectedIds = new Set(
          postData.categories.map((c) => c.category.id)
        );
        setCheckableCategories(
          categoriesData.map((c) => ({
            id: c.id,
            name: c.name,
            isSelect: selectedIds.has(c.id),
          }))
        );
      } catch (error) {
        const errorMsg =
          error instanceof Error
            ? error.message
            : `予期せぬエラーが発生しました ${error}`;
        console.error(errorMsg);
        setFetchErrorMsg(errorMsg);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();
  }, [id]);

  const switchCategoryState = (categoryId: string) => {
    if (!checkableCategories) return;
    setCheckableCategories(
      checkableCategories.map((c) =>
        c.id === categoryId ? { ...c, isSelect: !c.isSelect } : c
      )
    );
  };

  // 投稿記事の更新 (PUT)
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const requestBody = {
        title: newTitle,
        content: newContent,
        coverImageURL: newCoverImageURL,
        categoryIds: checkableCategories
          ? checkableCategories.filter((c) => c.isSelect).map((c) => c.id)
          : [],
      };
      const res = await fetch(`/api/admin/posts/${id}`, {
        method: "PUT",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
      if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);

      router.push(`/posts/${id}`);
    } catch (error) {
      const errorMsg =
        error instanceof Error
          ? `投稿記事の更新に失敗しました\n${error.message}`
          : `予期せぬエラーが発生しました\n${error}`;
      console.error(errorMsg);
      window.alert(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // 投稿記事の削除 (DELETE)
  const handleDelete = async () => {
    if (!window.confirm(`投稿記事「${newTitle}」を本当に削除しますか？`)) {
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/posts/${id}`, {
        method: "DELETE",
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);

      router.push("/admin/posts");
    } catch (error) {
      const errorMsg =
        error instanceof Error
          ? `投稿記事の削除に失敗しました\n${error.message}`
          : `予期せぬエラーが発生しました\n${error}`;
      console.error(errorMsg);
      window.alert(errorMsg);
    } finally {
      setIsSubmitting(false);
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

  if (fetchErrorMsg || !checkableCategories) {
    return <div className="text-red-500">{fetchErrorMsg}</div>;
  }

  return (
    <main>
      <div className="mb-4 text-2xl font-bold">投稿記事の編集・削除</div>

      {isSubmitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="flex items-center rounded-lg bg-white px-8 py-4 shadow-lg">
            <FontAwesomeIcon
              icon={faSpinner}
              className="mr-2 animate-spin text-gray-500"
            />
            <div className="text-gray-500">処理中...</div>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className={cn("space-y-4", isSubmitting && "opacity-50")}
      >
        <div className="space-y-1">
          <label htmlFor="title" className="block font-bold">
            タイトル
          </label>
          <input
            type="text"
            id="title"
            name="title"
            className="w-full rounded-md border-2 px-2 py-1"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="タイトルを記入してください"
            required
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="content" className="block font-bold">
            本文
          </label>
          <textarea
            id="content"
            name="content"
            className="h-48 w-full rounded-md border-2 px-2 py-1"
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="本文を記入してください"
            required
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="coverImageURL" className="block font-bold">
            カバーイメージ (URL)
          </label>
          <input
            type="url"
            id="coverImageURL"
            name="coverImageURL"
            className="w-full rounded-md border-2 px-2 py-1"
            value={newCoverImageURL}
            onChange={(e) => setNewCoverImageURL(e.target.value)}
            placeholder="カバーイメージのURLを記入してください"
            required
          />
        </div>

        <div className="space-y-1">
          <div className="font-bold">タグ</div>
          <div className="flex flex-wrap gap-x-3.5">
            {checkableCategories.length > 0 ? (
              checkableCategories.map((c) => (
                <label key={c.id} className="flex space-x-1">
                  <input
                    id={c.id}
                    type="checkbox"
                    checked={c.isSelect}
                    className="mt-0.5 cursor-pointer"
                    onChange={() => switchCategoryState(c.id)}
                  />
                  <span className="cursor-pointer">{c.name}</span>
                </label>
              ))
            ) : (
              <div>選択可能なカテゴリが存在しません。</div>
            )}
          </div>
        </div>

        <div className="flex justify-end space-x-2">
          <button
            type="submit"
            className={cn(noirButtonClass, "px-5 py-1.5")}
            disabled={isSubmitting}
          >
            記事を更新
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className={cn(rougeButtonClass, "px-5 py-1.5")}
            disabled={isSubmitting}
          >
            削除
          </button>
        </div>
      </form>
    </main>
  );
};

export default Page;