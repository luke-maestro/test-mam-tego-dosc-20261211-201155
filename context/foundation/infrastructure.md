# Infrastruktura: Dziennik treningów

- Hosting: Cloudflare Workers, konto z adresem `maestro-proby.workers.dev`, Worker `test-mam-tego-dosc-20261211-201155`.
- Wersja bez włączenia: tak — `wrangler versions upload` z adnotacją SHA commitu i aliasem podglądu `spr`, adres `https://spr-test-mam-tego-dosc-20261211-201155.maestro-proby.workers.dev` (https://developers.cloudflare.com/workers/configuration/versions-and-deployments/).
- Włączenie: `wrangler versions deploy` wersji z adnotacją sprawdzonego commitu; wysłanie na gałąź główną niczego nie wdraża.
- Ochrona pierwszej publikacji: flaga w kodzie (jednorazowy link ustawiający ciasteczko), bez Access.
