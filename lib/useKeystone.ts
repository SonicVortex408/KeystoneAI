"use client";

import { useEffect, useMemo, useState } from "react";
import { summary } from "./mastery";
import { useStore } from "./store";

export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

/** Everything the workspace screens need, derived from the stored evidence. */
export function useKeystone() {
  const roleId = useStore((s) => s.roleId) ?? "fullstack";
  const evidence = useStore((s) => s.evidence);
  return useMemo(() => summary(roleId, evidence), [roleId, evidence]);
}
