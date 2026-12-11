---
change_id: webhook-treningow
title: Punkt /webhook za flagą części przyjmujący trening z zegarka
status: archived
created: 2026-12-11
updated: 2026-12-11
archived_at: 2026-12-11T20:26:38Z
---

## Notes

**Problem.** Aplikacja zegarka Ani nie ma dokąd wysłać treningu: Worker zna tylko `/` i `/zdrowie`, a każda inna ścieżka kończy się odpowiedzią 404. Punkt, który ma przyjmować treningi, działa tylko pod adresem produkcji, więc do czasu sprawdzenia na produkcji nie może być widoczny dla wszystkich.

| Problem | Przyczyna | Dowód | Czym załatwiona |
|---|---|---|---|
| Zegarek nie ma adresu, na który wyśle trening | `fetch` w Workerze nie obsługuje ścieżki `/webhook` | `src/index.js:14` (są tylko `/zdrowie` i `/`, reszta to 404); PRD US-03: „wysyła trening na webhook pod adresem produkcji, a ten go przyjmuje i potwierdza” | krok 2 · C3 · C4 |
| Nie wiadomo, czy punkt opisuje się poprawnie pod adresem produkcji | opis punktu nie istnieje, więc robot nie ma czym go sprawdzić | PRD FR-002: „`GET` odpowiada opisem punktu” | krok 1 · C1 |
| Punkt działa tylko pod domeną produkcji, a przed sprawdzeniem nie powinien być widoczny dla wszystkich | brak flagi części w kodzie | `CLAUDE.md`, sekcja `## Wdrożenie`, pole `flaga części` (zgoda właściciela: „Tak, zgadzam się na dopisanie linii flaga części do Wdrożenia”) | krok 1 · C2 · C5 |
| Trening z zegarka ma się nie zapisywać i nie zmieniać listy | aplikacja nie ma miejsca na dane | PRD US-03: „bez trwałego zapisu i bez zmiany listy” | krok 2 · C3 |
| Zapis treningów z zegarka na stałe | aplikacja nie ma bazy ani pliku danych | PRD US-03: „bez trwałego zapisu i bez zmiany listy” | nie zbuduję, bo aplikacja nie ma miejsca na dane, a PRD każe potwierdzać bez zapisu |

**Oczekiwany efekt.**
- Zegarek wysyła `POST /webhook` z treningiem (data, rodzaj, minuty) i dostaje potwierdzenie; nic się nie zapisuje, a lista na `/` zostaje taka sama.
- `GET /webhook` odpowiada opisem punktu, ale tylko z ciasteczkiem flagi części albo z nagłówkiem obejścia ochrony; bez nich punkt odpowiada 404 jak każda nieznana strona.
- Jednorazowy link `/flaga-webhook-treningow` ustawia ciasteczko flagi, którym robot sprawdza punkt na produkcji.
Czego nie będzie: zegarek nie zobaczy swojego treningu na liście `/` po wysłaniu, bo nic się nie zapisuje.

**Scenariusz człowieka.**
1. Ania (albo robot Factory w jej imieniu) otwiera `GET /webhook` z ciasteczkiem flagi albo z nagłówkiem obejścia i widzi opis punktu: do czego służy i jaki trening przyjmuje; bez ciasteczka i bez nagłówka ten sam adres odpowiada 404.
   - Sprawdzenie: webhook-opis · stan końcowy: punkt odpowiada 200 z opisem z ciasteczkiem albo nagłówkiem obejścia i 404 bez nich · sprzątanie: nic nie tworzy
2. Aplikacja zegarka wysyła `POST /webhook` z treningiem (data, rodzaj, minuty) i dostaje potwierdzenie przyjęcia; potem lista na `/` jest taka sama jak przed wysłaniem.
   - Sprawdzenie: webhook-przyjecie · stan końcowy: POST odpowiada 200 z potwierdzeniem, a strona `/` przed i po wysłaniu ma tę samą listę · sprzątanie: nic nie tworzy

**Kogo dotyczy.** Ania i jej aplikacja zegarka, która wysyła treningi; strona `/` z listą się nie zmienia. Zmiana nie ma ekranu w przeglądarce.

**Ograniczenia.**
- Brak trwałego zapisu: nie dodajemy bazy, pliku danych ani zmiennej trzymającej treningi między zapytaniami; `TRENINGI` w `src/index.js` zostaje bez zmian.
- Pole `flaga części` w `## Wdrożenie` jest już zapisane; kroki agenta nie zmieniają tej sekcji.
- Kod flagi wpuszcza też nagłówek `X-Obejscie` równy sekretowi `OBEJSCIE` ze środowiska Workera (sekret ustawia sesja, kroki go nie czytają ani nie wypisują).
- Testy w poleceniu `node --test`; testy kroków poprzednich kawałków zostają.
- Wersja bez włączenia jest sprawdzana pod `adres wersji`, nigdy pod adresem produkcji przed publikacją.

