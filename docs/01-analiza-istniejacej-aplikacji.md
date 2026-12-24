# 1. Analiza istniejącej aplikacji

Stan na 24.12.2026, na podstawie repozytorium `Kyoshi84/Gwardia` (gałąź `main`, 49 commitów od 23.09.2026).

## 1.1. Najważniejszy wniosek

**Obecny portal nie jest aplikacją, tylko statyczną witryną.** Nie ma serwera, bazy danych, kont użytkowników ani sesji. Wszystko, co jest w wymaganiach (logowanie, role, uprawnienia na poziomie rekordów, ewidencja sprzętu, raporty z widocznością, powiadomienia), wymaga **nowego backendu i bazy danych**. Nie da się tego dołożyć do GitHub Pages samym kodem po stronie przeglądarki. „Wykorzystaj istniejący stos" oznacza więc tu: zachować publiczną witrynę bez zmian i dobudować do niej warstwę aplikacyjną.

## 1.2. Co jest dziś

| Element | Jak działa | Gdzie |
|---|---|---|
| Hosting | GitHub Pages z gałęzi `main`, domena `szkarlatnagwardia.pl` (plik `CNAME`). Publikowane jest całe repozytorium. | repo |
| Strony publiczne | Ręcznie pisany HTML: Start, O nas, Bohaterowie, Wydarzenia, Informacje (Poradniki, Rekruci), Galeria, Kontakt, 404. Wspólne `assets/style.css` (ok. 17 KB) i `assets/site.js` (ok. 5 KB). Bez frameworka i bez kroku budowania. | `*/index.html`, `assets/` |
| Bohaterowie | 12 kart `hcard` wpisanych na stałe w `bohaterowie/index.html` (opis, funkcja jako tekst, 8 portretów). Ranga, funkcja i status nie są danymi, tylko tekstem. | `bohaterowie/index.html` |
| Wydarzenia | Dane w `data/wydarzenia.json` (13 wydarzeń), generator `tools/build_wydarzenia.py` wstrzykuje karty i JSON-LD do HTML. Widoki Lista i Miesiąc, statusy `gwardii`, `jedziemy`, `propozycja`, `polecamy`. | `data/`, `tools/`, `assets/kalendarz.*` |
| Zgłoszenia na wydarzenia | Formularz → Google Apps Script → Arkusz Google. Kategorie: Członek Gwardii, Rekrut, Cywil i wsparcie. Publicznie widać tylko imiona. Mail do administratora. Zabezpieczenia: honeypot, minimalny czas wypełnienia, limit 200 na wydarzenie, blokada duplikatów. | `tools/apps-script/Code.gs`, Arkusz |
| Galeria | Statyczna siatka zdjęć, przeglądarka PhotoSwipe 5.4.4 (zapakowana w repo). 71 plików w `assets/img`, w tym 28 pełnych wersji. | `galeria/`, `assets/vendor/` |
| Gra „Obrona Carroburga" | Osobna gra przeglądarkowa. Ranking działa na **Cloudflare Worker + baza D1** (zastąpił Supabase, kod w repo). | `gra/`, `cloudflare/ranking-worker/` |
| Pozostałe | Horror 3D „Borubar", Carroburg 3D. Niezwiązane z portalem. | `horror/`, `miasto/` |
| SEO | Canonical, Open Graph, JSON-LD, sitemap, robots. | strony, `sitemap.xml` |
| Workflow | Skill „dodajLARP": odczyt wydarzenia z FB, wpis do JSON, podgląd, publikacja po akceptacji. | poza repo |
| CI/CD | Brak workflow. Publikacja = `git push` na `main`. Brak testów automatycznych. | |

## 1.3. Co już mamy z infrastruktury serwerowej

Dwa elementy są ważne dla decyzji architektonicznej:

1. **Konto Cloudflare z Workerem i bazą D1** (ranking gry) oraz wcześniej wypracowany wzorzec: CORS z listą dozwolonych origin, walidacja po stronie serwera, limit zapisów z hashowanym IP, import danych przez `wrangler d1 execute`. To jest dobry punkt wyjścia i przy tym najtańszy.
2. **Google Apps Script + Arkusz** jako „backend" zapisów. Działa, ale nie nadaje się na konta, role i relacje: brak transakcji w sensie relacyjnym, brak kontroli dostępu per rekord, limity wykonania, ręczna redeployacja po zmianach.

## 1.4. Możliwe do ponownego wykorzystania

| Zasób | Jak użyć |
|---|---|
| `style.css`, motyw (ciemne tło, szkarłat, złoto, czcionki szeryfowe), herb | Bez zmian jako baza wyglądu aplikacji. Nowe komponenty (tabele, formularze, odznaki, osie czasu) dopisać w osobnym pliku. |
| Menu, `site.js` (przełącznik menu, podstrony) | Wspólny szkielet nawigacji. Zalogowany użytkownik dostaje dodatkowe menu. |
| PhotoSwipe, wzorzec `data-lightbox` | Zdjęcia w Kronice, galeriach wydarzeń i raportach. |
| `data/wydarzenia.json` + generator | Zostają jako źródło wydarzeń do Etapu 4 (wymóg: nie zmieniać sposobu zapisu). Potem jednorazowy import do bazy (rozdz. 7). |
| `kalendarz.js` (lista, widok miesiąca, odliczanie, zgłoszenia) | Logika widoków wydarzeń zostaje. Zmienia się tylko źródło zgłoszeń (konto zamiast formularza). |
| Wzorzec Workera D1 z rankingu | Szkielet API: CORS, walidacja, limity, migracje SQL. |
| Treści kart bohaterów | Dane startowe tabeli postaci (12 wpisów). |
| Zasady prywatności z formularza zgłoszeń | Podstawa klauzuli informacyjnej dla kont członków (wymaga rozszerzenia). |

## 1.5. Czego brakuje (luki względem wymagań)

- Uwierzytelnianie, sesje, role, uprawnienia, rejestr operacji.
- Jakakolwiek baza relacyjna dla treści Gwardii (D1 istnieje tylko dla rankingu gry, osobna baza).
- Bezpieczne przechowywanie plików prywatnych (dziś wszystko w repo jest publiczne).
- Powiadomienia.
- Kopie zapasowe danych aplikacji (kopią statycznych treści jest samo repo).
- Testy automatyczne i środowisko testowe.
- Reguły RODO dla kont członków i danych kontaktowych.

## 1.6. Ograniczenia hostingu, które wpływają na plan

- **Wszystko w repozytorium jest publiczne**, także katalog `docs/`. Dlatego ta dokumentacja jest dostarczana na osobnej gałęzi razem z plikiem `_config.yml`, który wyklucza `docs/` z publikacji (patrz `docs/README.md`).
- GitHub Pages nie wykonuje kodu serwerowego, więc ciasteczka sesji musi ustawiać inna usługa. Aby ciasteczko było „pierwszej strony" (nieblokowane przez przeglądarki), API musi leżeć w tej samej domenie głównej (np. `api.szkarlatnagwardia.pl`). To wymusza **konfigurację DNS domeny w Cloudflare** (decyzja D2).
- Nie wiem, gdzie jest dziś zarządzane DNS domeny. Trzeba to sprawdzić przed Etapem 1.
