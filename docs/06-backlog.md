# 6. Backlog funkcjonalny z kryteriami akceptacji

Priorytet: **M** = musi być w etapie, **S** = powinno, **C** = może poczekać. Kryteria akceptacji (KA) są formą testu: każde ma odpowiadać przynajmniej jednemu testowi automatycznemu lub kontrolnemu przeglądowi ręcznemu.

Epiki zgodne z etapami z wymagań. Numeracja: `E<etap>-<nr>`.

## Etap 1. Fundament

| ID | Pr. | Historia | Kryteria akceptacji |
|---|---|---|---|
| E1-01 | M | Jako administrator zakładam konto przez zaproszenie. | Link jednorazowy, ważny 7 dni, po użyciu nieważny. Użytkownik sam ustawia hasło. Nie ma publicznej rejestracji (endpoint nie istnieje). |
| E1-02 | M | Jako Gwardzista loguję się pseudonimem i hasłem. | Poprawne dane → sesja. Błędne → ten sam komunikat dla złego pseudonimu i hasła. Po 5 nieudanych próbach blokada czasowa. Hasło nigdy nie występuje w logach. |
| E1-03 | M | Jako użytkownik zmieniam hasło. | Wymaga starego hasła. Po zmianie inne sesje są unieważnione. Minimalna długość i odrzucenie najpopularniejszych haseł. |
| E1-04 | M | Jako administrator resetuję hasło użytkownika. | Powstaje link jednorazowy ważny 24 h. Administrator nie widzi hasła. Operacja w rejestrze. |
| E1-05 | M | Jako użytkownik widzę i edytuję swój profil. | Pola: pseudonim, avatar (zdjęcie), data dołączenia, status, powiązane postacie, ustawienia powiadomień. Avatar: sprawdzony typ i rozmiar, usunięte dane EXIF. |
| E1-06 | M | Jako administrator przypisuję role (wiele na użytkownika). | Pięć ról startowych. Zmiana roli działa przy następnym żądaniu. Brak automatycznej roli z rangi postaci. |
| E1-07 | M | Serwer egzekwuje uprawnienia na operacjach i rekordach. | Test dla każdego wiersza macierzy z `05-role-i-uprawnienia.md`: dostęp przyznany/odmowny (403) niezależnie od frontu. |
| E1-08 | M | Rejestr operacji. | Logowania nieudane, zmiany ról, resety haseł, zaproszenia i operacje administracyjne są zapisane z użytkownikiem i czasem. Brak edycji/usuwania wpisów z aplikacji. |
| E1-09 | M | Sesje i ochrona. | Ciasteczko HttpOnly+Secure+SameSite. Wygasanie bezczynne i bezwzględne. Zapis bez poprawnego nagłówka/Origin jest odrzucony. Lista i zakończenie własnych sesji. |
| E1-10 | M | Migracje, środowisko testowe, CI. | Migracje SQL w repozytorium uruchamiają się od zera na pustej bazie. Pipeline uruchamia testy i skan sekretów. |
| E1-11 | S | Prototyp hashowania haseł w Workerze. | Zmierzony czas, wybrane ustawienia, decyzja o planie Workera (patrz ryzyko R3). |
| E1-12 | S | Klauzula informacyjna i zgoda przy pierwszym logowaniu. | Zapisana data akceptacji wersji klauzuli. |

## Etap 2. Kronika

| ID | Pr. | Historia | Kryteria akceptacji |
|---|---|---|---|
| E2-01 | M | Przegląd strumienia wpisów. | Sortowanie od najnowszych, stronicowanie, filtr IC/OOC/ogłoszenia. Wpisy niedostępne dla roli nie pojawiają się w ogóle (także w liczbach). |
| E2-02 | M | Kronikarz publikuje wpis ze zdjęciami. | Edytor tekstu z formatowaniem podstawowym (bez wstrzykiwania HTML). Do 10 zdjęć. Poziom widoczności wybierany przy publikacji. |
| E2-03 | M | Komentarze i reakcje. | Własny komentarz można edytować/usunąć. Moderator może ukryć cudzy. Zgłoszenie treści trafia do panelu moderacji. |
| E2-04 | M | Wpisy automatyczne z zasadą jednego klucza. | Ponowne wywołanie tej samej operacji nie tworzy drugiego wpisu (test). Treść jest wyliczana ze źródła. |
| E2-05 | S | Przypięte ogłoszenia. | Wpis przypięty u góry do daty wygaśnięcia. |
| E2-06 | S | Powiadomienie o nowym wpisie. | Według ustawień użytkownika. |
| E2-07 | C | Zasady i zakres Kroniki. | **Wymaga doprecyzowania** (sekcja „Kronika" w wymaganiach jest oznaczona „w budowie"). Do czasu uzupełnienia obowiązuje to, co jest powyżej. |

