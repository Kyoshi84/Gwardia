# 3. Model danych (ERD)

Konwencje: tabele w liczbie pojedynczej, `snake_case`, klucze `id` (tekst, ULID), czas w UTC, miękkie usuwanie (`usuniety_at`). Istniejący projekt nie ma schematu bazy do zachowania (rozdz. 1), więc konwencje wzięto z Workera rankingu (`snake_case`, SQL) i polskich nazw pól z `wydarzenia.json`. Encje z wymagań mają angielskie nazwy, w bazie proponuję je zachować w tej formie (`user`, `character`...), a wartości słownikowe po polsku.

## 3.1. Diagram

```mermaid
erDiagram
  USER ||--o{ USER_ROLE : ma
  ROLE ||--o{ USER_ROLE : nadaje
  ROLE ||--o{ ROLE_PERMISSION : zawiera
  PERMISSION ||--o{ ROLE_PERMISSION : ""
  USER ||--o{ SESSION : "ma sesje"
  USER ||--o{ INVITATION : "tworzy"
  USER ||--o{ CHARACTER : "gra"
  USER ||--o{ NOTIFICATION : "otrzymuje"

  RANK ||--o{ CHARACTER : "aktualna ranga"
  RANK ||--o{ PROMOTION : "do rangi"
  CHARACTER ||--o{ PROMOTION : "awansowana"
  USER ||--o{ PROMOTION : "zatwierdza"
  CHARACTER ||--o{ CHARACTER_ASSIGNMENT : "pełni funkcję"
  DECORATION ||--o{ CHARACTER_DECORATION : ""
  CHARACTER ||--o{ CHARACTER_DECORATION : "otrzymuje"
  CHARACTER ||--o{ CHARACTER_RELATIONSHIP : "od"
  CHARACTER ||--o{ CHARACTER_RELATIONSHIP : "do"
  CHARACTER ||--o{ CHARACTER_HISTORY_ENTRY : "wpis ręczny"

  EVENT ||--o{ EVENT_DECLARATION : ""
  USER ||--o{ EVENT_DECLARATION : "deklaruje"
  CHARACTER |o--o{ EVENT_DECLARATION : "zamierza grać"
  EVENT ||--o{ EVENT_ATTENDANCE : ""
  USER ||--o{ EVENT_ATTENDANCE : "był obecny"
  CHARACTER |o--o{ EVENT_ATTENDANCE : "jako"
  EVENT ||--o{ EVENT_REQUIRED_ITEM : "potrzebuje"
  EQUIPMENT ||--o{ EVENT_REQUIRED_ITEM : ""
  USER ||--o{ EVENT : "organizuje"

  REPORT }o--|| EVENT : "dotyczy"
  USER ||--o{ REPORT : "autor"
  REPORT ||--o{ REPORT_CHARACTER : ""
  CHARACTER ||--o{ REPORT_CHARACTER : "wymieniona"

  EQUIPMENT ||--o{ EQUIPMENT_TRANSACTION : "historia"
  USER ||--o{ EQUIPMENT_TRANSACTION : "odbiorca"
  EQUIPMENT ||--o{ EQUIPMENT_RESERVATION : ""
  EVENT ||--o{ EQUIPMENT_RESERVATION : "na wydarzenie"
  EQUIPMENT }o--o| USER : "odpowiedzialny"

  CHRONICLE_ENTRY }o--o| USER : "autor (wpisy ręczne)"
  ATTACHMENT }o--|| USER : "dodał"
  COMMENT }o--|| USER : "autor"
  REACTION }o--|| USER : "autor"
  AUDIT_LOG }o--o| USER : "wykonał"

  USER {
    text id PK
    text pseudonim UK
    text haslo_hash
    text avatar_attachment_id FK
    text status_czlonkostwa
    date data_dolaczenia
    text ustawienia_powiadomien
    int  wymus_zmiane_hasla
  }
  ROLE { text id PK  text kod UK  text nazwa }
  PERMISSION { text kod PK  text opis }
  CHARACTER {
    text id PK
    text user_id FK
    text slug UK
    text imie_nazwisko
    text portret_attachment_id FK
    text rank_id FK
    text status
    text pochodzenie
    date data_wstapienia
    text opis
    int  publiczna
  }
  RANK { text id PK  text nazwa  int kolejnosc }
  PROMOTION {
    text id PK
    text character_id FK
    text rank_id FK
    date data
    text uzasadnienie
    text zatwierdzil_user_id FK
    text wycofany_at
  }
  CHARACTER_ASSIGNMENT { text id PK  text character_id FK  text funkcja  date od  date do }
  DECORATION { text id PK  text nazwa  text opis  text ikona_attachment_id FK }
  CHARACTER_DECORATION {
    text id PK
    text character_id FK
    text decoration_id FK
    date data
    text uzasadnienie
    text event_id FK
    text wycofany_at
  }
  CHARACTER_RELATIONSHIP {
    text id PK
    text od_character_id FK
    text do_character_id FK
    text typ
    text opis
    date data
    text widocznosc
  }
  CHARACTER_HISTORY_ENTRY { text id PK  text character_id FK  date data  text tytul  text tresc  text widocznosc }
  EVENT {
    text id PK
    text slug UK
    text nazwa
    text typ
    text stanowisko_gwardii
    date od
    date do
    text miejsce
    text organizator_user_id FK
    text opis
    text link_zewnetrzny
    text koszt
    date termin_zapisow
    text info_organizacyjne
    text grafika_attachment_id FK
    text zrodlo
  }
  EVENT_DECLARATION {
    text id PK
    text event_id FK
    text user_id FK
    text character_id FK
    text odpowiedz
    text zmieniono_at
  }
  EVENT_ATTENDANCE {
    text id PK
    text event_id FK
    text user_id FK
    text character_id FK
    text potwierdzil_user_id FK
    text potwierdzono_at
  }
  EVENT_REQUIRED_ITEM { text event_id FK  text equipment_id FK  int ilosc }
  REPORT {
    text id PK
    text event_id FK
    text typ
    text tytul
    text tresc
    text autor_user_id FK
    date data
    text status
    text widocznosc
    text opublikowano_at
  }
  REPORT_CHARACTER { text report_id FK  text character_id FK }
  EQUIPMENT {
    text id PK
    text nazwa
    text kategoria
    text opis
    int  ilosc
    text stan_techniczny
    text status
    text lokalizacja
    text odpowiedzialny_user_id FK
    date ostatnia_kontrola
    text zdjecie_attachment_id FK
  }
  EQUIPMENT_TRANSACTION {
    text id PK
    text equipment_id FK
    text typ
    text z_user_id FK
    text do_user_id FK
    text event_id FK
    int  ilosc
    text uwagi
    text wykonal_user_id FK
    text czas
  }
  EQUIPMENT_RESERVATION { text id PK  text equipment_id FK  text event_id FK  int ilosc  text status  text zarezerwowal_user_id FK }
  CHRONICLE_ENTRY {
    text id PK
    text rodzaj
    text warstwa
    text zrodlo_typ
    text zrodlo_id
    text tytul
    text tresc
    text autor_user_id FK
    text widocznosc
    text wycofany_at
  }
  ATTACHMENT { text id PK  text wlasciciel_typ  text wlasciciel_id  text klucz_r2  text mime  int rozmiar  text widocznosc  text dodal_user_id FK }
  COMMENT { text id PK  text cel_typ  text cel_id  text autor_user_id FK  text tresc }
  REACTION { text id PK  text cel_typ  text cel_id  text autor_user_id FK  text rodzaj }
  NOTIFICATION { text id PK  text user_id FK  text rodzaj  text cel_typ  text cel_id  text przeczytano_at }
  AUDIT_LOG { text id PK  text user_id FK  text akcja  text cel_typ  text cel_id  text przed  text po  text czas }
  SESSION { text id PK  text user_id FK  text token_hash  text wygasa_at  text ostatnia_aktywnosc }
  INVITATION { text id PK  text token_hash  text wystawil_user_id FK  text wygasa_at  text uzyty_at }
```

