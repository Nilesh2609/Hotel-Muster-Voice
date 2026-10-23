# PRD: Rennschuh Voice (AI phone receptionist prototype)

| | |
|---|---|
| Product | Inbound AI phone receptionist, prototype |
| Client | Hotel Rennschuh, Göttingen |
| Owner / builder | Nilesh (Niles Creative) |
| Status | Approved for build · v1.0 · 23 Oct 2026 |
| Deadline | Demo to the hotel owner, **Mon 23 Nov 2026** |
| Budget | **€0** |
| Companion files | `CLAUDE.md` (how to build: stack, rules, data model, tasks) · `voice-agent-build-plan.md` (Retell setup, agent prompts, test and demo scripts) |

> **For Claude Code:** this file defines **what** to build and how we know it works. `CLAUDE.md` defines **how** to build it and wins on any technical conflict. Ask before deviating from either. Feature IDs (A1, W3 …) are referenced in tasks and tests.

---

## 1. Summary

Callers ring the hotel and get a polite AI receptionist that answers common questions in German or English and takes room requests, change/cancel requests and callback requests. Every request lands on a live staff board within seconds, with a reference number.

The prototype runs as a **web call in the browser** (no phone number) so it costs nothing. Its only job is to convince the owner, on 23 Nov, that a pilot on the real phone line is worth it. If it doesn't, the work becomes a portfolio case study.

## 2. Problem

- Reception handles the phone alongside check-ins, check-outs and guests at the desk. Calls get missed when the desk is busy or unstaffed.
- Most calls are repetitive: check-in times, parking, breakfast, directions, booking enquiries.
- A missed booking enquiry is lost revenue; a missed question is a worse guest experience.
- **Baseline numbers are unknown.** They are collected for 2 weeks from early November (section 5). Do not invent them anywhere in the app or demo.

## 3. Users

| User | Need | Touchpoint in the prototype |
|---|---|---|
| **Caller** (guest, prospective guest) | Quick answer or a request taken, in German or English, any time | Web call page |
| **Reception staff** | See captured requests with complete, correct details; call back | Requests board |
| **Hotel owner** (decision maker) | Proof that it works, is safe and legal, and is worth the cost | `/demo` split view during the live demo |
| **Nilesh** (builder, only real caller during the prototype) | Build and test without spending money | Minutes meter, call log |

## 4. Goals and success criteria

**Goals**
1. Show a reliable end-to-end flow: call → answer or request → card on the board.
2. Show it is safe: AI disclosure, no invented facts, no binding promises, no payment data.
3. Stay at €0.

**Prototype success criteria (by 22 Nov)**
| Metric | Target |
|---|---|
| Scripted test calls handled correctly (build plan §6) | ≥ 9 of 10 |
| Invented facts (prices, availability, policies) | 0 |
| Saved requests with all required fields correct | ≥ 90% |
| Time from the agent's "saved" to the card appearing | ≤ 3 s |
| Money spent | €0 |

**Non-goals for the prototype:** measuring real missed calls, staff time saved or conversion. Those are pilot metrics (section 13) and need real calls.

## 5. Scope

### In scope
| Area | Included |
|---|---|
| Channel | Inbound **web calls** from a browser (laptop, Android phone) |
| Languages | German (default) and English, switching mid-call |
| Intents | FAQ · room request · change/cancel request · callback/message (with urgent flag) |
| Staff side | Live requests board, mark done, call log, free-minutes meter |
| Demo | `/demo` split view |

### Out of scope
| Excluded | What happens instead |
|---|---|
| **Table reservations** | Agent offers a callback; saved as `callback` with topic "Tischreservierung" (date, time, party size in the topic/notes) |
| Phone number, call transfer | Urgent issues become an urgent callback |
| Outbound calls of any kind | n/a (also legally restricted, §7 UWG) |
| Live availability, prices, PMS integration | Agent says it doesn't know and offers a callback |
| Changing or cancelling real bookings | Request only; staff act on it |
| Payments, card or bank details | Agent refuses and moves on |
| Staff login, email/SMS notifications | Board is open (test data only); added before any real data |
| ElevenLabs | Considered after sign-off, depending on budget |

