"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAuth } from "../providers/auth-provider";

export default function SettingsPage() {
  const router = useRouter();
  const { user, token, refresh, logout } = useAuth();
  const [image, setImage] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      refresh();
      return;
    }

    setImage(user.image ?? "");
    setUsername(user.username);
    setBio(user.bio ?? "");
    setEmail(user.email);
  }, [user, refresh]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrors([]);

    try {
      await apiFetch<{ user: typeof user }>("/api/user", {
        method: "PUT",
        requiresAuth: true,
        token,
        body: JSON.stringify({
          user: {
            image: image || null,
            username,
            bio,
            email,
            ...(password ? { password } : {}),
          },
        }),
      });

      await refresh();
      setPassword("");
    } catch (error) {
      setErrors(parseErrors(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-8 rounded-2xl border border-zinc-200 bg-white p-10 shadow-sm">
      <h1 className="text-center text-3xl font-semibold">Your Settings</h1>
      {errors.length > 0 && (
        <ul className="list-disc space-y-2 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
      <form className="space-y-6" onSubmit={handleSubmit}>
        <label className="block space-y-2 text-sm font-medium text-zinc-700">
          <span>URL of profile picture</span>
          <input
            value={image}
            onChange={(event) => setImage(event.target.value)}
            type="text"
            placeholder="URL of profile picture"
            className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
          />
        </label>
        <label className="block space-y-2 text-sm font-medium text-zinc-700">
          <span>Your Name</span>
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            type="text"
            placeholder="Your Name"
            className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            required
          />
        </label>
        <label className="block space-y-2 text-sm font-medium text-zinc-700">
          <span>Short bio about you</span>
          <textarea
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            rows={6}
            placeholder="Short bio about you"
            className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
          />
        </label>
        <label className="block space-y-2 text-sm font-medium text-zinc-700">
          <span>Email</span>
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            type="email"
            placeholder="Email"
            className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            required
          />
        </label>
        <label className="block space-y-2 text-sm font-medium text-zinc-700">
          <span>New Password</span>
          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            type="password"
            placeholder="New Password"
            className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
          />
        </label>
        <button
          type="submit"
          className="ml-auto flex items-center justify-center rounded-xl bg-emerald-500 px-6 py-3 text-base font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-60"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Updating..." : "Update Settings"}
        </button>
      </form>
      <button
        onClick={handleLogout}
        className="w-full rounded-xl border border-red-200 px-6 py-3 text-base font-semibold text-red-500 transition hover:bg-red-50"
      >
        Or click here to logout.
      </button>
    </div>
  );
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
  return ["Unable to update settings. Please try again."];
}
