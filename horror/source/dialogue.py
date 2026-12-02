"""Collect every spoken line from js/*.js and give it a recording ID.

Writes:
  ../ELEVENLABS.md    the same lines prepared for ElevenLabs (per voice, v3 audio tags, voice-design prompts)
  ../elevenlabs.csv   plik;głos;tekst_v3;tekst_bez_tagów;uwagi
  js/36_lines.js      G.LINES = { "text": "ID", ... }  (the game looks recordings up by text)
  ../DIALOGI.md       script for the recording session, grouped by scene
  ../dialogi.csv      the same as a table (ID;postać;scena;kwestia)

Recordings go to borubar3d/voice/<ID>.mp3 (or .ogg / .wav). Lines without a file keep subtitles + mumble.
Run by build.py; can be run alone: python borubar3d/source/dialogue.py
"""
import csv
import json
import os
import re

here = os.path.dirname(os.path.abspath(__file__))
JS = os.path.join(here, 'js')

# (file, marker text, scene code, scene title, direction for the actor)
MARKERS = [
    ('75_intro.js', 'S.intro = function', 'KARCZMA', 'Karczma (intro)', 'Borubar pijany, rozbawiony, bełkocze, ale jest pewny siebie. Szef wściekły, zmęczony tym pijakiem.'),
    ('75_intro.js', 'S.depart = function', 'WYJAZD', 'Wyjazd ze składu', 'Szef krzyczy z oddali (kilka metrów za wozem). Borubar odkrzykuje przez ramię.'),
    ('70_story.js', 'S.setupSeatInteract = function', 'KOZIOL', 'Na koźle – oglądanie rzeczy', 'Komentarze losowe, gdy gracz klika rzeczy na wozie. Pod nosem, sennie, z humorem pijaka.'),
    ('70_story.js', 'S.buildPois = function', 'DROGA', 'Rzeczy przy drodze', 'Gdy Borubar coś wypatrzy. Najpierw lekko, przy totemie i drugim kamieniu już z niepokojem.'),
    ('70_story.js', 'S.travel = function', 'PODROZ', 'Podróż przez las', 'Zmierzch, potem noc. Narasta senność i niepokój, ale Borubar wciąż żartuje, żeby się nie bać.'),
    ('40_wagon.js', 'const cargoLines', 'LADUNEK', 'Ładunek na wozie', 'Komentarze losowe przy oglądaniu skrzyń, beczki, worków.'),
    ('40_wagon.js', 'const weird =', 'OBCY', 'Cudzy ładunek (wydłużony wóz)', 'Coraz bardziej przestraszony, ale dalej sarkastyczny. Ciszej, bliżej mikrofonu.'),
    ('65_drowsy.js', 'nodLines', 'SEN', 'Przysypianie', 'Wyrwany z drzemki: gwałtowny wdech, potem zakłopotanie.'),
    ('72_night.js', 'S.wake = function', 'MGLA', 'Przebudzenie w mgle', 'Zdezorientowany, szeptem, potem coraz głośniej. Uderzenie w wóz – krzyk.'),
    ('72_night.js', 'S.anomaly = function', 'ANOMALIA', 'Wóz, który się nie kończy', 'Niedowierzanie przechodzi w czarny humor. Pauzy, przełknięcie śliny.'),
    ('72_night.js', 'S.survival = function', 'PRZETRWANIE', 'Mgła – szukanie konia', 'Strach trzymany na wodzy żartami. Przy potworze: szept albo krzyk.'),
    ('72_night.js', 'const voices = [', 'GLOSY', 'Mgła – głosy, potwór, reakcje', 'Głosy z mgły: dalekie, wołające, nienaturalne. Reakcje Borubara: cicho i uparcie przy głosach, szeptem przy sylwetce potwora, krzykiem przy szarży.'),
    ('74_chase.js', 'S.chase = function', 'POSCIG', 'Pościg', 'Krzyk, adrenalina, galop. Krótko i głośno.'),
    ('74_chase.js', 'S.ending = function', 'FINAL', 'Brama Carroburga', 'Świt. Strażnik surowy i podejrzliwy. Borubar wykończony, ochrypły, ostatnią kwestię mówi cicho i bardzo szczerze.'),
    ('74_chase.js', 'const epitaphs', None, None, None),  # death screen text: not spoken
]
SPK = {'b': ('B', 'Borubar'), 'thought': ('MYSL', 'Borubar (myśli, szeptem)'), 'szef': ('SZEF', 'Szef'), 'guard': ('STRAZ', 'Strażnik'), 'voice': ('GLOS', 'Głos z mgły')}
FILES = ['35_inter.js', '40_wagon.js', '65_drowsy.js', '70_story.js', '72_night.js', '74_chase.js', '75_intro.js']
STR = re.compile(r"'((?:[^'\\\n]|\\.)*)'")


