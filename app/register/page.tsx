import Link from "next/link";

export default function RegisterPage() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-6 rounded-2xl border border-zinc-200 bg-white p-10 shadow-sm">
      <h1 className="text-center text-3xl font-semibold">Sign up</h1>
      <p className="text-center text-sm text-zinc-500">
        <Link href="/login" className="text-emerald-500 hover:underline">
          Have an account?
        </Link>
      </p>
      <ul className="w-full list-disc space-y-2 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600">
        <li>That email is already taken</li>
      </ul>
      <form className="flex w-full flex-col gap-4">
        <label className="space-y-2 text-sm font-medium text-zinc-700">
          <span>Username</span>
          <input
            type="text"
            placeholder="Username"
            className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
          />
        </label>
        <label className="space-y-2 text-sm font-medium text-zinc-700">
          <span>Email</span>
          <input
            type="email"
            placeholder="Email"
            className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
          />
        </label>
        <label className="space-y-2 text-sm font-medium text-zinc-700">
          <span>Password</span>
          <input
            type="password"
            placeholder="Password"
            className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
          />
        </label>
        <button
          type="submit"
          className="mt-2 flex items-center justify-center rounded-xl bg-emerald-500 px-4 py-3 text-base font-semibold text-white transition hover:bg-emerald-600"
        >
          Sign up
        </button>
      </form>
    </div>
  );
}
