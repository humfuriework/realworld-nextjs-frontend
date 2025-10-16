"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../providers/auth-provider";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrors([]);

    try {
      await login({ email, password });
      router.push("/");
    } catch (error) {
      const parsedErrors = extractErrors(error);
      setErrors(parsedErrors);
    } finally {
      setIsSubmitting(false);
    }
  };

  const extractErrors = (err: unknown) => {
    if (typeof err === "object" && err !== null && "data" in err) {
      const data = (err as { data?: unknown }).data as { errors?: Record<string, string | string[]> } | undefined;
      if (data?.errors) {
        const issues = Object.entries(data.errors).flatMap(([field, rawMessages]) => {
          const messages = Array.isArray(rawMessages) ? rawMessages : [rawMessages];
          return messages.map((message) => `${field} ${message}`.trim());
        });
        if (issues.length) {
          return issues;
        }
      }
    }
    return ["Unable to sign in. Please try again."];
  };

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-6 rounded-2xl border border-zinc-200 bg-white p-10 shadow-sm">
      <h1 className="text-center text-3xl font-semibold">Sign in</h1>
      <p className="text-center text-sm text-zinc-500">
        <Link href="/register" className="text-emerald-500 hover:underline">
          Need an account?
        </Link>
      </p>
      {errors.length > 0 && (
        <ul className="w-full list-disc space-y-2 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
      <form className="flex w-full flex-col gap-4" onSubmit={handleSubmit}>
        <label className="space-y-2 text-sm font-medium text-zinc-700">
          <span>Email</span>
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            type="email"
            placeholder="Email"
            className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            required
            autoComplete="email"
          />
        </label>
        <label className="space-y-2 text-sm font-medium text-zinc-700">
          <span>Password</span>
          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            type="password"
            placeholder="Password"
            className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            required
            autoComplete="current-password"
          />
        </label>
        <button
          type="submit"
          className="mt-2 flex items-center justify-center rounded-xl bg-emerald-500 px-4 py-3 text-base font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-60"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}
