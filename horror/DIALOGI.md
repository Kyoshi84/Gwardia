# Borubar – lista dialogów do nagrania

Plik generowany automatycznie z kodu gry (`python borubar3d/source/build.py`). Nie edytuj ręcznie –
zmiany tekstu rób w kodzie, potem przebuduj. Ta sama lista jest w `dialogi.csv` (do arkusza).

## Jak dostarczyć nagrania

- Jeden plik na kwestię, nazwa = ID, np. `voice/B_PODROZ_03.mp3`. Folder `voice/` leży obok `index.html`.
- Formaty: `.mp3`, `.ogg` albo `.wav` (wszystkie pliki w jednym formacie). Mono, 44,1 kHz, bez ciszy na
  początku i końcu (max 0,1 s), bez pogłosu – pogłos lasu i mgły dodaje gra.
- Gra sama wykrywa pliki przy starcie. Kwestia z nagraniem gra nagranie zamiast mamrotania, a napis
  trwa tyle, ile nagranie. Kwestie bez pliku działają jak dotąd. Można nagrywać po kawałku.
- Głosy z mgły (`GLOS_…`) z nagraniem zastępują syntezowane wołanie. Najlepiej nagrać je z dystansu
  2–3 m od mikrofonu, przeciągle.
- ID są przypięte na stałe do tekstu (`source/line_ids.json`): dodanie nowych kwestii niczego nie przesuwa.
  Zmiana tekstu kwestii w kodzie daje jej nowe ID – wtedy trzeba ją nagrać jeszcze raz.
- Nazwy plików mogą być małymi literami (`b_podroz_03.mp3`).

## Postaci

- **Borubar** – woźnica, gwardzista w znoszonym mundurze, gruby, rudawy, wiecznie podpity. Niski, chropawy
  głos, bełkot w pierwszych scenach, później trzeźwieje ze strachu. Humor to jego tarcza – nawet przerażony
  mówi jak cwaniak z imperialnej prowincji.
- **Borubar (myśli)** – ten sam głos, szeptem, blisko mikrofonu.
- **Szef** – szef składu transportowego. Suchy, zrzędliwy, szybko mówi, krzyczy z irytacji.
- **Strażnik** – strażnik bramy Carroburga o świcie. Surowy, zaspany, podejrzliwy.
- **Głos z mgły** – coś, co udaje ludzi. Wołanie z daleka, lekko „nie tak”.

Łącznie kwestii: **185**.

## Karczma (intro)

_Borubar pijany, rozbawiony, bełkocze, ale jest pewny siebie. Szef wściekły, zmęczony tym pijakiem._

| ID | Postać | Kwestia |
|---|---|---|
| `B_KARCZMA_01` | Borubar | Ale szefie, ja wcale nie jestem pijany. To świat się trochę kiwa. |
| `B_KARCZMA_02` | Borubar | Spokojnie. Mam oczy dookoła głowy. |
| `SZEF_KARCZMA_01` | Szef | Borubar! Ty chyba sobie jaja robisz! W takim stanie chcesz jechać do Carroburga?! |
| `SZEF_KARCZMA_02` | Szef | Masz przewieźć ten towar przez las. Nie zgubić drogi, nie rozbić wozu i przede wszystkim nie zasnąć! |
| `SZEF_KARCZMA_03` | Szef | To może przynajmniej jedne miej otwarte! |
| `SZEF_KARCZMA_04` | Szef | Ech... Sigmarze, miej nas w opiece. |

## Wyjazd ze składu

_Szef krzyczy z oddali (kilka metrów za wozem). Borubar odkrzykuje przez ramię._

| ID | Postać | Kwestia |
|---|---|---|
| `B_WYJAZD_01` | Borubar | To jak ja mam dojechać?! |
| `B_WYJAZD_02` | Borubar | Wio, koniku. Do Carroburga. Daleko nie jest. Chyba. |
| `SZEF_WYJAZD_01` | Szef | I NIE PIJ JUŻ PO DRODZE! |

