# 2. Architektura docelowa i zależności modułów

## 2.1. Rekomendacja w jednym zdaniu

**Zostawić publiczną witrynę statyczną na GitHub Pages, a aplikację dla członków zbudować jako osobny front (statyczny) + API na Cloudflare Workers + baza D1 + prywatny magazyn plików R2**, w tej samej domenie głównej.

Powód: nic nie trzeba migrować, SEO publicznej strony zostaje nietknięte, a Cloudflare Worker + D1 już u nas działa (ranking gry). Model danych z wymagań jest silnie relacyjny (encje, kardynalności, unikalność wpisów automatycznych), więc baza SQL pasuje lepiej niż arkusz czy baza dokumentowa.

## 2.2. Porównanie opcji

| Opcja | Plusy | Minusy | Ocena |
|---|---|---|---|
| **A. Cloudflare Workers + D1 + R2** (rekomendowana) | Już używane. Hojny plan darmowy, brak serwera do utrzymania. SQL, migracje, eksport. Prywatne pliki w R2. | Własny kod auth (trzeba zrobić starannie). Ograniczenia środowiska Workers (patrz 2.6). Wiązanie z jednym dostawcą. | ✔ |
| B. Supabase (Postgres + Auth + Storage) | Gotowe auth, RLS, storage. | Już z niego zrezygnowano (ranking). Auth domyślnie e-mail, nie pseudonim. Limity i wstrzymywanie nieaktywnych projektów w planie darmowym. | ✘ |
| C. Django + hosting (jak Biblios) | Dojrzałe auth, panel admina, migracje, testy. | Płatny hosting z procesem serwerowym, osobny stos do utrzymania, wolny start na darmowych planach. | Rezerwowa |
| D. Dalej Google Sheets + Apps Script | Zero kosztu. | Brak sesji, ról, relacji i bezpieczeństwa rekordowego. | ✘ |

## 2.3. Schemat

```mermaid
flowchart LR
  subgraph Przegladarka
    PUB["Strona publiczna<br/>(GitHub Pages, bez zmian)"]
    APP["Aplikacja członków<br/>/portal/ (statyczny front)"]
  end
  subgraph Cloudflare
    API["Worker API<br/>api.szkarlatnagwardia.pl"]
    D1[("D1: dane relacyjne")]
    R2[("R2: prywatne pliki")]
    JOBS["Zadania cykliczne<br/>(kopie, porządki)"]
  end
  JSON["data/wydarzenia.json<br/>(do Etapu 4)"]
  PUB -- "publiczne listy (wydarzenia, bohaterowie publiczni)" --> API
  APP -- "ciasteczko sesji, JSON" --> API
  API --> D1
  API -- "kontrola uprawnień, linki czasowe" --> R2
  JOBS --> D1
  JOBS --> R2
  JSON -. "import jednorazowy" .-> D1
  PUB --> JSON
```

- **Strona publiczna** zostaje taka, jaka jest. Później dwie jej części (Bohaterowie, Wydarzenia) mogą czytać publiczne dane z API albo z wygenerowanego pliku, ale to osobna decyzja (D6).
- **Aplikacja** to statyczne pliki pod `/portal/` (ten sam wygląd, własny skrypt). Brak kroku budowania: moduły ES i mały router. Jeśli złożoność ekranów tego wymusi, rozważymy lekkie narzędzie budujące (decyzja D3).
- **API** to jeden Worker (framework np. Hono) z warstwami: routing → uwierzytelnienie → autoryzacja → walidacja → usługi domenowe → dostęp do danych.
- **D1** przechowuje wszystko poza plikami. Osobna baza niż ranking gry, żeby błąd nie dotykał obu.
- **R2** trzyma załączniki, zdjęcia raportów, avatary i zdjęcia sprzętu. Bucket prywatny: pliki wydaje tylko Worker po sprawdzeniu uprawnień.

## 2.4. Warstwa usług i zasada „jedno źródło"

Logika integracji (awans → ranga + historia + Kronika) siedzi w **usługach domenowych**, nie w ekranach. Każda operacja biznesowa działa w jednej transakcji bazy i zapisuje wpis do rejestru operacji. Wpisy automatyczne (Kronika, historia) są tworzone według zasady z rozdz. 3.4: **jeden klucz idempotencji na zdarzenie źródłowe**.

## 2.5. Diagram zależności modułów

Strzałka „A → B" oznacza „A tworzy lub zasila wpisy w B".

