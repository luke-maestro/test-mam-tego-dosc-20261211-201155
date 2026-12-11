---
starter_id: custom
package_manager: npm
project_name: dziennik-treningow
hints:
  language_family: js
  team_size: solo
  deployment_target: cloudflare-workers
  has_auth: false
  has_payments: false
  has_ai: false
---

## Why this stack

Strona w jednym Workerze Cloudflare (ES modules, bez frameworka), testy wbudowanym `node --test`. Wdrożenie z GitHub Actions przez `wrangler`: wersja bez włączenia (`wrangler versions upload`) i włączenie sprawdzonej wersji (`wrangler versions deploy`). (rozstrzygnął: człowiek, posiedzenie akceptacji 2026-12-11)
