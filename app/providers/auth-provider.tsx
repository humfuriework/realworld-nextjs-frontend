"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";

type User = {
  email: string;
  token: string;
  username: string;
  bio: string | null;
  image: string | null;
};

type AuthContextValue = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (credentials: { email: string; password: string }) => Promise<User>;
  register: (payload: { username: string; email: string; password: string }) => Promise<User>;
  refresh: () => Promise<User | null>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readToken() {
  if (typeof window === "undefined") {
    return null;
  }
  const local = localStorage.getItem("token");
  if (local) {
    return local;
  }
  const match = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("jwt="));
  return match ? decodeURIComponent(match.split("=")[1] ?? "") : null;
}

function storeToken(token: string | null) {
  if (typeof window === "undefined") {
    return;
  }
  if (token) {
    localStorage.setItem("token", token);
    document.cookie = `jwt=${encodeURIComponent(token)}; path=/`; // non-HttpOnly for SSR access
  } else {
    localStorage.removeItem("token");
    document.cookie = "jwt=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = readToken();
    if (!storedToken) {
      setIsLoading(false);
      return;
    }

    setToken(storedToken);
    apiFetch<{ user: User }>("/api/user", {
      requiresAuth: true,
      token: storedToken,
    })
      .then((data) => {
        setUser(data.user);
      })
      .catch(() => {
        storeToken(null);
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const login = async ({ email, password }: { email: string; password: string }) => {
    const data = await apiFetch<{ user: User }>("/api/users/login", {
      method: "POST",
      body: JSON.stringify({
        user: {
          email,
          password,
        },
      }),
    });

    storeToken(data.user.token);
    setToken(data.user.token);
    setUser(data.user);
    return data.user;
  };

  const register = async ({
    username,
    email,
    password,
  }: {
    username: string;
    email: string;
    password: string;
  }) => {
    const data = await apiFetch<{ user: User }>("/api/users", {
      method: "POST",
      body: JSON.stringify({
        user: {
          username,
          email,
          password,
        },
      }),
    });

    storeToken(data.user.token);
    setToken(data.user.token);
    setUser(data.user);
    return data.user;
  };

  const refresh = async () => {
    const activeToken = readToken();
    if (!activeToken) {
      setUser(null);
      setToken(null);
      return null;
    }

    const data = await apiFetch<{ user: User }>("/api/user", {
      requiresAuth: true,
      token: activeToken,
    });
    setUser(data.user);
    setToken(activeToken);
    return data.user;
  };

  const logout = () => {
    storeToken(null);
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      isLoading,
      login,
      register,
      refresh,
      logout,
    }),
    [user, token, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
