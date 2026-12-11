// Dziennik treningów: strona z listą treningów Ani i punkt zdrowia. Worker na Cloudflare Workers.
import { html, nieMaStrony } from "./odpowiedz.js";
import { FLAGA_SCIEZKA, maFlage, ustawFlage, webhook } from "./webhook.js";

export const TRENINGI = [
  { data: "2026-12-08", rodzaj: "bieg", minuty: 32 },
  { data: "2026-12-10", rodzaj: "rower", minuty: 55 },
];

export function strona(treningi) {
  const wiersze = treningi.map((t) => `<li>${t.data} · ${t.rodzaj} · ${t.minuty} min</li>`).join("");
  return `<!doctype html><html lang="pl"><meta charset="utf-8"><title>Dziennik treningów</title>` +
    `<h1>Dziennik treningów</h1><ul id="treningi">${wiersze}</ul></html>`;
}

export default {
  async fetch(request, env = {}) {
    const url = new URL(request.url);
    if (url.pathname === FLAGA_SCIEZKA) {
      return request.method === "GET" ? ustawFlage() : nieMaStrony();
    }
    if (url.pathname === "/webhook") {
      return maFlage(request, env) ? webhook(request, env) : nieMaStrony();
    }
    if (url.pathname === "/zdrowie") {
      return new Response("ok", { headers: { "content-type": "text/plain; charset=utf-8" } });
    }
    if (url.pathname === "/") {
      return html(strona(TRENINGI));
    }
    return nieMaStrony();
  },
};
