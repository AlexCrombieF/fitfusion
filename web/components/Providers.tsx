"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { SessionProvider } from "next-auth/react";

function ThemeSync() {
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("ff-ui") || "{}");
      if (stored?.state?.theme === "light") {
        document.documentElement.classList.add("light");
      }
    } catch { /* ignore */ }
  }, []);
  return null;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 60 * 1000, retry: 1 },
        },
      })
  );

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeSync />
        {children}
      </QueryClientProvider>
    </SessionProvider>
  );
}
