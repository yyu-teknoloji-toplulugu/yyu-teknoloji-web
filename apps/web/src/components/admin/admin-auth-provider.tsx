"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  IS_DEMO_AUTH_ENABLED,
  loginAdmin,
  loginDemoRole,
  logoutAdmin,
  refreshAdminSession,
  restoreDemoSession,
  restoreRealSession,
} from "@/lib/api/auth";
import type { AuthSession, LoginPayload, UserRole } from "@/types/admin";

interface AdminAuthContextValue {
  session: AuthSession | null;
  isReady: boolean;
  sessionExpired: boolean;
  isDemoAuthEnabled: boolean;
  loginWithEmail: (payload: LoginPayload) => Promise<AuthSession>;
  loginDemo: (role: UserRole) => AuthSession;
  logout: () => Promise<void>;
  refreshSession: () => Promise<AuthSession | null>;
  clearSessionExpired: () => void;
}

const REFRESH_LEAD_MS = 60 * 1000;

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);
  const sessionEpochRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    const epoch = sessionEpochRef.current;

    async function initializeAuth() {
      const demoRestored = restoreDemoSession();
      if (demoRestored.session) {
        if (!cancelled && sessionEpochRef.current === epoch) {
          setSession(demoRestored.session);
          setSessionExpired(false);
          setIsReady(true);
        }
        return;
      }

      const realRestored = await restoreRealSession();
      if (!cancelled && sessionEpochRef.current === epoch) {
        setSession(realRestored.session);
        setSessionExpired(realRestored.expired || demoRestored.expired);
        setIsReady(true);
      }
    }

    void initializeAuth();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!session) return;

    if (session.isDemo) {
      const remainingMs = session.expiresAt - Date.now();
      if (remainingMs <= 0) {
        setSession(null);
        setSessionExpired(true);
        return;
      }

      const timer = window.setTimeout(() => {
        setSession(null);
        setSessionExpired(true);
      }, remainingMs);

      return () => window.clearTimeout(timer);
    }

    const refreshDelayMs = Math.max(
      1000,
      session.expiresAt - Date.now() - REFRESH_LEAD_MS,
    );

    const epoch = sessionEpochRef.current;
    const timer = window.setTimeout(async () => {
      const refreshed = await refreshAdminSession();
      if (sessionEpochRef.current !== epoch) return;
      if (refreshed) {
        setSession(refreshed);
        setSessionExpired(false);
      } else {
        setSession(null);
        setSessionExpired(true);
      }
    }, refreshDelayMs);

    return () => window.clearTimeout(timer);
  }, [session]);

  const loginWithEmail = useCallback(async (payload: LoginPayload) => {
    sessionEpochRef.current += 1;
    const nextSession = await loginAdmin(payload);
    setSession(nextSession);
    setSessionExpired(false);
    return nextSession;
  }, []);

  const loginDemo = useCallback((role: UserRole) => {
    sessionEpochRef.current += 1;
    const nextSession = loginDemoRole(role);
    setSession(nextSession);
    setSessionExpired(false);
    return nextSession;
  }, []);

  const refreshSession = useCallback(async () => {
    if (!session || session.isDemo) return null;
    const epoch = sessionEpochRef.current;
    const refreshed = await refreshAdminSession();
    if (sessionEpochRef.current !== epoch) return null;
    if (refreshed) {
      setSession(refreshed);
      setSessionExpired(false);
      return refreshed;
    }
    setSession(null);
    setSessionExpired(true);
    return null;
  }, [session]);

  const logout = useCallback(async () => {
    sessionEpochRef.current += 1;
    const isDemo = session?.isDemo ?? false;
    await logoutAdmin(isDemo, session?.accessToken);
    setSession(null);
    setSessionExpired(false);
  }, [session]);

  const clearSessionExpired = useCallback(() => {
    setSessionExpired(false);
  }, []);

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      session,
      isReady,
      sessionExpired,
      isDemoAuthEnabled: IS_DEMO_AUTH_ENABLED,
      loginWithEmail,
      loginDemo,
      logout,
      refreshSession,
      clearSessionExpired,
    }),
    [
      session,
      isReady,
      sessionExpired,
      loginWithEmail,
      loginDemo,
      logout,
      refreshSession,
      clearSessionExpired,
    ],
  );

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  }
  return ctx;
}