def spoken(t, voice=False):
    return len(t) > 3 and (voice or ' ' in t.strip()) and '<' not in t and re.search(r'[A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż]', t) and not t.startswith(' ') and not t.endswith(' ') and not re.fullmatch(r'[A-ZĄĆĘŁŃÓŚŹŻ .·–-]+', t)


def collect():
    out, seen = [], set()
    for fn in FILES:
        src = open(os.path.join(JS, fn), encoding='utf-8').read()
        marks = sorted((src.find(m), code, title, note) for f, m, code, title, note in MARKERS if f == fn and src.find(m) >= 0)
        for mt in STR.finditer(src):
            text = mt.group(1).replace("\\'", "'")
            pos = mt.start()
            line_start = src.rfind('\n', 0, pos) + 1
            line = src[line_start:src.find('\n', pos)]
            before = src[max(0, pos - 60):pos]
            after = src[mt.end():mt.end() + 3]
            if re.search(r'(name|key|snd):\s*$', before) or re.search(r'G\.hint\(\s*$', before) or 'textTex' in line or 'milestone(' in line or 'pauseWhere' in line:
                continue
            if after.lstrip().startswith('+') or before.rstrip().endswith('+'):
                continue
            sec = None
            for p, code, title, note in marks:
                if p <= pos:
                    sec = (code, title, note)
            if fn == '35_inter.js' or sec is None or sec[0] is None:
                continue
            m = re.search(r"(?:G\.say|S\.line)\('(\w+)',\s*$", before)
            who = m.group(1) if m else ('szef' if re.search(r'\bsz\($', before) else 'b')
            if re.search(r'text:\s*$', before):
                who = 'voice'
            if not spoken(text, who == 'voice' or re.search(r"G\.say\('voice',\s*$", before)):
                continue
            if who not in SPK or text in seen:
                continue
            seen.add(text)
            out.append({'text': text, 'who': who, 'sec': sec})
    return out


