export async function request(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) {
    const body = await res.json();
    const error = new Error(
      body.error || body.message || "APIリクエストに失敗しました！",
    );
    error.status = res.status; // 401 / 409 などを後で見分けるため
    error.fieldErrors = body.fieldErrors ?? null; // 項目ごとのエラー（register の 400/409）
    throw error;
  }
  return res.json();
}

export async function getExpenses() {
  return request("/api/expenses");
}

export async function createExpense(expense) {
  return request("/api/expenses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(expense),
  });
}

export async function deleteExpense(id) {
  return request(`/api/expenses/${id}`, {
    method: "DELETE",
  });
}

export async function updateExpense(id, expense) {
  return request(`/api/expenses/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(expense),
  });
}

export async function register(input) {
  return request("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export async function login(input) {
  return request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export async function logout() {
  return request("/api/auth/logout", { method: "POST" });
}

export async function getMe() {
  return request("/api/auth/me");
}
