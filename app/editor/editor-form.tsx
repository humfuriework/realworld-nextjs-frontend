"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAuth } from "../providers/auth-provider";

type EditorFormProps = {
  initialArticle?: {
    title: string;
    description: string;
    body: string;
    tagList: string[];
  };
  slug?: string;
};

function parseErrors(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "data" in error &&
    typeof (error as { data?: unknown }).data === "object"
  ) {
    const data = (error as { data?: { errors?: Record<string, string | string[]> } }).data;
    const errors = data?.errors;
    if (errors) {
      const list = Object.entries(errors).flatMap(([field, raw]) => {
        const messages = Array.isArray(raw) ? raw : [raw];
        return messages.map((message) => `${field} ${message}`.trim());
      });
      if (list.length) {
        return list;
      }
    }
  }
  return ["Unable to save article. Please try again."];
}

export default function EditorForm({ initialArticle, slug }: EditorFormProps) {
  const router = useRouter();
  const { token } = useAuth();
  const isEditing = Boolean(slug);

  const [title, setTitle] = useState(initialArticle?.title ?? "");
  const [description, setDescription] = useState(initialArticle?.description ?? "");
  const [body, setBody] = useState(initialArticle?.body ?? "");
  const [tagInput, setTagInput] = useState("");
  const [tagList, setTagList] = useState<string[]>(initialArticle?.tagList ?? []);
  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrors([]);

    try {
      const endpoint = isEditing ? `/api/articles/${slug}` : "/api/articles";
      const method = isEditing ? "PUT" : "POST";
      const data = await apiFetch<{ article: { slug: string } }>(endpoint, {
        method,
        requiresAuth: true,
        token,
        body: JSON.stringify({
          article: {
            title,
            description,
            body,
            tagList,
          },
        }),
      });

      router.push(`/article/${data.article.slug}`);
    } catch (error) {
      setErrors(parseErrors(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const addTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tagList.includes(trimmed)) {
      setTagList([...tagList, trimmed]);
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setTagList(tagList.filter((item) => item !== tag));
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8 rounded-2xl border border-zinc-200 bg-white p-10 shadow-sm">
      <h1 className="text-center text-3xl font-semibold">{isEditing ? "Edit Article" : "New Article"}</h1>
      {errors.length > 0 && (
        <ul className="list-disc space-y-2 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
      <form className="space-y-6" onSubmit={onSubmit}>
        <label className="block space-y-2 text-sm font-medium text-zinc-700">
          <span>Article Title</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            type="text"
            placeholder="Article Title"
            className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            required
          />
        </label>
        <label className="block space-y-2 text-sm font-medium text-zinc-700">
          <span>What's this article about?</span>
          <input
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            type="text"
            placeholder="What's this article about?"
            className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            required
          />
        </label>
        <label className="block space-y-2 text-sm font-medium text-zinc-700">
          <span>Write your article (in markdown)</span>
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={10}
            placeholder="Write your article (in markdown)"
            className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            required
          />
        </label>
        <div className="space-y-3">
          <label className="block space-y-2 text-sm font-medium text-zinc-700">
            <span>Enter tags</span>
            <div className="flex gap-2">
              <input
                value={tagInput}
                onChange={(event) => setTagInput(event.target.value)}
                type="text"
                placeholder="Enter tags"
                className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
              />
              <button
                type="button"
                onClick={addTag}
                className="rounded-xl border border-emerald-200 px-4 py-3 text-sm font-semibold text-emerald-600 transition hover:bg-emerald-50"
              >
                Add
              </button>
            </div>
          </label>
          <div className="flex flex-wrap gap-2">
            {tagList.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => removeTag(tag)}
                className="flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-100 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-zinc-500"
              >
                {tag} ×
              </button>
            ))}
          </div>
        </div>
        <button
          type="submit"
          className="ml-auto flex items-center justify-center rounded-xl bg-emerald-500 px-6 py-3 text-base font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-60"
          disabled={isSubmitting}
        >
          {isSubmitting ? (isEditing ? "Updating..." : "Publishing...") : isEditing ? "Update Article" : "Publish Article"}
        </button>
      </form>
    </div>
  );
}
