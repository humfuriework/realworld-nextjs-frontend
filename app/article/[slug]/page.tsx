import { cookies } from "next/headers";
import { getApiBaseUrl } from "@/lib/api";
import ArticleView from "./article-view";

type Article = {
  title: string;
  slug: string;
  body: string;
  tagList: string[];
  createdAt: string;
  favoritesCount: number;
  favorited: boolean;
  author: {
    username: string;
    image: string | null;
    bio: string | null;
    following: boolean;
  };
};

type Comment = {
  id: number;
  createdAt: string;
  body: string;
  author: {
    username: string;
    image: string | null;
    bio?: string | null;
  };
};

type CurrentUser = {
  username: string;
};

async function fetchArticle(slug: string, token?: string | null) {
  const baseUrl = getApiBaseUrl();
  const headers: HeadersInit = token ? { Authorization: `Token ${token}` } : {};
  const response = await fetch(`${baseUrl}/api/articles/${slug}`, {
    headers,
    next: { revalidate: 0 },
  });

  if (!response.ok) {
    throw new Error("Failed to load article");
  }

  const data = (await response.json()) as { article: Article };
  return data.article;
}

async function fetchComments(slug: string, token?: string | null) {
  const baseUrl = getApiBaseUrl();
  const headers: HeadersInit = token ? { Authorization: `Token ${token}` } : {};
  const response = await fetch(`${baseUrl}/api/articles/${slug}/comments`, {
    headers,
    next: { revalidate: 0 },
  });

  if (!response.ok) {
    throw new Error("Failed to load comments");
  }

  const data = (await response.json()) as { comments: Comment[] };
  return data.comments;
}

async function fetchCurrentUser(token?: string | null) {
  if (!token) {
    return null;
  }

  const baseUrl = getApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/user`, {
    headers: { Authorization: `Token ${token}` },
    next: { revalidate: 0 },
  });

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as { user: CurrentUser };
  return data.user;
}

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const cookieStore = await cookies();
  const token = cookieStore.get("jwt")?.value ?? null;

  const [article, comments, currentUser] = await Promise.all([
    fetchArticle(slug, token),
    fetchComments(slug, token),
    fetchCurrentUser(token),
  ]);

  return (
    <ArticleView
      slug={slug}
      article={article}
      comments={comments}
      token={token}
      currentUsername={currentUser?.username ?? null}
    />
  );
}
