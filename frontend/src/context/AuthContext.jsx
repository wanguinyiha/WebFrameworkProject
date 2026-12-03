import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authApi, getToken, setToken } from "../api";

// Holds the logged in user for the whole application.
// The token lives in localStorage; the profile is restored on refresh
// by calling GET /api/auth/me.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // No token means there is nothing to restore, so we are not loading.
  const [loading, setLoading] = useState(() => Boolean(getToken()));

  const loadUser = useCallback(async () => {
    try {
      const data = await authApi.me();
      setUser(data.user);
    } catch {
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
 // oxlint-disable-next-line react/set-state-in-effect -- fetching data on mount or refresh
    if (getToken()) loadUser();

    // The API client dispatches this event when a token expires.
    const onUnauthorized = () => setUser(null);
    window.addEventListener("ceh:unauthorized", onUnauthorized);
    return () => window.removeEventListener("ceh:unauthorized", onUnauthorized);
  }, [loadUser]);

  const login = useCallback(async (payload) => {
    const data = await authApi.login(payload);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const signup = useCallback(async (payload) => {
    const data = await authApi.signup(payload);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
