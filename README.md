# KEYSTONE AI — Intelligent Career Development

> Build your future with intention.

**Tell Keystone where you want to go. It finds out where you stand, shows you what you're missing, and builds the path to get you there.**

KEYSTONE AI turns a career goal into a personal development plan. It reads a student's **real evidence** (GitHub repositories, accepted Codeforces solves, skill checks and project work), maps it onto a skill tree, measures the gap to a target role, and uses AI to plan a roadmap, projects and opportunities that close that gap. The AI plans and explains, but it **never invents progress**: every skill status is computed from evidence.

**Live app:** https://keystone-ai-nine.vercel.app

**Demo video (4:56):** [docs/demo/keystone-ai-demo.mp4](docs/demo/keystone-ai-demo.mp4)

[![Career Blueprint Reveal — click to watch the full demo](docs/demo/blueprint-reveal.gif)](docs/demo/keystone-ai-demo.mp4)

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

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · **Supabase** (Auth + Postgres with row-level security) · **GSAP** (blueprint reveal, skill-tree drawing, ScrollTrigger landing, roadmap timeline) · **Framer Motion** (navigation, drawers, modals, cards, layout transitions) · Recharts · Zod · Gemini (`@google/genai`) with model fallback · Zustand (local-first store, synced to Supabase) · Lucide icons · Geist + Inter.

GSAP and Framer Motion never animate the same DOM properties: GSAP owns the SVG timelines, and Framer Motion owns the interactive UI.

## Accounts and database (Supabase)

Sign in with **GitHub** (which also pre-fills your handle for evidence import) or an **email link / one-time code**. Each user's data lives in Postgres, protected by row-level security:

| Table | Holds |
|---|---|
| `profiles` | name, target role, GitHub / Codeforces handles, hours per week (created automatically on sign-up) |
| `evidence` | every piece of skill evidence: source, strength, label, link, date |
| `project_steps` | completed Project Bloom build steps |
| `saved_opportunities` | bookmarked programmes |
| `roadmaps` | the latest AI or rule-based roadmap |

The app is local-first: the UI reads an in-browser store, and `lib/supabase/sync.ts` loads your rows on sign-in and pushes row-level diffs after each change (it keeps working offline and syncs when you reconnect). If you used Keystone before signing in, that work is uploaded to your new account. The demo profile is never saved to an account.

**Setup**

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL editor, run [`supabase/migrations/0001_keystone_schema.sql`](supabase/migrations/0001_keystone_schema.sql).
3. Authentication → URL Configuration: set the Site URL to your deployed URL, and add `http://localhost:3000/auth/callback` and `https://<your-domain>/auth/callback` to Redirect URLs.
4. Authentication → Providers → GitHub: enable it with a GitHub OAuth app whose callback is `https://<project-ref>.supabase.co/auth/v1/callback`.
5. Optional: to sign in by code as well as by link, add `{{ .Token }}` to the Magic Link email template.
6. Put `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local`.

Without these variables, Keystone runs in **local mode**: no sign-in, and everything stays in the browser.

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

## Deploy (Vercel)

Live: **https://keystone-ai-nine.vercel.app**

1. In Vercel → Project → Settings → Environment Variables, add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `GEMINI_API_KEY` (optionally `GITHUB_TOKEN`), then redeploy. `NEXT_PUBLIC_*` values are baked in at build time, so a redeploy is required.
2. In Supabase → Authentication → URL Configuration, set the Site URL to your Vercel URL and add `https://<your-domain>/auth/callback` to Redirect URLs.

Deploy from the CLI with `npx vercel deploy --prod`, or connect the GitHub repository in Vercel for automatic deploys on every push.

## Prior work

The skill-tree and mastery logic are adapted from my earlier projects **CuteCode** (Knowledge Garden graph, gap tiers, project build paths, GitHub/Codeforces importers, India opportunities data) and **TheCipher** (evidence-based mastery ladder, Gemini model picker with fallback, rate limiting / access guard). All other code is new for this project.

## Screens

See [`docs/screens`](docs/screens).
