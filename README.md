# Rennschuh Voice

Prototype of an inbound AI phone receptionist for Hotel Rennschuh (Göttingen): browser web calls via Retell AI, requests saved to Convex, live staff board.

See `CLAUDE.md` (how we build), `PRD.md` (what we build) and `voice-agent-build-plan.md` (Retell setup, test and demo scripts).

## Local setup

```bash
npm install
npx convex dev   # first run: log in, create the project, writes .env.local; keep it running
npm run dev      # in a second terminal → http://localhost:3000
```

Pages: `/` (call), `/demo` (call + board), `/requests` (board).

## Environment variables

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

`.env.local` is git-ignored. Never commit keys.

## Deploy (Vercel)

Build command:

```bash
npx convex deploy --cmd 'npm run build'
```

This deploys the Convex functions to production and sets `NEXT_PUBLIC_CONVEX_URL` for the Next.js build. It needs `CONVEX_DEPLOY_KEY` in the Vercel project's environment variables.
