// Punkt /webhook za flagą części: opis (GET) i przyjęcie treningu bez zapisu (POST).
import { json, tekst } from "./odpowiedz.js";

export const FLAGA_SCIEZKA = "/flaga-webhook-treningow";
const CIASTECZKO = "flaga-webhook-treningow";

function rowneStalaCzasowo(a, b) {
  const dlugosc = Math.max(a.length, b.length);
  let roznica = a.length ^ b.length;
  for (let i = 0; i < dlugosc; i++) {
    roznica |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return roznica === 0;
}

function maCiasteczko(request) {
  const naglowek = request.headers.get("cookie") || "";
  return naglowek.split(";").some((czesc) => {
    const [nazwa, ...reszta] = czesc.trim().split("=");
    return nazwa === CIASTECZKO && reszta.join("=") === "1";
  });
}

function maObejscie(request, env) {
  const sekret = env && env.OBEJSCIE;
  if (typeof sekret !== "string" || sekret === "") return false;
  const podany = request.headers.get("x-obejscie");
  if (typeof podany !== "string" || podany === "") return false;
  return rowneStalaCzasowo(podany, sekret);
}

export function maFlage(request, env) {
  return maCiasteczko(request) || maObejscie(request, env);
}

export function ustawFlage() {
  return tekst("flaga części włączona w tej przeglądarce", 200, {
    "set-cookie": `${CIASTECZKO}=1; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=86400`,
  });
}

function bladTreningu(dane) {
  if (dane === null || typeof dane !== "object" || Array.isArray(dane)) {
    return "treść musi być obiektem JSON";
  }
  const { data, rodzaj, minuty } = dane;
  if (typeof data !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return "data musi mieć postać RRRR-MM-DD";
  }
  const [r, m, d] = data.split("-").map(Number);
  const data_utc = new Date(Date.UTC(r, m - 1, d));
  if (data_utc.getUTCFullYear() !== r || data_utc.getUTCMonth() !== m - 1 || data_utc.getUTCDate() !== d) {
    return "data nie istnieje";
  }
  if (typeof rodzaj !== "string" || rodzaj.trim() === "") {
    return "rodzaj musi być niepustym tekstem";
  }
  if (!Number.isInteger(minuty) || minuty <= 0) {
    return "minuty muszą być liczbą całkowitą większą od zera";
  }
  return null;
}

export async function webhook(request, env) {
  if (request.method === "GET") {
    return tekst(
      "Punkt /webhook przyjmuje POST z JSON-em: data (RRRR-MM-DD), rodzaj i minuty. Niczego nie zapisuje.",
    );
  }
  if (request.method === "POST") {
    let dane;
    try {
      dane = JSON.parse(await request.text());
    } catch {
      return json({ błąd: "treść nie jest poprawnym JSON-em" }, 400);
    }
    const powod = bladTreningu(dane);
    if (powod) return json({ błąd: powod }, 400);
    return json({ przyjęto: true });
  }
  return tekst("metoda niedozwolona", 405, { allow: "GET, POST" });
}
