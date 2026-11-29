"use client";

import { useEffect } from "react";
import { startSync } from "@/lib/supabase/sync";

/** Starts Supabase auth + sync once per page load (no-op in local mode). */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => startSync(), []);
  return <>{children}</>;
}
