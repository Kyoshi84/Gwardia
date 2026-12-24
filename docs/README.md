# Szkarłatna Gwardia – rozbudowa portalu: dokumentacja analityczna

Status: **do akceptacji** (24.12.2026). Zmian w kodzie nie wprowadzono.

## Spis

| Plik | Zawartość (punkt z zadania) |
|---|---|
| [01-analiza-istniejacej-aplikacji.md](01-analiza-istniejacej-aplikacji.md) | 1. Analiza aplikacji, 2. elementy do ponownego użycia |
| [02-architektura.md](02-architektura.md) | 3. Architektura docelowa, 4. diagram zależności modułów |
| [03-model-danych-erd.md](03-model-danych-erd.md) | 5. Diagram ERD, kardynalności, źródła prawdy |
| [04-ekrany-i-nawigacja.md](04-ekrany-i-nawigacja.md) | 6. Drzewo ekranów |
| [05-role-i-uprawnienia.md](05-role-i-uprawnienia.md) | 7. Macierz ról i uprawnień |
| [06-backlog.md](06-backlog.md) | 8. Backlog z kryteriami akceptacji |
| [07-migracja-danych.md](07-migracja-danych.md) | 9. Plan migracji danych |
| [08-plan-implementacji.md](08-plan-implementacji.md) | 10. Plan etapów |
| [09-ryzyka-i-decyzje.md](09-ryzyka-i-decyzje.md) | 11. Ryzyka, zależności, decyzje do akceptacji |

## Streszczenie

1. **Dziś portal to witryna statyczna** (GitHub Pages): bez serwera, bazy, kont. Logowanie, role i prywatne dane wymagają nowego backendu.
2. **Rekomendacja:** zostawić stronę publiczną bez zmian, a aplikację dla członków oprzeć na **Cloudflare Workers + D1 + R2** (D1 i Worker już u nas działają w rankingu gry), pod subdomeną tej samej domeny.
3. **Spójność danych** zapewniają: jedno źródło prawdy dla każdej informacji, wpisy automatyczne z kluczem idempotencji, treść Kroniki i osi czasu postaci wyliczana ze źródła (nie kopiowana), transakcje.
4. **Wydarzenia** zostają w `wydarzenia.json` do Etapu 4. Dotychczasowy „status" wydarzenia (`gwardii`, `jedziemy`, `propozycja`, `polecamy`) to osobne pojęcie niż „rodzaj" (LARP, Biesiada...) i zostanie zachowane.
5. Realizacja w **7 etapach** (po Etapie 0 – przygotowaniu), każdy kończy się działającym przyrostem.
6. **Luki w wymaganiach** do uzupełnienia: sekcja „Kronika" (oznaczona „w budowie"), pusty punkt w „Służbie" i na początku listy elementów „Strona główna".

## Pierwsze kroki po akceptacji

Najpierw decyzje oznaczone ★ w `09-ryzyka-i-decyzje.md` (D1, D2, D4, D5), potem Etap 0.

## Uwaga o publikacji tej dokumentacji

Strona korzysta z GitHub Pages, który domyślnie publikuje całe repozytorium. Plik `_config.yml` w katalogu głównym wyklucza `docs/` z publikacji. **Nie sprawdzono tego na działającej stronie.** Po scaleniu należy otworzyć `https://szkarlatnagwardia.pl/docs/README.html` i upewnić się, że zwraca 404. Repozytorium jest publiczne, więc pliki są nadal widoczne w GitHubie, dopóki repo nie zostanie przeniesione do prywatnego.