## Na koźle – oglądanie rzeczy

_Komentarze losowe, gdy gracz klika rzeczy na wozie. Pod nosem, sennie, z humorem pijaka._

| ID | Postać | Kwestia |
|---|---|---|
| `B_KOZIOL_01` | Borubar | No, przynajmniej jeden z nas wie, dokąd jedzie. |
| `B_KOZIOL_02` | Borubar | Dobry konik. Lepszy ode mnie. Nie pije. |
| `B_KOZIOL_03` | Borubar | Jak ty się nazywasz? Nie pamiętam. Będziesz... Koń. |
| `B_KOZIOL_04` | Borubar | Ty też byś się napił, co? Nie? Abstynent jeden. |
| `B_KOZIOL_05` | Borubar | Prowadź, koniku. Ja tu tylko siedzę. |
| `B_KOZIOL_06` | Borubar | Uszy mu chodzą. Coś słyszy. Albo mnie. |
| `B_KOZIOL_07` | Borubar | Trzymaj się, chłopie. Ja też nie wiem, co robię. |
| `B_KOZIOL_08` | Borubar | Lejce. Trzymam. Mniej więcej. |
| `B_KOZIOL_09` | Borubar | Jakby co, to ja prowadzę. Oficjalnie. |
| `B_KOZIOL_10` | Borubar | Ciągnę w lewo, jedzie prosto. Demokracja. |
| `B_KOZIOL_11` | Borubar | Koło się kręci. Dopóki się kręci, jest dobrze. |
| `B_KOZIOL_12` | Borubar | Skrzypi jak moje kolano. |
| `B_KOZIOL_13` | Borubar | Szef mówił, żeby nie rozbić wozu. Koła całe. Na razie. |
| `B_KOZIOL_14` | Borubar | Buty. Lewy i prawy. Przynajmniej tyle się zgadza. |
| `B_KOZIOL_15` | Borubar | Dziura w podeszwie. Ale za to wentylacja. |
| `B_KOZIOL_16` | Borubar | Te buty widziały więcej karczm niż kościołów. |
| `B_KOZIOL_17` | Borubar | Jak zdejmę, to koń zemdleje. Lepiej nie. |
| `B_KOZIOL_18` | Borubar | Bat. Nie używam. Koń i tak wie lepiej. |
| `B_KOZIOL_19` | Borubar | Mógłbym strzelić z bata. Ale po co psuć koniowi humor. |
| `B_KOZIOL_20` | Borubar | Latarnia. Jeszcze za jasno na latarnię. |
| `B_KOZIOL_21` | Borubar | Na noc się przyda. Oby nie była potrzebna. |
| `B_KOZIOL_22` | Borubar | Świeci. Dobrze. Niech świeci. |
| `B_KOZIOL_23` | Borubar | Bez niej to bym nawet konia nie widział. |
| `B_KOZIOL_24` | Borubar | Ciepła. Jedyna ciepła rzecz w tym lesie. |
| `B_KOZIOL_25` | Borubar | Zgasła. Potrzebuję ognia. Pochodnia by się przydała. |
| `B_KOZIOL_26` | Borubar | Pali się. Nie gaśnij mi więcej, słyszysz? |
| `B_KOZIOL_27` | Borubar | Nie. Nie teraz. Po robocie. |
| `B_KOZIOL_28` | Borubar | Powiedziałem: nie. ...No dobra. Łyczek. Dla zdrowia. |
| `B_KOZIOL_29` | Borubar | Ostatni. Słowo woźnicy. |
| `B_KOZIOL_30` | Borubar | Co...? Gdzie... A, butelka. Pusta. Słowo woźnicy jest nic niewarte. Każdy to wie. |
| `B_KOZIOL_31` | Borubar | Pusta. Kto wypił?! ...A, ja. |
| `B_KOZIOL_32` | Borubar | Pusta jak mój łeb. I jak moja sakiewka. |
| `B_KOZIOL_33` | Borubar | Wącham. Samo wąchanie też się liczy. |
| `B_KOZIOL_34` | Borubar | No. Od razu raźniej. Trochę. |

