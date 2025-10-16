import Link from "next/link";
import { cookies } from "next/headers";
import { getApiBaseUrl } from "@/lib/api";

type Profile = {
  username: string;
  bio: string | null;
  image: string | null;
  following: boolean;
};

type Article = {
  slug: string;
  title: string;
  description: string;
  createdAt: string;
  favoritesCount: number;
  tagList: string[];
  author: {
    username: string;
    image: string | null;
  };
};

type ArticlesResponse = {
  articles: Article[];
  articlesCount: number;
};

type ProfilePageSearchParams = {
  tab?: string | string[];
};

async function fetchProfile(username: string, token?: string | null) {
  const baseUrl = getApiBaseUrl();
  const headers: HeadersInit = token ? { Authorization: `Token ${token}` } : {};
  const response = await fetch(`${baseUrl}/api/profiles/${username}`, {
    headers,
    next: { revalidate: 0 },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch profile");
  }

  const data = (await response.json()) as { profile: Profile };
  return data.profile;
}

async function fetchArticles(username: string, tab: "authored" | "favorites", token?: string | null) {
  const baseUrl = getApiBaseUrl();
  const headers: HeadersInit = token ? { Authorization: `Token ${token}` } : {};
  const searchParams = new URLSearchParams({ limit: "10" });

  if (tab === "favorites") {
    searchParams.set("favorited", username);
  } else {
    searchParams.set("author", username);
  }

  const response = await fetch(`${baseUrl}/api/articles?${searchParams.toString()}`, {
    headers,
    next: { revalidate: 0 },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch profile articles");
  }

  const data = (await response.json()) as ArticlesResponse;
  return data;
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

  const data = (await response.json()) as { user: { username: string } };
  return data.user;
}

function formatDate(value: string) {
  const date = new Date(value);
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });
}

export default async function ProfilePage({
  params,
  searchParams,
}: {
  params: { username: string };
  searchParams?: ProfilePageSearchParams;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("jwt")?.value ?? null;

  const activeTabParam = searchParams?.tab;
  const activeTab = Array.isArray(activeTabParam)
    ? activeTabParam[0] === "favorites"
      ? "favorites"
      : "authored"
    : activeTabParam === "favorites"
      ? "favorites"
      : "authored";

  const [profile, { articles }, currentUser] = await Promise.all([
    fetchProfile(params.username, token),
    fetchArticles(params.username, activeTab, token),
    fetchCurrentUser(token),
  ]);

  const isOwner = currentUser?.username === profile.username;
  const profileImage = profile.image || "https://static.productionready.io/images/smiley-cyrus.jpg";

  return (
    <div className="space-y-10">
      <section className="rounded-3xl bg-emerald-500 px-6 py-12 text-center text-white shadow-lg">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-4">
          <img
            src={profileImage}
            alt={profile.username}
            className="h-24 w-24 rounded-full border-4 border-white object-cover"
          />
          <div>
            <h1 className="text-3xl font-semibold">{profile.username}</h1>
            {profile.bio && <p className="mt-2 text-sm text-emerald-100">{profile.bio}</p>}
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {!isOwner && (
              <button className="rounded-full border border-white/60 px-5 py-2 text-sm font-medium text-white transition hover:bg-white/10">
                {profile.following ? "✓ Following" : `+ Follow ${profile.username}`}
              </button>
            )}
            {isOwner && (
              <Link
                href="/settings"
                className="rounded-full border border-white/60 px-5 py-2 text-sm font-medium text-white transition hover:bg-white/10"
              >
                ⚙ Edit Profile Settings
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex flex-wrap gap-2 text-sm font-semibold">
          <Link
            href={`/profile/${params.username}`}
            className={`rounded-full px-4 py-2 transition ${
              activeTab === "authored"
                ? "bg-zinc-900 text-white"
                : "text-zinc-400 hover:text-emerald-500"
            }`}
          >
            My Articles
          </Link>
          <Link
            href={`/profile/${params.username}?tab=favorites`}
            className={`rounded-full px-4 py-2 transition ${
              activeTab === "favorites"
                ? "bg-zinc-900 text-white"
                : "text-zinc-400 hover:text-emerald-500"
            }`}
          >
            Favorited Articles
          </Link>
        </div>

        <div className="space-y-6">
          {articles.length === 0 && (
            <p className="text-sm text-zinc-500">
              {activeTab === "favorites" ? "No favorited articles yet." : "No articles written yet."}
            </p>
          )}

          {articles.map((article) => {
            const authorImage = article.author.image || "https://static.productionready.io/images/smiley-cyrus.jpg";

            return (
              <article key={article.slug} className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
                <header className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Link href={`/profile/${article.author.username}`} className="h-10 w-10 overflow-hidden rounded-full border border-zinc-200">
                      <img src={authorImage} alt={article.author.username} className="h-full w-full object-cover" />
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
            );
          })}
        </div>
      </section>
    </div>
  );
}
