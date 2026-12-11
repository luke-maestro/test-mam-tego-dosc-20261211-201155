---
project: "Dziennik treningów"
version: 1
status: accepted
created: 2026-12-11
updated: 2026-12-11
---

# PRD: Dziennik treningów

Ania zapisuje treningi w notatkach i nie widzi, ile trenowała w tygodniu. Strona pokazuje listę jej treningów.

### Scenariusz pierwszej wersji

Factory sprawdza te kroki sama przed scaleniem kawałka; każdy krok ma odpowiedź tak albo nie.

1. Otwórz stronę `/`. Czy widać listę treningów z datą, rodzajem i liczbą minut?
   Na żywo: ścieżka strona; test bez przeglądarki sprawdza listę w odpowiedzi strony; stan końcowy: „strona odpowiada 200 z listą treningów”; sprzątanie: „nic nie tworzy”.
2. Otwórz stronę `/`. Czy pod listą widać sumę minut wszystkich treningów?
   Na żywo: ścieżka suma; test bez przeglądarki sprawdza sumę w odpowiedzi strony; stan końcowy: „strona pokazuje sumę minut”; sprzątanie: „nic nie tworzy”.

## Wymagania

- US-01: Ania widzi listę swoich treningów z datą, rodzajem i liczbą minut.
- US-02: Ania widzi pod listą sumę minut wszystkich treningów.
- US-03: aplikacja zegarka Ani wysyła trening na webhook pod adresem produkcji, a ten go przyjmuje i potwierdza, bez trwałego zapisu i bez zmiany listy.
- FR-001: strona `/` pokazuje listę treningów; punkt `/zdrowie` odpowiada `ok`.
- FR-002: punkt `/webhook` pod adresem produkcji: `POST` przyjmuje i potwierdza trening bez zapisu, `GET` odpowiada opisem punktu.
