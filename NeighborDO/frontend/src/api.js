// Egységes fetch segéd: JSON küldés, token csatolása, hibák egységesítése.
export async function api(url, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    // lejárt vagy érvénytelen token: az AuthContext kijelentkeztet
    if (res.status === 401 && token)
      window.dispatchEvent(new Event("auth:expired"));
    const err = new Error(data.error || "Hiba történt.");
    err.status = res.status;
    throw err;
  }
  return data;
}
