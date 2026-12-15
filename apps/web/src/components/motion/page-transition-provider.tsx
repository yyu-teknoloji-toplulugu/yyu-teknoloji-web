"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  isTransitionEnabledForPath,
  pageTransitionConfig,
} from "@/lib/motion/transition-config";
import type { IntroState } from "@/lib/motion/intro-config";

export type ProgressPhase = "idle" | "pending" | "completing";

interface PageTransitionContextValue {
  phase: ProgressPhase;
  isNavigating: boolean;
  introState: IntroState;
  setIntroState: (state: IntroState) => void;
  isHomeReturn: boolean;
}

const PageTransitionContext = createContext<PageTransitionContextValue>({
  phase: "idle",
  isNavigating: false,
  introState: "idle",
  setIntroState: () => {},
  isHomeReturn: false,
});

export function usePageTransition() {
  return useContext(PageTransitionContext);
}

interface PageTransitionProviderProps {
  children: React.ReactNode;
}

export function PageTransitionProvider({
  children,
}: PageTransitionProviderProps) {
  const pathname = usePathname();
  const [phase, setPhase] = useState<ProgressPhase>("idle");
  const [introState, setIntroState] = useState<IntroState>("idle");
  const [isHomeReturn, setIsHomeReturn] = useState(false);
  const lastPathnameRef = useRef(pathname);
  const hasVisitedNonHomeRef = useRef(pathname !== "/");
  const delayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const completeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const failsafeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (delayTimerRef.current) {
      clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
    if (completeTimerRef.current) {
      clearTimeout(completeTimerRef.current);
      completeTimerRef.current = null;
    }
    if (failsafeTimerRef.current) {
      clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
  }, []);

  const completeNavigation = useCallback(() => {
    clearTimers();
    setPhase((current) => {
      if (current === "idle") {
        return "idle";
      }
      completeTimerRef.current = setTimeout(() => {
        setPhase("idle");
      }, 260);
      return "completing";
    });
  }, [clearTimers]);

  const startNavigation = useCallback(
    (targetPath: string) => {
      if (
        introState === "playing" ||
        !pageTransitionConfig.progressLineEnabled ||
        !isTransitionEnabledForPath(targetPath)
      ) {
        return;
      }

      clearTimers();

      delayTimerRef.current = setTimeout(() => {
        setPhase("pending");
      }, pageTransitionConfig.progressDelay);

      failsafeTimerRef.current = setTimeout(() => {
        completeNavigation();
      }, 8000);
    },
    [clearTimers, completeNavigation, introState],
  );

  // Rota commit edildiğinde ilerleme çizgisini tamamla ve dönüş ziyaretini izle
  useEffect(() => {
    if (pathname !== "/") {
      hasVisitedNonHomeRef.current = true;
    } else if (hasVisitedNonHomeRef.current) {
      setIsHomeReturn(true);
    }
    if (lastPathnameRef.current !== pathname) {
      lastPathnameRef.current = pathname;
      completeNavigation();
    }
  }, [pathname, completeNavigation]);

  // Geçerli iç link tıklamalarını ve tarayıcı geri/ileri geçişlerini izle
  useEffect(() => {
    function handleDocumentClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      if (
        anchor.hasAttribute("download") ||
        (anchor.target && anchor.target !== "_self")
      ) {
        return;
      }

      const rawHref = anchor.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:")
      ) {
        return;
      }

      let parsedUrl: URL;
      try {
        parsedUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (parsedUrl.origin !== window.location.origin) {
        return;
      }

      // Yalnızca query (?q=) veya hash (#...) değişiminde sayfa geçişi tetikleme
      if (parsedUrl.pathname === window.location.pathname) {
        return;
      }

      startNavigation(parsedUrl.pathname);
    }

    function handlePopState() {
      if (window.location.pathname !== lastPathnameRef.current) {
        startNavigation(window.location.pathname);
      }
    }

    document.addEventListener("click", handleDocumentClick, true);
    window.addEventListener("popstate", handlePopState);

    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
      window.removeEventListener("popstate", handlePopState);
      clearTimers();
    };
  }, [startNavigation, clearTimers]);

  return (
    <PageTransitionContext.Provider
      value={{
        phase,
        isNavigating: phase === "pending",
        introState,
        setIntroState,
        isHomeReturn,
      }}
    >
      {children}
    </PageTransitionContext.Provider>
  );
}
