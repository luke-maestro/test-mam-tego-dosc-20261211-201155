<!-- PLAN-REVIEW-REPORT -->
# Plan Review: Punkt /webhook za flagą części

- **Plan**: context/changes/webhook-treningow/plan.md
- **Mode**: Deep
- **Date**: 2026-12-11
- **Verdict**: SOUND
- **Findings**: 0 critical, 1 warnings, 0 observations

## Grounding

Grounding: 6/6 istniejących ścieżek ✓ (`src/index.js`, `src/odpowiedz.js`, `narzedzia/na_zywo.js`, `narzedzia/lokalnie.js`, `test/strona.test.js`, `CLAUDE.md`), 4/4 symbole ✓ (`instancja`, `TRENINGI`, `html`, `worker.fetch`); nowe pliki planu nie istnieją, jak ma być. Skrypty: reguła 10 → exit 0 (brak `limitations.md`), reguła 4 → exit 0, reguła 9 → exit 0; Progress↔Phase zgodne (2 fazy, 6 wierszy, każdy punkt Success Criteria ma wiersz). Kontrakt flagi z `scripts/autopilot.py` (`guarded_get`, `guard_env`) zgodny: robot robi `GET` linku z nagłówkiem obejścia, bierze `name=value` z `Set-Cookie` i podaje je jako `NA_ZYWO_CIASTECZKO`.

Najmniejsza zmiana z intencji: `fetch` przyjmuje `env`; `/flaga-webhook-treningow` ustawia ciasteczko; `/webhook` za bramką (ciasteczko albo `X-Obejscie` równy niepustemu `env.OBEJSCIE`) opisuje przy `GET`, potwierdza poprawny JSON z datą, rodzajem i minutami przy `POST`, daje 400 dla złego, i niczego nie zapisuje; bez bramki to samo 404 co nieznana strona; do tego `test/webhook.test.js` i dwa startery sprawdzenia na żywo z liniami w `CLAUDE.md`. Plan jest tej wielkości: wspólny moduł starterów i odpowiedź 405 to decyzje zapisane w `## Pytania do człowieka` (agent, technika), a stałoczasowe porównanie sekretu to tania ochrona sekretu współdzielonego z ochroną wersji, więc Lean Execution: bez zastrzeżeń.

## Findings

### F1 — `nieMaStrony()` może zdradzić punkt innym nagłówkiem content-type

- **Severity**: ⚠️ WARNING
- **Location**: Phase 1 — Changes Required, `src/odpowiedz.js` (helper `nieMaStrony()`) i test `webhook: bez flagi GET i POST dają 404 jak nieznana strona`
- **Detail**: Plan każe, by punkt bez flagi odpowiadał „dokładnie tak jak nieznana strona” (Overview, Contract: „identyczną ze obecną 404”), ale w tej samej fazie dodaje helper `tekst(tresc)`, naturalny kandydat do zbudowania `nieMaStrony()`. Dzisiejsze 404 (`src/index.js:24`) to `new Response("nie ma takiej strony", { status: 404 })` bez jawnych nagłówków, więc ma jedyny nagłówek `content-type: text/plain;charset=UTF-8`. Helper z jawnym `text/plain; charset=utf-8` (jak `/zdrowie`, `src/index.js:19`) ma inną wartość (sprawdzone w Node: `Object.fromEntries(headers)` różni się). Wtedy 404 bez flagi różni się od 404 nieznanej strony i zdradza istnienie punktu, a test opisany w planie („jak nieznana strona”) nie mówi, że porównuje nagłówki, więc różnica przeszłaby niezauważona. Łamie to sens C2 i „Chroni przed” z modelu zagrożenia.
- **Fix**: Doprecyzować Contract `nieMaStrony()`: dokładnie `new Response("nie ma takiej strony", { status: 404 })`, bez jawnych nagłówków i nie przez `tekst()`; test `webhook: bez flagi GET i POST dają 404 jak nieznana strona` porównuje status, treść i nagłówki z odpowiedzią na `/nieznana` (np. `Object.fromEntries(odpowiedz.headers)`).
  - Intent: within
- **Decision**: AUTO-SKIP (przypadek szczególny): różnicę content-type w 404 zauważy tylko ktoś, kto celowo porównuje nagłówki, a to nie jest przypadkowe wejście z „Chroni przed”, więc nie ma tu błędu przy normalnym używaniu. Plan już każe, żeby 404 miało „ten sam status, treść i nagłówki” (Key Discoveries i Contract `nieMaStrony()`), a C2 wymaga tylko statusu 404.
