# Carroburg 3D (wersja przeglądarkowa)

Na stronie: https://szkarlatnagwardia.pl/miasto/ (kopia z repozytorium Ivo-Stories, `city3d/`).

Grywalny fragment Carroburga zbudowany na podstawie ręcznie rysowanego planu miasta.
Otwórz `index.html` w przeglądarce (plik jest samodzielny; three.js r128 ładuje się z cdnjs).

Sterowanie: WASD/strzałki – chód, Shift – bieg, przeciąganie myszą – rozglądanie, kółko – zoom,
V – pierwsza osoba, M – plan miasta z legendą (kliknięcie przenosi), E – prom przez Reik.
Na telefonie: lewy kciuk – chód, prawy – rozglądanie.

## Co jest w mieście
- **Zwarta zabudowa** – domy są układane wzdłuż szkieletu każdego kwartału z mapy jako ciągłe,
  stykające się szeregi (zorientowane wzdłuż ulicy), z narożnikami i oficynami tam, gdzie mapa ma
  zabudowę. Wysokość zależy od dzielnicy: 1–2 kondygnacje w rzemieślniczych i portowych,
  3–5 w handlowych, kamienice i rezydencje w Górnym Mieście, magazyny nad wodą, chaty za murami.
- **Architektura** – szachulec (4 wzory), kamienice tynkowane i ceglane, kamień, wystające piętra,
  szczyty schodkowe, lukarny, kominy z dymem, arkady, szyldy.
- **Teren wielopoziomowy** – nabrzeże i doki przy Reiku, zbocze wschodniego brzegu, Górne Miasto
  na płaskowyżu otoczonym skarpą z murem oporowym i balustradą; pięć ramp ze schodami,
  schody na nabrzeżach, drewniane pomosty.
- **Lokacje z legendy (59)** – m.in. Katedra Sigmara, Świątynie Ulryka i Vereny, Pałac Elektorski,
  Pałac Zarządczy, Drakschloss (opuszczony, popękany, z łańcuchami, bluszczem i zarośniętym
  dziedzińcem), forteca Szkarłatnej Gwardii, Ratusz z wieżą zegarową, Teatr Baillet, szpital,
  więzienie, bank, sąd, urząd celny z dźwigiem, targi ze straganami; cechy, karczmy i warsztaty mają
  szyldy z nazwą, a bramy – strażników. Nazwa najbliższej lokacji pojawia się u góry ekranu.
- **Smok wykuty w klifie** – płaskorzeźba (ciało, szyja, głowa, skrzydła, łapy) w ścianie skarpy nad
  dokami, z erozją i mchem; przed nim plac.
- **Bruk** – nieregularne kostki z normal mapą, rynsztoki biegnące środkiem ulic, kałuże, błoto.
- **Niebo** – przesuwające się chmury, słońce, które co jakiś czas przebija się przez chmury
  (zmienia się natężenie światła i cienie), mgła oddalonych dzielnic.
- **Gwardzista Szkarłatnej Gwardii** – czerwono-czarne pludry, napierśnik, czerwony beret, buty,
  zweihänder; proceduralne animacje: stanie (miecz wbity w ziemię, ręce na głowicy), chód, bieg,
  przechył w zakręcie, miecz na ramieniu prowadzony przez IK rąk.

## Styl: kreskówkowe fantasy (`source/js/05_style.js`)
- **Kontury tuszem** – jedno przejście pełnoekranowe po kolorze i głębi sceny: sylwetki (sąsiedni piksel
  leży poza płaszczyzną powierzchni) i ostre załamania brył (normalna odtworzona z głębi). Bez dodatkowej
  geometrii i bez dodatkowych wywołań rysowania; obejmuje też instancje i postacie. Linia cienieje i gaśnie
  w dali razem z mgłą. Trawa, sieci, bluszcz, dym i flagi są rysowane po tym przejściu (bez konturu).
- **Cel-shading** – wszystkie materiały Lambert/Phong są zamieniane na `MeshToonMaterial` ze wspólną rampą
  4 tonów (cień / półcień / półświatło / światło); dotychczasowe łatki shaderów (atlasy, teren, odcinanie
  instancji) działają dalej.
