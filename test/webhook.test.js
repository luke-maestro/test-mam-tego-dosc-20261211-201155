import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { TRENINGI } from "../src/index.js";

const ENV = { OBEJSCIE: "sekret-testowy" };
const ADRES = "https://przyklad.invalid";
const CIASTECZKO = { cookie: "flaga-webhook-treningow=1" };

function zapytanie(sciezka, init = {}) {
  return new Request(ADRES + sciezka, init);
}

function post(tresc, naglowki = CIASTECZKO) {
  return zapytanie("/webhook", { method: "POST", headers: naglowki, body: tresc });
}

test("webhook: GET z ciasteczkiem flagi opisuje punkt", async () => {
  const odpowiedz = await worker.fetch(zapytanie("/webhook", { headers: CIASTECZKO }), ENV);
  assert.equal(odpowiedz.status, 200);
  const tresc = await odpowiedz.text();
  assert.match(tresc, /POST/);
  assert.match(tresc, /data/);
  assert.match(tresc, /rodzaj/);
  assert.match(tresc, /minuty/);
});

test("webhook: GET z nagłówkiem obejścia opisuje punkt", async () => {
  const odpowiedz = await worker.fetch(
    zapytanie("/webhook", { headers: { "x-obejscie": ENV.OBEJSCIE } }),
    ENV,
  );
  assert.equal(odpowiedz.status, 200);
  assert.match(await odpowiedz.text(), /POST/);
});

test("webhook: bez flagi GET i POST dają 404 jak nieznana strona", async () => {
  const nieznana = await worker.fetch(zapytanie("/nie-ma-mnie"), ENV);
  const wzor = { status: nieznana.status, tresc: await nieznana.text() };
  assert.equal(wzor.status, 404);
  const poprawny = JSON.stringify({ data: "2026-12-11", rodzaj: "bieg", minuty: 30 });
  const proby = [
    [zapytanie("/webhook"), ENV],
    [post(poprawny, {}), ENV],
    [zapytanie("/webhook", { method: "DELETE" }), ENV],
    // brak sekretu w env nie wpuszcza nagłówka, także pustego
    [zapytanie("/webhook", { headers: { "x-obejscie": "" } }), {}],
    [zapytanie("/webhook", { headers: { "x-obejscie": "" } }), { OBEJSCIE: "" }],
    [zapytanie("/webhook", { headers: { "x-obejscie": "undefined" } }), {}],
    // zły sekret i ciasteczko o podobnej nazwie
    [zapytanie("/webhook", { headers: { "x-obejscie": "zly" } }), ENV],
    [zapytanie("/webhook", { headers: { cookie: "flaga-webhook-treningow-x=1" } }), ENV],
  ];
  for (const [zadanie, env] of proby) {
    const odpowiedz = await worker.fetch(zadanie, env);
    assert.equal(odpowiedz.status, wzor.status);
    assert.equal(await odpowiedz.text(), wzor.tresc);
  }
});

test("webhook: POST z poprawnym treningiem potwierdza i nie zmienia listy", async () => {
  const przed = await (await worker.fetch(zapytanie("/"), ENV)).text();
  const liczba = TRENINGI.length;
  const odpowiedz = await worker.fetch(
    post(JSON.stringify({ data: "2026-12-11", rodzaj: "pływanie", minuty: 40 })),
    ENV,
  );
  assert.equal(odpowiedz.status, 200);
  assert.deepEqual(await odpowiedz.json(), { przyjęto: true });
  const po = await (await worker.fetch(zapytanie("/"), ENV)).text();
  assert.equal(po, przed);
  assert.equal(TRENINGI.length, 2);
  assert.equal(liczba, 2);
});

test("webhook: POST z niepoprawną treścią daje 400", async () => {
  const pelny = { data: "2026-12-11", rodzaj: "bieg", minuty: 30 };
  const bez = (pole) => {
    const kopia = { ...pelny };
    delete kopia[pole];
    return JSON.stringify(kopia);
  };
  const tresci = [
    "to nie jest json",
    "",
    "[]",
    "null",
    bez("data"),
    bez("rodzaj"),
    bez("minuty"),
    JSON.stringify({ ...pelny, data: "2026-02-30" }),
    JSON.stringify({ ...pelny, minuty: 0 }),
  ];
  for (const tresc of tresci) {
    const odpowiedz = await worker.fetch(post(tresc), ENV);
    assert.equal(odpowiedz.status, 400, `treść: ${tresc}`);
    assert.equal(typeof (await odpowiedz.json()).błąd, "string");
  }
  assert.equal(TRENINGI.length, 2);
});

test("webhook: link flagi ustawia ciasteczko, z którym GET /webhook daje 200", async () => {
  const flaga = await worker.fetch(zapytanie("/flaga-webhook-treningow"), ENV);
  assert.equal(flaga.status, 200);
  const ustawione = flaga.headers.get("set-cookie");
  assert.match(ustawione, /^flaga-webhook-treningow=1;/);
  const ciasteczko = ustawione.split(";")[0];
  const odpowiedz = await worker.fetch(zapytanie("/webhook", { headers: { cookie: ciasteczko } }), ENV);
  assert.equal(odpowiedz.status, 200);
});

test("webhook: inna metoda z flagą daje 405", async () => {
  const odpowiedz = await worker.fetch(
    zapytanie("/webhook", { method: "DELETE", headers: CIASTECZKO }),
    ENV,
  );
  assert.equal(odpowiedz.status, 405);
  assert.equal(odpowiedz.headers.get("allow"), "GET, POST");
});
