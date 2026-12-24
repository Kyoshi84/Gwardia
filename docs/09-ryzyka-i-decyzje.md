# 9. Ryzyka, zależności i decyzje do akceptacji

## 9.1. Decyzje, które potrzebują Twojej akceptacji

Przy każdej jest moja rekomendacja. Pozycje oznaczone ★ blokują start Etapu 1.

| ID | Pytanie | Rekomendacja | Skutek wyboru |
|---|---|---|---|
| ★ D1 | Czy kod aplikacji może być w tym samym (publicznym) repozytorium co strona? | Tak. Dane członków nie są w repo. Sekrety tylko w Cloudflare. | Jeśli nie: osobne repo prywatne dla aplikacji i API, strona dalej w publicznym. |
| ★ D2 | Czy przenieść zarządzanie DNS domeny do Cloudflare? | Tak. Konieczne, by API i ciasteczka sesji działały w jednej domenie. Strona zostaje na GitHub Pages. | Bez tego sesje trzeba by robić inaczej, co obniża bezpieczeństwo lub wygodę. Zmiana wymaga ostrożności (brak przerwy w działaniu strony). |
| ★ D4 | Czy zatwierdzasz stos: Cloudflare Workers + D1 + R2? | Tak (opcja A z rozdz. 2.2). | Alternatywa: Django na płatnym hostingu. Droższa w utrzymaniu, ale dojrzałe gotowce auth. |
| ★ D5 | Czy dopuszczasz plan płatny Workers (niski koszt miesięczny), jeśli prototyp hashowania haseł tego wymaga? | Tak, ale dopiero jeśli prototyp (E1-11) pokaże taką potrzebę. | Bez tego może zostać słabsze (mniej kosztowne) hashowanie, czego nie polecam. |
| D3 | Front aplikacji: bez budowania (moduły ES, jak reszta repo) czy z lekkim narzędziem budującym? | Zacząć bez budowania. Rewizja po Etapie 3. | Prostota i zgodność z repo kontra wygoda przy rosnącej liczbie ekranów. |
| D6 | Jak łączyć stronę publiczną z aplikacją? | Przycisk „Zaloguj" w menu. Strony Bohaterowie i Wydarzenia pozostają generowane statycznie, z bazy tylko eksportem. | Alternatywa: pobieranie publicznych danych z API w przeglądarce. Gorsze dla SEO i szybkości. |
| D7 | Czy powiadomienia mają być też e-mailem? | Na start tylko w aplikacji. E-mail jako opcja później. | E-mail wymaga dostawcy poczty i zgody na jej używanie. |
| D8 | Szczegóły uprawnień: kto zaprasza (tylko Administrator?), kto tworzy wydarzenia (tylko Dowództwo czy każdy może zaproponować?), czy Dowództwo edytuje magazyn, kto zatwierdza przekazania sprzętu? | Jak w macierzy `05`. Gwardziści mogą proponować wydarzenia, zatwierdza Dowództwo. | Zmiana macierzy to wpisy w danych, ale wpływa na testy i ekrany. |
| D9 | Raporty: kto może pisać (tylko Kronikarz, czy też Gwardzista z zatwierdzeniem)? Czy raport musi być powiązany z wydarzeniem? | Gwardzista pisze, Kronikarz/Dowództwo zatwierdza. Raport powiązany z wydarzeniem obowiązkowo, z wyjątkiem raportów typu „inne" ustawianych przez Dowództwo. | Wpływa na proces i widok „Do zatwierdzenia". |
| D10 | Uzupełnienie braków w wymaganiach: Kronika („w budowie"), pusty punkt w „Służbie" i na początku listy „Strona główna". | Akceptacja założeń z backlogu (E2, rozdz. 4.2). | Kronika to wspólny odbiorca wpisów automatycznych, więc jej zakres trzeba domknąć przed Etapem 2. |
| D11 | Jak łączyć zgłoszenia z konta i z publicznego formularza na liście „Zgłoszeni Gwardziści"? | Lista łączy oba źródła i usuwa powtórzenia po pseudonimie/imieniu. | Błąd reguły = podwójne wpisy lub brak wpisu. |
| D12 | Czy uzupełniać wstecz historię postaci (wydarzenia sprzed portalu)? | Tak, ręcznie lub zbiorczo, tylko dla ważnych wydarzeń, po Etapie 4. | Praca Dowództwa, nie programisty. |
| D13 | RODO: zakres danych, retencja, klauzula, przegląd prawny. | Minimum danych, klauzula przy pierwszym logowaniu, konsultacja z osobą znającą RODO przed produkcją. | To nie jest porada prawna. |
| D14 | Kto dostaje konto: Rekruci? Osoby „Cywil i wsparcie"? | Konto dla członków i rekrutów. Cywile zostają przy publicznym formularzu. | Wpływa na statusy członkostwa i uprawnienia rekrutów. |

## 9.2. Ryzyka

Skala: prawdopodobieństwo (N/Ś/W) × wpływ (N/Ś/W).

| ID | Ryzyko | P | W | Reakcja |
|---|---|---|---|---|
| R1 | **Zakres.** To jest produkt rozmiaru kilku miesięcy pracy. Ryzyko zbyt szerokiego startu i niedokończonych modułów. | W | W | Etapy dają działające przyrosty. Po Etapie 3 przegląd zakresu. Funkcje „C" z backlogu można wyciąć bez szkody dla reszty. |
| R2 | **Migracja wydarzeń** psuje stronę publiczną lub gubi dane. | Ś | W | Dwa źródła tylko w kontrolowanym oknie, idempotentny import, porównanie zrzutów, plan wycofania (rozdz. 7.4). |
| R3 | **Hashowanie haseł w Workerach** ma ograniczenia (liczba iteracji PBKDF2, limit CPU w planie darmowym). Niepewne bez pomiaru. | Ś | W | Prototyp E1-11, plan B: Argon2id (WASM) na planie płatnym (D5). |
| R4 | **Dane osobowe członków** (RODO), w tym zdjęcia, dane kontaktowe, historia obecności. | Ś | W | Minimalizacja, prywatny magazyn, retencja, rejestr operacji, przegląd prawny (D13). |
| R5 | **Błąd w uprawnieniach** ujawnia treści (np. szkic raportu, prywatną relację). | Ś | W | Egzekwowanie w jednej warstwie serwera, testy z macierzy, przegląd bezpieczeństwa, domyślne „odmów". |
| R6 | **Duplikaty i niespójności** wpisów automatycznych przy edycji/wycofaniu. | Ś | Ś | Klucz idempotencji, treść wyliczana, oś czasu jako widok, testy powtórzeń (rozdz. 3.4). |
| R7 | **Zmiana DNS** powoduje przerwę w działaniu strony lub poczty. | N | W | Przygotowanie rekordów 1:1 przed zmianą, wykonanie poza godzinami, plan powrotu. |
| R8 | **Zależność od jednego dostawcy** (Cloudflare) i jego limitów/cen. | Ś | Ś | Dane eksportowalne do SQL, logika bez specyficznych funkcji, kopie. Rezerwowa ścieżka: inny hosting z tym samym schematem. |
| R9 | **Utrata danych** (błąd, usunięcie, awaria). | N | W | Miękkie usuwanie, rejestr, kopie cykliczne, przećwiczone odtworzenie. |
| R10 | **Adopcja:** członkowie nie zaczną używać aplikacji, dane będą nieaktualne. | Ś | W | Mało kroków, mobile first, deklaracja z jednego kliknięcia, wprowadzenie z Dowództwem, zaproszenia z krótką instrukcją. |
| R11 | **Utrzymanie przez jedną osobę.** Aplikacja z kontami wymaga aktualizacji i reakcji na incydenty. | Ś | Ś | Prosty stos bez serwera, dokumentacja, automatyczne testy i CI, krótka instrukcja operacyjna. |
| R12 | **Publiczne repozytorium** ujawnia treści wewnętrzne (np. ta dokumentacja). | W | Ś | `_config.yml` z wykluczeniem `docs/` z publikacji (bez zapewnienia, że ukrywa to widok w GitHubie). Dane i sekrety nigdy w repo. Rozważyć repo prywatne (D1). |
| R13 | **Nadużycia uploadu** (rozmiar, złośliwe pliki, koszty magazynu). | Ś | Ś | Limity, walidacja sygnatury, zmniejszanie zdjęć, limity per użytkownik, monitoring. |
| R14 | **Rozbieżne pojęcia** (status wydarzenia ≠ rodzaj, ranga ≠ rola). | Ś | Ś | Rozdzielone pola w modelu (3.6, 5.1) i spisane w słowniku. |

## 9.3. Zależności zewnętrzne

| Zależność | Kto | Kiedy potrzebna |
|---|---|---|
| Dostęp do konta Cloudflare i (być może) płatności | Ty | Etap 0 |
| Dostęp do DNS domeny | Ty | Etap 0 |
| Lista członków, ról i rangi/funkcji do importu postaci | Dowództwo | Etap 1 i 3 |
| Katalog odznaczeń (nazwy, opisy, ikony) | Dowództwo | Etap 3 |
| Wzór klauzuli informacyjnej i przegląd RODO | Ty / doradca | Przed uruchomieniem dla członków |
| Uzupełnienie wymagań: Kronika, Służba, Strona główna | Ty | Przed Etapem 2 |
| Dostawca poczty (jeśli powiadomienia e-mail) | Ty | Etap 7 |
| Zdjęcia, ikony, herb w dobrej jakości | Ty | Etapy 2–3 |

## 9.4. Co jest poza zakresem tej wersji

Interaktywny graf relacji (dane przygotowane), aplikacja mobilna natywna, płatności, edycja strony publicznej z poziomu portalu, publiczna rejestracja.