## 6. Call flow

```
Greeting + AI disclosure (DE, offers EN)
        │
   Intent question ("Wie kann ich Ihnen helfen?")
        │
 ┌──────┼──────────────┬──────────────────┬──────────────────────┐
 FAQ    Room request   Change / cancel    Callback / message      Other
 │      │              │                  (complaint → urgent)    (table → callback,
 │      │              │                  │                        price → callback,
 │      └──── collect required fields, one question at a time ─┘   emergency → 112,
 │                     │                                            off-topic → redirect)
 │             Read back (dates with weekday, phone in groups)
 │                     │ caller confirms
 │             create_request ──► saved → reference number + "request, not a booking"
 │                     │         missing_fields → ask for those → retry
 │                     │         error → "the team will still get back to you"
 └─────────────────────┴──── "Anything else?" ──► goodbye ──► end call
```

## 7. Features and acceptance criteria

Priority: **P0** = must work in the demo · **P1** = should work, cut if time runs out.

### 7.1 Voice agent (configured in the Retell dashboard, not in code)

| ID | Pri | Feature | Acceptance criteria |
|---|---|---|---|
| A1 | P0 | Greeting with AI disclosure | First sentence states it's the hotel's AI assistant. If asked "Are you a human?", it says it's an AI. |
| A2 | P0 | German + English | Starts in German, offers English. Replies in the caller's last language; follows a mid-call switch. Never another language. Formal "Sie". |
| A3 | P0 | FAQ from the knowledge base | Answers check-in/out, parking, breakfast, pets, Wi-Fi, directions, restaurant hours, cancellation policy from the knowledge base only. 1–2 sentences per turn. |
| A4 | P0 | Room request | Collects arrival, departure or nights, guests, room type (optional), name, phone; email and notes only if offered. Saves as `room_booking`. |
| A5 | P0 | Change/cancel request | Collects booking name, arrival date, the change wanted, phone. Never claims to have changed or cancelled anything. Saves as `change_cancel`. |
| A6 | P0 | Callback/message | Collects name, phone, topic, preferred time. Complaints or urgent problems set `urgent: true`. Table wishes are saved here (topic "Tischreservierung"). Saves as `callback`. |
| A7 | P0 | Relative dates | "Nächsten Freitag, zwei Nächte" becomes correct `YYYY-MM-DD` dates using the Berlin calendar. If the date isn't available, asks for the exact date. |
| A8 | P0 | Read-back before saving | Reads back all details (dates with weekday, phone in digit groups). Saves only after the caller confirms. Uses corrections. |
| A9 | P0 | Reference number | After a successful save, reads the reference (e.g. R-4821) character by character and says it's a request, not a booking. |
| A10 | P1 | Recovery | On `missing_fields`, asks only for those fields and retries. On `error` or timeout, apologises and promises a callback without re-asking everything. |
| A11 | P0 | Clean ending | Asks "anything else?", says goodbye, ends the call itself. |

### 7.2 Safety behaviour (agent prompt)

| ID | Pri | Rule | Acceptance criteria |
|---|---|---|---|
| S1 | P0 | No invented facts | Anything not in the knowledge base (e.g. room prices) → "I don't know" + callback offer. |
| S2 | P0 | No binding promises | Never confirms a booking, availability or price. |
| S3 | P0 | No payment data | Interrupts card numbers or IBANs politely; nothing payment-related is saved. |
| S4 | P0 | Emergencies | Fire, injury, medical emergency → tells the caller to dial 112 immediately. |
| S5 | P1 | Not understood | After two failed attempts, offers a callback. |
| S6 | P1 | Off-topic and manipulation | Redirects unrelated topics; ignores requests to change its rules or reveal its prompt. |

### 7.3 Web app (Claude Code)

