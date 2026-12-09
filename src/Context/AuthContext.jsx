import { createContext, useContext, useState, useEffect, useCallback } from "react";

const AuthContext = createContext(null);
const TOKEN_KEY = "medilook_auth_token";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ savedScans: 0, doctorConsultations: 0, medClockCount: 0 });
  const [authLoading, setAuthLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const refreshProfile = useCallback(async (overrideToken) => {
    const activeToken = overrideToken || localStorage.getItem(TOKEN_KEY);
    if (!activeToken) {
      setUser(null);
      setAuthLoading(false);
      return null;
    }

    try {
      const res = await fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${activeToken}` },
      });

      if (!res.ok) {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
        return null;
      }

      const data = await res.json();
      setUser(data.user);
      if (data.stats) setStats(data.stats);
      return data.user;
    } catch {
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!active) return;
        if (!res.ok) {
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
          return;
        }
        const data = await res.json();
        if (!active) return;
        setUser(data.user);
        if (data.stats) setStats(data.stats);
      } catch {
        // Ignore transient network errors
      } finally {
        if (active) setAuthLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [token]);

  const postAuth = async (endpoint, payload, fallbackMsg) => {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => null);
    if (!data) {
      throw new Error(
        "Unable to connect to MediLook services right now. Please try again in a moment."
      );
    }
    if (!res.ok) {
      throw new Error(data.error || fallbackMsg);
    }

    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
    await refreshProfile(data.token);
    return data.user;
  };

  const login = (email, password) =>
    postAuth("/api/auth/login", { email, password }, "Sign in failed.");

  const register = (name, email, password) =>
    postAuth("/api/auth/register", { name, email, password }, "Account creation failed.");

  const sendSignupOtp = async (name, email, password) => {
    const res = await fetch("/api/auth/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json().catch(() => null);
    if (!data) {
      throw new Error("Unable to connect to MediLook services right now. Please try again in a moment.");
    }
    if (!res.ok) {
      throw new Error(data.error || "Could not send verification code.");
    }
    return data;
  };

  const verifySignupOtp = (email, otp) =>
    postAuth("/api/auth/verify-otp", { email, otp }, "Verification failed.");

  const loginWithGoogle = (credential) =>
    postAuth("/api/auth/google", { credential }, "Google sign-in failed.");

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setStats({ savedScans: 0, doctorConsultations: 0, medClockCount: 0 });
  };

  const authFetch = useCallback(
    async (url, options = {}) => {
      const activeToken = token || localStorage.getItem(TOKEN_KEY);
      const headers = {
        ...(options.headers || {}),
      };
      if (activeToken) {
        headers.Authorization = `Bearer ${activeToken}`;
      }
      if (options.body && !headers["Content-Type"]) {
        headers["Content-Type"] = "application/json";
      }

      const res = await fetch(url, { ...options, headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      return data;
    },
    [token]
  );

  const saveHealthMetric = useCallback(
    async ({ toolType, summaryValue, status = "", inputs = {}, metrics = {} }) => {
      if (!user) return false;
      try {
        await authFetch("/api/vault/health-logs", {
          method: "POST",
          body: JSON.stringify({ toolType, summaryValue, status, inputs, metrics }),
        });
        refreshProfile();
        return true;
      } catch {
        return false;
      }
    },
    [user, authFetch, refreshProfile]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        stats,
        authLoading,
        isAuthenticated: Boolean(user),
        isGuest: !user,
        login,
        register,
        sendSignupOtp,
        verifySignupOtp,
        loginWithGoogle,
        logout,
        refreshProfile,
        authFetch,
        saveHealthMetric,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
