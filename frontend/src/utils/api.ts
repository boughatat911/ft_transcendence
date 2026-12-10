// export function getApiBase(): string {
//   if (typeof window !== "undefined") {
//     const host = window.location.hostname || "localhost";
//     return `http://${host}:5000`;
//   }
//   return process.env.NEXT_PUBLIC_API_URL || "/api";
// }
export function getApiBase(): string {
	return process.env.NEXT_PUBLIC_API_URL || "/api";
  }

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
}

export function setAuthToken(token: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("accessToken", token);
  }
}

export function clearAuth(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("authContext");
  }
}

export async function authFetch(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const apiBase = getApiBase();
  // Callers may pass a bare path ("/sales") or a URL already built with getApiBase() ("/api/sales").
  const isFullUrl = /^https?:\/\//.test(endpoint) || endpoint.startsWith(`${apiBase}/`);
  const url = isFullUrl
    ? endpoint
    : `${apiBase}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

  const token = getAuthToken();
  const headers = new Headers(options.headers || {});

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: "include",
  });

  if (res.status === 401 && typeof window !== "undefined") {
    const path = window.location.pathname;
    if (
      !path.startsWith("/signin") &&
      !path.startsWith("/signup") &&
      !path.startsWith("/forgot-password") &&
      !path.startsWith("/reset-password")
    ) {
      console.warn("Session expired or unauthorized (401). Clearing credentials and redirecting to sign in.");
      clearAuth();
      window.location.href = "/signin";
    }
  }

  return res;
}
