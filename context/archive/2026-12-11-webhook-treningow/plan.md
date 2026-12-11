# Punkt /webhook za flagą części Implementation Plan

## Overview

Worker dostaje punkt `/webhook` (`GET` opisuje, `POST` przyjmuje i potwierdza trening bez zapisu) schowany za flagą części `/flaga-webhook-treningow` albo nagłówkiem `X-Obejscie`, razem z testami i dwoma starterami sprawdzenia na żywo. Problem i kryteria C1–C7 są w `change.md`, mapa kodu w `research.md`.

**Co usuwa albo zastępuje.** Nic, bo żaden istniejący mechanizm nie przyjmuje treningu ani nie ma flagi części; jedyna zmiana istniejącego kodu to wydzielenie wspólnej odpowiedzi 404 do helpera, żeby punkt bez flagi odpowiadał dokładnie tak jak nieznana strona.

## Części

- Punkt `/webhook` i flaga — `src/webhook.js` (nowy), `src/index.js`, `src/odpowiedz.js`
- Testy Workera — `test/webhook.test.js` (nowy)
- Sprawdzenia na żywo — `narzedzia/na_zywo_wspolne.js` (nowy), `narzedzia/webhook_opis.js` (nowy), `narzedzia/webhook_przyjecie.js` (nowy), `CLAUDE.md` (tylko `## Sprawdzenie na żywo`)

Zmienia układ: nie

## Current State Analysis

Stan kodu opisuje `research.md` (sekcje „Worker”, „Flaga i obejście”, „Testy”, „Sprawdzenia na żywo”); nie powtarzam go. Dodatkowo z kodu: `lokalnie.js:20-22` podaje `env` jako drugi argument `worker.fetch`, więc starter z `PORT` i test z `{ OBEJSCIE }` działają tym samym torem; `lokalnie.js:12` pomija treść tylko dla `GET` i `HEAD`, więc `POST` z JSON-em dochodzi do Workera. `na_zywo.js` nie eksportuje niczego do ponownego użycia (kod na najwyższym poziomie modułu), więc wspólny kod nowych starterów idzie do osobnego modułu.

## Desired End State

- `GET /webhook` z flagą albo obejściem: 200 z opisem; bez nich 404 identyczne jak dla nieznanej strony.
- `POST /webhook` z flagą: 200 `{"przyjęto": true}` dla poprawnego treningu, 400 dla niepoprawnego; `TRENINGI` i `GET /` bez zmian.
- `GET /flaga-webhook-treningow`: 200 z `Set-Cookie` flagi.
- `node narzedzia/webhook_opis.js` i `node narzedzia/webhook_przyjecie.js` przechodzą na instancji z `PORT`; `CLAUDE.md` ma dwie linie sprawdzeń.
- `node --test` przechodzi w całości.

### Key Discoveries:

- `src/index.js:16` — `fetch(request)` nie ma `env`; bez drugiego argumentu `OBEJSCIE` jest niedostępne.
- `src/index.js:24` — 404 „nie ma takiej strony” to wzór odpowiedzi bez flagi (ten sam status, treść i nagłówki).
- `narzedzia/na_zywo.js:30-33` — kształt pliku wyniku, który nowe startery powielają.

## Decyzje planu