## Rzeczy przy drodze

_Gdy Borubar coś wypatrzy. Najpierw lekko, przy totemie i drugim kamieniu już z niepokojem._

| ID | Postać | Kwestia |
|---|---|---|
| `B_DROGA_01` | Borubar | Carroburg, dwanaście mil. Dwanaście! Do rana będę. |
| `B_DROGA_02` | Borubar | Kapliczka Sigmara. Sigmarze, chroń pijaków i woźniców. Zwłaszcza tych, co są jednym i drugim. |
| `B_DROGA_03` | Borubar | Wisielec w klatce. No, ten już nie dojedzie. |
| `B_DROGA_04` | Borubar | Ciekawe, co zrobił. Może też zasnął na wozie. |
| `B_DROGA_05` | Borubar | Ktoś tu się rozbił. Szef by się ucieszył. Znaczy – nie ucieszył. |
| `B_DROGA_06` | Borubar | Wóz w rowie. Woźnicy nie widać. To dobrze. Chyba. |
| `B_DROGA_07` | Borubar | Padły jeleń. Coś go zjadło. Do połowy. Najlepszą połowę. |
| `B_DROGA_08` | Borubar | Kruki mają kolację. Ja nie miałem. |
| `B_DROGA_09` | Borubar | Totem zwierzoludzi... Rogate łby. To już nie jest dobry las. |
| `B_DROGA_10` | Borubar | Nie patrz na to, Borubar. Nie patrz. ...Za późno. |
| `B_DROGA_11` | Borubar | Sowa. Patrzy. Wszystko dziś na mnie patrzy. |
| `B_DROGA_12` | Borubar | Hu-hu. Też cię lubię. |
| `B_DROGA_13` | Borubar | Carroburg... dwanaście mil? Przecież mijałem już ten kamień... Albo to inny kamień. Wszystkie kamienie wyglądają tak samo. |

## Podróż przez las

_Zmierzch, potem noc. Narasta senność i niepokój, ale Borubar wciąż żartuje, żeby się nie bać._

| ID | Postać | Kwestia |
|---|---|---|
| `B_PODROZ_01` | Borubar | Las. Dużo lasu. Coraz więcej lasu. |
| `B_PODROZ_02` | Borubar | Ciemno się robi. Trzeba zapalić latarnię. |
| `B_PODROZ_03` | Borubar | Dobra, sam zapalę. Jak zawsze wszystko sam. |
| `B_PODROZ_04` | Borubar | Kto tam puka? W lesie? Dzięcioł. Na pewno dzięcioł. Nocny dzięcioł. |
| `B_PODROZ_05` | Borubar | Co...? Ktoś coś mówił? ...Koniu, to ty? |
| `B_PODROZ_06` | Borubar | Ktoś mnie woła? Tu? Zdawało mi się. Za dużo piwa. Albo za mało. |
| `B_PODROZ_07` | Borubar | Dobra... nikt nie woła. Nikt nie puka. Wszystko w porządku. |
| `B_PODROZ_08` | Borubar | Co to... Widziałeś to, koniku? Nie widziałeś. Ja też nie. |
| `GLOS_PODROZ_01` | Głos z mgły | „Boruuubaaar...” |
| `MYSL_PODROZ_01` | Borubar (myśli, szeptem) | Oczy mi się kleją... Muszę się czymś zająć. |
| `MYSL_PODROZ_02` | Borubar (myśli, szeptem) | Tylko... na chwilkę... zamknę oczy... |
| `SZEF_PODROZ_01` | Szef | „...i przede wszystkim nie zasnąć...” |

