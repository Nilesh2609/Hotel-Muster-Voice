# CLAUDE.md: Rennschuh Voice (AI phone receptionist prototype)

This file is the source of truth for **how** we build. `PRD.md` is the source of truth for **what** we build (features, acceptance criteria). Read both fully before doing anything.
When a task is done, update the **Roadmap** checkboxes at the bottom.

---

## 1. What we're building

A **prototype** of an inbound AI phone receptionist for Hotel Rennschuh (Göttingen). It will be demoed to the owner on **Mon 23 Nov 2026**.

- The voice agent itself runs on **Retell AI** and is configured in the Retell dashboard, **not in this code**.
- Callers talk to it through a **web call in the browser** (no phone number).
- This app does four things:
  1. Demo page with a big "Call the hotel" button (web call)
  2. An endpoint the agent calls to **save requests** (custom function `create_request`)
  3. A webhook that **logs calls** (duration, summary)
  4. A **live requests board**, plus a "free minutes used" meter
- **Budget: €0.** Retell $10 signup credit (no card), Convex free tier, Vercel Hobby. Never add anything that costs money.
- **Prototype only:** the only callers are Nilesh's own test calls. No real guest data.
- Agent languages: German + English. App UI copy lives in `lib/copy.ts` in German (default) and English; the DE/EN switch in the menu picks one.
- Builder: Nilesh (product designer, intermediate coder). Explain non-obvious choices in 1–2 lines.

### In scope
1. `/`: owner dashboard (stats, live requests board, minutes meter, recent calls with transcripts)
2. `/call`: web call page (used for the phone demo in a smartphone browser)
3. `/api/retell/function`: `create_request` custom function endpoint
4. `/api/retell/webhook`: call event log
5. `/demo`: call + live board side by side; `/requests` redirects to `/`

### Out of scope (do NOT build unless asked)
Table reservations (a caller who wants a table gets a callback request instead), phone numbers, call transfer, outbound calls, live availability or PMS integration, payments, login/auth, email/SMS notifications, ElevenLabs integration, i18n framework.

---

## 2. Stack

- **Next.js** (App Router, TypeScript, no `src/` dir, import alias `@/*`)
- **Tailwind CSS** + **shadcn/ui**
- **Convex** (database, realtime)
- **Vercel** Hobby (hosting; the public URL Retell calls)
- `retell-sdk`: server only, for signature verification (added in Task 3)
- `retell-client-js-sdk` **v3** (`RetellClient`): browser web calls (added in Task 5)

Don't add other dependencies without asking first and saying why.

---

## 3. How it fits together

```
Browser (/ or /demo)
  └─ RetellClient.createWebCall({ agent_id })  ──►  Retell (speech-to-text + LLM + voice)
                                                      │
          create_request (custom function, POST) ◄────┤
          /api/retell/function  (Vercel, Node)        │
            verify X-Retell-Signature                 │
            validate args                             │
            fetchMutation(requests.saveFromAgent) ──► Convex
                                                      │
          call events (POST) ◄────────────────────────┘
          /api/retell/webhook
            verify signature
            fetchMutation(calls.upsertFromWebhook) ──► Convex

/requests board ◄── useQuery (realtime) ── Convex
```

**Swap-ability:** all Retell-specific code lives in `app/api/retell/*`, `lib/retell/*` and `components/CallButton.tsx`. Moving to ElevenLabs later should only replace those files. The Convex schema stays.

---

## 4. Core rules (never break these)

