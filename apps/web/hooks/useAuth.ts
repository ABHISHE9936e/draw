"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  clearStoredToken,
  decodeTokenUser,
  getStoredToken,
} from "../lib/auth";
import type { AuthUser } from "../lib/types";

interface UseAuthOptions {
  redirectIfUnauthenticated?: boolean;
}

export function useAuth({ redirectIfUnauthenticated = false }: UseAuthOptions = {}) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const stored = getStoredToken();
      const decoded = decodeTokenUser(stored);

      if (!stored || !decoded) {
        clearStoredToken();
        setToken(null);
        setUser(null);
        setReady(true);
        if (redirectIfUnauthenticated) {
          router.replace("/signin");
        }
        return;
      }

      setToken(stored);
      setUser(decoded);
      setReady(true);
    }, 0);

    return () => window.clearTimeout(id);
  }, [redirectIfUnauthenticated, router]);

  const signOut = () => {
    clearStoredToken();
    setToken(null);
    setUser(null);
    router.replace("/signin");
  };

  return { ready, token, user, signOut };
}