def main():
    lines = collect()
    order = [m[2] for m in MARKERS if m[2]]
    lines.sort(key=lambda l: order.index(l['sec'][0]))
    # IDs are frozen in line_ids.json (text -> ID) so recordings never shift when lines are added.
    # A new line gets the next free number in its speaker+scene group; a removed line frees nothing.
    reg_path = os.path.join(here, 'line_ids.json')
    reg = json.load(open(reg_path, encoding='utf-8')) if os.path.exists(reg_path) else {}
    used = set(reg.values())
    for l in lines:
        if l['text'] in reg:
            l['id'] = reg[l['text']]
            continue
        key = SPK[l['who']][0] + '_' + l['sec'][0]
        n = 1
        while '%s_%02d' % (key, n) in used:
            n += 1
        l['id'] = '%s_%02d' % (key, n); used.add(l['id']); reg[l['text']] = l['id']
    json.dump(reg, open(reg_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    lines.sort(key=lambda l: (order.index(l['sec'][0]), l['id']))
    mapping = {l['text']: l['id'] for l in lines}
    with open(os.path.join(JS, '36_lines.js'), 'w', encoding='utf-8') as f:
        f.write('// GENERATED by source/dialogue.py – recording IDs of every spoken line (see DIALOGI.md)\n')
        f.write('G.LINES = ' + json.dumps(mapping, ensure_ascii=False, indent=0) + ';\n')
        # recordings present at build time, with their length: the game never has to search the server for them
        f.write('G.VOICE = ' + json.dumps(voice_manifest(os.path.join(os.path.dirname(here), 'voice'), set(mapping.values())), indent=0) + ';\n')
    root = os.path.dirname(here)
    with open(os.path.join(root, 'dialogi.csv'), 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f, delimiter=';')
        w.writerow(['ID', 'Postać', 'Scena', 'Kwestia'])
        for l in lines:
            w.writerow([l['id'], SPK[l['who']][1], l['sec'][1], l['text']])
    md = ['# Borubar – lista dialogów do nagrania', '',
          'Plik generowany automatycznie z kodu gry (`python borubar3d/source/build.py`). Nie edytuj ręcznie –',
          'zmiany tekstu rób w kodzie, potem przebuduj. Ta sama lista jest w `dialogi.csv` (do arkusza).', '',
          '## Jak dostarczyć nagrania', '',
          '- Jeden plik na kwestię, nazwa = ID, np. `voice/B_PODROZ_03.mp3`. Folder `voice/` leży obok `index.html`.',
          '- Formaty: `.mp3`, `.ogg` albo `.wav` (wszystkie pliki w jednym formacie). Mono, 44,1 kHz, bez ciszy na',
          '  początku i końcu (max 0,1 s), bez pogłosu – pogłos lasu i mgły dodaje gra.',
          '- Gra sama wykrywa pliki przy starcie. Kwestia z nagraniem gra nagranie zamiast mamrotania, a napis',
          '  trwa tyle, ile nagranie. Kwestie bez pliku działają jak dotąd. Można nagrywać po kawałku.',
          '- Głosy z mgły (`GLOS_…`) z nagraniem zastępują syntezowane wołanie. Najlepiej nagrać je z dystansu',
          '  2–3 m od mikrofonu, przeciągle.',
          '- ID są przypięte na stałe do tekstu (`source/line_ids.json`): dodanie nowych kwestii niczego nie przesuwa.',
          '  Zmiana tekstu kwestii w kodzie daje jej nowe ID – wtedy trzeba ją nagrać jeszcze raz.',
          '- Nazwy plików mogą być małymi literami (`b_podroz_03.mp3`).', '',
          '## Postaci', '',
          '- **Borubar** – woźnica, gwardzista w znoszonym mundurze, gruby, rudawy, wiecznie podpity. Niski, chropawy',
          '  głos, bełkot w pierwszych scenach, później trzeźwieje ze strachu. Humor to jego tarcza – nawet przerażony',
          '  mówi jak cwaniak z imperialnej prowincji.',
          '- **Borubar (myśli)** – ten sam głos, szeptem, blisko mikrofonu.',
          '- **Szef** – szef składu transportowego. Suchy, zrzędliwy, szybko mówi, krzyczy z irytacji.',
          '- **Strażnik** – strażnik bramy Carroburga o świcie. Surowy, zaspany, podejrzliwy.',
          '- **Głos z mgły** – coś, co udaje ludzi. Wołanie z daleka, lekko „nie tak”.', '',
          'Łącznie kwestii: **%d**.' % len(lines), '']
    cur = None
    for l in lines:
        if l['sec'][0] != cur:
            cur = l['sec'][0]
            md += ['## ' + l['sec'][1], '', '_' + l['sec'][2] + '_', '', '| ID | Postać | Kwestia |', '|---|---|---|']
        md.append('| `%s` | %s | %s |' % (l['id'], SPK[l['who']][1], l['text'].replace('|', '\\|')))
        nxt = lines.index(l) + 1
        if nxt == len(lines) or lines[nxt]['sec'][0] != cur:
            md.append('')
    with open(os.path.join(root, 'DIALOGI.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(md))
    elevenlabs(lines, root)
    print('dialogue: %d lines' % len(lines))


# ---------------- recordings manifest ----------------
def mp3_seconds(path):
    """Length of an MP3 from its frame header (Xing/Info frame count when present, else size / bitrate)."""
    d = open(path, 'rb').read()
    i = 0
    if d[:3] == b'ID3':
        i = 10 + ((d[6] << 21) | (d[7] << 14) | (d[8] << 7) | d[9])
    while i + 4 < len(d) and not (d[i] == 0xFF and (d[i + 1] & 0xE0) == 0xE0):
        i += 1
    if i + 4 >= len(d):
        return 0.0
    ver = (d[i + 1] >> 3) & 3            # 3 = MPEG1, 2 = MPEG2, 0 = MPEG2.5
    br_i, sr_i = d[i + 2] >> 4, (d[i + 2] >> 2) & 3
    br1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0]
    br2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0]
    srs = {3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000]}
    if sr_i == 3 or ver not in srs:
        return 0.0
    sr = srs[ver][sr_i]
    spf = 1152 if ver == 3 else 576
    for tag in (b'Xing', b'Info'):
        j = d.find(tag, i, i + 64)
        if j >= 0 and d[j + 7] & 1:
            frames = int.from_bytes(d[j + 8:j + 12], 'big')
            return round(frames * spf / sr, 3)
    kbps = (br1 if ver == 3 else br2)[br_i]
    return round((len(d) - i) * 8 / (kbps * 1000), 3) if kbps else 0.0


def voice_manifest(folder, ids):
    out = {}
    if not os.path.isdir(folder):
        return out
    by_low = {i.lower(): i for i in ids}
    for f in sorted(os.listdir(folder)):
        stem, ext = os.path.splitext(f)
        ext = ext.lower()[1:]
        if ext not in ('mp3', 'ogg', 'wav') or stem.lower() not in by_low:
            continue
        sec = mp3_seconds(os.path.join(folder, f)) if ext == 'mp3' else 0.0
        out[by_low[stem.lower()]] = [f, sec]
    return out


# ---------------- ElevenLabs export ----------------
VOICES = [
    ('B', 'Borubar', 'Middle-aged, heavyset man in his fifties, deep rough raspy baritone, slightly slurred from drink, warm, cheeky and sarcastic, a provincial wagon driver; sometimes breathless, sometimes mumbling to himself. Polish.'),
    ('MYSL', 'Borubar (myśli)', 'Ten sam głos co Borubar – nagraj jego głosem, szeptem, blisko mikrofonu.'),
    ('SZEF', 'Szef', 'Thin older man in his sixties, dry, slightly nasal and irritated voice, fast clipped delivery, a strict transport-company boss who is fed up with his drunk driver. Polish.'),
    ('STRAZ', 'Strażnik', 'City gate guard in his forties, firm gruff commanding baritone, sleepy at dawn and suspicious. Polish.'),
    ('GLOS', 'Głos z mgły', 'Hollow, distant, unnatural voice calling through thick fog at night; breathy and drawn out, almost human but slightly wrong. Polish.'),
]
SCENE_TAG = {
    'B': {'KARCZMA': 'drunk', 'WYJAZD': 'drunk', 'KOZIOL': 'drunk, mumbling', 'DROGA': 'drunk, amused', 'PODROZ': 'tired', 'LADUNEK': 'mumbling',
          'OBCY': 'nervously', 'SEN': 'startled', 'MGLA': 'confused', 'ANOMALIA': 'nervously', 'PRZETRWANIE': 'scared, quietly', 'GLOSY': 'scared',
          'POSCIG': 'shouting', 'FINAL': 'exhausted'},
    'MYSL': {'*': 'whispers'}, 'SZEF': {'*': 'annoyed', 'PODROZ': 'distant, echoing'}, 'STRAZ': {'*': 'stern'}, 'GLOS': {'*': 'distant, calling'},
}
SFX = {'(płacz dziecka)': 'Child sobbing and crying far away in a foggy night forest, faint and echoing',
       '(dzwonek, gdzieś daleko)': 'A single small bell ringing far away in a foggy night forest, faint echo'}


def tts_text(t):
    # spelled the way ElevenLabs pronounces it right (the game itself keeps the proper spelling)
    t = re.sub(r'Carroburg', 'Karoburg', t)
    return t.replace('„', '').replace('”', '').strip()


def tag_for(spk, sec, text):
    tags = SCENE_TAG.get(spk, {})
    tag = tags.get(sec, tags.get('*', ''))
    caps = sum(1 for w in re.findall(r'[A-ZĄĆĘŁŃÓŚŹŻ]{3,}', text) if w != 'BORUBAR')
    if caps and 'shouting' not in tag:
        tag = 'shouting'
    elif text.startswith('...') and spk == 'B':
        tag = (tag + ', hesitant') if tag else 'hesitant'
    return tag


def elevenlabs(lines, root):
    rows = []
    for l in lines:
        spk = l['id'].split('_')[0]
        if l['text'] in SFX:
            rows.append((l['id'].lower() + '.mp3', spk, '', '', 'EFEKT DŹWIĘKOWY (Sound Effects): ' + SFX[l['text']], l['sec'][1]))
            continue
        t = tts_text(l['text'])
        tag = tag_for(spk, l['sec'][0], l['text'])
        rows.append((l['id'].lower() + '.mp3', spk, ('[' + tag + '] ' if tag else '') + t, t, '', l['sec'][1]))
    with open(os.path.join(root, 'elevenlabs.csv'), 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f, delimiter=';')
        w.writerow(['plik', 'głos', 'tekst_v3', 'tekst_bez_tagów', 'uwagi', 'scena'])
        for r in rows:
            w.writerow([r[0], dict((v[0], v[1]) for v in VOICES)[r[1]], r[2], r[3], r[4], r[5]])
    md = ['# Borubar – nagrania w ElevenLabs', '',
          'Generowane automatycznie z kodu gry (`python borubar3d/source/build.py`) – zawsze aktualne. Pełna lista ze',
          'scenami i opisem postaci: `DIALOGI.md`; to samo w arkuszu: `elevenlabs.csv`.', '',
          '**Kwestii: %d** (w tym %d efekty dźwiękowe zamiast mowy).' % (len(rows), sum(1 for r in rows if not r[2])), '',
          '## Jak nagrywać', '',
          '1. Dla każdego głosu z listy niżej zrób głos w **Voice Design** (wklej opis po angielsku) albo wybierz gotowy z biblioteki.',
          '   Borubar i jego myśli to ten sam głos.',
          '2. Model: **Eleven v3** – rozumie polski i znaczniki w nawiasach kwadratowych (`[drunk]`, `[whispers]`, `[shouting]`…),',
          '   które ustawiają sposób mówienia. Znaczników nie słychać w nagraniu.',
          '   Jeśli używasz **Multilingual v2**, wklejaj tekst bez znaczników (kolumna `tekst_bez_tagów` w CSV).',
          '3. Stabilność: Borubar „Creative” albo „Natural” (więcej emocji i bełkotu), szef i strażnik „Natural”.',
          '4. Format: **MP3 44,1 kHz**. Zapisz plik pod nazwą z kolumny **Plik** (małymi literami) i wrzuć do',
          '   `borubar3d/voice/`. Stare pliki o tej samej nazwie po prostu nadpisz.',
          '5. Bez muzyki i pogłosu – pogłos lasu, mgłę i odległość dodaje gra. Przytnij ciszę na początku i końcu.',
          '6. Pozycje oznaczone jako efekt dźwiękowy zrób w **Sound Effects** (opis jest w tabeli) albo pomiń – wtedy gra',
          '   użyje własnego dźwięku.', '',
          'Znaczniki są tylko propozycją: jeśli wyjdzie za mocno (np. zbyt pijany bełkot), usuń je albo zmień na łagodniejsze',
          '(`[tired]`, `[sarcastic]`, `[nervously]`, `[sighs]`, `[laughs]`).', '']
    for code, name, desc in VOICES:
        rs = [r for r in rows if r[1] == code]
        if not rs:
            continue
        md += ['## %s (%d)' % (name, len(rs)), '', '**Opis głosu (Voice Design):** ' + desc, '', '| Plik | Tekst do wklejenia |', '|---|---|']
        for r in rs:
            md.append('| `%s` | %s |' % (r[0], (r[2] or '_' + r[4] + '_').replace('|', '\\|')))
        md.append('')
    with open(os.path.join(root, 'ELEVENLABS.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(md))


if __name__ == '__main__':
    main()