```mermaid
flowchart TD
  KONTA["Konta i role"]
  BOH["Bohaterowie<br/>(profil, służba, odznaczenia, relacje)"]
  HIST["Historia postaci<br/>(widok)"]
  WYD["Wydarzenia<br/>(deklaracje, obecność)"]
  RAP["Raporty IC / OOC"]
  MAG["Magazyn<br/>(sprzęt, wypożyczenia)"]
  KRON["Kronika"]
  POW["Powiadomienia"]
  AUD["Rejestr operacji"]

  KONTA --> BOH
  KONTA --> WYD
  KONTA --> MAG
  BOH -- "awans, odznaczenie" --> KRON
  BOH --> HIST
  WYD -- "zapowiedź" --> KRON
  WYD -- "potwierdzona obecność" --> HIST
  WYD -- "rezerwacja sprzętu" --> MAG
  RAP -- "publikacja" --> KRON
  RAP -- "raport IC" --> HIST
  RAP -- "raport do wydarzenia" --> WYD
  MAG -- "wydanie / zwrot" --> KONTA
  KRON --> POW
  WYD --> POW
  MAG --> POW
  BOH --> POW
  KONTA --> AUD
  BOH --> AUD
  WYD --> AUD
  RAP --> AUD
  MAG --> AUD
```

Kolejność budowy wynika z tego diagramu: Konta → Kronika (jako odbiorca) → Bohaterowie → Wydarzenia → Raporty → Magazyn → integracja. Kronika jest budowana wcześnie, bo jest „wspólnym odbiorcą" wpisów automatycznych.

## 2.6. Bezpieczeństwo (założenia projektowe)

| Obszar | Rozwiązanie |
|---|---|
| Hasła | Hash z solą i parametrem kosztu, nigdy w logach. **Uwaga techniczna:** w Workers dostępne jest natywne PBKDF2 (WebCrypto), ale liczba iteracji i limit czasu procesora na planie darmowym są ograniczone (z pamięci: iteracje do ok. 100 tys.). Należy to **zweryfikować prototypem w Etapie 1**. Plan B: Argon2id w WASM na planie płatnym Workers (niski koszt miesięczny). |
| Sesje | Losowy token 256 bitów w ciasteczku `HttpOnly; Secure; SameSite=Lax`, w bazie tylko jego hash. Wygasanie bezczynne i bezwzględne, unieważnianie po zmianie hasła, lista aktywnych sesji w profilu. |
| CSRF | `SameSite=Lax` + wymagany nagłówek niestandardowy + sprawdzanie `Origin` przy zapisie. |
| Logowanie | Limit prób na pseudonim i na hash IP, rosnące opóźnienie, blokada czasowa, komunikat bez zdradzania, czy pseudonim istnieje. |
| Konta | Tylko z zaproszenia (jednorazowy link, ważny 7 dni) lub od administratora. Reset hasła przez administratora: link jednorazowy, 24 h, administrator nie widzi hasła. |
| Autoryzacja | Dwa poziomy po stronie serwera: (1) uprawnienie do operacji (rola → permission), (2) reguła rekordowa (właściciel, organizator, poziom widoczności). Front tylko ukrywa przyciski, nigdy nie jest zabezpieczeniem. |
| Pliki | Prywatny bucket, wydawanie przez Worker po sprawdzeniu praw, linki czasowe. Limit rozmiaru i typów, sprawdzenie sygnatury pliku, zmniejszanie zdjęć i usuwanie danych EXIF (w tym lokalizacji). |
| Walidacja | Schemat dla każdego endpointu (np. Zod), odrzucanie nieznanych pól, parametryzowane zapytania SQL. |
| Rejestr operacji | Tabela `AuditLog`: kto, co, na jakim rekordzie, wartość przed/po (dla zmian administracyjnych), czas. Bez możliwości edycji z poziomu aplikacji. |
| Sekrety | Wyłącznie w zmiennych sekretnych Cloudflare, nigdy w repozytorium. Repo ma skanowanie sekretów w CI. |
| Kopie zapasowe | Cykliczny eksport SQL i lista plików R2 do prywatnej lokalizacji + możliwości przywracania D1 do punktu w czasie. Procedura odtworzenia opisana i przećwiczona w Etapie 7. |
| RODO | Minimalizacja danych, zgoda i klauzula przy zakładaniu konta, eksport i usunięcie danych na żądanie, retencja danych kontaktowych, hosting w UE tam, gdzie to możliwe. Wymaga przeglądu prawnego (to nie jest porada prawna). |

## 2.7. Środowiska i jakość

- **Dwa środowiska:** lokalne/testowe (osobna baza D1 i bucket) oraz produkcyjne. Migracje SQL w repozytorium, numerowane, uruchamiane najpierw na testowym.
- **Testy:** jednostkowe dla reguł uprawnień i usług domenowych, integracyjne dla pięciu scenariuszy z rozdz. 9 wymagań (awans, odznaczenie, wydarzenie, raport, wypożyczenie) oraz test „brak duplikatów po ponownym uruchomieniu".
- **CI (GitHub Actions):** testy, lint, skan sekretów, sprawdzenie migracji. Wdrożenie Workera ręcznie lub po zatwierdzeniu.
- **Widoczność repozytorium:** kod aplikacji nie zawiera danych członków, więc może zostać w tym samym repo. Jeśli kiedyś pojawi się potrzeba ukrycia kodu, przeniesiemy aplikację do repo prywatnego (decyzja D1).
