// Sprawdzenie na żywo „webhook-opis”: GET /webhook z obejściem albo ciasteczkiem flagi daje 200 z opisem
// wspominającym POST, a GET /webhook bez nagłówków i ciasteczka daje 404.
import { uruchom } from "./na_zywo_wspolne.js";

await uruchom(async ({ adres, naglowki }) => {
  const z = await fetch(new URL("/webhook", adres), { headers: naglowki });
  const opis = await z.text();
  const bez = await fetch(new URL("/webhook", adres));
  await bez.text();
  const dowod = `z flagą: HTTP ${z.status}; bez flagi: HTTP ${bez.status}`;
  if (z.status !== 200) return { wynik: "nie przeszło", powod: `z flagą punkt odpowiada HTTP ${z.status}`, dowod };
  if (!opis.includes("POST")) return { wynik: "nie przeszło", powod: "opis nie wspomina POST", dowod };
  if (bez.status !== 404) return { wynik: "nie przeszło", powod: `bez flagi punkt odpowiada HTTP ${bez.status}`, dowod };
  return { wynik: "przeszło", powod: "z flagą 200 z opisem POST, bez flagi 404", dowod };
});