- **Tekstury** – te same atlasy i współrzędne, przemalowane „tuszem i plamą”: obrysowane belki, okna
  (część świeci ciepłym światłem), kamienie, duża łuskowa dachówka, bruk z ciemną fugą.
- **Sylwetki** – dachy z podbitą okapową „falbaną” i wyższą kalenicą, strzeliste hełmy wież, wyższe
  ostrosłupy, grubsze kominy z czapą, mocniejsze nadwieszenia pięter; kolory dachów zależne od dzielnicy.
- **Woda** – własny shader: płaskie pasy błękitnoszarości, dryfujące kreski fal, jasna piana przy brzegu.
- **Ustawienia** – przycisk „Styl”: grubość konturu, intensywność tuszu, stylizacja, jakość cieni,
  gęstość dekoracji (ta ostatnia po przebudowie miasta). Zapisywane w `localStorage`; można też podać
  w adresie, np. `index.html?outline=3&style=0.6&shadows=1&decor=0.7`.

## Życie ulic i nabrzeże (`source/js/66_life.js`)
- **Reik i nabrzeże** – `gen.py` zalicza do rzeki także blady pas przy brzegach z planu (rzeka ma pełną
  szerokość, doki stoją na brzegu), wygładza linię brzegu, wyrównuje teren do poziomu nabrzeża i zapisuje
  przebieg krawędzi. W grze: kamienny mur nabrzeża z płytami i krawężnikiem, biegi stopni do wody co ok. 100 m,
  bruk do samej krawędzi, zacumowane łodzie.
- **Kwatery Szkarłatnej Gwardii** – zamek ustawiony ukośnie jak na planie: mur kurtynowy z blankami, cztery
  narożne baszty, półbaszty, brama z dwiema wieżami i kratą, donżon, koszary, stajnie, kuźnia, plac ćwiczeń.
- **Latarnie** wiszą na wspornikach przy prawdziwych ścianach domów (pod nadwieszeniem piętra).
- **Nowe mikrosceny**: składy węgla (przy bramach i w porcie), stragany przy ścianach, wozy z końmi, suszarnie
  ryb i sieci, śmieci (połamane skrzynie, szmaty, resztki), skrzynki z kwiatami.
- **Zieleń**: trawniki z kwiatami i klombami, drzewa na placach i przy szerokich ulicach, zieleń wokół zamku.
- **Końskie łajno** leży przy koniach i na jezdniach. Wejście w nie zatrzymuje gwardzistę, który przez
  chwilę strząsa but (i komentuje).
- **Damy do towarzystwa** stoją przy „Domu Uciech Zwinnej Elizy”, odwracają się do przechodnia i machają.

## Noc i szczury (`source/js/68_night.js`)
- **Pora dnia** – panel „Styl” → „Pora dnia”: wg zegara odwiedzającego (domyślnie), dzień, zmierzch, noc, świt;
  można też podać w adresie, np. `index.html?tod=night`. Słońce i księżyc wędrują po niebie, niebo ma gwiazdy
  i księżyc z kraterami, mgła i kolory przechodzą płynnie przez zmierzch.
- **Światło z poświatą (bez setek świateł)** – oświetlenie to tylko słońce/księżyc i latarnia bohatera.
  Rozświetlone szyby fasad świecą w shaderze, szkło latarń jest emisyjne, a każda latarnia i kosz z ogniem
  dostaje jeden addytywny sprite z poświatą (1593 sprite’ów w jednym wywołaniu rysowania).
- **Latarnia bohatera** – gwardzista niesie latarnię w lewej ręce; jedyne prawdziwe światło punktowe (0 w dzień,
  żeby nie przekompilowywać materiałów).
- **Szczury** – po zmroku do 9 szczurów biega po ulicach tylko w okolicy gracza (9–27 m) i znika, gdy gracz się
  oddali. Wejście w szczura albo Spacja w zasięgu go rozpłaszcza: +1 pkt, zsyntezowany dźwięk (Web Audio),
  komunikat. Punkty zapisują się w przeglądarce; dźwięk wyłącza się w panelu.