Tabele pomocnicze spoza listy wymagań: `USER_ROLE`, `ROLE_PERMISSION` (realizacja ról i uprawnień), `SESSION`, `INVITATION` (konta), `CHARACTER_ASSIGNMENT` (funkcje w oddziale), `REPORT_CHARACTER`, `EVENT_REQUIRED_ITEM` (relacje wiele-do-wielu), `LEGACY_SIGNUP` (import z Arkusza, rozdz. 7).

## 3.2. Kardynalności (najważniejsze)

| Relacja | Kardynalność | Uwagi |
|---|---|---|
| User – Role | N:M przez `user_role` | Jeden użytkownik, wiele ról. Role nie wynikają z rangi. |
| Role – Permission | N:M | Uprawnienia przypisane do ról, nie do użytkowników. |
| User – Character | 1:N | Użytkownik może mieć wiele postaci. Postać ma jednego właściciela (`user_id` może być pusty dla postaci historycznych/NPC, np. Baron Velgard). |
| Character – Rank | N:1 | `character.rank_id` to wartość pochodna: zawsze ranga z najnowszego niewycofanego awansu (patrz 3.4). |
| Character – Promotion | 1:N | Każdy awans: data, uzasadnienie, zatwierdzający. |
| Character – Decoration | N:M przez `character_decoration` | Ta sama odznaka może być nadana wielokrotnie (np. za kolejne wydarzenia). |
| Character – Character | N:M samopowiązanie przez `character_relationship` | Relacja kierunkowa, bez obowiązku wzajemności. Widoczność per relacja. |
| Event – User | 1:N organizator, N:M deklaracje, N:M obecności | |
| EventDeclaration | unikalne (`event_id`, `user_id`) | Jedna aktualna deklaracja, zmiana ją nadpisuje i zapisuje w rejestrze operacji. |
| EventAttendance | unikalne (`event_id`, `user_id`) | Tylko organizator lub Dowództwo. Niezależna od deklaracji. |
| Report – Event | N:1 | Raport musi wskazywać wydarzenie (decyzja D9: czy dopuścić raporty bez wydarzenia). |
| Report – Character | N:M przez `report_character` | |
| Equipment – Transaction | 1:N | Dziennik tylko do dopisywania. |
| Equipment – Reservation – Event | N:1 / N:1 | |
| Attachment – właściciel | polimorficzne (`wlasciciel_typ`, `wlasciciel_id`) | Raport, wydarzenie, przedmiot, wpis Kroniki, wpis historii. |
| Comment / Reaction | polimorficzne (`cel_typ`, `cel_id`) | Cel: wpis Kroniki lub raport. |