| Decyzja | Wybór | Uzasadnienie |
|---|---|---|
| Ciasteczko flagi | `flaga-webhook-treningow=1; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=86400` | Flaga jest tymczasowa, więc wygasa sama po dobie; `Secure` nie przeszkadza testom `node --test`, bo te czytają nagłówek, nie przeglądarkę. |
| Odczyt ciasteczka | Rozbicie nagłówka `cookie` po `;` i porównanie nazwy i wartości dokładnie | Nie dopuszcza ciasteczka o podobnej nazwie. |
| Obejście | `X-Obejscie` równe `env.OBEJSCIE`, tylko gdy `env.OBEJSCIE` jest niepustym tekstem; porównanie stałoczasowe (własna pętla po znakach) | Wyklucza `undefined === undefined` i pusty nagłówek; sekret nie trafia do odpowiedzi ani logów. |
| Inna metoda niż `GET`/`POST` na `/webhook` z flagą | 405 z `Allow: GET, POST` | Standardowa odpowiedź; bez flagi nadal zwykłe 404. |
| Opis `GET` i potwierdzenie `POST` | `GET`: tekst po polsku (przyjmuje `POST` z JSON-em: `data` RRRR-MM-DD, `rodzaj`, `minuty`; niczego nie zapisuje); `POST`: JSON `{"przyjęto": true}`; 400: JSON `{"błąd": "<powód>"}` | Najmniejsza wersja spełniająca C1, C3, C4. |
| Walidacja treningu | JSON będący obiektem; `data` tekst RRRR-MM-DD będący istniejącą datą, `rodzaj` niepusty tekst, `minuty` liczba całkowita > 0 | Zgodne z kształtem wpisu `TRENINGI`; nie wymagamy `content-type`, bo zegarek może go nie ustawić. |
| `/flaga-webhook-treningow` | Tylko `GET`, 200 z krótkim tekstem i `Set-Cookie`; inne metody to 404 | „Jednorazowy” to tylko „ustawia ciasteczko”; bez stanu nie da się go unieważnić. |
| Gdzie kod | Nowy `src/webhook.js` (bramka, walidacja, obsługa), w `index.js` tylko routing; helper `nieMaStrony()` i odpowiedzi tekst/JSON w `odpowiedz.js` | Trzyma `index.js` małym i daje jedno źródło 404. |
| Wspólny kod starterów | Nowy `narzedzia/na_zywo_wspolne.js`; `na_zywo.js` bez zmian | Unika dotykania działającego startera (C7: tylko pliki z planu). |
| Test starterów | Uruchomienie z `PORT` i `NA_ZYWO_WYNIK` w poleceniu fazy, bez testu w `node --test` | C6 mówi, że polecenia starterów są poza testami; faza sprawdza tylko, czy zapisują `przeszło`. |
| Sprawdzenie 404 w `webhook-opis` | Zawsze wykonywane: `GET /webhook` bez nagłówków obejścia i bez ciasteczka musi dać 404 | Scenariusz 1 wymaga obu stron; starter bierze nagłówki z `NA_ZYWO_*` tylko do pierwszego zapytania. |
| Subagent do Open Questions | Nie | Pytania są wyborami projektowymi, nie lukami w kodzie; kod opisuje `research.md`. |

## What We're NOT Doing

- Zapisu treningu (baza, plik, zmienna modułowa) i pokazywania go na `/`; `TRENINGI` bez zmian.
- Uwierzytelniania zegarka i podpisywania zapytań.
- Usuwania flagi (osobna mała zmiana po „przeszło” na produkcji).
- Zmiany `## Wdrożenie` w `CLAUDE.md`, `na_zywo.js`, `lokalnie.js`, workflowów i `wrangler.toml`.
- Testów w przeglądarce (zmiana nie ma ekranu).

## Implementation Approach

Dwie fazy: najpierw Worker z testami (C1–C5), potem sprawdzenia na żywo i pełny zestaw (C6, C7). Bramka jest jedna funkcja `maFlage(request, env)`; `index.js` najpierw obsługuje `/flaga-webhook-treningow`, potem `/webhook`, a każdą odmowę bramki zwraca przez ten sam `nieMaStrony()`.

## Critical Implementation Details

Kolejność w `/webhook`: bramka przed sprawdzeniem metody i treści, żeby bez flagi `GET`, `POST` i każda inna metoda dawały to samo 404. Kolejność w `POST`: najpierw odczyt tekstu i `JSON.parse` w `try/catch`, potem walidacja pól; żaden wynik nie trafia do stanu modułu.

## Phase 1: Punkt /webhook i flaga w Workerze

**Criteria**: C1, C2, C3, C4, C5

### Overview

Worker obsługuje `/flaga-webhook-treningow` i `/webhook` zgodnie z decyzjami planu; testy `test/webhook.test.js` sprawdzają kryteria C1–C5.

