# Przebieg autopilota: webhook-treningow

## Koszty kroków

| Krok | Sesja | Początek | Czas (s) | Model | Wejście | Wyjście | Odczyt cache | Zapis cache | Największy kontekst | Koszt USD | Czas modelu (s) | Czas narzędzi (s) | Testy | Pełne testy | Czas testów (s) | Pierwszy kontekst | Obroty | Pomocnicy | Poziom |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| archiwum | 5544d3f1-475f-4cf0-b0c9-d3e5f75c3481 | 2026-12-11T20:26:33+00:00 | 24 | claude-sonnet-5-5 | 20 | 2706 | 205113 | 14692 | 24241 | 0.1064 | 22 | 1 | 0 | 0 | 0 | 19896 | 20 | 0 | low |

## Zatrzymania po archiwum

Brak.

## Pliki chronione

Brak.

## Sprawdzenie na żywo

- krok 1 (webhook-opis): przeszło (commit d6fc552)
- krok 2 (webhook-przyjecie): przeszło (commit d6fc552)

## Obietnice

- krok 1 (webhook-opis): przeszło na Twojej opublikowanej aplikacji (commit 7686573); wcześniej przeszło przed publikacją (commit d6fc552)
- krok 2 (webhook-przyjecie): przeszło na Twojej opublikowanej aplikacji (commit 7686573); wcześniej przeszło przed publikacją (commit d6fc552)
- kroki kluczowe strona, suma (bez obietnicy w context/archive/): niesprawdzone na Twojej opublikowanej aplikacji (commit 7686573), bo strona: żadna zmiana w context/archive/ nie ma podpunktu Sprawdzenie: strona, więc krok nie ma obietnicy w dzisiejszym wzorze; suma: żadna zmiana w context/archive/ nie ma podpunktu Sprawdzenie: suma, więc krok nie ma obietnicy w dzisiejszym wzorze
Werdykt: niesprawdzone (kroki kluczowe strona, suma)

## Testy przed scaleniem

- CI gałęzi: brak, testy uruchomił autopilot (commit d6fc552): `(node --test) && (node --test)`

## Pełne testy

Pełne testy: 2 (kroki: 2, sesja główna: 0, bramka: 0)
Czas testów (s): research 0, plan 0, plan-review 0, implement 0, impl-review 0, archiwum 0; bramka 0

## Pytania do właściciela

- zbędne pytania: 0
- niepełne pytania: 0
- decyzje z upoważnienia: 0