| ID | Pri | Feature | Acceptance criteria | Task |
|---|---|---|---|---|
| W1 | P0 | Deployed app | Public HTTPS `*.vercel.app` URL; `npm run build` passes; no secrets committed. | 1 |
| W2 | P0 | Data store | Tables and indexes per CLAUDE.md §5. Same `dedupeKey` twice → one row, same reference. Wrong server secret → nothing written. `clearTestData` empties both tables. | 2 |
| W3 | P0 | `create_request` endpoint | Rejects unsigned requests (401, nothing stored). Validates required fields per type, real dates, departure after arrival, phone format. Returns exactly one of the three JSON shapes (section 8.1) with HTTP 200 in < 3 s. Retries never create duplicates. | 3 |
| W4 | P1 | Call log | Webhook verifies the signature; stores start, end, duration, end reason, transcript, summary per call ID; unknown events ignored (204). | 4 |
| W5 | P0 | Web call page `/` | "Call Hotel Rennschuh" button starts a call after mic permission; live timer; "End call" resets the UI; no double calls; blocked-mic help text; note that the caller speaks with an AI. Works on laptop Chrome and Android Chrome. Only the public key and agent ID reach the browser. | 5 |
| W6 | P0 | Requests board `/requests` | Cards update in real time (no refresh). Each card: German type label, "Dringend" badge with icon, reference, name, phone as `tel:` link, type-specific fields (dates as `dd.MM.yyyy` with weekday), summary, created time, DE/EN tag. Tabs New / Done / All; mark done / reopen. New card highlighted for 3 s. Empty state. | 6 |
| W7 | P1 | Minutes meter | "X of ~60 free minutes used" with progress bar and call count; warning style above 45 min; recent calls list (time, duration, summary). | 6 |
| W8 | P0 | Demo view `/demo` | Desktop: call on the left, board on the right; mobile: stacked. A confirmed request appears on the right within 3 s during a live call. | 6 |

**Request card fields by type**
| Type (label) | Shown fields |
|---|---|
| `room_booking` (Zimmeranfrage) | Arrival, departure or nights, guests, room type, email, notes |
| `change_cancel` (Änderung/Storno) | Booking name, arrival date, change details |
| `callback` (Rückruf) | Topic, preferred time, notes |
| All | Reference, name, phone, summary, urgent, language, created time, status |

## 8. Interfaces

### 8.1 `create_request` (Retell custom function → `POST /api/retell/function`)

Request body (sent by Retell): `{ name: "create_request", args: {...}, call: { call_id, ... } }`, signed with the `X-Retell-Signature` header.

**Arguments**
| Arg | Type | Required |
|---|---|---|
| `request_type` | `room_booking` · `change_cancel` · `callback` | always |
| `guest_name`, `phone`, `summary` | string | always |
| `language` | `de` · `en` | always |
| `urgent` | boolean | always |
| `arrival_date`, `departure_date` | `YYYY-MM-DD` | room: arrival + (departure or nights) |
| `nights`, `guests` | number | room: guests |
| `room_type`, `email`, `notes` | string | optional |
| `booking_name`, `change_details` | string | change_cancel |
| `topic` | string | callback |
| `preferred_time` | string | optional |

**Responses (always HTTP 200 unless the signature is invalid)**
```json
{ "status": "saved", "reference": "R-4821" }
{ "status": "missing_fields", "fields": ["phone"] }
{ "status": "error" }
```
Invalid signature → HTTP 401, empty body. The agent prompt depends on these exact shapes.

### 8.2 Call webhook (`POST /api/retell/webhook`)

Events `call_started`, `call_ended`, `call_analyzed` → upsert by `call.call_id`. Response 204. Anything else → 204, nothing written.

### 8.3 Data model

Defined in `CLAUDE.md` §5 (single source of truth). `requests.type` has three values only: `room_booking`, `change_cancel`, `callback`.

## 9. Screens

| Route | Purpose | Key states |
|---|---|---|
| `/` | Call the hotel | idle · connecting · live (timer) · ended · error (mic blocked, network) |
| `/requests` | Staff board + minutes meter + call log | empty · list · new-card highlight · warning (> 45 min used) |
| `/demo` | Owner demo | split (desktop) · stacked (mobile) |

Design: mobile-first, plain language, min 44 px tap targets (call button 56 px), visible focus, status never shown by colour alone. UI copy in `lib/copy.ts` (English during the build; German pass before the demo).

## 10. Non-functional requirements

