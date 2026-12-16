import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./contexts";
import { getStoredToken, setStoredToken } from "../services/apiClient";
import { loginUser, registerUser } from "../services/authService";
import { getProfile } from "../services/profileService";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

  const clearSession = useCallback(() => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const activeToken = getStoredToken();
    if (!activeToken) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const profile = await getProfile();
      setUser(profile);
      return profile;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    let active = true;
    const activeToken = getStoredToken();
    if (!activeToken) return undefined;

    getProfile()
      .then((profile) => {
        if (active) setUser(profile);
      })
      .catch(() => {
        if (active) clearSession();
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [clearSession]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };
    window.addEventListener("optpath:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("optpath:unauthorized", handleUnauthorized);
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    const auth = await loginUser(credentials);
    setStoredToken(auth.token);
    setToken(auth.token);
    try {
      const profile = await getProfile();
      setUser(profile);
    } catch {
      setUser({
        userId: auth.userId,
        name: auth.name,
        email: auth.email,
        levelTag: auth.levelTag,
      });
    }
    return auth;
  }, []);

  const register = useCallback(async (payload) => {
    const auth = await registerUser(payload);
    setStoredToken(auth.token);
    setToken(auth.token);
    try {
      const profile = await getProfile();
      setUser(profile);
    } catch {
      setUser({
        userId: auth.userId,
        name: auth.name,
        email: auth.email,
        levelTag: auth.levelTag,
      });
    }
    return auth;
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      loading,
      login,
      register,
      logout: clearSession,
      refreshProfile,
      setUser,
    }),
    [token, user, loading, login, register, clearSession, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
