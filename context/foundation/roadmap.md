---
project: "Dziennik treningów"
version: 1
status: draft
created: 2026-12-11
updated: 2026-12-11
prd_version: 1
main_goal: low-complexity
top_blocker: none
---

# Roadmap: Dziennik treningów

> Powstała z `context/foundation/prd.md` (v1).

## At a glance

| ID   | Change ID    | Outcome (user can …) | Prerequisites | PRD refs | Status |
| ---- | ------------ | -------------------- | ------------- | -------- | ------ |
| S-01 | lista-treningow | Ania widzi listę swoich treningów | — | US-01 | done |
| S-02 | webhook-treningow | aplikacja zegarka wysyła trening na webhook pod adresem produkcji, a ten go przyjmuje i potwierdza (bez trwałego zapisu i bez zmiany listy, bo aplikacja nie ma miejsca na dane) | — | US-03 | ready |

## Baseline

- **Frontend:** present — strona `/` z listą treningów w `src/index.js`.
- **Deploy / infra:** present — Cloudflare Workers, wersja bez włączenia i włączenie z GitHub Actions (`## Wdrożenie` w `CLAUDE.md`).

## Slices

### S-01: Lista treningów

- **Outcome:** Ania widzi listę swoich treningów
- **Change ID:** lista-treningow
- **PRD refs:** US-01, FR-001
- **Prerequisites:** —
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** —
- **Risk:** zrobione
- **Status:** done
- **Potrzebuje:** nic

### S-02: Webhook treningów

- **Outcome:** aplikacja zegarka wysyła trening na webhook pod adresem produkcji, a ten go przyjmuje i potwierdza (bez trwałego zapisu i bez zmiany listy, bo aplikacja nie ma miejsca na dane)
- **Change ID:** webhook-treningow
- **PRD refs:** US-03, FR-002
- **Prerequisites:** —
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** —
- **Risk:** punkt /webhook działa tylko pod domeną produkcji, więc idzie za flagą części, którą robot sprawdza z ciasteczkiem, a autopilot usuwa małą zmianą; `GET /webhook` odpowiada 200 z opisem punktu (robot sprawdza nim punkt z ciasteczkiem i bez niego), a `POST /webhook` przyjmuje trening
- **Status:** ready
- **Potrzebuje:** nic

## Done

- **S-02: aplikacja zegarka wysyła trening na webhook pod adresem produkcji, a ten go przyjmuje i potwierdza (bez trwałego zapisu i bez zmiany listy, bo aplikacja nie ma miejsca na dane)** — Archived 2026-12-11 → `context/archive/2026-12-11-webhook-treningow/`. Lesson: —.