### Changes Required:

#### 1. Logika punktu

**File**: `src/webhook.js`

**Intent**: Zawiera bramkę flagi (ciasteczko albo `X-Obejscie` z niepustym `env.OBEJSCIE`), ustawienie ciasteczka, opis `GET`, przyjęcie `POST` z walidacją treningu i odpowiedź 405 dla innych metod.

**Contract**: Eksporty: `FLAGA_SCIEZKA` (`/flaga-webhook-treningow`), `ustawFlage()` → `Response` z `Set-Cookie`, `webhook(request, env)` → `Response` (zakłada, że bramka już przeszła), `maFlage(request, env)` → boolean. Nic nie czyta ani nie zmienia `TRENINGI`; brak zmiennych modułowych ze stanem.

#### 2. Routing i helpery odpowiedzi

**File**: `src/index.js`

**Intent**: `fetch(request, env)` dostaje drugi argument i kieruje `/flaga-webhook-treningow` oraz `/webhook` (po bramce) do `webhook.js`; istniejące trasy `/zdrowie` i `/` oraz `TRENINGI` bez zmian, a 404 idzie przez helper.

**Contract**: Sygnatura `fetch(request, env = {})`, żeby dotychczasowe testy bez `env` działały; odmowa bramki zwraca `nieMaStrony()`.

**File**: `src/odpowiedz.js`

**Intent**: Dodać helpery `nieMaStrony()` (404, tekst „nie ma takiej strony”, jak dziś), `tekst(tresc)` i `json(dane, status)`.

**Contract**: `html` bez zmian; `nieMaStrony()` daje odpowiedź identyczną ze obecną 404 z `index.js`.

#### 3. Testy

**File**: `test/webhook.test.js`

**Intent**: Jeden test na krok scenariusza i kryteria C1–C5; nazwy zaczynają się od `webhook:`, a każdy test podaje `env` jako drugi argument `worker.fetch`.

**Contract**: Testy (nazwy): `webhook: GET z ciasteczkiem flagi opisuje punkt` (C1), `webhook: GET z nagłówkiem obejścia opisuje punkt` (C1), `webhook: bez flagi GET i POST dają 404 jak nieznana strona` (C2; także brak `env.OBEJSCIE` i pusty nagłówek nie wpuszczają), `webhook: POST z poprawnym treningiem potwierdza i nie zmienia listy` (C3; `GET /` przed i po oraz dwa wpisy `TRENINGI`), `webhook: POST z niepoprawną treścią daje 400` (C4; nie JSON, brak `data`, `rodzaju` albo `minuty`), `webhook: link flagi ustawia ciasteczko, z którym GET /webhook daje 200` (C5), `webhook: inna metoda z flagą daje 405`.

### Success Criteria:

#### Automated Verification:

- Przypadki punktu przechodzą (w wyniku muszą wystąpić wszystkie 7 testów `webhook:` wymienionych wyżej): `node --test --test-name-pattern='^webhook:'`
- Dotychczasowe przypadki strony i zdrowia przechodzą: `node --test --test-name-pattern='strona pokazuje każdy trening|punkt zdrowia odpowiada ok'`

---

## Phase 2: Sprawdzenia na żywo i pełny zestaw

**Criteria**: C6, C7

### Overview

Dwa startery sprawdzenia na żywo według wzoru `na_zywo.js`, ich linie w `CLAUDE.md` i końcowe sprawdzenie całości.

### Changes Required:

#### 1. Wspólny moduł starterów

**File**: `narzedzia/na_zywo_wspolne.js`

**Intent**: Powiela to, co robi `na_zywo.js` poza samym sprawdzeniem: z `PORT` instancja z losowym `OBEJSCIE` i nagłówkiem `X-Obejscie`, bez `PORT` adres z `NA_ZYWO_ADRES`; nagłówki z `NA_ZYWO_OBEJSCIE_*` i ciasteczko z `NA_ZYWO_CIASTECZKO`; zapis pliku wyniku pod `NA_ZYWO_WYNIK`; zamknięcie serwera.

