import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, tokenStore } from "../lib/api";
import type { Restaurant, User } from "../lib/types";

interface Session {
  token: string;
  user: User;
  restaurant: Restaurant | null;
}

interface AuthValue {
  user: User | null;
  restaurant: Restaurant | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<Session>;
  register: (data: { fname: string; lname: string; email: string; phone: string; password: string }) => Promise<Session>;
  logout: () => void;
  setUser: (u: User) => void;
  setRestaurant: (r: Restaurant | null) => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(() => !!tokenStore.get());

  useEffect(() => {
    if (!tokenStore.get()) return;
    api
      .get<{ user: User; restaurant: Restaurant | null }>("/auth/me")
      .then(({ data }) => {
        setUser(data.user);
        setRestaurant(data.restaurant);
      })
      .catch(() => tokenStore.set(null))
      .finally(() => setLoading(false));
  }, []);

  const accept = useCallback((s: Session) => {
    tokenStore.set(s.token);
    setUser(s.user);
    setRestaurant(s.restaurant);
    return s;
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      user,
      restaurant,
      loading,
      login: async (email, password) => accept((await api.post<Session>("/auth/login", { email, password })).data),
      register: async (data) => accept((await api.post<Session>("/auth/register", data)).data),
      logout: () => {
        tokenStore.set(null);
        setUser(null);
        setRestaurant(null);
      },
      setUser,
      setRestaurant,
    }),
    [user, restaurant, loading, accept]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
