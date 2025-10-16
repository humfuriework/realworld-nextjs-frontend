const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

type ApiFetchOptions = Omit<RequestInit, "headers"> & {
  headers?: HeadersInit;
  requiresAuth?: boolean;
  token?: string | null;
};

export function getApiBaseUrl() {
  if (!apiBaseUrl) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured");
  }
  return apiBaseUrl;
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}) {
  const baseUrl = getApiBaseUrl();
  const { requiresAuth, token, headers, ...rest } = options;
  const requestHeaders = new Headers(headers);
  const method = (rest.method ?? "GET").toUpperCase();
  if (!requestHeaders.has("Content-Type") && method !== "GET" && method !== "HEAD") {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (requiresAuth) {
    if (!token) {
      throw new Error("Authentication required");
    }
    requestHeaders.set("Authorization", `Token ${token}`);
  }

  const response = await fetch(`${baseUrl}${path}`, {
    ...rest,
    headers: requestHeaders,
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : undefined;

  if (!response.ok) {
    throw { status: response.status, data };
  }

  return data as T;
}
