export const idPrefix = "RC-COOP01-20261115-0",
  original = "Nhật ký canh tác Đông Anh • 15/11/2026",
  api = "http://127.0.0.1:4000/api/";
export async function trace(batchId: string) {
  const res = await fetch(api + "public/trace/" + batchId);
  const data: any = await res.json();
  if (res.status === 404) return null;
  if (!res.ok) throw Error(data.message);
  return data;
}
