"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { PublicCvInfo } from "@/types/portfolio";

interface CvContextValue {
  latestCv: PublicCvInfo | null;
  isLoading: boolean;
  error: string | null;
  refreshCv: () => Promise<void>;
}

const CvContext = createContext<CvContextValue | undefined>(undefined);

export function CvProvider({ children }: { children: ReactNode }) {
  const [latestCv, setLatestCv] = useState<PublicCvInfo | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refreshCv = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/cv/latest", {
        cache: "no-store",
      });
      const payload = (await response.json()) as {
        data?: PublicCvInfo;
        error?: string;
      };

      if (!response.ok || !payload.data) {
        setLatestCv(null);
        setError(
          payload.error ||
            "No resume is currently published. Please check back soon or contact me directly."
        );
        return;
      }

      setLatestCv(payload.data);
    } catch {
      setLatestCv(null);
      setError("Unable to check resume availability right now.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCv();
  }, [refreshCv]);

  return (
    <CvContext.Provider value={{ latestCv, isLoading, error, refreshCv }}>
      {children}
    </CvContext.Provider>
  );
}

export function useLatestCv(): CvContextValue {
  const ctx = useContext(CvContext);
  if (!ctx) {
    throw new Error("useLatestCv must be used within a CvProvider");
  }
  return ctx;
}