## Misje dzienne i nocne (`source/js/69_missions.js`)
- **Ogłoszenie** – po wejściu do miasta (przycisk „Wejdź do miasta”; w tej wersji nie ma jeszcze logowania, a hak
  `CityMissions.onLogin()` czeka na prawdziwe) pojawia się okno ogłoszenia zależne od pory dnia: w dzień list gończy
  „Poszukiwani! Gang Szkarłatni Chłopcy” (`source/poster-poszukiwani.webp`), w nocy „Plaga szczurów!”. Przycisk
  „Przyjmij misję”; „Ogłoszenia” w pasku otwiera tablicę ponownie. Okno pojawia się raz na wejście, gracz stoi w miejscu.
- **Misja dzienna** – trzech przestępców (wzór: zdjęcie gangu w kapturach i czerwonych maskach) pojawia się
  tylko w dzień, w losowych miejscach 26–70 m od gracza, w pobliskich dzielnicach, poza zasięgiem wzroku, gdy się
  da. Idą bocznymi ulicami, uciekają przed graczem (5,4 m/s: szybciej niż marsz, wolniej niż bieg), po 7 s ucieczki
  się męczą. Schwytanie: podejście na 1,5 m. Oddalenie na ponad 140 m zdejmuje ich ze sceny, a po 2,5 s mogą
  pojawić się znowu; każdy ma jeden stały „slot”, więc duplikatów być nie może. Po schwytaniu trzech – komunikat
  gratulacyjny, żadnych nowych przestępców. W nocy znikają do świtu.
- **Misja nocna** – korzysta z istniejącej gry w szczury: licznik „Plaga szczurów: x/10”, po osiągnięciu celu
  komunikat gratulacyjny.
- **Konfiguracja** – `MCFG` na górze pliku lub w adresie, np. `?ratGoal=5&despawn=100&catchDist=2`
  (`crookCount`, `ratGoal`, `spawnMin`, `spawnMax`, `despawn`, `catchDist`, `fleeDist`, `respawnDelay`,
  `crookSpeed`, `stamina`).
- **Wydajność** – postacie istnieją tylko w pobliżu gracza i tylko w dzień; geometrie i materiały są wspólne
  (`crookCache`), więc usunięcie postaci z sceny nic nie wycieka; po zakończeniu misji cache jest zwalniany.

## Wydajność
Instancjowane rekwizyty są dzielone na kawałki mapy (240 m) i odcinane kamerą: ok. 1,3–1,7 mln trójkątów
na klatkę (wcześniej 4,3–4,6 mln), 380–620 wywołań rysowania. Noc dokłada ok. jednego wywołania.

## Herb, mieszkańcy i sekrety (`source/js/67_people.js`)
- **Heraldyka** – banery i flagi nie mają już wieży, tylko herb Carroburga (skrzydlaty kościotrup z mieczem
  i tarczą) z `source/herb.webp`, wczytywany do `window.CB_IMG.herb` przez `gen.py`. Kościotrup jest na
  czerwonym tle (miasto, brama, fort Gwardii), a na budynku Kwater Gwardii Wielkich Mieczy – na czarnym.
- **Mieszkańcy (statyczni, ok. 150)** – sprzedawcy za ladami straganów, klienci z koszykami i monetami
  przed nimi, kupujący przy sklepach i cechach; przy „Carroburskim Kurierze” czytelnicy gazet; przy karczmach
  goście z kuflami (część wznosi toast). Każda postać to ok. 40 brył scalonych per fragment mapy w jeden
  mesh, więc koszt to garstka wywołań rysowania. Gęstość zależy od suwaka „Gęstość dekoracji”.
- **Sekrety w lesie** – za miastem, w najgęstszych kępach drzew, ukryte za krzakami stoją: zwierzoczłek,
  stado dzików, czarownica z kociołkiem i mag z gwiezdnym kijem. Podejście na ok. 6 m odkrywa ich (komunikat
  „2/4”), postęp zapisuje się w przeglądarce (`localStorage`).

