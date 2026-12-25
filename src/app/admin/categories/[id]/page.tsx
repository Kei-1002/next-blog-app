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

// ル・ノワール（黒と金：カテゴリを更新）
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

  const [currentCategoryName, setCurrentCategoryName] = useState<string>("");
  const [newCategoryName, setNewCategoryName] = useState<string>("");
  const [newCategoryNameError, setNewCategoryNameError] = useState<string>("");

  const { id } = useParams() as { id: string };
  const router = useRouter();

  // カテゴリの初期データ取得
  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const res = await fetch("/api/categories", { cache: "no-store" });
        if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
        const categories = (await res.json()) as CategoryApiResponse[];
        const target = categories.find((c) => c.id === id);

        if (!target) {
          throw new Error(`指定されたID（${id}）のカテゴリが見つかりません。`);
        }

        setCurrentCategoryName(target.name);
        setNewCategoryName(target.name);
      } catch (error) {
        const errorMsg =
          error instanceof Error
            ? `カテゴリの取得に失敗しました\n${error.message}`
            : `予期せぬエラーが発生しました\n${error}`;
        console.error(errorMsg);
        setFetchErrorMsg(errorMsg);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategory();
  }, [id]);

  // 簡易バリデーション
  const isValidCategoryName = (name: string): string => {
    if (name.trim().length < 2 || name.trim().length > 16) {
      return "2文字以上16文字以内で入力してください。";
    }
    return "";
  };

  const updateNewCategoryName = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewCategoryName(e.target.value);
    setNewCategoryNameError(isValidCategoryName(e.target.value));
  };

  // カテゴリの更新 (PUT)
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const error = isValidCategoryName(newCategoryName);
    if (error) {
      setNewCategoryNameError(error);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "PUT",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCategoryName.trim() }),
      });

      if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);

      router.push("/admin/categories");
    } catch (error) {
      const errorMsg =
        error instanceof Error
          ? `カテゴリの更新に失敗しました\n${error.message}`
          : `予期せぬエラーが発生しました\n${error}`;
      console.error(errorMsg);
      window.alert(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // カテゴリの削除 (DELETE)
  const handleDelete = async () => {
    if (
      !window.confirm(
        `カテゴリ「${currentCategoryName}」を本当に削除しますか？`
      )
    ) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
        cache: "no-store",
      });

      if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);

      router.push("/admin/categories");
    } catch (error) {
      const errorMsg =
        error instanceof Error
          ? `カテゴリの削除に失敗しました\n${error.message}`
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

  if (fetchErrorMsg) {
    return <div className="text-red-500">{fetchErrorMsg}</div>;
  }

  return (
    <main>
      <div className="mb-4 text-2xl font-bold">カテゴリの編集・削除</div>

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
          <label htmlFor="name" className="block font-bold">
            名前
          </label>
          <input
            type="text"
            id="name"
            name="name"
            className="w-full rounded-md border-2 px-2 py-1"
            value={newCategoryName}
            onChange={updateNewCategoryName}
            placeholder="新しいカテゴリの名前を記入してください"
            required
          />
          {newCategoryNameError && (
            <div className="text-sm text-red-500">{newCategoryNameError}</div>
          )}
        </div>

        <div className="flex justify-end space-x-2">
          <button
            type="submit"
            className={cn(noirButtonClass, "px-5 py-1.5")}
            disabled={isSubmitting || newCategoryNameError !== ""}
          >
            カテゴリを更新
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