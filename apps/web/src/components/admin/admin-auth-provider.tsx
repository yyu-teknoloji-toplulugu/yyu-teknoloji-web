"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  IS_DEMO_AUTH_ENABLED,
  loginAdmin,
  loginDemoRole,
  logoutAdmin,
  restoreDemoSession,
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
  clearSessionExpired: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    const restored = restoreDemoSession();
    setSession(restored.session);
    setSessionExpired(restored.expired);
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!session) return;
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
  }, [session]);

  const loginWithEmail = useCallback(async (payload: LoginPayload) => {
    const nextSession = await loginAdmin(payload);
    setSession(nextSession);
    setSessionExpired(false);
    return nextSession;
  }, []);

  const loginDemo = useCallback((role: UserRole) => {
    const nextSession = loginDemoRole(role);
    setSession(nextSession);
    setSessionExpired(false);
    return nextSession;
  }, []);

  const logout = useCallback(async () => {
    const isDemo = session?.isDemo ?? true;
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
      clearSessionExpired,
    }),
    [
      session,
      isReady,
      sessionExpired,
      loginWithEmail,
      loginDemo,
      logout,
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
