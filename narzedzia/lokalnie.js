// Uruchomienie lokalne Workera: serwer Node na HOST (domyślnie 127.0.0.1) i PORT (domyślnie 8787), który podaje
// każde zapytanie, z treścią, do worker.fetch ze środowiskiem `env` (sekret OBEJSCIE z tej samej zmiennej).
// Uruchomiony wprost słucha do przerwania; startery sprawdzenia na żywo biorą funkcję instancja i zamykają serwer
// po sprawdzeniu. Wyjątek Workera to odpowiedź 500, a nie koniec procesu.
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import worker from "../src/index.js";

export async function instancja(port, host = "127.0.0.1", env = {}) {
  const serwer = createServer(async (zapytanie, odpowiedz) => {
    try {
      const czesci = [];
      for await (const kawalek of zapytanie) czesci.push(kawalek);
      const tresc = ["GET", "HEAD"].includes(zapytanie.method) ? undefined : Buffer.concat(czesci);
      const url = new URL(zapytanie.url, `http://${host}:${port}`);
      const wynik = await worker.fetch(
        new Request(url, { method: zapytanie.method, headers: zapytanie.headers, body: tresc }), env);
      odpowiedz.writeHead(wynik.status, Object.fromEntries(wynik.headers));
      odpowiedz.end(Buffer.from(await wynik.arrayBuffer()));
    } catch (blad) {
      odpowiedz.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
      odpowiedz.end(`błąd instancji: ${blad.message}`);
    }
  });
  await new Promise((gotowe, blad) => serwer.once("error", blad).listen(Number(port), host, gotowe));
  return serwer;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await instancja(process.env.PORT || 8787, process.env.HOST || "127.0.0.1", { OBEJSCIE: process.env.OBEJSCIE });
}
