import assert from "node:assert/strict";
import { test } from "node:test";
import { inferFromCodeforces, inferFromRepos } from "../lib/infer.ts";
import { gaps, nextAction, readiness, skillState, type EvidenceItem } from "../lib/mastery.ts";
import { rulePlan } from "../lib/plan.ts";
import { ROLE_BY_ID } from "../lib/roles.ts";
import { depth, SKILL_BY_ID } from "../lib/skills.ts";

const ev = (skillId: string, source: EvidenceItem["source"], strength: 1 | 2 | 3, id = `${source}:${skillId}:${strength}`): EvidenceItem => ({ id, skillId, source, strength, label: "x", at: new Date().toISOString() });

test("self-reported evidence never counts as demonstrated", () => {
  const s = skillState("react", [ev("react", "self", 3)]);
  assert.equal(s.status, "introduced");
  assert.equal(s.selfOnly, true);
  assert.equal(s.weight, 0);
});

test("mastery needs two independent sources", () => {
  assert.equal(skillState("react", [ev("react", "github", 3), ev("react", "github", 3, "b")]).status, "proficient");
  assert.equal(skillState("react", [ev("react", "github", 3), ev("react", "assessment", 3)]).status, "mastered");
});

test("readiness is withheld until there are 3 pieces of evidence", () => {
  const role = ROLE_BY_ID.frontend;
  assert.equal(readiness(role, [ev("react", "github", 3), ev("git", "github", 3)]).score, null);
  assert.equal(typeof readiness(role, [ev("react", "github", 3), ev("git", "github", 3), ev("html-css", "github", 3)]).score, "number");
});

test("gaps come out in prerequisite order and the next action is unblocked", () => {
  const role = ROLE_BY_ID.frontend;
  const states = Object.fromEntries(Object.keys(SKILL_BY_ID).map((id) => [id, skillState(id, [])]));
  const g = gaps(role, states).map((x) => x.id);
  for (const id of g) for (const p of SKILL_BY_ID[id].prereqs) if (g.includes(p)) assert.ok(g.indexOf(p) < g.indexOf(id), `${p} before ${id}`);
  const next = nextAction(role, states)!;
  assert.equal(depth(next.skillId), 0);
});

test("the skill graph has no cycles and every prerequisite exists", () => {
  for (const s of Object.values(SKILL_BY_ID)) {
    for (const p of s.prereqs) assert.ok(SKILL_BY_ID[p], `${s.id} → ${p}`);
    assert.ok(Number.isFinite(depth(s.id)));
  }
});

test("GitHub inference maps languages and topics to skills", () => {
  const out = inferFromRepos("u", [{ name: "shop", url: "", language: "TypeScript", languages: ["CSS"], topics: ["nextjs", "prisma"], description: "", stars: 0, pushedAt: "" }]);
  const ids = new Set(out.map((e) => e.skillId));
  for (const id of ["typescript", "javascript", "html-css", "nextjs", "react", "sql", "git"]) assert.ok(ids.has(id), id);
});

test("Codeforces inference bands by solve count", () => {
  const out = inferFromCodeforces({ handle: "h", rating: 1200, rank: "pupil", solved: 30, tags: { dp: 16, greedy: 3 }, languages: { "GNU C++17": 30 } });
  assert.equal(out.find((e) => e.skillId === "dp")?.strength, 3);
  assert.equal(out.find((e) => e.skillId === "greedy-math")?.strength, 1);
  assert.equal(out.find((e) => e.skillId === "java-cpp")?.strength, 3);
});

test("rule-based roadmap only schedules real skills", () => {
  const plan = rulePlan("ml", [], 8);
  assert.ok(plan.phases.length > 0);
  for (const p of plan.phases) for (const s of p.skills) assert.ok(SKILL_BY_ID[s]);
});

test("profile URLs are accepted as handles", async () => {
  const { normalizeHandle } = await import("../lib/infer.ts");
  assert.equal(normalizeHandle("https://codeforces.com/profile/riyapataskar"), "riyapataskar");
  assert.equal(normalizeHandle("github.com/SonicVortex408/"), "SonicVortex408");
  assert.equal(normalizeHandle(" @tourist "), "tourist");
});
