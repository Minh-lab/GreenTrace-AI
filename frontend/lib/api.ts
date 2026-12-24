export type User = { unitId: string; unitName: string; orgMsp: string };
export function logout() {
  sessionStorage.removeItem("session");
  location.replace("/login");
}
export function session() {
  return JSON.parse(sessionStorage.getItem("session") || "null");
}
export async function api(path: string, data?: object) {
  const token = session()?.accessToken;
  const multipart = data instanceof FormData;
  const res = await fetch("http://127.0.0.1:4000/api" + path, {
    cache: "no-store",
    method: data ? "POST" : "GET",
    headers: {
      ...(token && !path.startsWith("/public/") && path != "/auth/login"
        ? { Authorization: `Bearer ${token}` }
        : {}),
      ...(data && !multipart ? { "Content-Type": "application/json" } : {}),
    },
    body: multipart ? data : JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) {
    if (res.status === 401 && path != "/auth/login") logout();
    throw Error(
      `${res.status} · ${res.status === 403 ? "Không có quyền thực hiện thao tác này. " : res.status === 422 ? "Ảnh không hợp lệ. " : ""}${result.message}`,
    );
  }
  return result;
}
