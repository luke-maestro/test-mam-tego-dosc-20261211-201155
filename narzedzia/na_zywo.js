// Sprawdzenie na żywo kroku „strona” według wzoru startera Factory: z PORT (przed publikacją, na commicie gałęzi)
// starter uruchamia instancję testową Workera na HOST (domyślnie 127.0.0.1) i PORT w swoim procesie, z losowym
// sekretem obejścia ochrony w jej środowisku i tym samym w nagłówku X-Obejscie; bez PORT (wersja bez włączenia pod
// jej adresem i produkcja po publikacji) niczego nie uruchamia. Potem GET adresu z NA_ZYWO_ADRES z nagłówkiem
// obejścia ochrony i ciasteczkiem, gdy autopilot je daje, i plik wyniku pod NA_ZYWO_WYNIK.
import { randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";
import { instancja } from "./lokalnie.js";

const lokalny = process.env.PORT ? randomUUID() : "";
const serwer = lokalny
  ? await instancja(process.env.PORT, process.env.HOST || "127.0.0.1", { OBEJSCIE: lokalny })
  : null;
const adres = process.env.NA_ZYWO_ADRES;
const naglowki = lokalny ? { "X-Obejscie": lokalny } : {};
if (process.env.NA_ZYWO_OBEJSCIE_NAGLOWEK) naglowki[process.env.NA_ZYWO_OBEJSCIE_NAGLOWEK] = process.env.NA_ZYWO_OBEJSCIE;
if (process.env.NA_ZYWO_CIASTECZKO) naglowki.cookie = process.env.NA_ZYWO_CIASTECZKO;
let wynik;
let dowod = "strona: brak odpowiedzi";
try {
  const odpowiedz = await fetch(new URL("/", adres), { headers: naglowki });
  const tekst = await odpowiedz.text();
  dowod = `strona: HTTP ${odpowiedz.status}`;
  wynik = odpowiedz.status === 200 && tekst.includes("Dziennik treningów")
    ? { wynik: "przeszło", powod: "strona odpowiada 200 z listą treningów" }
    : { wynik: "nie przeszło", powod: `strona odpowiada HTTP ${odpowiedz.status}` };
} catch (blad) {
  wynik = { wynik: "nie przeszło", powod: `brak odpowiedzi: ${blad.message}` };
}
writeFileSync(process.env.NA_ZYWO_WYNIK, JSON.stringify({
  ...wynik, ustawienia: "docelowe", atrapy: [], uslugi: [], dowod,
  sprzatanie: { usuniete: [], wynik: "nic nie tworzy" },
}));
if (serwer) serwer.close();
