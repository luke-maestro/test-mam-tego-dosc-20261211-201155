# Research: Punkt /webhook za flagą części

## Detailed Findings

### Worker (`src/index.js`)

- `fetch(request)` przyjmuje tylko jeden argument; nie ma `env`, więc sekret `OBEJSCIE` (C1, ograniczenia) nie jest dziś czytany (`src/index.js:16`). Trzeba dodać drugi argument `env`.
- Trasy: `/zdrowie` (`:18`), `/` (`:21`), reszta 404 tekstem „nie ma takiej strony” (`:24`). Brak `/webhook` i `/flaga-webhook-treningow` (kryteria C1–C5 niespełnione).
- `TRENINGI` ma dwa wpisy (`:4-7`) i jest stałą; `strona(TRENINGI)` jest czysta, więc „lista bez zmian” (C3) wynika z braku zapisu; test ma porównać `GET /` przed i po oraz `TRENINGI`.
- Brak obsługi metod (nic nie sprawdza `request.method`) — `POST` i `GET` trzeba rozróżnić; inna metoda na `/webhook` jest nieopisana w change.md (np. 405 lub 404).
- `src/odpowiedz.js:2` ma tylko helper `html`; brak helpera JSON/tekstu — potwierdzenie i 400 trzeba zbudować (nowy helper albo `Response` wprost).

### Flaga i obejście

- Brak kodu ciasteczka flagi. Nazwa i wartość ciasteczka nie są w `change.md`; trzeba je wybrać (np. `flaga-webhook-treningow=1; Path=/; HttpOnly; Secure; SameSite=Lax`). `Secure` utrudni test lokalny po http tylko w przeglądarce, nie w `node --test`.
- Nagłówek obejścia: `X-Obejscie` równy `env.OBEJSCIE`. Środowisko dostarczają: `narzedzia/lokalnie.js:30` (`{ OBEJSCIE: process.env.OBEJSCIE }`), `narzedzia/na_zywo.js:12` (losowy UUID) oraz workflowy (`.github/workflows/wgranie.yml:25-28`, `start.yml:22-25` jako `--var OBEJSCIE`). Gdy `env.OBEJSCIE` jest puste/nieustawione, porównanie nie może wpuszczać pustego nagłówka (ryzyko: `undefined === undefined`) — plan musi to wykluczyć.
- `CLAUDE.md` `## Wdrożenie` ma już `flaga części: /flaga-webhook-treningow` i `obejście ochrony: X-Obejscie obejscie`; sekcji nie zmieniamy.

### Testy

- Jest tylko `test/strona.test.js` (wzór: `worker.fetch(new Request("https://przyklad.invalid/..."))`, `node:test`, `assert/strict`). Brak `test/webhook.test.js` wskazanego w C1–C5. Testy wywołują `worker.fetch` bez `env`, więc nowy test musi podać `{ OBEJSCIE: "..." }` jako drugi argument.

### Sprawdzenia na żywo (C6)

- `CLAUDE.md` `## Sprawdzenie na żywo` ma tylko `- strona: node narzedzia/na_zywo.js`; brak linii `webhook-opis` i `webhook-przyjecie` oraz ich starterów.
- Wzór startera: `narzedzia/na_zywo.js` — z `PORT` startuje `instancja(...)` z losowym `OBEJSCIE` i `X-Obejscie`, bez `PORT` sprawdza `NA_ZYWO_ADRES`; pisze JSON do `NA_ZYWO_WYNIK` (`:30-33`, pola `wynik`, `powod`, `ustawienia`, `atrapy`, `uslugi`, `dowod`, `sprzatanie`). Dwa nowe startery (`narzedzia/webhook_opis.js`, `narzedzia/webhook_przyjecie.js`) powinny to powielić; wspólny kod można wydzielić, ale to dotyka `na_zywo.js` (poza planem, jeśli plan go nie wymieni).
- `webhook-opis`: GET `/webhook` z nagłówkiem → 200 i opis; po publikacji pod adresem produkcji autopilot daje ciasteczko (`NA_ZYWO_CIASTECZKO`) — starter już je przekazuje jako `cookie`, a w trybie `PORT` trzeba też sprawdzić 404 bez nagłówka (scenariusz 1).
- `webhook-przyjecie`: GET `/` przed, POST `/webhook` z JSON-em, GET `/` po; porównać strony. Nic nie tworzy (sprzątanie „nic nie tworzy”).
- `lokalnie.js:14-19` przekazuje `POST` z treścią i nagłówkami do `worker.fetch`, więc POST działa na instancji lokalnej bez zmian; `content-type` idzie w `headers`.

