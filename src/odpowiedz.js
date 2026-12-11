// Odpowiedź HTML strony dziennika.
export function html(tresc) {
  return new Response(tresc, { headers: { "content-type": "text/html; charset=utf-8" } });
}
