"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "../providers/auth-provider";

type NavItem = {
  href: string;
  label: string;
  image?: string;
};

const unauthenticatedNav: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/login", label: "Sign in" },
  { href: "/register", label: "Sign up" },
];

export function HeaderNav() {
  const pathname = usePathname();
  const { user } = useAuth();

  const authenticatedNav: NavItem[] = user
    ? [
        { href: "/", label: "Home" },
        { href: "/editor", label: "New Article" },
        { href: "/settings", label: "Settings" },
        {
          href: `/profile/${user.username}`,
          label: user.username,
          image: user.image ?? undefined,
        },
      ]
    : [];

  const navigation = user ? authenticatedNav : unauthenticatedNav;

  return (
    <header className="border-b border-zinc-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-2xl font-semibold lowercase text-emerald-500">
          conduit
        </Link>
        <nav>
          <ul className="flex items-center gap-3 text-sm font-medium text-zinc-500">
            {navigation.map((item) => {
              const isActive = item.href === "/"
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`rounded-full px-4 py-2 transition hover:text-emerald-500 ${
                      isActive
                        ? "bg-emerald-100 text-emerald-600"
                        : "text-zinc-500"
                    }`}
                  >
                    {item.image ? (
                      <span className="flex items-center gap-2">
                        <span className="h-6 w-6 overflow-hidden rounded-full border border-zinc-200">
                          <img
                            src={item.image}
                            alt={item.label}
                            className="h-full w-full object-cover"
                          />
                        </span>
                        {item.label}
                      </span>
                    ) : (
                      item.label
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