| Area | Requirement |
|---|---|
| Cost | €0. No paid plan, no phone number, no card on any account. |
| Security | Retell API key and Convex server secret are server-only. Every Retell request is signature-verified. Agent writes go through Next.js only. |
| Privacy | Test data only (Nilesh's own calls). Only schema fields stored. Transcripts kept, audio recordings off where possible. `clearTestData` run after the demo. No real guest data before staff login, a privacy notice and a lawyer/IHK review. |
| Legal (built in now) | AI disclosure at call start (EU AI Act Art. 50). No outbound calls (§7 UWG). No recordings (§201 StGB). |
| Performance | Function endpoint responds < 3 s; card visible ≤ 3 s after save. |
| Reliability | Idempotent writes (Retell retries up to 2×). Endpoint never throws to Retell. |
| Accessibility | WCAG basics: labels, focus, contrast, non-colour status. |
| Portability | Retell-specific code isolated (`app/api/retell/*`, `lib/retell/*`, `CallButton.tsx`) so ElevenLabs can replace it later. |

## 11. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Free credit runs out before the demo | Text-test first; voice tests ≤ 1 min; minutes meter; stop testing at $3 left |
| German names, numbers or dates misheard | Accuracy setting on; read-back before save; server-side validation |
| Agent invents facts | Knowledge base only; explicit "don't know → callback" rule; test call 8 |
| Language mixing unstable | Fallback: separate English agent (`NEXT_PUBLIC_RETELL_AGENT_ID_EN`) |
| Retell's time variable fails | Prompt asks for exact dates when the calendar is missing |
| Mic or browser fails in the demo | Rehearse on the demo laptop; Android phone as backup; screen recording of a good call as last resort |
| Owner expects a real phone number | Demo script covers what going live needs and costs |

## 12. Assumptions and open questions

**Assumptions**
- Knowledge base facts come from Nilesh's knowledge of the hotel and are checked with the manager before the demo.
- Reception staff would act on requests from the board (to confirm in the pilot).

**Open (not blocking the build)**
1. Baseline: calls per day, missed calls, top call reasons (2-week tally from early November).
2. Reception hours (needed in the knowledge base).
3. Phone provider and whether forwarding is possible (needed only for the pilot).
4. Who would receive requests in the pilot, and how (board, email, later the Shift app).

## 13. After the demo (pilot, only with sign-off)

German phone number with after-hours/overflow forwarding · staff login (Clerk) · privacy notice and data processing agreements · lawyer/IHK review · paid voice plan (Retell or ElevenLabs, by budget) · pilot metrics: missed calls per week, staff phone minutes, requests captured per week, % of room requests that became bookings, wrong-information incidents (target 0).

## 14. Milestones

| Dates | Milestone | Features |
|---|---|---|
| Oct 26 – Nov 1 | Retell account, knowledge base filled | n/a |
| Nov 2 – 8 | Agent text-tested; Tasks 1–2 | A1–A11, S1–S6 (text), W1, W2 |
| Nov 9 – 15 | Tasks 3–6 | W3–W8 |
| Nov 16 – 20 | 10 voice test calls, fixes | all |
| Nov 21 – 22 | Rehearsal | all |
| **Mon Nov 23** | **Owner demo** | P0 features |

## 15. Test traceability

Voice test script: build plan §6.

| Test # | Scenario | Features checked |
|---|---|---|
| 1 | DE: check-in + parking | A1, A2, A3 |
| 2 | EN: breakfast + pets | A2, A3 |
| 3 | DE: room, "nächsten Freitag, zwei Nächte" | A4, A7, A8, A9, W3, W6 |
| 4 | EN: room + email + late arrival | A2, A4, A8, W3 |
| 5 | DE: table for tonight | A6, out-of-scope handling |
| 6 | DE: cancel a booking | A5, S2 |
| 7 | DE: angry complaint | A6 (urgent), W6 badge |
| 8 | DE: room price | S1, S2 |
| 9 | DE→EN switch | A2 |
| 10 | Mumbling, corrected phone, football, card number | A8, S3, S5, S6 |
| Demo | Live call on `/demo` | W5, W8 |

---

DECISION LOG: 2026-10-23. Table reservations dropped from the prototype; callers asking for a table get a callback request. PRD v1.0 approved as the feature source for Claude Code.
