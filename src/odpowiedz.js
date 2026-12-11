// Odpowiedzi strony dziennika: HTML, tekst, JSON i 404.
export function html(tresc) {
  return new Response(tresc, { headers: { "content-type": "text/html; charset=utf-8" } });
}

export function nieMaStrony() {
  return new Response("nie ma takiej strony", { status: 404 });
}

export function tekst(tresc, status = 200, naglowki = {}) {
  return new Response(tresc, {
    status,
    headers: { "content-type": "text/plain; charset=utf-8", ...naglowki },
  });
}

export function json(dane, status = 200) {
  return new Response(JSON.stringify(dane), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}
