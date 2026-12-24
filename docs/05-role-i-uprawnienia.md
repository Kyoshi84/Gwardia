# 5. Macierz ról i uprawnień

## 5.1. Zasady

1. Uprawnienia przypisuje się **rolom**, role **użytkownikom** (wiele na osobę). Ranga fabularna postaci nie ma wpływu na uprawnienia.
2. Dwa poziomy kontroli po stronie serwera: **uprawnienie do operacji** (macierz poniżej) oraz **reguła rekordowa** (właściciel, organizator, poziom widoczności).
3. Rola **Organizator wydarzenia** nie jest rolą globalną. Wynika z pola `event.organizator_user_id` i działa tylko dla tego wydarzenia.
4. Administrator ma wszystkie uprawnienia, ale każda jego operacja administracyjna trafia do rejestru.
5. Domyślnie: brak uprawnienia = brak dostępu (zasada najmniejszych uprawnień).

Legenda: ● pełne, ◐ ograniczone (patrz uwaga), ○ brak. G = Gwardzista, K = Kwatermistrz, Kr = Redaktor/Kronikarz, D = Dowództwo, A = Administrator.

## 5.2. Macierz

| Operacja (kod uprawnienia) | G | K | Kr | D | A | Uwaga |
|---|---|---|---|---|---|---|
| Logowanie, zmiana własnego hasła (`konto.wlasne`) | ● | ● | ● | ● | ● | |
| Edycja własnego profilu: avatar, powiadomienia (`profil.edycja_wlasna`) | ● | ● | ● | ● | ● | |
| Zakładanie kont i zaproszeń (`konto.zarzadzanie`) | ○ | ○ | ○ | ○ | ● | Decyzja D8: czy Dowództwo też zaprasza |
| Reset hasła innego użytkownika (`konto.reset_hasla`) | ○ | ○ | ○ | ○ | ● | Link jednorazowy |
| Nadawanie ról (`rola.zarzadzanie`) | ○ | ○ | ○ | ○ | ● | |
| Podgląd rejestru operacji (`audyt.podglad`) | ○ | ○ | ○ | ◐ | ● | Dowództwo: tylko operacje w swoich modułach |
| Przegląd Kroniki (`kronika.czytaj`) | ● | ● | ● | ● | ● | Wg poziomu widoczności wpisu |
| Publikacja wpisu / ogłoszenia (`kronika.publikuj`) | ○ | ○ | ● | ● | ● | |
| Moderacja komentarzy (`kronika.moderuj`) | ○ | ○ | ● | ● | ● | |
| Komentarz, reakcja, zgłoszenie treści (`kronika.reaguj`) | ● | ● | ● | ● | ● | |
| Edycja własnej postaci: opis, portret (`postac.edycja_wlasna`) | ◐ | ◐ | ◐ | ◐ | ● | Tylko pola opisowe własnych postaci. Ranga, status i funkcja nie |
| Tworzenie, status, funkcja postaci (`postac.zarzadzanie`) | ○ | ○ | ○ | ● | ● | |
| Nadanie awansu (`awans.nadaj`) | ○ | ○ | ○ | ● | ● | Wymaga uzasadnienia |
| Wycofanie awansu (`awans.wycofaj`) | ○ | ○ | ○ | ● | ● | |
| Nadanie / wycofanie odznaczenia (`odznaczenie.nadaj`) | ○ | ○ | ○ | ● | ● | |
| Katalog odznaczeń (`odznaczenie.katalog`) | ○ | ○ | ○ | ● | ● | |
| Relacje własnej postaci (`relacja.wlasna`) | ● | ● | ● | ● | ● | Widoczność wybiera autor, Dowództwo widzi wszystkie |
| Tworzenie wydarzenia (`wydarzenie.tworz`) | ○ | ○ | ○ | ● | ● | Decyzja D8: czy każdy Gwardzista może zaproponować |
| Edycja wydarzenia (`wydarzenie.edytuj`) | ○ | ○ | ○ | ● | ● | Oraz organizator swojego wydarzenia |
| Deklaracja uczestnictwa (`wydarzenie.deklaruj`) | ● | ● | ● | ● | ● | Tylko własna |
| Podsumowanie deklaracji, eksport (`wydarzenie.deklaracje_podglad`) | ○ | ○ | ○ | ● | ● | Oraz organizator wydarzenia |
| Potwierdzenie obecności (`wydarzenie.obecnosc`) | ○ | ○ | ○ | ● | ● | Oraz organizator wydarzenia |
| Tworzenie raportu (`raport.pisz`) | ◐ | ○ | ● | ● | ● | G: decyzja D9 (kto może pisać raporty) |
| Zatwierdzanie i publikacja raportu (`raport.publikuj`) | ○ | ○ | ● | ● | ● | Autor nie zatwierdza własnego raportu, jeśli nie ma tej roli |
| Czytanie raportu (`raport.czytaj`) | ◐ | ◐ | ◐ | ● | ● | Wg poziomu widoczności |
| Przegląd magazynu (`sprzet.czytaj`) | ● | ● | ● | ● | ● | |
| Dodawanie i edycja przedmiotów (`sprzet.zarzadzanie`) | ○ | ● | ○ | ◐ | ● | Dowództwo: tylko podgląd, decyzja D8 |
| Wydanie, zwrot, przekazanie, inwentaryzacja (`sprzet.operacje`) | ○ | ● | ○ | ○ | ● | Przekazanie dalej może zainicjować odpowiedzialny, wymaga potwierdzenia Kwatermistrza |
| Rezerwacja na wydarzenie (`sprzet.rezerwuj`) | ○ | ● | ○ | ● | ● | |
| Zgłoszenie uszkodzenia (`sprzet.zglos`) | ● | ● | ● | ● | ● | |
| Powiadomienia własne (`powiadomienia.wlasne`) | ● | ● | ● | ● | ● | |

## 5.3. Poziomy widoczności treści

| Poziom | Kto widzi | Zastosowanie |
|---|---|---|
| `publiczny` | Każdy, także niezalogowany | Wpisy Kroniki, raporty, postacie, które Gwardia chce pokazać publicznie |
| `czlonkowie` | Zalogowani | Domyślny poziom dla większości treści |
| `dowodztwo` | Dowództwo i Administrator | Rozkazy, sprawy wewnętrzne |
| `autor` | Autor, Administrator | Szkice i treści prywatne |

Wyjątki reguł rekordowych:

- **Relacje postaci:** `publiczna`, `czlonkowie` lub `wlasciciel` (właściciel postaci + Dowództwo).
- **Raport w statusie szkic:** tylko autor i Administrator. W statusie „do zatwierdzenia": także Kronikarze i Dowództwo.
- **Dane osobowe** (nazwisko, kontakt): wyłącznie administrator i właściciel konta. Nigdzie nie są pokazywane publicznie.

## 5.4. Role predefiniowane i rozszerzalność

Pięć ról z wymagań jest załadowanych jako dane startowe. Dodanie nowej roli (np. „Instruktor") to wpis w tabeli ról z wybranymi uprawnieniami, bez zmiany kodu. Nowe uprawnienia wymagają zmiany kodu (nowa operacja), więc są dodawane wraz z funkcją.

## 5.5. Testy autoryzacji

Dla każdego wiersza macierzy powstaje test automatyczny „rola X może / nie może" oraz testy reguł rekordowych (cudzy profil, cudza postać, szkic cudzego raportu, cudza deklaracja, prywatna relacja). Macierz w pliku jest jednocześnie specyfikacją tych testów.