1. **Retell API key is server-only** (`RETELL_API_KEY`). The browser only gets the domain-restricted **public key** and the agent ID.
2. **Verify every Retell request** with the `X-Retell-Signature` header against the **raw request body** before parsing or writing anything. Invalid → HTTP 401, nothing stored. Dev-only exception: if `NODE_ENV === "development"` **and** `RETELL_SKIP_VERIFY === "true"`, skip verification so we can test with curl. Never in production.
3. **Convex writes from the agent go through Next.js only.** Convex functions are public by default, so `saveFromAgent` and `upsertFromWebhook` take a `serverSecret` argument checked against the Convex env var `CONVEX_SERVER_SECRET`. Never send that secret to the browser. (Exceptions: `requests.setStatus` and `settings.setAiEnabled`, used by the dashboard, are public because the prototype has no login and holds test data only.)
4. **Idempotent writes.** Retell retries a failed function call up to 2 times. Requests are deduplicated by `dedupeKey`; calls are upserted by `callId`.
5. **Answer the agent fast and in a fixed JSON shape** (the agent's prompt depends on it):
   - `{ "status": "saved", "reference": "R-4821" }`
   - `{ "status": "missing_fields", "fields": ["phone"] }`
   - `{ "status": "error" }`
   Always HTTP 200 for these three (so the agent can react). Never leak stack traces.
6. **Validate agent arguments server-side.** The LLM can make mistakes: required fields per type, dates `YYYY-MM-DD`, times `HH:mm`, departure after arrival, phone = `+` and digits, 6–20 chars.
7. **Times:** store UTC ms, display `Europe/Berlin` with `Intl.DateTimeFormat`. No manual offset maths. Dates as `dd.MM.yyyy` with weekday, times `HH:mm`.
8. **Data minimisation:** store only the schema fields. Test data only. `admin.clearTestData` (internal) wipes everything after the demo.
9. **Mobile-first and accessible:** min 44px tap targets, labels on all inputs, visible focus, status never by colour alone.
10. All UI strings in `lib/copy.ts`, in both German and English (same keys). Components read them with `useCopy()`.

---

## 5. Data model (Convex)

```ts
requests: {
  callId: string
  dedupeKey: string            // `${callId}:${type}:${phone}:${arrivalDate ?? ""}`
  reference: string            // "R-" + 4 digits, unique
  type: "room_booking" | "change_cancel" | "callback"
  guestName: string
  phone: string
  language: "de" | "en"
  summary: string              // one sentence in German, for staff
  urgent: boolean
  status: "new" | "done"
  createdAt: number            // UTC ms
  email?: string
  arrivalDate?: string         // YYYY-MM-DD
  departureDate?: string
  nights?: number
  guests?: number
  roomType?: string
  bookingName?: string
  changeDetails?: string
  topic?: string
  preferredTime?: string
  notes?: string
}
// indexes: by_dedupeKey [dedupeKey], by_reference [reference], by_createdAt [createdAt], by_status_createdAt [status, createdAt]

calls: {
  callId: string
  status: "started" | "ended" | "analyzed"
  startedAt?: number
  endedAt?: number
  durationMs?: number
  disconnectionReason?: string
  transcript?: string
  summary?: string
  updatedAt: number
}
// index: by_callId [callId], by_updatedAt [updatedAt]

settings: {                    // one row; no row = AI on
  aiEnabled: boolean           // false = callers get the normal reception line
  updatedAt: number            // UTC ms
}
```

---

## 6. Routes

| Route | Who | Purpose |
|---|---|---|
| `/` | owner | Dashboard: stats, live requests board (New/Done/All), minutes meter, recent calls |
| `/call` | demo | "Call Hotel Rennschuh" web call (phone demo) |
| `/demo` | demo | Call button + live requests side by side (desktop), stacked (mobile) |
| `/requests` | n/a | Redirects to `/` |
| `/api/retell/function` | Retell only | `create_request` custom function |
| `/api/retell/webhook` | Retell only | Call events (`call_started`, `call_ended`, `call_analyzed`) |

---

## 7. Folder structure

```
app/
  layout.tsx
  page.tsx                    # owner dashboard
  call/page.tsx               # call page
  demo/page.tsx
  requests/page.tsx           # redirect to /
  api/retell/function/route.ts
  api/retell/webhook/route.ts
components/
  ConvexClientProvider.tsx
  LanguageProvider.tsx        # DE/EN UI language (useCopy), saved per browser
  CallButton.tsx              # Retell browser SDK lives here only
  DashboardNav.tsx
  StatsBar.tsx
  RequestsBoard.tsx
  RequestCard.tsx
  CallsList.tsx
  MinutesMeter.tsx
  AgentToggle.tsx             # AI receptionist on/off
  LiveStatus.tsx
  ui/                         # shadcn
convex/
  schema.ts
  lib/secret.ts
  requests.ts
  calls.ts
  settings.ts
  admin.ts
lib/
  copy.ts
  time.ts
  retell/verify.ts
  retell/requestArgs.ts
```

---

## 8. Environment variables

| Name | Where | Notes |
|---|---|---|
| `NEXT_PUBLIC_CONVEX_URL` | `.env.local`, Vercel | Created by `npx convex dev` |
| `CONVEX_DEPLOY_KEY` | Vercel only | Production deploy key from the Convex dashboard |
| `CONVEX_SERVER_SECRET` | `.env.local`, Vercel, **and** Convex env (`npx convex env set`) | Random, e.g. `openssl rand -hex 32` |
| `RETELL_API_KEY` | `.env.local`, Vercel | Server only. Never `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_RETELL_PUBLIC_KEY` | `.env.local`, Vercel | Retell public key, domain-restricted |
| `NEXT_PUBLIC_RETELL_AGENT_ID` | `.env.local`, Vercel | The DE/EN agent |
| `NEXT_PUBLIC_RETELL_AGENT_ID_EN` | optional | Only if we fall back to a separate English agent |
| `RETELL_SKIP_VERIFY` | `.env.local` only | `true` only for local curl tests |

---

## 9. How to work with me

- **One task at a time.** Don't start the next roadmap item unless I ask.
- **I'm a designer, not a developer.** Do all technical work and testing yourself. Only ask me for simple click-and-paste steps in a website (dashboards, keys, a quick look at a page), in plain language, one short numbered list at a time. No terminal commands, JSON or code for me.
- Before writing code: list the files you'll create or change, then do it.
- After a task: tell me exactly what to run and what to check. Then update the roadmap.
- If a step needs me (Convex login, Vercel import, Retell dashboard, keys): **stop and tell me what to do or paste.** Never guess keys or fake env values.
- **Every Retell voice test costs free credit.** Never ask me to make a voice call when a curl or text test would do. Keep voice tests under 1 minute.
- If something conflicts with this file, ask before deviating.
- Never commit secrets. `.env.local` stays in `.gitignore`.

---

## 10. TASK 1: Initialize and deploy (do this now)

**Goal:** a deployed Next.js + Tailwind + shadcn + Convex app with placeholder pages, so Retell has a public HTTPS URL to call.

**Steps**
1. Scaffold Next.js in the current folder, non-interactively:
   `npx create-next-app@latest . --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm`
   If it refuses because the folder isn't empty, scaffold into `./tmp-app`, move everything up, delete `tmp-app`, and keep CLAUDE.md untouched.
2. `npx shadcn@latest init -d`, then add: `button card badge table tabs progress separator sonner`.
3. `npm install convex`.
4. **Stop and ask me to run `npx convex dev`** in a separate terminal. Wait until I confirm.
5. Create `components/ConvexClientProvider.tsx`, wrap `app/layout.tsx` with it, add `<Toaster />`.
6. Create `lib/copy.ts` (all UI strings, English for now) and `lib/time.ts` (Berlin formatting helpers: date with weekday, `HH:mm`, duration `3m 12s`).
7. Placeholder pages: `/` ("Hotel Rennschuh: AI receptionist prototype"), `/demo`, `/requests`. Mobile-first container.
8. Metadata: title "Rennschuh Voice", mobile viewport.
9. Make sure `.env.local` is in `.gitignore`.
10. `README.md`: what it is (1 line), local setup (`npm install`, `npx convex dev`, `npm run dev`), env vars table from section 8, Vercel build command `npx convex deploy --cmd 'npm run build'`.
11. `git init`, first commit: `chore: initialize Next.js + Tailwind + shadcn + Convex`.

**Acceptance criteria**
- `npm run dev` and `npm run build` succeed with no TypeScript errors.
- The three placeholder pages load on localhost.
- No secrets committed.

**Then tell me:** the exact steps to push to GitHub, import to Vercel, set `CONVEX_DEPLOY_KEY`, and check the live `*.vercel.app` URL.

---

## Roadmap

- [x] 0. Retell agent set up in the dashboard and text-tested (manual, see build plan)
- [x] 1. Initialize + deploy (Next.js, Tailwind, shadcn, Convex, Vercel)
- [x] 2. Convex schema + functions (requests, calls, secret guard, clear test data)
- [x] 3. `create_request` function endpoint + connect it in Retell
- [x] 4. Call webhook + connect it in Retell
- [x] 5. Web call page (`/`, moves to `/call` in Task 6)
- [ ] 6. Requests board, minutes meter, `/demo` split view
- [ ] 7. Voice test script, 10 calls (manual)
- [ ] 8. Demo rehearsal + 23 Nov demo (manual)

## Decision log

- 2026-10-23: Prototype on Retell AI (€0 via $10 signup credit, no card) for the 23 Nov owner demo. ElevenLabs/ElevenAgents only after sign-off, based on budget.
- 2026-10-23: Web calls only. No phone number, no transfer, no outbound. Inbound intents: FAQ, room request, change/cancel request, callback (urgent flag).
- 2026-10-23: Table reservations dropped from the prototype. Callers asking for a table get a callback request.
- 2026-10-23: No auth in the prototype because it holds test data only. Add Clerk before any real guest data.
- 2026-10-23: Task 1 built in a Claude Code cloud session; Nilesh runs nothing locally. No `npx convex dev`: Vercel's build (`npx convex deploy`, set in `vercel.json`) pushes Convex functions to the production deployment, and Convex checks run in the Convex dashboard against production (test data only).
- 2026-10-23: shadcn/ui uses the "new-york" style (Tailwind v4, neutral) because `ui.shadcn.com` is blocked in the cloud environment; installed with the shadcn CLI from the official registry sources on GitHub. Components import `cn` from the `cn` package.
- 2026-10-23: Convex deploy key for Vercel has only `deployment:deploy`.
- 2026-10-25: Task 2 verified with convex-test (outside the repo, no new dependencies) instead of manual dashboard checks. `convex/_generated` is generated offline (`npx convex codegen --system-udfs`) and committed.
- 2026-10-26: Task 3 code done and tested (production build, Retell-signed requests, stand-in Convex). Phone numbers starting with a single `0` are treated as German (`+49`). No `runtime` export in routes: Cache Components only allows the default Node runtime. Still to do: connect `create_request` in the Retell agent once the agent is set up.
- 2026-10-26: First Retell text test returned 401: `RETELL_API_KEY` in Vercel must be the Retell API key with the **webhook** badge (Retell signs function calls and webhooks with that key).
- 2026-10-26: Task 3 verified end to end: Retell text test saved a request (R-2485) through Vercel into Convex. The second 401 was a misnamed Vercel variable (`Retell_API_Key`); env var names are case-sensitive and must match section 8 exactly.
- 2026-10-26: Retell agent "Rennschuh Rezeption" set up, text-tested (AI disclosure, check-in/parking, no price, English switch, save) and published as v1. Knowledge base drafted from rennschuh.de (`knowledge-base.md`, no room prices); verify with the manager before the demo.
- 2026-10-26: Task 5 call page built (`components/CallButton.tsx`, RetellClient v3). Retell public key allows only `rennschuh-voice.vercel.app`; "Abuse Prevention" (reCAPTCHA) must stay off because the page sends no reCAPTCHA token. Phone demo = this page on a smartphone browser (decided over a $2/month Retell number to keep €0).
- 2026-10-26: Tasks 4 and 5 verified live: a web call from Nilesh's phone reached the agent and the call was logged in Convex `calls` via the webhook.
- 2026-10-26: At Nilesh's request `/` became an owner dashboard (monitor + mark requests done/reopen); the call page moved to `/call`. Still no login (test data only); staff login is a pilot prerequisite.
- 2026-10-30: Visual redesign for the demo: warm hotel palette (ivory, forest green, brass) in `app/globals.css`, Fraunces serif for headings (via `next/font`, no new dependency), round pulsing call button, request cards with type icon + accent strip (type always written out too). No behaviour or data changes.
- 2026-10-30: Palette switched to the rennschuh.de brand colours (maroon `#720B03`, brick `#8F3D35`, rose tint `#FFF5F3`, slate text `#535862`), with a maroon header bar like the website. The call button stays green (start) / red (hang up) because callers recognise those everywhere.
- 2026-10-30: Nilesh chose a **utilitarian** style over the rounded look: square corners, ink-on-paper (`#141414` on `#F3F2EE`), hairline rules, Geist + Geist Mono (Fraunces removed), numbered mono labels, big bold numbers, segmented credit gauge. Maroon `#720B03` from rennschuh.de is the only accent (header band, HR block, call button, urgent, live lamp). Call button is a maroon slab; hang-up is black.
- 2026-10-30: Dashboard sizes reduced (title, stat numbers). Added an owner switch "AI receptionist: On/Off" (`components/AgentToggle.tsx`, Convex `settings`). Off = `/call` and `/demo` show a normal phone link to reception (`+49 551 900 90`, from rennschuh.de, in `lib/copy.ts`) instead of the AI web call; a call already running is not cut. This is a redirect link, not a Retell call transfer (still out of scope).
- 2026-10-30: UI copy switched to German by default with a DE/EN switch in the menu (`components/LanguageProvider.tsx`, no i18n library). The choice is a per-browser preference in localStorage, not shared data; pages prerender in German. In English mode request types are English too (data like the summary stays as the agent wrote it). Dates show weekday names in the chosen language.
- 2026-10-30: At Nilesh's request the UI copy no longer mentions AI or Retell; it is framed as a reception service ("Telefonrezeption", "Automatische Annahme", "Kostenlose Testminuten"). Wording only, no new content. The voice agent's own spoken disclosure at the start of each call stays in the Retell prompt (EU AI Act Art. 50 requires callers to be told they are talking to an AI).