### Hosting

- Produkcja i wersja bez włączenia to adresy z `CLAUDE.md`; punkt sprawdzamy pod `adres wersji`, nie pod produkcją przed publikacją (ograniczenia). Co do zachowania punktu pod domeną produkcji vs. `workers.dev` — `CLAUDE.md` mówi tylko, że działa pod domeną produkcji; kodu zależnego od hosta nie potrzeba (flaga jest niezależna od hosta).

## Code References

- `src/index.js:16` — `fetch(request)` bez `env`
- `src/index.js:18-24` — dzisiejsze trasy i 404
- `src/index.js:4-7` — `TRENINGI` (nie ruszać)
- `src/odpowiedz.js:2` — helper `html`
- `narzedzia/lokalnie.js:9-27` — instancja przekazuje metodę, nagłówki i treść; `env` jako 2. argument
- `narzedzia/na_zywo.js:10-33` — wzór startera sprawdzenia na żywo
- `test/strona.test.js:11-15` — wzór testu Workera
- `.github/workflows/wgranie.yml:25-28` — `OBEJSCIE` wgrywane jako `--var`
- `context/foundation/prd.md:26-28` — US-03, FR-002

## Architecture Insights

- Worker jest czystą funkcją `fetch(request, env)`; bez stanu między zapytaniami — to spełnia „bez zapisu” z ograniczeń i C3. Nie dodawać żadnej zmiennej modułowej gromadzącej treningi.
- Kolejność: najpierw trasa `/flaga-webhook-treningow` (ustawia ciasteczko), potem `/webhook` z bramką (ciasteczko lub `X-Obejscie` zgodny z niepustym `env.OBEJSCIE`); bez bramki zawsze ta sama 404 co dla nieznanej strony (te same treść i status, żeby punkt się nie zdradzał).
- Walidacja treningu (C4): JSON z `data` (tekst, najlepiej `RRRR-MM-DD`), `rodzaj` (niepusty tekst), `minuty` (liczba całkowita > 0); niepoprawny JSON przez `try/catch` → 400. Poza zakresem: uwierzytelnianie zegarka.
- Sekretu `OBEJSCIE` nie wypisywać w odpowiedziach ani logach; porównanie najlepiej stałoczasowe, choć sekret chroni tylko flagę (model zagrożenia).
- Pliki do zmiany: `src/index.js` (ew. `src/odpowiedz.js`), nowy `test/webhook.test.js`, dwa startery w `narzedzia/`, linie w `## Sprawdzenie na żywo` w `CLAUDE.md` (to nie jest `## Wdrożenie`).
- Brak `context/foundation/lessons.md` i `product-principles.md` — nic do uwzględnienia.

## Wcześniejsze zmiany tego problemu

- brak

## Open Questions

- Nazwa i atrybuty ciasteczka flagi (plan wybiera; propozycja wyżej) oraz jego czas życia.
- Zachowanie innych metod niż `GET`/`POST` na `/webhook` z flagą (propozycja: 405).
- Treść opisu `GET` (C1 wymaga wzmianki o `POST` z datą, rodzajem i minutami) i format potwierdzenia `POST` (propozycja: JSON `{ "przyjęto": true }`).
- Czy `/flaga-webhook-treningow` jest jednorazowy w sensie technicznym: bez stanu nie da się go unieważnić; „jednorazowy” znaczy tu tylko „ustawia ciasteczko”.
- Czy wspólny kod starterów wydzielić (dotyka `na_zywo.js`) — decyzja planu wraz z listą plików.
