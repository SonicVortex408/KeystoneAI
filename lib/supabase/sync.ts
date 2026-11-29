"use client";

// Keeps the local store and Supabase in step.
// The store stays the single source the UI reads (instant, works offline); this module
// loads the signed-in user's rows on sign-in and pushes row-level diffs after each change.
// The demo profile never syncs.

import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { create } from "zustand";
import type { EvidenceItem } from "../mastery";
import { useStore, type Roadmap } from "../store";
import { supabase } from "./client";
import { supabaseConfigured } from "./config";

export type AuthStatus = "unconfigured" | "loading" | "signed-out" | "signed-in";
export type SyncStatus = "idle" | "syncing" | "synced" | "error";

type AuthState = {
  status: AuthStatus;
  email: string | null;
  avatar: string | null;
  sync: SyncStatus;
  error: string | null;
  /** True once the first pull after sign-in has finished. */
  loaded: boolean;
};

export const useAuth = create<AuthState>(() => ({
  status: supabaseConfigured ? "loading" : "unconfigured",
  email: null,
  avatar: null,
  sync: "idle",
  error: null,
  loaded: false,
}));

type Snapshot = {
  profile: string;
  evidence: Map<string, string>;
  steps: Set<string>;
  saved: Set<string>;
  roadmap: string;
};

let userId: string | null = null;
let last: Snapshot | null = null;
let applying = false;
let timer: ReturnType<typeof setTimeout> | null = null;
let started = false;

type S = ReturnType<typeof useStore.getState>;

const profileRow = (s: S) => ({ name: s.name, role_id: s.roleId, github: s.github === "demo" ? "" : s.github, codeforces: s.codeforces === "demo" ? "" : s.codeforces, hours_per_week: s.hoursPerWeek });
const evidenceRow = (e: EvidenceItem) => ({ id: e.id, skill_id: e.skillId, source: e.source, strength: e.strength, label: e.label, detail: e.detail ?? null, url: e.url ?? null, at: e.at });
const stepKeys = (s: S) => new Set(Object.entries(s.steps).flatMap(([p, ids]) => ids.map((id) => `${p}/${id}`)));

function snapshot(s: S): Snapshot {
  return {
    profile: JSON.stringify(profileRow(s)),
    evidence: new Map(s.evidence.map((e) => [e.id, JSON.stringify(evidenceRow(e))])),
    steps: stepKeys(s),
    saved: new Set(s.saved),
    roadmap: JSON.stringify(s.roadmap),
  };
}

function describe(e: unknown) {
  const m = e && typeof e === "object" && "message" in e ? String((e as { message: unknown }).message) : String(e);
  if (/does not exist|Could not find the table/i.test(m)) return "Database tables are missing — run supabase/migrations/0001_keystone_schema.sql in your Supabase project.";
  if (/Failed to fetch|NetworkError/i.test(m)) return "Offline — changes are kept on this device and will sync when you reconnect.";
  return m;
}

function hasLocalWork(s: S) {
  return !s.demo && (Boolean(s.roleId) || s.evidence.length > 0);
}

/** Load the user's rows. First sign-in on a device with local work uploads that work instead. */
export async function pull(sb: SupabaseClient, session: Session) {
  userId = session.user.id;
  useAuth.setState({ sync: "syncing", error: null });
  try {
    const [profile, evidence, steps, saved, roadmap] = await Promise.all([
      sb.from("profiles").select("*").eq("id", userId).maybeSingle(),
      sb.from("evidence").select("*").eq("user_id", userId),
      sb.from("project_steps").select("project_id, step_id").eq("user_id", userId),
      sb.from("saved_opportunities").select("opportunity_id").eq("user_id", userId),
      sb.from("roadmaps").select("*").eq("user_id", userId).maybeSingle(),
    ]);
    for (const r of [profile, evidence, steps, saved, roadmap]) if (r.error) throw r.error;

    const local = useStore.getState();
    const remoteEmpty = !profile.data?.role_id && !(evidence.data ?? []).length;
    const meta = session.user.user_metadata ?? {};

    if (remoteEmpty && hasLocalWork(local)) {
      // Keep what this person did before signing in; the push below uploads it.
      last = { profile: "", evidence: new Map(), steps: new Set(), saved: new Set(), roadmap: "null" };
      if (!local.github && typeof meta.user_name === "string") useStore.setState({ github: meta.user_name });
    } else {
      const p = profile.data;
      const stepMap: Record<string, string[]> = {};
      for (const r of steps.data ?? []) (stepMap[r.project_id] ??= []).push(r.step_id);
      const rm = roadmap.data;
      applying = true;
      useStore.setState({
        demo: false,
        name: p?.name || (typeof meta.full_name === "string" ? meta.full_name.split(" ")[0] : "") || "",
        roleId: p?.role_id ?? null,
        github: p?.github || (typeof meta.user_name === "string" ? meta.user_name : ""),
        codeforces: p?.codeforces ?? "",
        hoursPerWeek: p?.hours_per_week ?? 8,
        evidence: (evidence.data ?? []).map((r) => ({ id: r.id, skillId: r.skill_id, source: r.source, strength: r.strength, label: r.label, detail: r.detail ?? undefined, url: r.url ?? undefined, at: r.at })),
        steps: stepMap,
        saved: (saved.data ?? []).map((r) => r.opportunity_id),
        roadmap: rm ? ({ roleId: rm.role_id, summary: rm.summary, phases: rm.phases, source: rm.source, at: rm.created_at } as Roadmap) : null,
      });
      applying = false;
      last = snapshot(useStore.getState());
    }
    useAuth.setState({ loaded: true });
    await push(sb);
  } catch (e) {
    applying = false;
    useAuth.setState({ sync: "error", error: describe(e), loaded: true });
  }
}