**Contract**: Eksportuje `uruchom(sprawdz)`, gdzie `sprawdz({ adres, naglowki })` zwraca `{ wynik, powod, dowod }`; wyjątek ze `sprawdz` daje `nie przeszło` z `brak odpowiedzi: <komunikat>`. Plik wyniku ma pola jak w `na_zywo.js:30-33` (`wynik`, `powod`, `ustawienia`, `atrapy`, `uslugi`, `dowod`, `sprzatanie` z `„nic nie tworzy”`). Nie wypisuje sekretu ani wartości ciasteczka.

#### 2. Starter opisu

**File**: `narzedzia/webhook_opis.js`

**Intent**: `webhook-opis`: `GET /webhook` z nagłówkami obejścia/ciasteczkiem musi dać 200 z opisem wspominającym `POST`; `GET /webhook` bez nagłówków i ciasteczka musi dać 404.

**Contract**: `przeszło` tylko gdy oba warunki zachodzą; `dowod` podaje oba statusy HTTP.

#### 3. Starter przyjęcia

**File**: `narzedzia/webhook_przyjecie.js`

**Intent**: `webhook-przyjecie`: `GET /` przed, `POST /webhook` z JSON-em `{data, rodzaj, minuty}` i `content-type: application/json`, `GET /` po; `przeszło`, gdy `POST` odpowiada 200 z `przyjęto` i oba `GET /` mają ten sam status 200 i tę samą treść.

**Contract**: Nic nie tworzy, więc `sprzatanie` to „nic nie tworzy”; `dowod` podaje statusy trzech zapytań.

#### 4. Linie sprawdzeń

**File**: `CLAUDE.md`

**Intent**: Do sekcji `## Sprawdzenie na żywo` dopisać dwie linie obok `- strona:`; reszta pliku, w tym `## Wdrożenie` i `## Dostępy`, bez zmian.

**Contract**: `- webhook-opis: node narzedzia/webhook_opis.js` i `- webhook-przyjecie: node narzedzia/webhook_przyjecie.js`.

### Success Criteria:

#### Automated Verification:

- Starter opisu przechodzi na instancji testowej: `PORT=8791 NA_ZYWO_ADRES=http://127.0.0.1:8791 NA_ZYWO_WYNIK=/tmp/webhook-opis-wynik.json node narzedzia/webhook_opis.js && grep -q '"wynik":"przeszło"' /tmp/webhook-opis-wynik.json`
- Starter przyjęcia przechodzi na instancji testowej: `PORT=8792 NA_ZYWO_ADRES=http://127.0.0.1:8792 NA_ZYWO_WYNIK=/tmp/webhook-przyjecie-wynik.json node narzedzia/webhook_przyjecie.js && grep -q '"wynik":"przeszło"' /tmp/webhook-przyjecie-wynik.json`
- Cały zestaw testów przechodzi: `node --test`
- Zmiana dotyka tylko plików z planu: `python3 /tmp/przebieg-rozmowy-gm6v1d7h/grupa-1/kopia/skills/impl-review/scripts/validate_change.py webhook-treningow --rules 6`

---

## Plan Changes

> Append-only. One entry per departure from the plan, written in the same commit as the phase. See `references/progress-format.md`.

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Punkt /webhook i flaga w Workerze

#### Automated

- [x] 1.1 Przypadki punktu przechodzą (7 testów `webhook:`) — 2229e62
- [x] 1.2 Dotychczasowe przypadki strony i zdrowia przechodzą — 2229e62

### Phase 2: Sprawdzenia na żywo i pełny zestaw

#### Automated

- [x] 2.1 Starter opisu przechodzi na instancji testowej — 79a1115
- [x] 2.2 Starter przyjęcia przechodzi na instancji testowej — 79a1115
- [x] 2.3 Cały zestaw testów przechodzi — 79a1115
- [x] 2.4 Zmiana dotyka tylko plików z planu — 79a1115