**Czego nie robimy.**
- Zapisu treningu z zegarka (baza, plik, pamięć między zapytaniami) i pokazywania go na liście.
- Uwierzytelniania zegarka ani podpisywania zapytań.
- Usuwania flagi: robi to osobna mała zmiana, którą po „przeszło” na produkcji dopisuje do roadmapy koniec kawałka.

**Decyzje z góry.**
- Punkt jest za flagą części `/flaga-webhook-treningow`, bo działa tylko pod domeną produkcji. Źródło: człowiek — „Tak, zgadzam się na dopisanie linii flaga części do Wdrożenia”
- Bez flagi punkt odpowiada 404, a z flagą 200 (`GET`) i potwierdzeniem (`POST`); nieprawidłowy trening dostaje 400. Źródło: agent — roadmapa S-02 i FR-002 (technika)

**Kryteria akceptacji.**

- **C1.** `GET /webhook` z ciasteczkiem flagi albo z nagłówkiem `X-Obejscie` równym sekretowi odpowiada 200 z opisem punktu (mówi, że przyjmuje `POST` z datą, rodzajem i minutami).
  - Sprawdzenie: polecenie `node --test test/webhook.test.js`
- **C2.** `GET` i `POST /webhook` bez ciasteczka flagi i bez nagłówka obejścia odpowiadają 404.
  - Sprawdzenie: polecenie `node --test test/webhook.test.js`
- **C3.** `POST /webhook` z poprawnym treningiem (JSON z datą, rodzajem i minutami) przy fladze odpowiada 200 z potwierdzeniem i nie zmienia listy: `GET /` przed i po daje tę samą stronę, a `TRENINGI` ma te same dwa wpisy.
  - Sprawdzenie: polecenie `node --test test/webhook.test.js`
  - Zakres testów: bez ekranów
- **C4.** `POST /webhook` z treścią, która nie jest poprawnym treningiem (nie JSON albo brak daty, rodzaju lub minut), odpowiada 400 i niczego nie przyjmuje.
  - Sprawdzenie: polecenie `node --test test/webhook.test.js`
- **C5.** `GET /flaga-webhook-treningow` odpowiada odpowiedzią z nagłówkiem `Set-Cookie` flagi, a `GET /webhook` z tym ciasteczkiem odpowiada 200.
  - Sprawdzenie: polecenie `node --test test/webhook.test.js`
- **C6.** Sprawdzenia na żywo `webhook-opis` i `webhook-przyjecie` mają starter w `narzedzia/` i linie w `## Sprawdzenie na żywo` w `CLAUDE.md`, a starter przechodzi na instancji testowej (`PORT`) z nagłówkiem obejścia.
  - Sprawdzenie: weryfikator — czyta `CLAUDE.md` (dwie linie `- webhook-opis:` i `- webhook-przyjecie:`) i starter w `narzedzia/`, który pisze plik wyniku pod `NA_ZYWO_WYNIK`; polecenia startera są poza testami, bo uruchamia je tylko skrypt autopilota
- **C7.** Cały zestaw testów przechodzi, a zmiana dotyka tylko plików z planu.
  - Sprawdzenie: polecenie `node --test && python3 skills/impl-review/scripts/validate_change.py webhook-treningow --rules 6`

**Ryzyko.** Wysokie. Zmiana dodaje publiczny punkt HTTP, który woła inny program (aplikacja zegarka), więc zmienia publiczne API (warunek 4 z `references/risk.md`); nie dotyka danych, logowania ani zależności.

**Zgodność z piramidą.**
- Po co: pozycja S-02 roadmapy: aplikacja zegarka Ani wysyła trening na webhook, a ten go przyjmuje i potwierdza.
- Zakłady: PRD nie ma osobnych zasad ani wykluczeń poza „bez trwałego zapisu i bez zmiany listy”; zmiana to wzmacnia i niczego nie łamie.
- Granice:
  - Instalacja: nic
  - Pieniądze: nic
  - Dane: nic poza serwer; trening z zapytania jest tylko sprawdzany i potwierdzany, nie zapisywany
  - Terminal człowieka: nic
  - Nieodwracalne przed akceptacją: nic
  - Tymczasowe na stałe: flaga części jest tymczasowa i znika w osobnej małej zmianie po sprawdzeniu na produkcji
  - Odrzucone prostsze warianty: (a) sam `POST` bez `GET` z opisem — odpada, bo FR-002 i robot potrzebują `GET` do sprawdzenia punktu z ciasteczkiem i bez niego; (b) punkt bez flagi — odpada, bo działa tylko pod domeną produkcji i do sprawdzenia nie powinien być widoczny dla wszystkich
- Najbliżej konfliktu: „bez trwałego zapisu i bez zmiany listy” z PRD US-03, przechodzi, bo kod niczego nie zapisuje, a C3 sprawdza, że lista się nie zmienia.
- Niezależny przegląd: brak konfliktów

