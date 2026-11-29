# KEYSTONE AI — Intelligent Career Development

> Build your future with intention.

**Tell Keystone where you want to go. It discovers where you stand, shows you what you're missing, and builds the path to get you there.**

KEYSTONE AI is an AI-powered career development platform for students. Instead of asking you to rate yourself, it reads **real evidence** (your GitHub repositories, your accepted Codeforces solutions, skill checks you pass and projects you build), maps it onto a skill tree, measures the gap to the role you want, and uses Gemini to plan a personalised roadmap, projects and opportunities that close that gap.

The AI plans and explains. It **never invents progress**: every skill status and readiness score is computed from evidence, with rules you can read below.

| | |
|---|---|
| **Live app** | https://keystone-ai-nine.vercel.app |
| **Demo video** (4:56, screen recording) | [docs/demo/keystone-ai-demo.mp4](docs/demo/keystone-ai-demo.mp4) |
| **Try it without an account** | Open the live app → **Explore a demo profile** |

[![Career Blueprint Reveal — click to watch the full demo](docs/demo/blueprint-reveal.gif)](docs/demo/keystone-ai-demo.mp4)

---

## Contents

1. [The problem](#the-problem)
2. [Feature walkthrough](#feature-walkthrough)
3. [How evidence becomes a skill level](#how-evidence-becomes-a-skill-level)
4. [How the AI is used, and where it is not](#how-the-ai-is-used-and-where-it-is-not)
5. [Stack](#stack) · [Accounts and database](#accounts-and-database-supabase) · [Run it](#run-it) · [Deploy](#deploy-vercel)

## The problem

Students are told to "build skills for the job you want", but nobody tells them honestly where they stand. Most career tools rely on self-rating, which is unreliable in both directions: beginners overrate themselves, and capable students undersell what they've built. Advice is generic, roadmaps ignore what you already know, and opportunity lists don't say whether you're ready to apply.

Keystone answers three questions with evidence:

1. **Where do I stand?** Skills inferred from what you've actually built and solved.
2. **What am I missing?** The gap between your evidence and your target role, in prerequisite order.
3. **How do I get there?** One next action, a week-by-week roadmap, projects that close specific gaps, and opportunities matched to what you can prove today.

---

## Feature walkthrough

The GIFs below are cut from the [demo video](docs/demo/keystone-ai-demo.mp4) of the deployed app, sped up slightly. Click any GIF to open the full recording.

### 1. Landing page — the Career Blueprint concept

![Landing page](docs/demo/01-landing.gif)

- The headline **"Build your future with intention."** reveals word by word (GSAP timeline), and a live sample **Career Blueprint** plays in the hero.
- Scrolling reveals **Discover → Develop → Advance** (a GSAP ScrollTrigger line draws across the three stages), the six product areas, and the **"Evidence, not self-rating"** rules that every score in the app follows.
- Two entry points: **Start your blueprint** (sign in and onboard) or **Explore a demo profile** (a clearly labelled sample student, no account needed).

### 2. Sign in — Supabase Auth

![Sign in](docs/demo/02-sign-in.gif)

- **Continue with GitHub** (OAuth) or an **email sign-in link** with a one-time-code fallback for when the email opens on another device.
- Signing in with GitHub **pre-fills your GitHub handle**, so evidence can be imported immediately.
- The page checks which providers are enabled on the Supabase project and disables any that are off, so users never land on a raw error page.
- Every user's data is stored in Postgres behind **row-level security** (see [Accounts and database](#accounts-and-database-supabase)).

### 3. Onboarding, step 1 — choose a direction

![Choose a target role](docs/demo/03-choose-role.gif)

- Pick a target role: **Frontend, Backend, Full-Stack, Machine Learning, AI Application Engineer, Software Engineer (SDE) or Data Analyst**.
- Each role is defined by **core**, **recommended** and **strengthening** skills (adapted from the gap tiers of CuteCode's University Explorer), and each card previews its core skills.

### 4. Onboarding, step 2 — show Keystone where you stand

![Evidence import](docs/demo/04-evidence-import.gif)

- **GitHub import:** reads your public, non-fork repositories (languages, topics, names and descriptions) and maps them to skills, e.g. TypeScript + `nextjs` topic → TypeScript, JavaScript, Next.js, React. In the recording it read **9 repositories and found 10 skill signals**.
- **Codeforces import:** reads your accepted solutions and maps problem tags to algorithm skills (`dp` → Dynamic programming, `graphs`/`trees` → Trees & graphs, …), with strength banded by solve count.
- You can paste a bare handle **or a profile URL** (`https://codeforces.com/profile/…`, `github.com/…`).
- **Anything else you know?** You can mark skills you can't show yet. They appear in **amber as self-reported** and never count toward readiness until something backs them up.

### 5. The Career Blueprint Reveal (signature animation)

![Career Blueprint Reveal](docs/demo/blueprint-reveal.gif)

A GSAP timeline built from **your** data:

1. A dark blueprint canvas appears.
2. Your **career goal** emerges at the centre.
3. Core and supporting skills connect to it, and prerequisite links draw themselves.
4. Skills you **haven't demonstrated yet illuminate in electric blue**; demonstrated skills stay white.
5. **Your path** draws from the goal to each missing skill, in learning order.

Then **Enter your workspace** transitions into the dashboard.

### 6. Career Intelligence — the dashboard

![Dashboard](docs/demo/05-dashboard.gif)

- **Readiness ring:** an evidence-based score for the target role, weighted core ×3, recommended ×2, strengthening ×1. It stays **hidden until there are at least 3 pieces of demonstrated evidence**, so a new user sees "Not enough evidence yet" instead of a made-up number.
- **Tier progress:** proficient skills out of total for core, recommended and strengthening.
- **Next best action:** one recommendation, not fifty. It's the most important gap whose prerequisites are already in place, with the reason ("You're already practising this — 1 more point of evidence makes it proficient") and buttons to **Prove it** (skill check) or **See in garden**.
- **KPI tiles:** demonstrated, developing, to-develop and evidence counts (demonstrated vs. self-reported).
- **Readiness over time:** recomputed for each of the last 10 weeks from the dates of your evidence. It's real history, not decoration.
- **Readiness by domain**, evidence counts by source, a skill overview with a 4-step mastery ladder per skill, **opportunity matches**, a link to live Internshala listings for your role, and your latest evidence.

### 7. Knowledge Garden — the skill tree

![Knowledge Garden](docs/demo/12-knowledge-garden.gif)

- **30 skills across 6 domains** (Foundations, Algorithms, Frontend, Backend, Data & ML, Delivery), laid out **left to right by prerequisite depth**: roots on the left, advanced skills on the right. The structure is adapted from CuteCode's Knowledge Garden.
- On load, GSAP draws the tree **column by column**, and every connection draws itself.
- **White** = mastered, **blue fill** = proficient, **dashed glowing blue** = still to develop on your path, faded = off your path. A thin bar inside a node shows progress within "practising".
- **Hover any skill** and its whole prerequisite chain lights up, while everything else dims.
- Toggle **My role path / Everything**.
- **Click a skill** to open the evidence drawer: status, every piece of evidence with source and strength, points to the next level, what it **builds on** and **unlocks**, and how to close the gap (skill check, matching projects, a free learning resource).

> The Knowledge Garden isn't in the screen recording; this GIF was captured from the same app using the demo profile.

### 8. Skill checks — prove it in under a minute

![Skill check](docs/demo/06-skill-check.gif)

- Short, conceptual checks for 10 skills (JavaScript, React, TypeScript, Python, SQL, REST APIs, Git, arrays & hashing, statistics, ML fundamentals).
- Each question explains **why** after you answer.
- Getting **every answer right on the first try** records "Skill check" evidence (strength 2), and the profile updates instantly everywhere.

### 9. Skill Intelligence — demonstrated vs. claimed

![Skill Intelligence](docs/demo/07-skill-intelligence.gif)

- **Radar chart** per domain: what you've **demonstrated** (solid blue) vs. what you've **claimed**, including self-reported (dashed amber). The gap between the two shapes is the honesty check.
- **Evidence sources:** re-sync GitHub and Codeforces at any time; each source shows its signal count.
- **Skill checks** list, with passed checks marked.
- **Skill profile table**, filterable by *Role path / Demonstrated / Self-reported / All*: role tier, 4-step ladder, status, evidence sources and evidence points for every skill. Rows animate as filters change (Framer Motion layout).

### 10. Project Bloom — build your way across the gap

![Project Bloom](docs/demo/08-project-bloom.gif)

- **7 projects**, ranked by how much of **your** gap they close (weighted by tier). The top one is marked **Best fit for your gaps**, and skill chips highlight exactly which gaps each project closes.
- Each project expands into a **build path**: 4 concrete steps, each naming the skills it exercises. Ticking a step records **project evidence** for those skills.
- **Learn first vs. ready to build:** tells you if the project assumes prerequisites you haven't practised yet (adapted from CuteCode's Project Bloom).
- **Ship it:** after finishing all steps, link the public GitHub repository to record stronger evidence for every skill in the project.

### 11. Opportunity Intelligence — where you can apply, credibly

![Opportunities](docs/demo/09-opportunities.gif)

- Real programmes: **Google Summer of Code, LFX Mentorship, IAS-INSA-NASI Summer Research Fellowship, DAAD WISE, Mitacs Globalink, IIT Kanpur SURGE and IIT Roorkee SPARK**, researched for CuteCode and dated.
- **Match %** = the share of the programme's skills you can demonstrate today (proficient counts fully, practising counts half). Chips show ✓ have, ~ partial and + missing skills.
- **Deadline badges** for programmes with a confirmed close date ("Closes in 1 day").
- Filter by type, **save** programmes, and open **live Internshala internships** for your target role.

### 12. Keystone AI Advisor — your path, explained

![AI Advisor](docs/demo/10-ai-advisor.gif)

- **Personalised roadmap:** Gemini plans 3–4 phases that close your gaps **in prerequisite order**, sized to your weekly hours (slider + **Replan**). Each phase has weeks, a focus, the skills it covers, checkable milestones and a recommended project. The GSAP timeline draws itself as phases appear.
- **Advice cards** (Next step / Why / Heads up): e.g. *"Why ML fundamentals has to wait — it builds on Data wrangling and Statistics & probability."*
- **Ask a question** in your own words ("Am I ready to apply for internships?") and get answers as structured cards.
- The badge shows what produced the plan: **Gemini · model** or **Rule-based planner** (the fallback when no AI key is configured or the AI service fails).

### 13. Changing direction

![Changing direction](docs/demo/11-change-direction.gif)

- Switch the target role at any time (**Change direction** in the sidebar). Your evidence is kept, and the blueprint, readiness, gaps, roadmap and matches are all recalculated for the new role. In the recording, the same evidence gives a different blueprint for **Backend Engineer**.

---

## How evidence becomes a skill level

Adapted from the evidence-based mastery model in TheCipher (`lib/mastery.ts`):

| Status | Rule |
|---|---|
| Not started | No evidence |
| Introduced | Any evidence, including self-reported |
| Practising | ≥ 1 point of **demonstrated** evidence |
| Proficient | ≥ 3 points |
| Mastered | ≥ 6 points from **at least two independent sources** (e.g. GitHub + a skill check) |
| Readiness score | Hidden until 3 pieces of demonstrated evidence exist; weighted core ×3, recommended ×2, strengthening ×1 |

| Evidence source | How strength is set (1–3) |
|---|---|
| GitHub | Number of original repositories using the skill (1 repo → 1, 2–4 → 2, 5+ → 3) |
| Codeforces | Accepted solves per topic (1–4 → 1, 5–14 → 2, 15+ → 3) |
| Skill check | Passing all questions first try → 2 |
| Project | Each build step → 1; shipping with a linked repo → 2 |
| Self-reported | Stored and shown, but counts for **0** |

Requiring two independent sources for "Mastered" means a single strong signal (lots of repos) can make you proficient, but mastery needs confirmation from a different kind of evidence.

## How the AI is used, and where it is not

| The AI does | The AI does not |
|---|---|
| Plan a phased roadmap in prerequisite order | Set or change any skill status |
| Explain why a gap matters and what to do next | Invent scores, percentages or progress |
| Answer free-form questions about your path | Reference skills or projects that don't exist in the app |

- The model receives a **fact sheet** computed from your evidence (statuses, tiers, prerequisites, open gaps, the project catalogue) and is told those statuses are facts.
- Responses use a **JSON schema** and are validated with **Zod**. Any skill or project ID not in the app is stripped. If the output is invalid, the **rule-based planner** answers instead.
- **Gemini model fallback** (from TheCipher): the newest Flash model is tried first; on overload or quota errors the next model is used.
- The API key stays **server-side** (Next.js API routes), with **rate limiting** and an optional access code.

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
npm test         # mastery, gap ordering, evidence inference, handle parsing and planner tests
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

Full-resolution screenshots are in [`docs/screens`](docs/screens); the feature GIFs and full recording are in [`docs/demo`](docs/demo).
