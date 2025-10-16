import Link from "next/link";
import { cookies } from "next/headers";
import { getApiBaseUrl } from "@/lib/api";

type Article = {
  slug: string;
  title: string;
  description: string;
  body: string;
  tagList: string[];
  createdAt: string;
  favoritesCount: number;
  favorited: boolean;
  author: {
    username: string;
    bio: string | null;
    image: string | null;
    following: boolean;
  };
};

type ArticlesResponse = {
  articles: Article[];
  articlesCount: number;
};

type TagsResponse = {
  tags: string[];
};

type HomeSearchParams = {
  tag?: string | string[];
  offset?: string | string[];
  page?: string | string[];
  feed?: string | string[];
};

const DEFAULT_LIMIT = 10;

async function fetchArticles(params: { tag?: string; offset?: number; feed?: boolean; token?: string | null } = {}) {
  const baseUrl = getApiBaseUrl();
  const searchParams = new URLSearchParams({ limit: DEFAULT_LIMIT.toString() });

  if (params.tag) {
    searchParams.set("tag", params.tag);
  }

  if (typeof params.offset === "number") {
    searchParams.set("offset", params.offset.toString());
  }

  const query = searchParams.toString();
  const headers: HeadersInit = params.token ? { Authorization: `Token ${params.token}` } : {};
  const endpoint = params.feed ? "/api/articles/feed" : "/api/articles";

  const response = await fetch(`${baseUrl}${endpoint}${query ? `?${query}` : ""}`, {
    headers,
    next: { revalidate: 0 },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch articles");
  }

  return (await response.json()) as ArticlesResponse;
}

async function fetchTags() {
  const baseUrl = getApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/tags`, {
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch tags");
  }

  return (await response.json()) as TagsResponse;
}

function formatDate(value: string) {
  const date = new Date(value);
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });
}

export default async function Home({ searchParams }: { searchParams?: HomeSearchParams }) {
  const cookieStore = await cookies();
  const token = cookieStore.get("jwt")?.value ?? null;

  const tagParam = searchParams?.tag;
  const feedParam = searchParams?.feed;
  const pageParam = searchParams?.page;

  const activeTag = Array.isArray(tagParam) ? tagParam[0] : tagParam;
  const activeFeed = Array.isArray(feedParam) ? feedParam[0] : feedParam;
  const isYourFeed = !!token && activeFeed === "your";

  const currentPageValue = Array.isArray(pageParam) ? pageParam[0] : pageParam;
  const currentPage = Math.max(1, Number.parseInt(currentPageValue ?? "1", 10) || 1);
  const offset = (currentPage - 1) * DEFAULT_LIMIT;

  const { articles, articlesCount } = await fetchArticles({
    tag: !isYourFeed ? activeTag || undefined : undefined,
    offset,
    feed: isYourFeed,
    token,
  });
  const { tags } = await fetchTags();

  const totalPages = Math.ceil(articlesCount / DEFAULT_LIMIT);

  const buildLink = (params: { tag?: string | null; feed?: boolean; page?: number }) => {
    const query = new URLSearchParams();
    if (params.feed) {
      query.set("feed", "your");
    }
    if (params.tag) {
      query.set("tag", params.tag);
    }
    if (params.page && params.page > 1) {
      query.set("page", params.page.toString());
    }
    const qs = query.toString();
    return qs ? `/?${qs}` : "/";
  };

  return (
    <div className="space-y-12">
      <section className="rounded-3xl bg-emerald-500 px-6 py-16 text-center text-white shadow-lg">
        <h1 className="text-5xl font-semibold lowercase tracking-tight">conduit</h1>
        <p className="mt-3 text-xl">A place to share your knowledge.</p>
      </section>

      <div className="grid gap-12 lg:grid-cols-[2fr_1fr]">
        <section className="space-y-6">
          <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 pb-4 text-sm font-semibold">
            <Link
              href={buildLink({ feed: false, tag: null })}
              className={`rounded-full px-4 py-1 transition ${
                !isYourFeed && !activeTag
                  ? "bg-zinc-900 text-white"
                  : "text-zinc-400 hover:text-emerald-500"
              }`}
            >
              Global Feed
            </Link>
            {token ? (
              <Link
                href={buildLink({ feed: true })}
                className={`rounded-full px-4 py-1 transition ${
                  isYourFeed ? "bg-zinc-900 text-white" : "text-zinc-400 hover:text-emerald-500"
                }`}
              >
                Your Feed
              </Link>
            ) : (
              <span className="rounded-full px-4 py-1 text-zinc-300">Your Feed</span>
            )}
            {activeTag && !isYourFeed && (
              <span className="rounded-full bg-emerald-50 px-4 py-1 text-emerald-600">
                #{activeTag}
              </span>
            )}
          </div>

          <div className="space-y-6">
            {articles.map((article) => (
              <article key={article.slug} className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
                <header className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Link href={`/profile/${article.author.username}`} className="h-10 w-10 overflow-hidden rounded-full border border-zinc-200">
                      <img
                        src={article.author.image || "https://static.productionready.io/images/smiley-cyrus.jpg"}
                        alt={article.author.username}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div>
                      <Link href={`/profile/${article.author.username}`} className="text-sm font-semibold text-emerald-600 hover:underline">
                        {article.author.username}
                      </Link>
                      <p className="text-xs text-zinc-400">{formatDate(article.createdAt)}</p>
                    </div>
                  </div>
                  <button className="flex items-center gap-2 rounded-full border border-emerald-200 px-4 py-2 text-sm font-medium text-emerald-500 transition hover:bg-emerald-50">
                    <span>♡</span>
                    {article.favoritesCount}
                  </button>
                </header>

                <Link href={`/article/${article.slug}`} className="mt-5 block space-y-2 text-zinc-900">
                  <h2 className="text-xl font-semibold">{article.title}</h2>
                  <p className="text-sm text-zinc-500">{article.description}</p>
                  <span className="text-sm font-semibold text-zinc-400">Read more...</span>
                </Link>

                <ul className="mt-4 flex flex-wrap gap-2">
                  {article.tagList.map((tag) => (
                    <li key={tag} className="rounded-full border border-zinc-200 px-3 py-1 text-xs uppercase tracking-wide text-zinc-400">
                      {tag}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          {totalPages > 1 && (
            <nav className="flex flex-wrap gap-2">
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                <Link
                  key={page}
                  href={buildLink({
                    feed: isYourFeed,
                    tag: !isYourFeed ? activeTag ?? null : null,
                    page,
                  })}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                    page === currentPage
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-zinc-200 text-zinc-500 hover:border-emerald-200 hover:text-emerald-500"
                  }`}
                >
                  {page}
                </Link>
              ))}
            </nav>
          )}
        </section>

        <aside className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-zinc-900">Popular Tags</h2>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Link
                key={tag}
                href={`/?tag=${encodeURIComponent(tag)}`}
                className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium uppercase tracking-wide text-zinc-500 transition hover:bg-emerald-100 hover:text-emerald-600"
              >
                {tag}
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
