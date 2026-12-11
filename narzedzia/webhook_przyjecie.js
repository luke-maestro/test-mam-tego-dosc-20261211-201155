// Sprawdzenie na żywo „webhook-przyjecie”: GET / przed, POST /webhook z treningiem, GET / po; POST odpowiada
// 200 z „przyjęto”, a oba GET / mają ten sam status 200 i tę samą treść (nic się nie zapisuje).
import { uruchom } from "./na_zywo_wspolne.js";

await uruchom(async ({ adres, naglowki }) => {
  const przed = await fetch(new URL("/", adres), { headers: naglowki });
  const tekstPrzed = await przed.text();
  const post = await fetch(new URL("/webhook", adres), {
    method: "POST",
    headers: { ...naglowki, "content-type": "application/json" },
    body: JSON.stringify({ data: "2026-12-11", rodzaj: "bieg", minuty: 30 }),
  });
  const tekstPost = await post.text();
  const po = await fetch(new URL("/", adres), { headers: naglowki });
  const tekstPo = await po.text();
  const dowod = `GET / przed: HTTP ${przed.status}; POST /webhook: HTTP ${post.status}; GET / po: HTTP ${po.status}`;
  if (post.status !== 200 || !tekstPost.includes("przyjęto")) {
    return { wynik: "nie przeszło", powod: `POST /webhook odpowiada HTTP ${post.status} bez potwierdzenia`, dowod };
  }
  if (przed.status !== 200 || po.status !== 200 || tekstPrzed !== tekstPo) {
    return { wynik: "nie przeszło", powod: "lista treningów zmieniła się po POST", dowod };
  }
  return { wynik: "przeszło", powod: "POST przyjęty, lista treningów bez zmian", dowod };
});