## Ładunek na wozie

_Komentarze losowe przy oglądaniu skrzyń, beczki, worków._

| ID | Postać | Kwestia |
|---|---|---|
| `B_LADUNEK_01` | Borubar | Ciekawe, czy coś tu jest warte więcej niż moja dniówka. |
| `B_LADUNEK_02` | Borubar | Skrzynia. Zabita na głucho. Jak mój łeb. |
| `B_LADUNEK_03` | Borubar | Coś grzechocze. Pewnie gwoździe. Albo czyjeś zęby. |
| `B_LADUNEK_04` | Borubar | Ostrożnie, kruche – pisze. Jak moje zdrowie. |
| `B_LADUNEK_05` | Borubar | Gdybym tylko wiedział, co tam jest... |
| `B_LADUNEK_06` | Borubar | Beczka. Pusta brzmi inaczej. Ta nie brzmi pusto. |
| `B_LADUNEK_07` | Borubar | Pachnie jak piwo z Altdorfu. Albo jak smoła. Jedno i drugie dobrze pali. |
| `B_LADUNEK_08` | Borubar | Jak się nią dobrze zakręci, to może coś się poleje. |
| `B_LADUNEK_09` | Borubar | Worek z czymś miękkim. Mam nadzieję, że z mąką. |
| `B_LADUNEK_10` | Borubar | Ziemniaki? Rzepa? Czyjaś teściowa? |
| `B_LADUNEK_11` | Borubar | Worek jak worek. Gdyby nie ta plama, nic bym nie mówił. |

## Cudzy ładunek (wydłużony wóz)

_Coraz bardziej przestraszony, ale dalej sarkastyczny. Ciszej, bliżej mikrofonu._

| ID | Postać | Kwestia |
|---|---|---|
| `B_OBCY_01` | Borubar | Trumna. Ja wiozłem trumnę? W liście przewozowym nic nie było o trumnie. |
| `B_OBCY_02` | Borubar | Nie stukaj. Proszę cię, tylko nie stukaj. |
| `B_OBCY_03` | Borubar | Na skrzyni ktoś wypisał moje imię. Ładnym charakterem pisma. Ja tak ładnie nie piszę. |
| `B_OBCY_04` | Borubar | BORUBAR. Jak na nagrobku. Dzięki, bardzo pocieszające. |
| `B_OBCY_05` | Borubar | Dzwon. Z kapliczki? Kto kradnie dzwony? |
| `B_OBCY_06` | Borubar | Nie ruszam. Jeszcze zadzwoni i ktoś przyjdzie. |
| `B_OBCY_07` | Borubar | Buty. Dużo butów. Wszystkie lewe. |
| `B_OBCY_08` | Borubar | Ciekawe, gdzie są właściciele. Nie, wcale nie ciekawe. |
| `B_OBCY_09` | Borubar | Kołyska. Pusta. I niech tak zostanie. |
| `B_OBCY_10` | Borubar | Kto wiezie kołyskę przez las w nocy? No, oprócz mnie. |
| `B_OBCY_11` | Borubar | Lustro pod szmatą. Nie będę patrzył. Wiem, jak wyglądam. |
| `B_OBCY_12` | Borubar | Coś się w nim ruszyło. To ja. To na pewno ja. |
| `B_OBCY_13` | Borubar | Martwy kruk w klatce. Też pewnie wiózł coś do Carroburga. |
| `B_OBCY_14` | Borubar | Patrzy na mnie. Martwy, a patrzy. |
| `B_OBCY_15` | Borubar | Coś drapie od środka. Ja nic nie słyszałem. Nic. |
| `B_OBCY_16` | Borubar | Szef mówił: nie otwierać towaru. Pierwszy raz się z nim zgadzam. |
| `B_OBCY_17` | Borubar | Skrzynia na łańcuchach. Coś tu ktoś bardzo chciał zamknąć. |
| `B_OBCY_18` | Borubar | Łańcuch zimny jak lód. W środku chyba też. |

