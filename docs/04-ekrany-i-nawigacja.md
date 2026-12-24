# 4. Drzewo ekranów i nawigacja

## 4.1. Zasady interfejsu

- **Mobile first.** Każdy ekran projektujemy najpierw na telefon (jedna kolumna, duże pola dotyku), potem rozszerzamy.
- **Główna nawigacja:** `Kronika | Bohaterowie | Raporty | Sprzęt | Wydarzenia`. Na telefonie jako dolny pasek lub menu rozwijane (do ustalenia na makietach).
- **Osobne menu użytkownika** (awatar w rogu): Mój profil, Moje postacie, Powiadomienia, Panel administracyjny (tylko dla uprawnionych), Wyloguj.
- **Najczęstsze czynności ≤ 3 kliknięcia:** deklaracja uczestnictwa (ze strony głównej: 1 klik), odczyt powiadomienia (1), sprawdzenie swojego sprzętu (1), dodanie wpisu do Kroniki (2).
- Wygląd zgodny z obecną stroną: ciemne tło, szkarłat, złoto, herb w nagłówku.
- Publiczna witryna zachowuje obecne menu. Przycisk „Zaloguj" dołączony na jego końcu (decyzja D6).

## 4.2. Drzewo

```
PUBLICZNE (bez zmian)
├─ Start, O nas, Informacje, Galeria, Kontakt
├─ Bohaterowie (publiczne karty)
├─ Wydarzenia (lista, miesiąc, zgłoszenia gości)
└─ Zaloguj

/portal/  (po zalogowaniu)
├─ Strona główna
│   ├─ Wydarzenia wymagające mojej deklaracji
│   ├─ Ostatnie awanse i odznaczenia
│   ├─ Powiadomienia (skrót)
│   ├─ Moja postać / moje postacie (skrót)
│   └─ Sprzęt, za który odpowiadam
│
├─ Kronika
│   ├─ Strumień wpisów (filtr: wszystko / IC / OOC / ogłoszenia)
│   ├─ Wpis (treść, zdjęcia, komentarze, reakcje)
│   └─ Nowy / edycja wpisu            [kronika.publikuj]
│
├─ Bohaterowie
│   ├─ Lista (filtr: status, ranga, moje)
│   ├─ Karta bohatera
│   │   ├─ Profil
│   │   ├─ Historia (oś czasu)
│   │   ├─ Służba (awanse, funkcje)
│   │   ├─ Odznaczenia
│   │   └─ Relacje (lista; później graf)
│   ├─ Edycja karty (właściciel / Dowództwo)
│   ├─ Nadaj awans / odznaczenie      [Dowództwo]
│   └─ Katalog odznaczeń              [Dowództwo]
│
├─ Raporty
│   ├─ Lista (filtr: IC/OOC, wydarzenie, postać, status)
│   ├─ Raport (treść, załączniki, powiązania)
│   ├─ Nowy / edycja raportu (szkic → do zatwierdzenia)
│   └─ Do zatwierdzenia               [Kronikarz / Dowództwo]
│
├─ Sprzęt
│   ├─ Magazyn (lista, filtr: kategoria, status, osoba, lokalizacja)
│   ├─ Karta przedmiotu (dane, historia wypożyczeń, napraw)
│   ├─ Wydaj / zwróć / przekaż        [Kwatermistrz]
│   ├─ Rezerwacje na wydarzenia
│   ├─ Zgłoś uszkodzenie              [każdy]
│   └─ Inwentaryzacja                 [Kwatermistrz]
│
├─ Wydarzenia
│   ├─ Lista / miesiąc (jak obecnie)
│   ├─ Wydarzenie (opis, deklaracja, uczestnicy, sprzęt, raporty, galeria)
│   ├─ Moja deklaracja (zmiana, wybór postaci)
│   ├─ Podsumowanie deklaracji + eksport      [organizator / Dowództwo]
│   ├─ Potwierdzenie obecności po wydarzeniu  [organizator / Dowództwo]
│   └─ Nowe / edycja wydarzenia               [Dowództwo]
│
├─ Menu użytkownika
│   ├─ Mój profil (dane, avatar, historia uczestnictwa, sprzęt, sesje)
│   ├─ Zmiana hasła
│   ├─ Powiadomienia (lista + ustawienia)
│   └─ Wyloguj
│
└─ Panel administracyjny  [Administrator, część Dowództwa]
    ├─ Użytkownicy (zaproszenia, status, reset hasła)
    ├─ Role i uprawnienia
    ├─ Słowniki (rangi, funkcje, kategorie sprzętu)
    ├─ Rejestr operacji
    ├─ Kopie zapasowe (status, ostatnia kopia)
    └─ Zgłoszone treści (moderacja)
```

## 4.3. Kluczowe przepływy (liczba kliknięć)

| Cel | Droga | Kliknięcia |
|---|---|---|
| Zadeklarować udział | Strona główna → „Jadę" przy wydarzeniu | 1 |
| Zmienić deklarację i wskazać postać | Wydarzenia → wydarzenie → zmień | 3 |
| Nadać awans | Bohaterowie → karta → Nadaj awans → zatwierdź | 4 |
| Wydać sprzęt | Sprzęt → przedmiot → Wydaj → osoba → zatwierdź | 4 |
| Napisać raport z wydarzenia | Raporty → Nowy → (wydarzenie wstępnie wybrane, jeśli wejście z karty wydarzenia) | 2 |
| Potwierdzić obecność | Wydarzenia → wydarzenie → lista zadeklarowanych → zaznacz → zatwierdź | 4 |

## 4.4. Uwagi

- Wydarzenia: widoki Lista i Miesiąc oraz wygląd kart pozostają zgodne z obecną stroną (wymóg niezmieniania istniejących wydarzeń).
- Graf relacji: poza zakresem pierwszej wersji, ale ekran „Relacje" jest zaprojektowany tak, by dało się go zastąpić grafem bez zmiany danych.
- Wymaganie z punktu 10 wymagań (lista elementów strony głównej) jest w wymaganiach niepełne: zaczyna się od pustego punktu. Zakładam elementy wymienione w 4.2 i proszę o potwierdzenie (decyzja D10).
