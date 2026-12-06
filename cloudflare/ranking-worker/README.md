# Ranking Obrony Carroburga — Cloudflare Worker + D1

Zastępuje bazę Supabase. Baza D1 `carroburg-ranking` (id `dc8d43c6-a389-4bea-8a6a-cddb1854941c`) już istnieje, z tabelą `ranking` i indeksami.

## Uruchomienie

1. **Przeniesienie wyników z Supabase** — ✅ zrobione 5.12.2026 z kopii z 28.11.2026 (32 wpisy). Jeśli po 28.11 pojawiły się nowe wyniki, dograj je tak:
   Supabase → Table Editor → `ranking` → Export → CSV. Potem:
   ```
   node tools/csv-to-sql.mjs ranking_rows.csv > import.sql
   npx wrangler d1 execute carroburg-ranking --remote --file import.sql
   ```
   (Albo wyślij CSV Claude'owi — wgra go do D1.)
2. **Wdrożenie Workera** (w tym folderze):
   ```
   npx wrangler login
   npx wrangler deploy
   ```
   Wrangler wypisze adres, np. `https://carroburg-ranking.<nazwa>.workers.dev`.
3. **Przełączenie gry:** wpisz ten adres w `gra/ranking/config.js` jako `api`. Dopóki `api` jest puste, gra działa na Supabase.
4. Po kilku dniach bez problemów możesz usunąć z `config.js` dane Supabase i wyłączyć projekt Supabase.

## Endpointy

- `GET /top?limit=20` — najlepsze wyniki
- `GET /place?kills=&hp=&time_s=` — miejsce wyniku
- `POST /submit` — `{name, kills, breached, hp, time_s}`

Zabezpieczenia: zapis tylko ze stron z `ALLOWED_ORIGINS` (wrangler.toml), walidacja wartości, kills + breached = 396, HP 1–100, czas 180–7200 s (jak w Supabase), maks. 5 zapisów z jednego IP na 10 minut (IP przechowywane tylko jako skrót SHA-256).
