export function serviceOrigin(port: number) {
  return typeof window === "undefined"
    ? `http://127.0.0.1:${port}`
    : `${window.location.protocol}//${window.location.hostname}:${port}`;
}
export type User = { unitId: string; unitName: string; orgMsp: string };
export function logout() {
  sessionStorage.removeItem("session");
  location.replace("/login");
}
export function session() {
  return JSON.parse(sessionStorage.getItem("session") || "null");
}
export async function api(path: string, data?: object) {
  const token =
    path.startsWith("/public/") || path === "/auth/login"
      ? undefined
      : session()?.accessToken;
  const multipart = data instanceof FormData;
  const res = await fetch(serviceOrigin(4000) + "/api" + path, {
    cache: "no-store",
    method: data ? "POST" : "GET",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(data && !multipart ? { "Content-Type": "application/json" } : {}),
    },
    body: multipart ? data : JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) {
    if (res.status === 401 && token && token === session()?.accessToken)
      logout();
    throw Error(
      `${res.status} · ${res.status === 403 ? "Không có quyền thực hiện thao tác này. " : res.status === 422 ? "Ảnh không hợp lệ. " : ""}${result.message}`,
    );
  }
  return result;
}