## Przysypianie

_Wyrwany z drzemki: gwałtowny wdech, potem zakłopotanie._

| ID | Postać | Kwestia |
|---|---|---|
| `B_SEN_01` | Borubar | Hę?! Nie śpię! Nie śpię... |
| `B_SEN_02` | Borubar | Co? Kto? A, to ja. |
| `B_SEN_03` | Borubar | Spokojnie, koniku. Ja tylko... sprawdzałem powieki. |
| `B_SEN_04` | Borubar | Ojej. Mało brakowało. |
| `B_SEN_05` | Borubar | Nie spać, Borubar. Nie spać, cholera. |
| `B_SEN_06` | Borubar | Kurwa, przysnąłem. Nikt nie widział. Nikt. |
| `B_SEN_07` | Borubar | Hę?! Gdzie... A, droga. Jest droga. Dobrze. |
| `B_SEN_08` | Borubar | Ja tylko mrugnąłem! Trochę dłużej. |
| `B_SEN_09` | Borubar | Koniu, czemu mnie nie obudziłeś?! |
| `B_SEN_10` | Borubar | Psia mać... Szef by mnie zabił. Jakby wiedział. |

## Przebudzenie w mgle

_Zdezorientowany, szeptem, potem coraz głośniej. Uderzenie w wóz – krzyk._

| ID | Postać | Kwestia |
|---|---|---|
| `B_MGLA_01` | Borubar | Co jest, do cholery...? |
| `B_MGLA_02` | Borubar | Przecież jeszcze przed chwilą było jasno... |
| `B_MGLA_03` | Borubar | Gdzie droga? Była tu droga. Drogi tak po prostu nie znikają. |
| `B_MGLA_04` | Borubar | Spokojnie, koniku, spokojnie... Dobra. Jedziemy. Powoli. Byle przed siebie. |
| `B_MGLA_05` | Borubar | Słyszysz? Nic nie słyszysz. Szczęściarz. |
| `B_MGLA_06` | Borubar | Kurwa! W coś przywaliłem! |
| `B_MGLA_07` | Borubar | Prrr! Stój! ...Stoimy. |
| `B_MGLA_08` | Borubar | Coś walnęło z tyłu. Trzeba zejść i zobaczyć. Szef mnie zabije, jak to tylne koło. |

## Wóz, który się nie kończy

_Niedowierzanie przechodzi w czarny humor. Pauzy, przełknięcie śliny._

| ID | Postać | Kwestia |
|---|---|---|
| `B_ANOMALIA_01` | Borubar | Nie... nie tędy. Bez wozu to ja tu zginę. |
| `B_ANOMALIA_02` | Borubar | Koło całe. Ale co to za kłaki...? Wygląda jak włosy. Długie. Czarne. |
| `B_ANOMALIA_03` | Borubar | I te rysy na desce... Jakby pazurami. Nie, nie, nie. Wracam na kozioł i spadam stąd. |
| `B_ANOMALIA_04` | Borubar | Hm. Ten wóz był chyba krótszy. |
| `B_ANOMALIA_05` | Borubar | Dwadzieścia metrów wozu. Kto to, kurwa, zamawiał? |
| `B_ANOMALIA_06` | Borubar | Ile to ma kół?! Tego nie było w liście przewozowym. |
| `B_ANOMALIA_07` | Borubar | ...No nie. To już chyba przesada. |
| `B_ANOMALIA_08` | Borubar | Nie ma konia. Nie ma dyszla. Nie ma drogi. |
| `B_ANOMALIA_09` | Borubar | Ale za to jest mgła. Fantastycznie. |
| `B_ANOMALIA_10` | Borubar | Szef mówił, żeby nie zgubić wozu. Technicznie rzecz biorąc... jeszcze go mam. |
| `MYSL_ANOMALIA_01` | Borubar (myśli, szeptem) | Tył wozu. Tylne koło. |