## 3.3. Źródło prawdy (kto „posiada" informację)

| Informacja | Jedyne źródło | Gdzie jest pokazywana |
|---|---|---|
| Aktualna ranga postaci | Najnowszy niewycofany `promotion` | Karta bohatera, Kronika, profil |
| Historia służby | `promotion` + `character_assignment` | Zakładka Służba, oś czasu |
| Odznaczenia postaci | `character_decoration` | Karta bohatera, Kronika, oś czasu |
| Uczestnictwo (deklaracja) | `event_declaration` | Wydarzenia, strona główna, profil |
| Uczestnictwo (faktyczne) | `event_attendance` | Profil, historia postaci, raporty OOC |
| Treść raportu | `report` | Raporty, wydarzenie, oś czasu (tytuł + link, bez kopiowania treści) |
| Kto ma sprzęt | `equipment.odpowiedzialny_user_id`, wynik ostatniej transakcji | Magazyn, profil |
| Treść zapowiedzi / awansu w Kronice | **Nie jest kopiowana.** Wpis Kroniki wskazuje źródło (`zrodlo_typ`, `zrodlo_id`), a tytuł i treść są składane przy odczycie z rekordu źródłowego | Kronika |
| Ręczne wpisy Kroniki i historii | `chronicle_entry` (rodzaj `wpis`), `character_history_entry` | |
| Zdjęcia i pliki | `attachment` + R2 | Wszędzie przez identyfikator |

## 3.4. Jak działają wpisy automatyczne bez duplikatów

1. **Klucz idempotencji.** `chronicle_entry` ma unikalny indeks (`rodzaj`, `zrodlo_typ`, `zrodlo_id`). Ponowne wywołanie operacji nie utworzy drugiego wpisu, tylko znajdzie istniejący.
2. **Treść wyliczana, nie kopiowana.** Wpis automatyczny nie ma własnego tekstu. Edycja awansu, odznaczenia, wydarzenia lub raportu zmienia to, co widać w Kronice, bez żadnej synchronizacji.
3. **Wycofanie.** Wycofanie awansu/odznaczenia/raportu ustawia `wycofany_at` w rekordzie źródłowym. Wpis Kroniki i historii znika z widoku (lub pokazuje adnotację „wycofano"), a ranga postaci jest przeliczana z poprzedniego awansu.
4. **Oś czasu postaci to widok, nie tabela.** Zapytanie łączy: awanse, funkcje, odznaczenia, potwierdzone obecności (z postacią), raporty IC z wymienioną postacią i ręczne `character_history_entry`. Dzięki temu nie istnieje druga kopia, która mogłaby się rozjechać.
5. **Transakcje.** Operacja biznesowa (np. awans) zmienia źródło, przelicza pola pochodne, tworzy wpis Kroniki i powiadomienia w jednej transakcji bazy. Albo wszystko, albo nic.
6. **Usuwanie.** Rekordy źródłowe są usuwane miękko. Twarde usunięcie tylko przez administratora, z wpisem w rejestrze.

## 3.5. Rozdzielenie IC i OOC

- `chronicle_entry.warstwa` i `report.typ` przyjmują `IC` lub `OOC`.
- Raport IC trafia do osi czasu wskazanych postaci. Raport OOC trafia do historii wydarzenia i do historii uczestnictwa użytkowników (nie postaci).
- Potwierdzona obecność trafia do osi czasu postaci jako zdarzenie fabularne tylko wtedy, gdy przy obecności wskazano postać (wpis składany z nazwy wydarzenia, bez treści OOC).
- Kronika ma filtr IC/OOC, domyślnie widoczne są obie warstwy z wyraźnym oznaczeniem.

## 3.6. Uwaga o dwóch znaczeniach „statusu wydarzenia"

Dziś wydarzenia mają status `gwardii` / `jedziemy` / `propozycja` / `polecamy`. To **stanowisko Gwardii wobec wydarzenia**, a nie **rodzaj** wydarzenia (LARP, Biesiada, Manewry...). Wymagania opisują tylko rodzaje. Model rozdziela oba pojęcia: `event.typ` (rodzaj) i `event.stanowisko_gwardii` (dotychczasowy status). Dzięki temu istniejące wydarzenia i strona publiczna działają bez zmian.
