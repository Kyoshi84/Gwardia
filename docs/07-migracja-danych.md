# 7. Plan migracji istniejących danych

Zasada nadrzędna: **nic nie jest usuwane ani zmieniane na stronie publicznej, dopóki nowy mechanizm nie zostanie sprawdzony**. Migracja to kopiowanie danych do nowej bazy z możliwością powtórzenia, a nie przeniesienie.

## 7.1. Co migrujemy

| Dane źródłowe | Liczba | Cel | Etap | Sposób |
|---|---|---|---|---|
| Karty bohaterów w `bohaterowie/index.html` | 12 | `character` (+ `attachment` na portrety) | 3 | Skrypt jednorazowy parsuje HTML do pliku pośredniego, który **sprawdza człowiek** (Dowództwo) przed importem |
| Portrety (`assets/img/portret-*.webp`, wersje pełne) | 8 | `attachment` + R2 | 3 | Kopia, oryginały w repo zostają |
| `data/wydarzenia.json` | 13 | `event` | 4 | Import z kluczem `slug` = dotychczasowe `id`. Skrypt idempotentny (można uruchomić ponownie) |
| Grafiki wydarzeń | 13 | `attachment` | 4 | Jak wyżej |
| Zgłoszenia z Arkusza Google | bieżące | `legacy_signup` (tylko odczyt) | 4 | Eksport CSV, import. Nie mapujemy ich na konta (brak wspólnego klucza) |
| Zdjęcia z galerii | 28 pełnych | Zostają w repo | — | Galeria publiczna się nie zmienia. W aplikacji tylko nowe zdjęcia (wydarzenia, raporty) |
| Ranking gry | 32+ | Bez zmian | — | Osobna baza D1, osobny Worker |
| Konta członków | do ustalenia | `user` | 1 | Tworzone ręcznie przez administratora (zaproszenia), nie z danych istniejących |

## 7.2. Mapowanie bohaterów

Obecne karty mają pole „funkcja" wpisane jako jedna linia tekstu (np. „Kapitan Szkarłatnej Gwardii", „Gwardzista — Kwatermistrz"). Model wymaga rozdzielenia na **rangę**, **funkcję** i **status**. Tego nie da się wiarygodnie zrobić automatycznie.

Procedura:

1. Skrypt wyciąga 12 kart do tabeli (imię, tekst funkcji, opis, portret).
2. Dowództwo uzupełnia kolumny: ranga, funkcja, status (aktywna / zaginiona / poległa / nieaktywna), data wstąpienia, właściciel (konto lub „brak"), czy publiczna.
3. Po akceptacji skrypt importuje dane. Postacie bez właściciela (np. Baron van Dyken, Erasmus) pozostają „postaciami bez konta".
4. Strona publiczna **Bohaterowie** dalej używa swojego HTML. Przejście na generowanie z bazy to osobna decyzja (D6).

Oś czasu istniejących postaci jest na starcie pusta, poza wpisami ręcznymi. Wydarzenia sprzed uruchomienia portalu można dopisać ręcznie lub zbiorczo (decyzja D12).

## 7.3. Mapowanie wydarzeń

- `id` → `slug`; `nazwa`, `od`, `do`, `miejsce`, `koszt`, `link_fb` (→ `link_zewnetrzny`), `organizator`, `opis`, grafika: bez zmian.
- `status` (`gwardii` / `jedziemy` / `propozycja` / `polecamy`) → `stanowisko_gwardii`. To jest inne pojęcie niż nowy `typ` (rozdz. 3.6).
- `typ` (nowe pole, rodzaj wydarzenia): wartość domyślna `LARP`, korekta ręczna dla Biesiady, Zebrania Walnego i wystawy.
- `organizator` (tekst) → pozostaje tekstem. `organizator_user_id` uzupełniane tylko dla wydarzeń Gwardii.
- `przyblizona` / `data_tekst` → pole `termin_przyblizony` (zachowuje wyświetlanie typu „Luty 2027").
- Wydarzenia dodawane po starcie: przez aplikację (Dowództwo). Skill „dodajLARP" zostaje przepisany tak, by wołał API zamiast edytować JSON (po Etapie 4).

**Do czasu Etapu 4** źródłem prawdy jest `wydarzenia.json`. Dwa równoległe źródła zbyt łatwo się rozjeżdżają, więc w Etapie 4 jest jeden moment przełączenia (ang. cutover), opisany niżej.

## 7.4. Przełączenie wydarzeń (cutover)

1. Import do bazy testowej, porównanie liczby i pól z JSON (raport różnic = 0).
2. Strona publiczna dalej czyta JSON. Aplikacja czyta bazę. Przez krótki czas dane są tylko do odczytu z jednej strony.
3. W dniu przełączenia: ostatni import z JSON, od tej chwili edycje tylko w aplikacji.
4. Generator `build_wydarzenia.py` czyta eksport z API (plik tworzony przez zadanie cykliczne albo przy zmianie), więc strona publiczna, SEO i JSON-LD działają jak dotąd.
5. Plan wycofania: `wydarzenia.json` pozostaje w repo i nie jest usuwany przez 3 miesiące.

## 7.5. Zgłoszenia z Arkusza i formularz publiczny

- Formularz publiczny (Członek / Rekrut / Cywil i wsparcie) **zostaje** dla osób bez konta. Zgłoszenia dalej trafiają do Arkusza, dopóki nie zostaną przeniesione do `legacy_signup` w bazie.
- Zalogowany członek deklaruje udział na koncie (`event_declaration`). Żeby nie liczyć go podwójnie w liście „Zgłoszeni Gwardziści", lista publiczna łączy oba źródła i usuwa powtórzenia po pseudonimie/imieniu (reguła do doprecyzowania, D11).
- Dane kontaktowe z Arkusza są usuwane po wydarzeniu, zgodnie z komunikatem w formularzu. Ta zasada zostaje i staje się zadaniem cyklicznym.

## 7.6. Bezpieczeństwo migracji

- Kopia repozytorium przed każdym krokiem (tag git `przed-migracja-<etap>`).
- Każdy skrypt importu: tryb próbny (`--dry-run`), raport, idempotentność (klucz naturalny), brak twardych usunięć.
- Migracje schematu SQL numerowane i testowane najpierw w bazie testowej. Każda ma plan cofnięcia.
- Eksport bazy przed i po każdym imporcie produkcyjnym.
- Po migracji kontrolna lista: liczba rekordów, losowo 5 kart porównane z oryginałem, linki do grafik, uprawnienia dostępu do plików prywatnych.
- Żadne hasła ani sekrety nie trafiają do repozytorium ani do plików importu. Konta tworzone są przez link zaproszeniowy.