## Mgła – szukanie konia

_Strach trzymany na wodzy żartami. Przy potworze: szept albo krzyk._

| ID | Postać | Kwestia |
|---|---|---|
| `B_PRZETRWANIE_01` | Borubar | Jeszcze się pali. Zapasowe są w skrzynce. Oszczędzaj, Borubar. |
| `B_PRZETRWANIE_02` | Borubar | Pusto. Ostatnią spaliłem. Dobrze mi tak. |
| `B_PRZETRWANIE_03` | Borubar | Nowa pochodnia. Ta musi wystarczyć. |
| `B_PRZETRWANIE_04` | Borubar | Koń nie mógł daleko odejść. Konie tak nie znikają. Ludzie tak... znikają. Konie nie. |
| `B_PRZETRWANIE_05` | Borubar | Ślady kopyt. Prowadzą w las. No oczywiście, że w las. |
| `B_PRZETRWANIE_06` | Borubar | Koniu! Ty draniu! Chodź tu. Nie bój się. Ja się boję za nas dwóch. |
| `B_PRZETRWANIE_07` | Borubar | Dobra. Wracamy. Gdzie był wóz? Tam. Chyba tam. Na pewno tam. |
| `B_PRZETRWANIE_08` | Borubar | O, dyszel wrócił. Nie pytam. Nie chcę wiedzieć. |
| `B_PRZETRWANIE_09` | Borubar | Jest! Zaprzęgnięty! Na kozioł, Borubar! JUŻ! |
| `MYSL_PRZETRWANIE_01` | Borubar (myśli, szeptem) | Potrzebuję światła. Pochodnia była przy koźle. Po lewej. |
| `MYSL_PRZETRWANIE_02` | Borubar (myśli, szeptem) | Wóz to jedyne pewne miejsce. Nie odchodź za daleko. I nie gaś ognia. |

## Mgła – głosy, potwór, reakcje

_Głosy z mgły: dalekie, wołające, nienaturalne. Reakcje Borubara: cicho i uparcie przy głosach, szeptem przy sylwetce potwora, krzykiem przy szarży._

| ID | Postać | Kwestia |
|---|---|---|
| `B_GLOSY_01` | Borubar | Jak ktoś mnie teraz woła, to niech podejdzie. Ja już nie mam siły. |
| `B_GLOSY_02` | Borubar | Nie idę. Nie idę. Znam takie bajki. Wszystkie źle się kończą. |
| `B_GLOSY_03` | Borubar | Szef? Tutaj? Szef nie wychodzi z kantoru nawet po wypłatę. |
| `B_GLOSY_04` | Borubar | Dziecko w lesie, w nocy. Nie. Po prostu nie. |
| `B_GLOSY_05` | Borubar | Wołaj sobie. Ja stoję przy wozie. |
| `B_GLOSY_06` | Borubar | Coś tam stoi. Między drzewami. Nie patrz. Patrz. Nie patrz! |
| `B_GLOSY_07` | Borubar | Było bliżej. Przysięgam, że było bliżej. |
| `B_GLOSY_08` | Borubar | To tylko drzewo. Drzewa nie mają oczu. Prawda? |
| `B_GLOSY_09` | Borubar | Czarne oczy. Czemu one są takie czarne? |
| `B_GLOSY_10` | Borubar | Słyszysz? Dzwoneczki od uprzęży! To on! Gdzieś tam... |
| `B_GLOSY_11` | Borubar | Nie! Zgasła! Krzesiwo, gdzie krzesiwo... |
| `B_GLOSY_12` | Borubar | Latarnia... zgasła. Sama. Latarnie same nie gasną. |
| `B_GLOSY_13` | Borubar | ...O kurwa. |
| `B_GLOSY_14` | Borubar | Precz! PRECZ! ...Poszło. Na razie poszło. |
| `B_GLOSY_15` | Borubar | Wynoś się! Ogień! Masz ogień! |
| `B_GLOSY_16` | Borubar | Nie dziś! NIE DZIŚ! |
| `B_GLOSY_17` | Borubar | A masz! I jeszcze raz! |
| `B_GLOSY_18` | Borubar | Gdzie... Przecież tu stał. Stał tu koń! |
| `B_GLOSY_19` | Borubar | Coś... coś biegnie! ZA MNĄ! |
| `B_GLOSY_20` | Borubar | Po ciemku śladów nie zobaczę. Ogień. Najpierw ogień. |
| `B_GLOSY_21` | Borubar | Dzwoneczki... Tam! Z tamtej strony. Za śladami. |
| `B_GLOSY_22` | Borubar | Zgubiłem ślady. Wróć do wozu, Borubar. Ślady zaczynają się przed dyszlem. |
| `GLOS_GLOSY_01` | Głos z mgły | „Boruuubaaar...!” |
| `GLOS_GLOSY_02` | Głos z mgły | „Borubar! Tutaj! Zostaw ten wóz, idioto!” |
| `GLOS_GLOSY_03` | Głos z mgły | (płacz dziecka) |
| `GLOS_GLOSY_04` | Głos z mgły | „Pomocy...!” |
| `GLOS_GLOSY_05` | Głos z mgły | (dzwonek, gdzieś daleko) |

