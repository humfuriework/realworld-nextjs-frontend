import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-200 bg-white/80 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 text-sm text-zinc-500 sm:flex-row sm:justify-between">
        <Link href="/" className="text-lg font-semibold lowercase text-emerald-500">
          conduit
        </Link>
        <p className="text-center sm:text-right">
          An interactive learning project from{" "}
          <a
            className="text-emerald-500 hover:underline"
            href="https://thinkster.io"
            target="_blank"
            rel="noreferrer"
          >
            Thinkster
          </a>
          . Code &amp; design licensed under MIT.
        </p>
      </div>
    </footer>
  );
}
