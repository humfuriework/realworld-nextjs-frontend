import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import EditorForm from "../editor-form";
import { getApiBaseUrl } from "@/lib/api";

type ArticleResponse = {
  article: {
    title: string;
    description: string;
    body: string;
    tagList: string[];
    slug: string;
    author: {
      username: string;
    };
  };
};

async function fetchArticle(slug: string, token: string) {
  const baseUrl = getApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/articles/${slug}`, {
    headers: {
      Authorization: `Token ${token}`,
    },
    next: { revalidate: 0 },
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Failed to load article");
  }

  const data = (await response.json()) as ArticleResponse;
  return data.article;
}

export default async function EditorSlugPage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const cookieStore = await cookies();
  const token = cookieStore.get("jwt")?.value ?? null;

  if (!token) {
    redirect("/login");
  }

  const article = await fetchArticle(slug, token);

  if (!article) {
    notFound();
  }

  return (
    <EditorForm
      slug={slug}
      initialArticle={{
        title: article.title,
        description: article.description,
        body: article.body,
        tagList: article.tagList,
      }}
    />
  );
}