/** Write only what changed since the last successful sync. */
async function push(sb: SupabaseClient) {
  if (!userId || !last) return;
  const s = useStore.getState();
  if (s.demo) return;
  const now = snapshot(s);
  const ops: PromiseLike<{ error: unknown }>[] = [];

  if (now.profile !== last.profile) ops.push(sb.from("profiles").upsert({ id: userId, ...profileRow(s) }));

  const upserts = s.evidence.filter((e) => last!.evidence.get(e.id) !== now.evidence.get(e.id)).map((e) => ({ user_id: userId, ...evidenceRow(e) }));
  if (upserts.length) ops.push(sb.from("evidence").upsert(upserts, { onConflict: "user_id,id" }));
  const removed = [...last.evidence.keys()].filter((id) => !now.evidence.has(id));
  if (removed.length) ops.push(sb.from("evidence").delete().eq("user_id", userId).in("id", removed));

  const addSteps = [...now.steps].filter((k) => !last!.steps.has(k));
  const delSteps = [...last.steps].filter((k) => !now.steps.has(k));
  if (addSteps.length) ops.push(sb.from("project_steps").upsert(addSteps.map((k) => ({ user_id: userId, project_id: k.split("/")[0], step_id: k.split("/")[1] }))));
  for (const k of delSteps) ops.push(sb.from("project_steps").delete().eq("user_id", userId).eq("project_id", k.split("/")[0]).eq("step_id", k.split("/")[1]));

  const addSaved = [...now.saved].filter((k) => !last!.saved.has(k));
  const delSaved = [...last.saved].filter((k) => !now.saved.has(k));
  if (addSaved.length) ops.push(sb.from("saved_opportunities").upsert(addSaved.map((opportunity_id) => ({ user_id: userId, opportunity_id }))));
  if (delSaved.length) ops.push(sb.from("saved_opportunities").delete().eq("user_id", userId).in("opportunity_id", delSaved));

  if (now.roadmap !== last.roadmap) {
    const r = s.roadmap;
    ops.push(r ? sb.from("roadmaps").upsert({ user_id: userId, role_id: r.roleId, summary: r.summary, phases: r.phases, source: r.source, created_at: r.at }) : sb.from("roadmaps").delete().eq("user_id", userId));
  }

  if (!ops.length) {
    useAuth.setState({ sync: "synced" });
    return;
  }
  useAuth.setState({ sync: "syncing" });
  try {
    const results = await Promise.all(ops);
    const failed = results.find((r) => r.error);
    if (failed) throw failed.error;
    last = now;
    useAuth.setState({ sync: "synced", error: null });
  } catch (e) {
    useAuth.setState({ sync: "error", error: describe(e) });
  }
}

/** Start listening for auth changes and store edits. Safe to call more than once. */
export function startSync() {
  const sb = supabase();
  if (started || !sb) return;
  started = true;

  sb.auth.onAuthStateChange((event, session) => {
    if (!session) {
      userId = null;
      last = null;
      useAuth.setState({ status: "signed-out", email: null, avatar: null, sync: "idle", loaded: false });
      return;
    }
    const meta = session.user.user_metadata ?? {};
    useAuth.setState({ status: "signed-in", email: session.user.email ?? null, avatar: typeof meta.avatar_url === "string" ? meta.avatar_url : null });
    // Defer: Supabase recommends not awaiting other calls inside this callback.
    if (event === "INITIAL_SESSION" || event === "SIGNED_IN" || (event === "USER_UPDATED" && !last)) setTimeout(() => void pull(sb, session), 0);
  });

  useStore.subscribe(() => {
    if (applying || !userId || !last) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => void push(sb), 700);
  });

  window.addEventListener("online", () => {
    if (userId && last) void push(sb);
  });
}

/** Reload this account's data — used to leave the demo profile while signed in. */
export async function reloadFromCloud() {
  const sb = supabase();
  if (!sb) return;
  const { data } = await sb.auth.getSession();
  if (data.session) await pull(sb, data.session);
}

export async function signOut() {
  const sb = supabase();
  if (timer) clearTimeout(timer);
  if (sb && userId && last) await push(sb);
  await sb?.auth.signOut();
  useStore.getState().reset();
}
