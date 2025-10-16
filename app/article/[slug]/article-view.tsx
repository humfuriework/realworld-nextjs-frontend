"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { apiFetch } from "@/lib/api";

type ArticleAuthor = {
  username: string;
  image: string | null;
  bio: string | null;
  following: boolean;
};

type ArticleData = {
  title: string;
  slug: string;
  body: string;
  tagList: string[];
  createdAt: string;
  favoritesCount: number;
  favorited: boolean;
  author: ArticleAuthor;
};

type CommentData = {
  id: number;
  createdAt: string;
  body: string;
  author: {
    username: string;
    image: string | null;
    bio?: string | null;
  };
};

type ArticleViewProps = {
  slug: string;
  article: ArticleData;
  comments: CommentData[];
  token: string | null;
  currentUsername: string | null;
};

const defaultAvatar = "https://static.productionready.io/images/smiley-cyrus.jpg";

function formatDate(value: string) {
  const date = new Date(value);
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });
}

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
  return ["Something went wrong. Please try again."];
}

export default function ArticleView({ slug, article, comments, token, currentUsername }: ArticleViewProps) {
  const router = useRouter();
  const [articleState, setArticleState] = useState(article);
  const [commentsState, setCommentsState] = useState(comments);
  const [commentBody, setCommentBody] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [isPostingComment, setIsPostingComment] = useState(false);
  const [isUpdatingFavorite, setIsUpdatingFavorite] = useState(false);
  const [isUpdatingFollow, setIsUpdatingFollow] = useState(false);
  const [isDeletingArticle, setIsDeletingArticle] = useState(false);
  const [deletingCommentId, setDeletingCommentId] = useState<number | null>(null);

  const isOwner = currentUsername === articleState.author.username;
  const authorImage = articleState.author.image || defaultAvatar;

  const requireAuth = () => {
    if (!token) {
      router.push("/login");
      return false;
    }
    return true;
  };

  const handleToggleFollow = async () => {
    if (!requireAuth()) {
      return;
    }
    setIsUpdatingFollow(true);
    setErrors([]);
    try {
      const method = articleState.author.following ? "DELETE" : "POST";
      const data = await apiFetch<{ profile: ArticleAuthor }>(
        `/api/profiles/${articleState.author.username}/follow`,
        {
          method,
          requiresAuth: true,
          token,
        }
      );
      setArticleState((prev) => ({
        ...prev,
        author: {
          ...prev.author,
          following: data.profile.following,
        },
      }));
    } catch (error) {
      setErrors(parseErrors(error));
    } finally {
      setIsUpdatingFollow(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!requireAuth()) {
      return;
    }
    setIsUpdatingFavorite(true);
    setErrors([]);
    try {
      const method = articleState.favorited ? "DELETE" : "POST";
      const data = await apiFetch<{ article: ArticleData }>(
        `/api/articles/${slug}/favorite`,
        {
          method,
          requiresAuth: true,
          token,
        }
      );
      setArticleState((prev) => ({
        ...prev,
        favorited: data.article.favorited,
        favoritesCount: data.article.favoritesCount,
      }));
    } catch (error) {
      setErrors(parseErrors(error));
    } finally {
      setIsUpdatingFavorite(false);
    }
  };

  const handleDeleteArticle = async () => {
    if (!requireAuth()) {
      return;
    }
    const confirmed = window.confirm("Are you sure you want to delete this article?");
    if (!confirmed) {
      return;
    }
    setIsDeletingArticle(true);
    setErrors([]);
    try {
      await apiFetch<null>(`/api/articles/${slug}`, {
        method: "DELETE",
        requiresAuth: true,
        token,
      });
      router.push("/");
    } catch (error) {
      setErrors(parseErrors(error));
      setIsDeletingArticle(false);
    }
  };

  const handleSubmitComment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!requireAuth()) {
      return;
    }
    if (!commentBody.trim()) {
      return;
    }
    setIsPostingComment(true);
    setErrors([]);
    try {
      const data = await apiFetch<{ comment: CommentData }>(
        `/api/articles/${slug}/comments`,
        {
          method: "POST",
          requiresAuth: true,
          token,
          body: JSON.stringify({
            comment: {
              body: commentBody.trim(),
            },
          }),
        }
      );
      setCommentsState((prev) => [data.comment, ...prev]);
      setCommentBody("");
    } catch (error) {
      setErrors(parseErrors(error));
    } finally {
      setIsPostingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    if (!requireAuth()) {
      return;
    }
    setDeletingCommentId(commentId);
    setErrors([]);
    try {
      await apiFetch<null>(`/api/articles/${slug}/comments/${commentId}`, {
        method: "DELETE",
        requiresAuth: true,
        token,
      });
      setCommentsState((prev) => prev.filter((comment) => comment.id !== commentId));
    } catch (error) {
      setErrors(parseErrors(error));
    } finally {
      setDeletingCommentId(null);
    }
  };

  return (
    <div className="space-y-12">
      <section className="rounded-3xl bg-emerald-500 px-6 py-16 text-white shadow-lg">
        <div className="mx-auto flex max-w-4xl flex-col gap-6">
          <h1 className="text-4xl font-semibold leading-tight">{articleState.title}</h1>
          <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
            <div className="flex items-center gap-3">
              <Link href={`/profile/${articleState.author.username}`} className="h-10 w-10 overflow-hidden rounded-full border border-white/60">
                <img src={authorImage} alt={articleState.author.username} className="h-full w-full object-cover" />
              </Link>
              <div>
                <Link href={`/profile/${articleState.author.username}`} className="font-semibold text-white hover:underline">
                  {articleState.author.username}
                </Link>
                <p className="text-emerald-200">{formatDate(articleState.createdAt)}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {!isOwner && (
                <button
                  onClick={handleToggleFollow}
                  className="rounded-full border border-white/60 px-5 py-2 font-medium text-white transition hover:bg-white/10 disabled:opacity-60"
                  disabled={isUpdatingFollow}
                >
                  {articleState.author.following ? "✓ Following" : `+ Follow ${articleState.author.username}`}
                </button>
              )}
              <button
                onClick={handleToggleFavorite}
                className="rounded-full border border-white/60 px-5 py-2 font-medium text-white transition hover:bg-white/10 disabled:opacity-60"
                disabled={isUpdatingFavorite}
              >
                {`${articleState.favorited ? "♥" : "♡"} Favorite Post (${articleState.favoritesCount})`}
              </button>
              {isOwner && (
                <>
                  <button
                    onClick={() => router.push(`/editor/${slug}`)}
                    className="rounded-full border border-white/60 px-5 py-2 font-medium text-white transition hover:bg-white/10"
                  >
                    ✏ Edit Article
                  </button>
                  <button
                    onClick={handleDeleteArticle}
                    className="rounded-full border border-white/60 px-5 py-2 font-medium text-white transition hover:bg-white/10 disabled:opacity-60"
                    disabled={isDeletingArticle}
                  >
                    🗑 Delete Article
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <article className="mx-auto flex max-w-4xl flex-col gap-8">
        <div className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-10 shadow-sm text-lg leading-relaxed text-zinc-700">
          <ReactMarkdown className="prose max-w-none prose-headings:font-semibold prose-strong:text-zinc-800">
            {articleState.body}
          </ReactMarkdown>
          <ul className="flex flex-wrap gap-2 pt-4">
            {articleState.tagList.map((tag) => (
              <li key={tag} className="rounded-full border border-zinc-200 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-zinc-400">
                {tag}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm text-sm text-zinc-600">
          <div className="flex items-center gap-3">
            <Link href={`/profile/${articleState.author.username}`} className="h-10 w-10 overflow-hidden rounded-full border border-zinc-200">
              <img src={authorImage} alt={articleState.author.username} className="h-full w-full object-cover" />
            </Link>
            <div>
              <Link href={`/profile/${articleState.author.username}`} className="text-sm font-semibold text-emerald-600 hover:underline">
                {articleState.author.username}
              </Link>
              <p className="text-xs text-zinc-400">{formatDate(articleState.createdAt)}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {!isOwner && (
              <button
                onClick={handleToggleFollow}
                className="rounded-full border border-zinc-200 px-5 py-2 font-medium text-zinc-600 transition hover:border-emerald-200 hover:text-emerald-500 disabled:opacity-60"
                disabled={isUpdatingFollow}
              >
                {articleState.author.following ? "✓ Following" : `+ Follow ${articleState.author.username}`}
              </button>
            )}
            <button
              onClick={handleToggleFavorite}
              className="rounded-full border border-emerald-200 px-5 py-2 font-medium text-emerald-500 transition hover:bg-emerald-50 disabled:opacity-60"
              disabled={isUpdatingFavorite}
            >
              {`${articleState.favorited ? "♥" : "♡"} Favorite Article (${articleState.favoritesCount})`}
            </button>
            {isOwner && (
              <>
                <button
                  onClick={() => router.push(`/editor/${slug}`)}
                  className="rounded-full border border-zinc-200 px-5 py-2 font-medium text-zinc-600 transition hover:border-emerald-200 hover:text-emerald-500"
                >
                  ✏ Edit Article
                </button>
                <button
                  onClick={handleDeleteArticle}
                  className="rounded-full border border-red-200 px-5 py-2 font-medium text-red-500 transition hover:bg-red-50 disabled:opacity-60"
                  disabled={isDeletingArticle}
                >
                  🗑 Delete Article
                </button>
              </>
            )}
          </div>
        </div>
      </article>

      <section className="mx-auto flex max-w-3xl flex-col gap-6">
        {errors.length > 0 && (
          <ul className="list-disc space-y-2 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        )}
        <form className="rounded-2xl border border-zinc-200 bg-white shadow-sm" onSubmit={handleSubmitComment}>
          <textarea
            value={commentBody}
            onChange={(event) => setCommentBody(event.target.value)}
            className="w-full rounded-t-2xl border-0 border-b border-zinc-200 px-6 py-5 text-base text-zinc-700 focus:outline-none focus:ring-0 disabled:opacity-60"
            rows={4}
            placeholder={token ? "Write a comment..." : "Sign in to comment"}
            disabled={!token || isPostingComment}
          />
          <div className="flex items-center justify-between gap-4 rounded-b-2xl bg-zinc-50 px-6 py-4">
            <div className="flex items-center gap-3">
              <img
                src={token ? authorImage : defaultAvatar}
                alt={currentUsername ?? "Guest"}
                className="h-9 w-9 rounded-full border border-zinc-200 object-cover"
              />
              <span className="text-sm text-zinc-500">
                {token ? `Signed in as ${currentUsername}` : "Sign in to comment"}
              </span>
            </div>
            <button
              type="submit"
              className="rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-60"
              disabled={!token || isPostingComment}
            >
              {isPostingComment ? "Posting..." : "Post Comment"}
            </button>
          </div>
        </form>

        <div className="space-y-4">
          {commentsState.map((comment) => (
            <article key={comment.id} className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
              <div className="space-y-4 px-6 py-5 text-sm text-zinc-600">
                <p>{comment.body}</p>
              </div>
              <div className="flex items-center justify-between gap-4 rounded-b-2xl border-t border-zinc-200 bg-zinc-50 px-6 py-4 text-sm text-zinc-500">
                <div className="flex items-center gap-3">
                  <Link href={`/profile/${comment.author.username}`} className="h-8 w-8 overflow-hidden rounded-full border border-zinc-200">
                    <img
                      src={comment.author.image || defaultAvatar}
                      alt={comment.author.username}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="flex items-center gap-2">
                    <Link href={`/profile/${comment.author.username}`} className="font-semibold text-emerald-600 hover:underline">
                      {comment.author.username}
                    </Link>
                    <span className="text-xs text-zinc-400">{formatDate(comment.createdAt)}</span>
                  </div>
                </div>
                {currentUsername === comment.author.username && (
                  <button
                    onClick={() => handleDeleteComment(comment.id)}
                    className="text-xs text-zinc-400 transition hover:text-red-500 disabled:opacity-60"
                    disabled={deletingCommentId === comment.id}
                  >
                    {deletingCommentId === comment.id ? "Deleting..." : "🗑"}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
