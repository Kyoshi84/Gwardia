# 8. Szczegółowy plan implementacji

## 8.1. Zasady realizacji

- Każdy etap kończy się **działającym, użytecznym przyrostem** wdrożonym na produkcję. Nie czekamy z wdrożeniem do końca.
- Każdy etap ma bramkę akceptacji: testy zielone, kontrola kryteriów z backlogu, Twój przegląd na środowisku testowym.
- Na końcu każdego etapu strona publiczna wygląda i działa tak jak przed nim (test porównawczy zrzutów).
- Kolejność jest zgodna z zależnościami z `02-architektura.md` i z etapami z wymagań.
- **Szacunki** to rząd wielkości (liczba sesji pracy), nie zobowiązanie. Zostaną urealnione po Etapie 0 i po pierwszym przyroście.

## 8.2. Etap 0. Przygotowanie (przed kodem)

| Zadanie | Wynik |
|---|---|
| Akceptacja tej dokumentacji i decyzji z `09-ryzyka-i-decyzje.md` | Decyzje D1–D13 zamknięte |
| Sprawdzenie, gdzie jest DNS domeny, plan przeniesienia do Cloudflare (D2) | Plan zmiany DNS bez przerwy w działaniu strony |
| Konfiguracja konta Cloudflare: osobna baza D1 (test i produkcja), bucket R2, sekrety | Środowiska gotowe, bez sekretów w repo |
| Makiety kluczowych ekranów na telefon (strona główna, Kronika, karta bohatera, deklaracja, wydanie sprzętu) | Zatwierdzone makiety |
| Uzupełnienie braków w wymaganiach (Kronika, Służba, Strona główna) | Aktualne wymagania |
| Lista członków do zaproszenia i ich ról | Dane startowe ról |

Szacunek: S.

## 8.3. Etap 1. Fundament

Zakres: model `user`, `role`, `permission`, `session`, `invitation`, `audit_log`; logowanie, zaproszenia, zmiana i reset hasła; profil użytkownika (bez postaci i sprzętu na razie); szkielet aplikacji `/portal/` i nawigacji; migracje, testy, CI.

Kolejność: prototyp hashowania (E1-11) → schemat i migracje → API auth → szkielet frontu → profil → panel administracyjny (użytkownicy, role) → testy autoryzacji → przegląd bezpieczeństwa tego etapu.

Wynik: administrator zaprasza użytkowników, ci się logują, widzą pustą stronę główną i własny profil. Panel administracyjny działa.

Bramka: wszystkie `E1-*` w kategorii M, testy macierzy uprawnień dla ról istniejących w tym etapie, test limitów logowania.

Szacunek: M–L.

## 8.4. Etap 2. Kronika

Zakres: `chronicle_entry`, `attachment` (pierwsze użycie R2), `comment`, `reaction`; strumień, wpis, edytor, komentarze, moderacja; **mechanizm wpisów automatycznych** (klucz idempotencji, widok treści ze źródła), którym później posługują się pozostałe moduły; `notification` (infrastruktura bez wszystkich rodzajów).

Wynik: Kronikarze publikują ogłoszenia i wpisy ze zdjęciami. Strona główna pokazuje Kronikę.

Bramka: `E2-*` (M), test braku duplikatów wpisów automatycznych (symulowane źródło), test dostępu do plików prywatnych.

Szacunek: M.

## 8.5. Etap 3. Bohaterowie

Zakres: `rank`, `character`, `promotion`, `character_assignment`, `decoration`, `character_decoration`, `character_relationship`, `character_history_entry`; karta bohatera, oś czasu (widok), awans i odznaczenie z wpisami w Kronice; relacje (lista, dane do przyszłego grafu); import 12 postaci.

Wynik: Dowództwo awansuje i odznacza, historia postaci się układa sama, karta pokazuje wszystkie sekcje z wymagań.

Bramka: scenariusze integracyjne „Awans" i „Odznaczenie" jako testy, w tym wycofanie i edycja; raport różnic importu = 0.

Szacunek: L.

## 8.6. Etap 4. Wydarzenia

Zakres: `event`, `event_declaration`, `event_attendance`, `event_required_item` (bez rezerwacji sprzętu), `legacy_signup`; cutover z JSON (rozdz. 7.4); deklaracje, podsumowanie, potwierdzenie obecności; zapowiedzi w Kronice; przypisanie obecności do historii użytkowników i postaci.

Wynik: Członkowie deklarują udział z konta, organizator potwierdza obecność, historia się uzupełnia. Strona publiczna wydarzeń działa bez zmian wyglądu.

Bramka: scenariusz „Organizacja wydarzenia" (bez kroku rezerwacji sprzętu), zrzuty strony publicznej przed/po, 13 wydarzeń zgodnych z JSON.

Szacunek: L. To jest najbardziej ryzykowny etap migracyjnie (R2).

## 8.7. Etap 5. Raporty

Zakres: `report`, `report_character`; edytor, przepływ statusów, poziomy widoczności, załączniki; publikacja z wpisami automatycznymi; rozdzielenie IC/OOC w historii.

Wynik: Kronikarze zatwierdzają raporty, a raporty IC pojawiają się w historii postaci.

Bramka: scenariusz „Publikacja raportu", test „OOC nie wchodzi do biografii", testy widoczności.

Szacunek: M.

## 8.8. Etap 6. Magazyn

Zakres: `equipment`, `equipment_transaction`, `equipment_reservation`; katalog, operacje, rezerwacje na wydarzenia (domyka krok 4 scenariusza „Organizacja wydarzenia"), zgłaszanie uszkodzeń, inwentaryzacja; „Mój sprzęt" w profilu.

Wynik: pełna ewidencja z historią, rezerwacjami i widokiem w profilu.

Bramka: scenariusz „Wypożyczenie wyposażenia", test konfliktu rezerwacji, dziennik tylko do dopisywania.

Szacunek: M–L.

## 8.9. Etap 7. Integracja i testy

Zakres: wszystkie rodzaje powiadomień, strona główna, kopie zapasowe i test odtworzenia, przegląd bezpieczeństwa, testy responsywności, prawo osoby (eksport/usunięcie), dokumentacja użytkownika (krótki podręcznik dla członków), szkolenie ról (Dowództwo, Kwatermistrz, Kronikarz).

Bramka: pięć scenariuszy end-to-end, przetestowane odtworzenie z kopii, lista kontrolna bezpieczeństwa bez otwartych pozycji wysokiego ryzyka.

Szacunek: M.

## 8.10. Podział prac i wdrożenie

| Zagadnienie | Podejście |
|---|---|
| Gałęzie | Funkcje w osobnych gałęziach, przegląd, scalenie do `main`. Nie robimy pushy na `main` z niezakończoną funkcją. |
| Wdrożenie Workera | Środowisko testowe automatycznie, produkcja po Twoim „ok". |
| Wdrożenie frontu | Pliki `/portal/` na GitHub Pages razem ze stroną. Do czasu wydania funkcja jest ukryta za flagą lub osobną ścieżką. |
| Dane produkcyjne | Nigdy w repozytorium. Skrypty importu czytają pliki lokalne. |
| Komunikacja | Po każdym etapie: krótkie podsumowanie, zrzuty, lista rzeczy do przeglądu po Twojej stronie. |
| Co zostaje po Twojej stronie | Konto Cloudflare i płatności (jeśli plan płatny), DNS, lista członków, decyzje Dowództwa (rangi, funkcje, odznaczenia), przegląd prawny RODO. |
