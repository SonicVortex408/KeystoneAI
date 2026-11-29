# KEYSTONE AI — Intelligent Career Development

> Build your future with intention.

**Tell Keystone where you want to go. It finds out where you stand, shows you what you're missing, and builds the path to get you there.**

KEYSTONE AI turns a career goal into a personal development plan. It reads a student's **real evidence** (GitHub repositories, accepted Codeforces solves, skill checks and project work), maps it onto a skill tree, measures the gap to a target role, and uses AI to plan a roadmap, projects and opportunities that close that gap. The AI plans and explains, but it **never invents progress**: every skill status is computed from evidence.

![Landing](docs/screens/01-landing.png)

## The six experiences

| | Screen | What it does |
|---|---|---|
| 01 | **Career Intelligence** (`/dashboard`) | Readiness ring, tier progress, next best action, readiness over time, domain breakdown, opportunity matches |
| 02 | **Knowledge Garden** (`/garden`) | Interactive skill tree, laid out left to right by prerequisite depth. Missing skills glow electric blue; hovering a skill lights up its prerequisite chain; clicking opens its evidence drawer |
| 03 | **Skill Intelligence** (`/skills`) | Demonstrated-vs-claimed radar, GitHub / Codeforces sync, skill checks, full evidence table |
| 04 | **Project Bloom** (`/projects`) | Projects ranked by how much of *your* gap they close. Build paths, "learn first vs learn by building", and a linked repo to ship |
| 05 | **Opportunity Intelligence** (`/opportunities`) | Real programmes (GSoC, LFX, SRFP, DAAD WISE, …) scored by the share of required skills you can show today |
| 06 | **AI Advisor** (`/advisor`) | Gemini-planned roadmap (timeline) and advice cards. Output is schema-validated and restricted to real skills and projects |

Onboarding (`/onboarding`) ends with the signature **Career Blueprint Reveal**: the goal appears, skill connections draw themselves, missing skills light up, and the path assembles.

## Evidence, not self-rating

| Status | Rule |
|---|---|
| Introduced | Any evidence, including self-reported |
| Practising | ≥ 1 point of *demonstrated* evidence |
| Proficient | ≥ 3 points |
| Mastered | ≥ 6 points from **at least two independent sources** |
| Readiness score | Hidden until 3 pieces of demonstrated evidence exist; weighted core ×3, recommended ×2, strengthening ×1 |

Self-reported skills are shown (in amber) but never count toward readiness.

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · **GSAP** (blueprint reveal, skill-tree drawing, ScrollTrigger landing, roadmap timeline) · **Framer Motion** (navigation, drawers, modals, cards, layout transitions) · Recharts · Zod · Gemini (`@google/genai`) with model fallback · Zustand (local persistence) · Lucide icons · Geist + Inter.

GSAP and Framer Motion never animate the same DOM properties: GSAP owns the SVG timelines, and Framer Motion owns the interactive UI.

## Run it

```bash
npm install
cp .env.example .env.local   # add GEMINI_API_KEY (free tier works) — optional
npm run dev
```

Without a Gemini key, the roadmap and advisor fall back to a deterministic, rule-based planner (labelled as such in the UI). "Explore a demo profile" loads a clearly marked sample student.

```bash
npm test         # mastery, gap ordering, inference and planner tests
npm run build
```

## Prior work

The skill-tree and mastery logic are adapted from my earlier projects **CuteCode** (Knowledge Garden graph, gap tiers, project build paths, GitHub/Codeforces importers, India opportunities data) and **TheCipher** (evidence-based mastery ladder, Gemini model picker with fallback, rate limiting / access guard). All other code is new for this project.

## Screens

See [`docs/screens`](docs/screens).