## Pościg

_Krzyk, adrenalina, galop. Krótko i głośno._

| ID | Postać | Kwestia |
|---|---|---|
| `B_POSCIG_01` | Borubar | Wio! WIO! |
| `B_POSCIG_02` | Borubar | Dawaj, koniku! Dawaj! |
| `B_POSCIG_03` | Borubar | Szybciej, do cholery! |
| `B_POSCIG_04` | Borubar | WIO! Gnaj, koniu! GNAJ! |
| `B_POSCIG_05` | Borubar | Jest droga! Skąd tu droga? Nieważne! Jedziemy! |
| `B_POSCIG_06` | Borubar | Z PRAWEJ! Z prawej idzie! |
| `B_POSCIG_07` | Borubar | Po prawej! Biegnie! |
| `B_POSCIG_08` | Borubar | Z LEWEJ! Z lewej! |
| `B_POSCIG_09` | Borubar | Lewa strona! Szybkie jest! |
| `B_POSCIG_10` | Borubar | Ognia chcesz?! MASZ OGNIA! |
| `B_POSCIG_11` | Borubar | Precz od mojego wozu! |
| `B_POSCIG_12` | Borubar | Nie dziś, bydlaku! Nie dziś! |
| `B_POSCIG_13` | Borubar | Jeszcze raz! No chodź! ...Nie, nie chodź. |
| `B_POSCIG_14` | Borubar | Zostaje... zostaje w lesie. Nie wychodzi. Ha! NIE WYCHODZI! |

## Brama Carroburga

_Świt. Strażnik surowy i podejrzliwy. Borubar wykończony, ochrypły, ostatnią kwestię mówi cicho i bardzo szczerze._

| ID | Postać | Kwestia |
|---|---|---|
| `B_FINAL_01` | Borubar | Borubar. Transport. Towar do Carroburga. |
| `B_FINAL_02` | Borubar | No... ja jeździłem. Chyba. |
| `B_FINAL_03` | Borubar | Kurwa, ja już nigdy nie pojadę nocą przez ten las. |
| `B_FINAL_04` | Borubar | ...Co znowu? |
| `STRAZ_FINAL_01` | Strażnik | Stój! Kto jedzie o takiej porze?! |
| `STRAZ_FINAL_02` | Strażnik | Przez las? Nocą? Nikt nie jeździ nocą przez ten las, człowieku. |
| `STRAZ_FINAL_03` | Strażnik | Blady jesteś jak trup. I czemu ten koń tak się trzęsie? |