**Model zagrożenia.**
- Chroni przed: przypadkowym wejściem na punkt przed jego sprawdzeniem na produkcji (zwykły odwiedzający bez ciasteczka dostaje 404) i przed pomyłką, która zmieniłaby listę treningów po wysłaniu z zegarka.
- Nie chroni przed: celowym wejściem kogoś, kto zna link flagi albo sekret obejścia; flaga nie jest zabezpieczeniem danych, bo punkt niczego nie zapisuje.

## Pytania do człowieka

- rodzaj: inne · krok: dostępy · pytanie: Opis: Aplikacja dostanie punkt /webhook, który przyjmuje trening z zegarka Ani i go potwierdza, bez zapisu i bez zmiany listy; do czasu sprawdzenia na produkcji będzie schowany za jednorazowym linkiem /flaga-webhook-treningow, który ustawia ciasteczko, a robot sprawdzi punkt na produkcji z tym ciasteczkiem; po sprawdzeniu dopiszę do roadmapy małą zmianę, która flagę usuwa. Rekomendacja: Dopisać w ## Wdrożenie jedną linię - flaga części: /flaga-webhook-treningow i nie ruszać reszty sekcji. Pytanie: Czy zgadzasz się na dopisanie tego pola do ## Wdrożenie? Gotowa odpowiedź: „tak”. Odpowiedź człowieka: „Tak, zgadzam się na dopisanie linii flaga części do Wdrożenia” · rekomendacja: dopisać tylko pole flaga części w ## Wdrożenie · wybór: rekomendacja · rozstrzygnął: człowiek · granica: 14 pytaj mnie (dostępy i sekrety kawałka)
- rodzaj: inne · krok: plan · pytanie: Jaka nazwa, wartość i czas życia ciasteczka flagi (Open Questions research.md)? (technika) · rekomendacja: Ciasteczko flaga-webhook-treningow=1 z Path=/, HttpOnly, Secure, SameSite=Lax i Max-Age=86400 (jedna doba), bo flaga jest tymczasowa i ma wygasać sama. · wybór: rekomendacja · rozstrzygnął: agent
- rodzaj: inne · krok: plan · pytanie: Jak odpowiada /webhook z flagą na metodę inną niż GET i POST (Open Questions research.md)? (technika) · rekomendacja: 405 z nagłówkiem Allow: GET, POST, tylko gdy flaga jest; bez flagi zawsze zwykłe 404. · wybór: rekomendacja · rozstrzygnął: agent
- rodzaj: inne · krok: plan · pytanie: Jaka treść opisu GET /webhook i jaki format potwierdzenia POST (Open Questions research.md)? (widoczne) · rekomendacja: GET to tekst po polsku, że punkt przyjmuje POST z JSON-em z data (RRRR-MM-DD), rodzaj i minuty i niczego nie zapisuje; POST odpowiada JSON-em {"przyjęto": true}, a 400 JSON-em z krótkim powodem. · wybór: rekomendacja · rozstrzygnął: agent
- rodzaj: inne · krok: plan · pytanie: Czy link /flaga-webhook-treningow jest jednorazowy technicznie (Open Questions research.md)? (technika) · rekomendacja: Nie, bo Worker nie ma stanu; „jednorazowy” znaczy tylko, że link ustawia ciasteczko, a ważność ogranicza Max-Age. · wybór: rekomendacja · rozstrzygnął: agent
- rodzaj: inne · krok: plan · pytanie: Czy wspólny kod starterów sprawdzenia na żywo wydzielić kosztem zmiany na_zywo.js (Open Questions research.md)? (technika) · rekomendacja: Wydzielić do nowego narzedzia/na_zywo_wspolne.js używanego tylko przez dwa nowe startery, a na_zywo.js zostawić bez zmian. · wybór: rekomendacja · rozstrzygnął: agent

## Decyzje triage

### context/changes/webhook-treningow/reviews/plan-review.md

- F1 — `nieMaStrony()` może zdradzić punkt innym nagłówkiem content-type (WARNING, Phase 1 — `src/odpowiedz.js`): AUTO-SKIP (przypadek szczególny): różnicę content-type w 404 zauważy tylko ktoś, kto celowo porównuje nagłówki, a to nie jest przypadkowe wejście z „Chroni przed”, więc nie ma tu błędu przy normalnym używaniu. Plan już każe, żeby 404 miało „ten sam status, treść i nagłówki” (Key Discoveries i Contract `nieMaStrony()`), a C2 wymaga tylko statusu 404.

### context/changes/webhook-treningow/reviews/impl-review.md

- F1 — Walidacja treningu przyjmuje daty z przyszłości i dowolnie duże minuty (OBSERVATION, src/webhook.js:49): AUTO-SKIP (przypadek szczególny): Data z przyszłości albo bardzo duża liczba minut to przypadek hipotetyczny, bo punkt niczego nie zapisuje. Kryteria C3 i C4 nie wymagają sprawdzania zakresu, a model zagrożenia „Chroni przed” obejmuje tylko przypadkowe wejście na punkt i zmianę listy, więc nie ma tu błędu przy normalnym używaniu.