## Warstwa detali (`source/js/65_decor.js`)
Rekwizyty i roślinność nie są rozsypywane losowo – każde miejsce przechodzi przez ten sam łańcuch decyzji:

`charakter dzielnicy → rodzaj miejsca → funkcja budynku → wolne miejsce i prześwit → wykluczenia → poziom gęstości → mikroscena → wariant → położenie → obrót → test spójności przejść`

- **Strefy** – `gen.py` zapisuje mapę stref: charakter dzielnicy (port, rzemieślnicza, handlowa, mieszkalna
  zamożna / biedna, pałacowa, twierdza, wieś) × rodzaj miejsca (zaułek, ulica, arteria, plac, ogród, nabrzeże),
  oraz kotwice: skrzyżowania (drogowskazy), krawędź nabrzeża, ogrody, place.
- **Gęstość 0–4** – tabela `DENS` [dzielnica][miejsce], podbijana przy magazynach, oznaczonych warsztatach
  i karczmach, modulowana szumem (ożywione i ciche odcinki ulic). Poziom 4 tylko lokalnie: targi, port, nabrzeże.
- **Mikrosceny** (`SCN`) – np. wóz + koń w zaprzęgu + skrzynie + beczki (port), stragan rybny, sieci na
  stojaku, warsztat (ława + skrzynia + wózek), stolarnia, ława + drewno opałowe + beczka na deszczówkę (dom),
  porzucony wózek + skrzynie (zaułek), krzewy + kamień + ława (ogród), płot + stos drewna + stóg (wieś).
  Oznaczone budynki wystawiają swój fach: farbiarnia – kadzie i suszarnia tkanin, bednarz – beczki,
  drwale – sągi, skład zboża – worki, karczma – stół z ławami i beczki, piekarz / szewc / szklarz – stół z towarem
  pod daszkiem.
- **Targi** – stragany w krótkich rzędach po 2–4 ze wspólną alejką, towar zależny od targu (warzywa, chleb,
  mięso, ryby, tkaniny, naczynia, narzędzia, buty), zapasy za ladą, namiot, wóz z koniem na skraju, krzyż targowy.
- **Czytelność** – wolne zostają: środek każdej fasady (drzwi), okolice szyldów (wyższe obiekty w promieniu
  6,5 m), place wokół lokacji z legendy, bramy, schody, plac pod smokiem, przystanie promów, strażnicy, studnie
  i posągi. Przed sceną musi zostać prześwit (zaułek 2,2 m, ulica 3 m, arteria ≥ 5,5 m), sceny trzymają odstępy,
  a każda jest cofana, jeśli rozdzieliłaby przejście na dwie części (lokalny test spójności). Na koniec
  flood-fill całego miasta sprawdza, czy nic nie zostało odcięte.
- **Wydajność** – ok. 60 typów obiektów jako instancje (jeden InstancedMesh na część i typ), warianty przez
  kolor/skalę/obrót, odcinanie odległościowe w shaderze (duże 420 m, średnie 210 m, drobne 95 m, trawa 70 m).
  Statystyki w konsoli przeglądarki: `window.__decor`.

## Źródła
- `source/map.png` – plan, z którego odczytywany jest układ
- `source/gen.py` – klasyfikacja mapy, kwartały → szeregi domów, teren, maski nawierzchni,
  rekwizyty, legenda lokacji; zapisuje `data.js`
- `source/js/*.js` – silnik (three.js): rdzeń i niebo, tekstury proceduralne, kit geometrii
  (atlas fasad), teren, domy, lokacje, smok, rekwizyty, warstwa detali, postać, pętla gry
- `source/template.html` – HTML/CSS; `/*DATA*/` i `/*CODE*/` są podmieniane przy budowaniu
- `source/build.py` – uruchamia gen.py i składa `index.html` (`--no-gen` pomija generator)

Przebudowa: `pip install pillow numpy scipy`, potem `python city3d/source/build.py`.

Pozycje lokacji są odczytane z planu w przybliżeniu (numery na mapie są nieczytelne w tej
rozdzielczości) – poprawia się je w tabeli `L` w `gen.py`.

`.gdignore` sprawia, że Godot nie importuje tego folderu.