## Etap 3. Bohaterowie

| ID | Pr. | Historia | Kryteria akceptacji |
|---|---|---|---|
| E3-01 | M | Lista i karta bohatera z sekcją Profil. | Pola z wymagań. Status: aktywna, zaginiona, poległa, nieaktywna. Postać bez właściciela jest dozwolona. |
| E3-02 | M | Właściciel edytuje opis i portret swojej postaci. | Nie może zmienić rangi, statusu ani funkcji (403). |
| E3-03 | M | Dowództwo nadaje awans. | Wymagane: nowa ranga, data, uzasadnienie. Zatwierdzający = zalogowany. Ranga postaci się aktualizuje, wpis w służbie, oś czasu i Kronika powstają raz. |
| E3-04 | M | Dowództwo wycofuje awans. | Ranga wraca do poprzedniej. Wpisy znikają lub mają adnotację „wycofano". Brak osieroconych wpisów. |
| E3-05 | M | Historia funkcji. | Funkcja ma daty od–do. Zmiana funkcji zamyka poprzednią i trafia na oś czasu. |
| E3-06 | M | Katalog odznaczeń i nadawanie. | Ikona graficzna, nazwa, opis. Nadanie: data, uzasadnienie, opcjonalne wydarzenie. Pokazuje się na karcie, w osi czasu i w Kronice. |
| E3-07 | M | Oś czasu postaci jest widokiem z jednego zapytania. | Zawiera awanse, funkcje, odznaczenia, obecności z postacią, raporty IC i wpisy ręczne, chronologicznie. Edycja źródła zmienia widok bez synchronizacji. |
| E3-08 | S | Ręczne wpisy w historii postaci. | Właściciel dodaje, edytuje, usuwa własne. Dowództwo widzi i moderuje. |
| E3-09 | M | Relacje między postaciami. | Typy z wymagań + „inna". Opis, data, widoczność. Relacja nie musi być wzajemna. Użytkownik nie widzi relacji o niższej niż swoja widoczności (test). |
| E3-10 | C | Graf relacji. | Poza pierwszą wersją. Dane i API gotowe (węzły i krawędzie) już w tym etapie. |
| E3-11 | S | Import 12 istniejących postaci. | Zgodnie z `07-migracja-danych.md`. Raport różnic = 0. |

## Etap 4. Wydarzenia

| ID | Pr. | Historia | Kryteria akceptacji |
|---|---|---|---|
| E4-01 | M | Przełączenie źródła wydarzeń z JSON na bazę. | Wszystkie 13 wydarzeń zachowuje pola, daty, grafiki, statusy. Strona publiczna wygląda tak samo (porównanie zrzutów). |
| E4-02 | M | Dowództwo tworzy wydarzenie z nowymi polami. | Rodzaj z listy, pola opcjonalne dowolne, termin zapisów, lista potrzebnego sprzętu. |
| E4-03 | M | Deklaracja uczestnictwa zalogowanego użytkownika. | Odpowiedzi: jadę / nie jadę / może. Zmiana w dowolnym momencie przed wydarzeniem. Opcjonalnie wybór postaci. Jedna deklaracja na użytkownika. |
| E4-04 | M | Podsumowanie deklaracji dla organizatora. | Odpowiada obecnemu widokowi (liczby, kategorie, lista) + eksport CSV. |
| E4-05 | M | Potwierdzenie obecności po wydarzeniu. | Dostępne po dacie zakończenia. Lista wstępnie wypełniona deklaracjami, możliwość dodania osoby spoza listy. Deklaracja ≠ obecność. |
| E4-06 | M | Potwierdzona obecność zasila historię. | Wpis w profilu użytkownika, a przy wskazanej postaci także na osi czasu postaci. Cofnięcie potwierdzenia usuwa efekty bez duplikatów. |
| E4-07 | M | Zapowiedź w Kronice po utworzeniu wydarzenia. | Powstaje jeden wpis. Edycja wydarzenia nie tworzy kolejnych. |
| E4-08 | S | Zachowanie formularza publicznego dla gości. | Zgłoszenia bez konta działają jak dotąd. Lista publiczna nie liczy dwa razy osoby z kontem. |
| E4-09 | S | Przypomnienia o zbliżającym się terminie zapisów i brakującej deklaracji. | Powiadomienie raz na wydarzenie. |
| E4-10 | C | Galeria zdjęć wydarzenia. | Zdjęcia z uprawnieniem do dodawania przez uczestników. |

## Etap 5. Raporty

