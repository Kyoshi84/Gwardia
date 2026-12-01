# Borubar – Ostatni kurs do Carroburga (horror 3D)

Na stronie: https://szkarlatnagwardia.pl/horror/ – dostępna tylko przez bezpośredni link
(nie ma jej w menu ani w `sitemap.xml`, strona ma `noindex`).

Kopia z repozytorium Ivo-Stories (`borubar3d/`). Opis gry, sterowanie i architektura: tamtejszy `README.md`.

- `index.html` – gotowa gra (jeden plik; three.js r128 z cdnjs)
- `voice/` – nagrania głosów (ElevenLabs), wczytywane automatycznie
- `source/` – kod źródłowy; przebudowa: `python horror/source/build.py`
- `DIALOGI.md`, `dialogi.csv`, `ELEVENLABS.md`, `elevenlabs.csv` – lista kwestii do nagrań

Różnice względem Ivo-Stories: tylko nagłówek strony w `source/template.html`
(tytuł z nazwą strony, ikona Gwardii, `noindex`).
