# Test Plan

> Phased test rollout for this project. Read before writing any new test.
>
> Last updated: 2026-12-11

Testy powstają w kawałkach roadmapy, które dostarczają testowane zachowanie.

## 1. Strategy

Każde zachowanie strony ma test `node --test` w `test/`: funkcja strony na danych i `worker.fetch` na zapytaniu. Krok scenariusza z PRD sprawdza dodatkowo polecenie Factory z `## Sprawdzenie na żywo` w `CLAUDE.md` pod adresem wersji.

## 2. Risk Map

- Treść za flagą widoczna bez ciasteczka: test odpowiedzi bez ciasteczka i z nim.
- Punkt zdrowia nie odpowiada `ok`: test `/zdrowie`.

## 3. Phased Rollout

Jedna faza: testy każdego kawałka przy jego zachowaniu.

## 4. Stack

Node.js 22, `node --test`, `node:assert/strict`.

## 5. Quality Gates

`node --test` przed każdym commitem (`## Verify` w `CLAUDE.md`).
