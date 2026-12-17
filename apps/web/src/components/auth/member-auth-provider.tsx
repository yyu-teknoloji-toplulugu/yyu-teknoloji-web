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
  loginAdmin,
  logoutAdmin,
  restoreRealSession,
} from "@/lib/api/auth";
import type { AuthSession, LoginPayload } from "@/types/admin";

interface MemberAuthContextValue {
  session: AuthSession | null;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<AuthSession>;
  logout: () => Promise<void>;
}

const MemberAuthContext = createContext<MemberAuthContextValue | null>(null);

export function MemberAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    restoreRealSession()
      .then((res) => {
        if (!active) return;
        setSession(res.session);
      })
      .catch(() => {
        if (active) setSession(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const nextSession = await loginAdmin(payload);
    setSession(nextSession);
    return nextSession;
  }, []);

  const logout = useCallback(async () => {
    await logoutAdmin(false, session?.accessToken);
    setSession(null);
  }, [session?.accessToken]);

  const value = useMemo<MemberAuthContextValue>(
    () => ({ session, isLoading, login, logout }),
    [session, isLoading, login, logout],
  );

  return (
    <MemberAuthContext.Provider value={value}>
      {children}
    </MemberAuthContext.Provider>
  );
}

export function useMemberAuth(): MemberAuthContextValue {
  const ctx = useContext(MemberAuthContext);
  if (!ctx) {
    throw new Error("useMemberAuth must be used inside MemberAuthProvider");
  }
  return ctx;
}
