/* ---------------------------------------------------------------
   BENCHMARK. — API client.
   Talks to the real Flask backend instead of localStorage. Base URL
   comes from an env var so it's a one-line change when you move from
   your phone's local IP to a deployed Render URL.
------------------------------------------------------------------*/

export const API_BASE = import.meta.env.VITE_API_URL || "http://10.80.142.56:5000";

const TOKEN_KEY = "benchmark:admin_token:v1";
const CUSTOMER_TOKEN_KEY = "benchmark:customer_token:v1";

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* best-effort */
  }
}

export function getCustomerToken() {
  try {
    return localStorage.getItem(CUSTOMER_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setCustomerToken(token) {
  try {
    if (token) localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
    else localStorage.removeItem(CUSTOMER_TOKEN_KEY);
  } catch {
    /* best-effort */
  }
}

async function request(path, { method = "GET", body, auth = false, customerAuth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  if (customerAuth) {
    const token = getCustomerToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new Error(
      `Can't reach the backend at ${API_BASE}. Is app.py running and are you on the same Wi-Fi?`
    );
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* no body */
  }

  if (!res.ok) {
    if (res.status === 401) {
      if (customerAuth) setCustomerToken(null);
      else if (auth) setToken(null);
    }
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // Public
  getProducts: () => request("/api/products"),
  getProduct: (id) => request(`/api/products/${id}`),
  health: () => request("/api/health"),

  // Auth
  login: (email, password) =>
    request("/api/auth/login", { method: "POST", body: { email, password } }),

  // Admin (JWT required)
  createProduct: (product) =>
    request("/api/products", { method: "POST", body: product, auth: true }),
  updateProduct: (id, patch) =>
    request(`/api/products/${id}`, { method: "PUT", body: patch, auth: true }),
  deleteProduct: (id) =>
    request(`/api/products/${id}`, { method: "DELETE", auth: true }),
  bulkDeleteProducts: (ids) =>
    request("/api/products/bulk-delete", { method: "POST", body: { ids }, auth: true }),
  searchImages: (query, mode = "product") =>
    request(`/api/images/search?q=${encodeURIComponent(query)}&mode=${mode}`, { auth: true }),
  getActivity: () => request("/api/activity", { auth: true }),

  // Benchmark comparison — the "every part benchmarked against the one
  // you already own" feature. Public, no auth needed.
  compareBenchmark: (owned, candidateId, category) =>
    request(
      `/api/benchmark/compare?owned=${encodeURIComponent(owned)}&candidate=${encodeURIComponent(candidateId)}&category=${encodeURIComponent(category)}`
    ),

  // FPS comparison — real sourced FPS numbers for 6 demanding games,
  // across 1080p/1440p/4K. Public, no auth needed.
  getFpsGames: () => request("/api/benchmark/fps/games"),
  compareFps: (owned, candidateId, game, resolution) =>
    request(
      `/api/benchmark/fps/compare?owned=${encodeURIComponent(owned)}&candidate=${encodeURIComponent(candidateId)}&game=${encodeURIComponent(game)}&resolution=${encodeURIComponent(resolution)}`
    ),

  // Customer account — separate from admin auth. Email/password for now.
  customerSignup: (email, password, name) =>
    request("/api/account/signup", { method: "POST", body: { email, password, name } }),
  customerLogin: (email, password) =>
    request("/api/account/login", { method: "POST", body: { email, password } }),
  customerMe: () => request("/api/account/me", { customerAuth: true }),

  // Wishlist sync — merges a guest's local wishlist into the account
  // right after login, then reads/writes go straight to the server.
  getServerWishlist: () => request("/api/account/wishlist", { customerAuth: true }),
  syncWishlist: (productIds) =>
    request("/api/account/wishlist/sync", { method: "POST", body: { productIds }, customerAuth: true }),
  addToServerWishlist: (productId) =>
    request(`/api/account/wishlist/${productId}`, { method: "POST", customerAuth: true }),
  removeFromServerWishlist: (productId) =>
    request(`/api/account/wishlist/${productId}`, { method: "DELETE", customerAuth: true }),

  // Order history — "placed" only; no real payment processing yet.
  getOrders: () => request("/api/account/orders", { customerAuth: true }),
  createOrder: (items) => request("/api/account/orders", { method: "POST", body: { items }, customerAuth: true }),

  // AI layer — public build recommender + chat, admin-only description drafts.
  recommendBuild: (useCase, budget) =>
    request("/api/ai/recommend-build", { method: "POST", body: { useCase, budget } }),
  aiChat: (message, history, productId) =>
    request("/api/ai/chat", { method: "POST", body: { message, history, productId } }),
  generateDescription: (name, category, specs) =>
    request("/api/ai/generate-description", { method: "POST", body: { name, category, specs }, auth: true }),

  // Prebuilt PCs — admin-curated bundles of catalog products at a discount.
  getPrebuilds: (includeInactive = false) => request(`/api/prebuilds${includeInactive ? "?all=1" : ""}`),
  getPrebuild: (id) => request(`/api/prebuilds/${id}`),
  createPrebuild: (data) => request("/api/prebuilds", { method: "POST", body: data, auth: true }),
  updatePrebuild: (id, data) => request(`/api/prebuilds/${id}`, { method: "PUT", body: data, auth: true }),
  deletePrebuild: (id) => request(`/api/prebuilds/${id}`, { method: "DELETE", auth: true }),
};
