import axios, { AxiosError } from "axios";

const TOKEN_KEY = "supamenu.token";

export const tokenStore = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (t: string | null) => {
    try {
      if (t) localStorage.setItem(TOKEN_KEY, t);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* storage unavailable — session stays in memory only */
    }
  },
};

export const api = axios.create({ baseURL: "/api", timeout: 20000 });

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Turns any API/network error into a sentence a person can act on. */
export function errorMessage(err: unknown): string {
  if (err instanceof AxiosError) {
    const msg = (err.response?.data as { message?: string } | undefined)?.message;
    if (msg) return msg;
    if (!err.response) return "Can't reach the SupaMenu server. Make sure it's running (npm start in /server).";
    if (err.response.status >= 500) return "The server ran into a problem. Please try again.";
  }
  return "Something went wrong. Please try again.";
}