| ID | Pr. | Historia | Kryteria akceptacji |
|---|---|---|---|
| E5-01 | M | Tworzenie raportu IC lub OOC. | Pola z wymagań. Szablon sekcji zależny od typu. Autosave szkicu. |
| E5-02 | M | Przepływ statusów: szkic → do zatwierdzenia → opublikowany. | Szkic widzi autor. Zatwierdza Kronikarz lub Dowództwo. Autor bez uprawnień nie opublikuje własnego raportu. |
| E5-03 | M | Powiązanie z wydarzeniem i postaciami. | Wybór wydarzenia i wielu postaci. Raport widoczny w karcie wydarzenia. |
| E5-04 | M | Publikacja tworzy wpisy automatyczne. | Raz: wpis w Kronice, powiązanie z wydarzeniem, raport IC na osi czasu wskazanych i uczestniczących postaci. |
| E5-05 | M | Raport OOC nie trafia do biografii postaci. | Test: po publikacji oś czasu postaci nie zawiera raportu OOC. W historii uczestników i wydarzenia – tak. |
| E5-06 | M | Poziomy widoczności raportów. | Czytelnik bez uprawnień dostaje 404/403, a raport nie pojawia się w wyszukiwaniu i powiadomieniach. |
| E5-07 | S | Załączniki i zdjęcia. | Limity rozmiaru i typów. Pliki prywatne wydawane tylko uprawnionym. |
| E5-08 | S | Cofnięcie publikacji raportu. | Wpisy automatyczne znikają. Raport wraca do „do zatwierdzenia". |

## Etap 6. Magazyn

| ID | Pr. | Historia | Kryteria akceptacji |
|---|---|---|---|
| E6-01 | M | Katalog przedmiotów z polami z wymagań. | Kategorie i statusy z wymagań. Zdjęcie. Ilość (przedmioty zbiorcze). |
| E6-02 | M | Wydanie sprzętu. | Status → wypożyczony, odpowiedzialny = odbiorca, wpis w historii, widok w profilu odbiorcy. Opcjonalnie wydarzenie. |
| E6-03 | M | Zwrot, przekazanie innej osobie. | Każda operacja dopisuje transakcję. Przekazanie wymaga potwierdzenia Kwatermistrza (D8). |
| E6-04 | M | Rezerwacja na wydarzenie. | Blokuje przedmiot w terminie wydarzenia. Konflikt rezerwacji jest wykrywany i zgłaszany. |
| E6-05 | M | Zgłoszenie uszkodzenia. | Każdy zalogowany. Status → uszkodzony, powiadomienie do Kwatermistrza. |
| E6-06 | M | Historia przedmiotu jest dziennikiem tylko do dopisywania. | Brak edycji i usuwania transakcji z aplikacji. Korekta = nowa transakcja. |
| E6-07 | S | Historia napraw. | Wpis z datą, opisem, kosztem (opcjonalnie). |
| E6-08 | S | Inwentaryzacja. | Lista kontrolna lokalizacji. Różnice zapisane. Data ostatniej kontroli aktualizowana. |
| E6-09 | S | Zmiana lokalizacji. | Zapis w historii. |
| E6-10 | S | „Mój sprzęt" w profilu i na stronie głównej. | Pokazuje tylko przedmioty, za które aktualnie odpowiadam. |

## Etap 7. Integracja i testy

| ID | Pr. | Historia | Kryteria akceptacji |
|---|---|---|---|
| E7-01 | M | Powiadomienia w aplikacji. | Rodzaje: awans, odznaczenie, nowe wydarzenie, prośba o deklarację, wydanie sprzętu, raport do zatwierdzenia. Oznaczenie jako przeczytane. Ustawienia per rodzaj. |
| E7-02 | S | Powiadomienia e-mail (opcjonalnie). | Zależnie od decyzji D7. |
| E7-03 | M | Pięć scenariuszy integracyjnych z wymagań jako testy end-to-end. | Awans, odznaczenie, organizacja wydarzenia, publikacja raportu, wypożyczenie. Każdy też w wariancie edycji, wycofania i powtórzenia (brak duplikatów). |
| E7-04 | M | Strona główna po zalogowaniu. | Pięć bloków z wymagań. Dane zależą od zalogowanego. |
| E7-05 | M | Kopie zapasowe i test odtworzenia. | Cykliczny eksport. Opisana i wypróbowana procedura przywrócenia do bazy testowej. |
| E7-06 | M | Przegląd bezpieczeństwa. | Lista kontrolna OWASP, test uprawnień, skan zależności, przegląd nagłówków, test limitów. |
| E7-07 | M | Responsywność. | Testy ekranów w trzech szerokościach (telefon, tablet, komputer) na głównych ścieżkach. |
| E7-08 | S | Prawo osoby: eksport i usunięcie danych. | Administrator wykonuje na żądanie. Rejestr operacji. |
