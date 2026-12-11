// Wspólny kod starterów sprawdzenia na żywo punktu /webhook (wzór: na_zywo.js): z PORT instancja testowa Workera
// z losowym sekretem obejścia w jej środowisku i tym samym w nagłówku X-Obejscie; bez PORT adres z NA_ZYWO_ADRES.
// Nagłówki z NA_ZYWO_OBEJSCIE_* i ciasteczko z NA_ZYWO_CIASTECZKO, plik wyniku pod NA_ZYWO_WYNIK, zamknięcie
// serwera. Nie wypisuje sekretu ani wartości ciasteczka.
import { randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";
import { instancja } from "./lokalnie.js";

export async function uruchom(sprawdz) {
  const lokalny = process.env.PORT ? randomUUID() : "";
  const serwer = lokalny
    ? await instancja(process.env.PORT, process.env.HOST || "127.0.0.1", { OBEJSCIE: lokalny })
    : null;
  const adres = process.env.NA_ZYWO_ADRES;
  const naglowki = lokalny ? { "X-Obejscie": lokalny } : {};
  if (process.env.NA_ZYWO_OBEJSCIE_NAGLOWEK) naglowki[process.env.NA_ZYWO_OBEJSCIE_NAGLOWEK] = process.env.NA_ZYWO_OBEJSCIE;
  if (process.env.NA_ZYWO_CIASTECZKO) naglowki.cookie = process.env.NA_ZYWO_CIASTECZKO;
  let wynik;
  let dowod = "brak odpowiedzi";
  try {
    ({ dowod, ...wynik } = await sprawdz({ adres, naglowki }));
  } catch (blad) {
    wynik = { wynik: "nie przeszło", powod: `brak odpowiedzi: ${blad.message}` };
  }
  writeFileSync(process.env.NA_ZYWO_WYNIK, JSON.stringify({
    ...wynik, ustawienia: "docelowe", atrapy: [], uslugi: [], dowod,
    sprzatanie: { usuniete: [], wynik: "nic nie tworzy" },
  }));
  if (serwer) serwer.close();
}
