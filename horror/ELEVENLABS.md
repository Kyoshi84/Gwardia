# Borubar – nagrania w ElevenLabs

Generowane automatycznie z kodu gry (`python borubar3d/source/build.py`) – zawsze aktualne. Pełna lista ze
scenami i opisem postaci: `DIALOGI.md`; to samo w arkuszu: `elevenlabs.csv`.

**Kwestii: 185** (w tym 2 efekty dźwiękowe zamiast mowy).

## Jak nagrywać

1. Dla każdego głosu z listy niżej zrób głos w **Voice Design** (wklej opis po angielsku) albo wybierz gotowy z biblioteki.
   Borubar i jego myśli to ten sam głos.
2. Model: **Eleven v3** – rozumie polski i znaczniki w nawiasach kwadratowych (`[drunk]`, `[whispers]`, `[shouting]`…),
   które ustawiają sposób mówienia. Znaczników nie słychać w nagraniu.
   Jeśli używasz **Multilingual v2**, wklejaj tekst bez znaczników (kolumna `tekst_bez_tagów` w CSV).
3. Stabilność: Borubar „Creative” albo „Natural” (więcej emocji i bełkotu), szef i strażnik „Natural”.
4. Format: **MP3 44,1 kHz**. Zapisz plik pod nazwą z kolumny **Plik** (małymi literami) i wrzuć do
   `borubar3d/voice/`. Stare pliki o tej samej nazwie po prostu nadpisz.
5. Bez muzyki i pogłosu – pogłos lasu, mgłę i odległość dodaje gra. Przytnij ciszę na początku i końcu.
6. Pozycje oznaczone jako efekt dźwiękowy zrób w **Sound Effects** (opis jest w tabeli) albo pomiń – wtedy gra
   użyje własnego dźwięku.

Znaczniki są tylko propozycją: jeśli wyjdzie za mocno (np. zbyt pijany bełkot), usuń je albo zmień na łagodniejsze
(`[tired]`, `[sarcastic]`, `[nervously]`, `[sighs]`, `[laughs]`).

## Borubar (165)

**Opis głosu (Voice Design):** Middle-aged, heavyset man in his fifties, deep rough raspy baritone, slightly slurred from drink, warm, cheeky and sarcastic, a provincial wagon driver; sometimes breathless, sometimes mumbling to himself. Polish.

| Plik | Tekst do wklejenia |
|---|---|
| `b_karczma_01.mp3` | [drunk] Ale szefie, ja wcale nie jestem pijany. To świat się trochę kiwa. |
| `b_karczma_02.mp3` | [drunk] Spokojnie. Mam oczy dookoła głowy. |
| `b_wyjazd_01.mp3` | [drunk] To jak ja mam dojechać?! |
| `b_wyjazd_02.mp3` | [drunk] Wio, koniku. Do Karoburga. Daleko nie jest. Chyba. |
| `b_koziol_01.mp3` | [drunk, mumbling] No, przynajmniej jeden z nas wie, dokąd jedzie. |
| `b_koziol_02.mp3` | [drunk, mumbling] Dobry konik. Lepszy ode mnie. Nie pije. |
| `b_koziol_03.mp3` | [drunk, mumbling] Jak ty się nazywasz? Nie pamiętam. Będziesz... Koń. |
| `b_koziol_04.mp3` | [drunk, mumbling] Ty też byś się napił, co? Nie? Abstynent jeden. |
| `b_koziol_05.mp3` | [drunk, mumbling] Prowadź, koniku. Ja tu tylko siedzę. |
| `b_koziol_06.mp3` | [drunk, mumbling] Uszy mu chodzą. Coś słyszy. Albo mnie. |
| `b_koziol_07.mp3` | [drunk, mumbling] Trzymaj się, chłopie. Ja też nie wiem, co robię. |
| `b_koziol_08.mp3` | [drunk, mumbling] Lejce. Trzymam. Mniej więcej. |
| `b_koziol_09.mp3` | [drunk, mumbling] Jakby co, to ja prowadzę. Oficjalnie. |
| `b_koziol_10.mp3` | [drunk, mumbling] Ciągnę w lewo, jedzie prosto. Demokracja. |
| `b_koziol_11.mp3` | [drunk, mumbling] Koło się kręci. Dopóki się kręci, jest dobrze. |
| `b_koziol_12.mp3` | [drunk, mumbling] Skrzypi jak moje kolano. |
| `b_koziol_13.mp3` | [drunk, mumbling] Szef mówił, żeby nie rozbić wozu. Koła całe. Na razie. |
| `b_koziol_14.mp3` | [drunk, mumbling] Buty. Lewy i prawy. Przynajmniej tyle się zgadza. |
| `b_koziol_15.mp3` | [drunk, mumbling] Dziura w podeszwie. Ale za to wentylacja. |
| `b_koziol_16.mp3` | [drunk, mumbling] Te buty widziały więcej karczm niż kościołów. |
| `b_koziol_17.mp3` | [drunk, mumbling] Jak zdejmę, to koń zemdleje. Lepiej nie. |
| `b_koziol_18.mp3` | [drunk, mumbling] Bat. Nie używam. Koń i tak wie lepiej. |
| `b_koziol_19.mp3` | [drunk, mumbling] Mógłbym strzelić z bata. Ale po co psuć koniowi humor. |
| `b_koziol_20.mp3` | [drunk, mumbling] Latarnia. Jeszcze za jasno na latarnię. |
| `b_koziol_21.mp3` | [drunk, mumbling] Na noc się przyda. Oby nie była potrzebna. |
| `b_koziol_22.mp3` | [drunk, mumbling] Świeci. Dobrze. Niech świeci. |
| `b_koziol_23.mp3` | [drunk, mumbling] Bez niej to bym nawet konia nie widział. |
| `b_koziol_24.mp3` | [drunk, mumbling] Ciepła. Jedyna ciepła rzecz w tym lesie. |
| `b_koziol_25.mp3` | [drunk, mumbling] Zgasła. Potrzebuję ognia. Pochodnia by się przydała. |
| `b_koziol_26.mp3` | [drunk, mumbling] Pali się. Nie gaśnij mi więcej, słyszysz? |
| `b_koziol_27.mp3` | [drunk, mumbling] Nie. Nie teraz. Po robocie. |
| `b_koziol_28.mp3` | [drunk, mumbling] Powiedziałem: nie. ...No dobra. Łyczek. Dla zdrowia. |
| `b_koziol_29.mp3` | [drunk, mumbling] Ostatni. Słowo woźnicy. |
| `b_koziol_30.mp3` | [drunk, mumbling] Co...? Gdzie... A, butelka. Pusta. Słowo woźnicy jest nic niewarte. Każdy to wie. |
| `b_koziol_31.mp3` | [drunk, mumbling] Pusta. Kto wypił?! ...A, ja. |
| `b_koziol_32.mp3` | [drunk, mumbling] Pusta jak mój łeb. I jak moja sakiewka. |
| `b_koziol_33.mp3` | [drunk, mumbling] Wącham. Samo wąchanie też się liczy. |
| `b_koziol_34.mp3` | [drunk, mumbling] No. Od razu raźniej. Trochę. |
| `b_droga_01.mp3` | [drunk, amused] Karoburg, dwanaście mil. Dwanaście! Do rana będę. |
| `b_droga_02.mp3` | [drunk, amused] Kapliczka Sigmara. Sigmarze, chroń pijaków i woźniców. Zwłaszcza tych, co są jednym i drugim. |
| `b_droga_03.mp3` | [drunk, amused] Wisielec w klatce. No, ten już nie dojedzie. |
| `b_droga_04.mp3` | [drunk, amused] Ciekawe, co zrobił. Może też zasnął na wozie. |
| `b_droga_05.mp3` | [drunk, amused] Ktoś tu się rozbił. Szef by się ucieszył. Znaczy – nie ucieszył. |
| `b_droga_06.mp3` | [drunk, amused] Wóz w rowie. Woźnicy nie widać. To dobrze. Chyba. |
| `b_droga_07.mp3` | [drunk, amused] Padły jeleń. Coś go zjadło. Do połowy. Najlepszą połowę. |
| `b_droga_08.mp3` | [drunk, amused] Kruki mają kolację. Ja nie miałem. |
| `b_droga_09.mp3` | [drunk, amused] Totem zwierzoludzi... Rogate łby. To już nie jest dobry las. |
| `b_droga_10.mp3` | [drunk, amused] Nie patrz na to, Borubar. Nie patrz. ...Za późno. |
| `b_droga_11.mp3` | [drunk, amused] Sowa. Patrzy. Wszystko dziś na mnie patrzy. |
| `b_droga_12.mp3` | [drunk, amused] Hu-hu. Też cię lubię. |
| `b_droga_13.mp3` | [drunk, amused] Karoburg... dwanaście mil? Przecież mijałem już ten kamień... Albo to inny kamień. Wszystkie kamienie wyglądają tak samo. |
| `b_podroz_01.mp3` | [tired] Las. Dużo lasu. Coraz więcej lasu. |
| `b_podroz_02.mp3` | [tired] Ciemno się robi. Trzeba zapalić latarnię. |
| `b_podroz_03.mp3` | [tired] Dobra, sam zapalę. Jak zawsze wszystko sam. |
| `b_podroz_04.mp3` | [tired] Kto tam puka? W lesie? Dzięcioł. Na pewno dzięcioł. Nocny dzięcioł. |
| `b_podroz_05.mp3` | [tired] Co...? Ktoś coś mówił? ...Koniu, to ty? |
| `b_podroz_06.mp3` | [tired] Ktoś mnie woła? Tu? Zdawało mi się. Za dużo piwa. Albo za mało. |
| `b_podroz_07.mp3` | [tired] Dobra... nikt nie woła. Nikt nie puka. Wszystko w porządku. |
| `b_podroz_08.mp3` | [tired] Co to... Widziałeś to, koniku? Nie widziałeś. Ja też nie. |
| `b_ladunek_01.mp3` | [mumbling] Ciekawe, czy coś tu jest warte więcej niż moja dniówka. |
| `b_ladunek_02.mp3` | [mumbling] Skrzynia. Zabita na głucho. Jak mój łeb. |
| `b_ladunek_03.mp3` | [mumbling] Coś grzechocze. Pewnie gwoździe. Albo czyjeś zęby. |
| `b_ladunek_04.mp3` | [mumbling] Ostrożnie, kruche – pisze. Jak moje zdrowie. |
| `b_ladunek_05.mp3` | [mumbling] Gdybym tylko wiedział, co tam jest... |
| `b_ladunek_06.mp3` | [mumbling] Beczka. Pusta brzmi inaczej. Ta nie brzmi pusto. |
| `b_ladunek_07.mp3` | [mumbling] Pachnie jak piwo z Altdorfu. Albo jak smoła. Jedno i drugie dobrze pali. |
| `b_ladunek_08.mp3` | [mumbling] Jak się nią dobrze zakręci, to może coś się poleje. |
| `b_ladunek_09.mp3` | [mumbling] Worek z czymś miękkim. Mam nadzieję, że z mąką. |
| `b_ladunek_10.mp3` | [mumbling] Ziemniaki? Rzepa? Czyjaś teściowa? |
| `b_ladunek_11.mp3` | [mumbling] Worek jak worek. Gdyby nie ta plama, nic bym nie mówił. |
| `b_obcy_01.mp3` | [nervously] Trumna. Ja wiozłem trumnę? W liście przewozowym nic nie było o trumnie. |
| `b_obcy_02.mp3` | [nervously] Nie stukaj. Proszę cię, tylko nie stukaj. |
| `b_obcy_03.mp3` | [nervously] Na skrzyni ktoś wypisał moje imię. Ładnym charakterem pisma. Ja tak ładnie nie piszę. |
| `b_obcy_04.mp3` | [nervously] BORUBAR. Jak na nagrobku. Dzięki, bardzo pocieszające. |
| `b_obcy_05.mp3` | [nervously] Dzwon. Z kapliczki? Kto kradnie dzwony? |
| `b_obcy_06.mp3` | [nervously] Nie ruszam. Jeszcze zadzwoni i ktoś przyjdzie. |
| `b_obcy_07.mp3` | [nervously] Buty. Dużo butów. Wszystkie lewe. |
| `b_obcy_08.mp3` | [nervously] Ciekawe, gdzie są właściciele. Nie, wcale nie ciekawe. |
| `b_obcy_09.mp3` | [nervously] Kołyska. Pusta. I niech tak zostanie. |
| `b_obcy_10.mp3` | [nervously] Kto wiezie kołyskę przez las w nocy? No, oprócz mnie. |
| `b_obcy_11.mp3` | [nervously] Lustro pod szmatą. Nie będę patrzył. Wiem, jak wyglądam. |
| `b_obcy_12.mp3` | [nervously] Coś się w nim ruszyło. To ja. To na pewno ja. |
| `b_obcy_13.mp3` | [nervously] Martwy kruk w klatce. Też pewnie wiózł coś do Karoburga. |
| `b_obcy_14.mp3` | [nervously] Patrzy na mnie. Martwy, a patrzy. |
| `b_obcy_15.mp3` | [nervously] Coś drapie od środka. Ja nic nie słyszałem. Nic. |
| `b_obcy_16.mp3` | [nervously] Szef mówił: nie otwierać towaru. Pierwszy raz się z nim zgadzam. |
| `b_obcy_17.mp3` | [nervously] Skrzynia na łańcuchach. Coś tu ktoś bardzo chciał zamknąć. |
| `b_obcy_18.mp3` | [nervously] Łańcuch zimny jak lód. W środku chyba też. |
| `b_sen_01.mp3` | [startled] Hę?! Nie śpię! Nie śpię... |
| `b_sen_02.mp3` | [startled] Co? Kto? A, to ja. |
| `b_sen_03.mp3` | [startled] Spokojnie, koniku. Ja tylko... sprawdzałem powieki. |
| `b_sen_04.mp3` | [startled] Ojej. Mało brakowało. |
| `b_sen_05.mp3` | [startled] Nie spać, Borubar. Nie spać, cholera. |
| `b_sen_06.mp3` | [startled] Kurwa, przysnąłem. Nikt nie widział. Nikt. |
| `b_sen_07.mp3` | [startled] Hę?! Gdzie... A, droga. Jest droga. Dobrze. |
| `b_sen_08.mp3` | [startled] Ja tylko mrugnąłem! Trochę dłużej. |
| `b_sen_09.mp3` | [startled] Koniu, czemu mnie nie obudziłeś?! |
| `b_sen_10.mp3` | [startled] Psia mać... Szef by mnie zabił. Jakby wiedział. |
| `b_mgla_01.mp3` | [confused] Co jest, do cholery...? |
| `b_mgla_02.mp3` | [confused] Przecież jeszcze przed chwilą było jasno... |
| `b_mgla_03.mp3` | [confused] Gdzie droga? Była tu droga. Drogi tak po prostu nie znikają. |
| `b_mgla_04.mp3` | [confused] Spokojnie, koniku, spokojnie... Dobra. Jedziemy. Powoli. Byle przed siebie. |
| `b_mgla_05.mp3` | [confused] Słyszysz? Nic nie słyszysz. Szczęściarz. |
| `b_mgla_06.mp3` | [confused] Kurwa! W coś przywaliłem! |
| `b_mgla_07.mp3` | [confused] Prrr! Stój! ...Stoimy. |
| `b_mgla_08.mp3` | [confused] Coś walnęło z tyłu. Trzeba zejść i zobaczyć. Szef mnie zabije, jak to tylne koło. |
| `b_anomalia_01.mp3` | [nervously] Nie... nie tędy. Bez wozu to ja tu zginę. |
| `b_anomalia_02.mp3` | [nervously] Koło całe. Ale co to za kłaki...? Wygląda jak włosy. Długie. Czarne. |
| `b_anomalia_03.mp3` | [nervously] I te rysy na desce... Jakby pazurami. Nie, nie, nie. Wracam na kozioł i spadam stąd. |
| `b_anomalia_04.mp3` | [nervously] Hm. Ten wóz był chyba krótszy. |
| `b_anomalia_05.mp3` | [nervously] Dwadzieścia metrów wozu. Kto to, kurwa, zamawiał? |
| `b_anomalia_06.mp3` | [nervously] Ile to ma kół?! Tego nie było w liście przewozowym. |
| `b_anomalia_07.mp3` | [nervously, hesitant] ...No nie. To już chyba przesada. |
| `b_anomalia_08.mp3` | [nervously] Nie ma konia. Nie ma dyszla. Nie ma drogi. |
| `b_anomalia_09.mp3` | [nervously] Ale za to jest mgła. Fantastycznie. |
| `b_anomalia_10.mp3` | [nervously] Szef mówił, żeby nie zgubić wozu. Technicznie rzecz biorąc... jeszcze go mam. |
| `b_przetrwanie_01.mp3` | [scared, quietly] Jeszcze się pali. Zapasowe są w skrzynce. Oszczędzaj, Borubar. |
| `b_przetrwanie_02.mp3` | [scared, quietly] Pusto. Ostatnią spaliłem. Dobrze mi tak. |
| `b_przetrwanie_03.mp3` | [scared, quietly] Nowa pochodnia. Ta musi wystarczyć. |
| `b_przetrwanie_04.mp3` | [scared, quietly] Koń nie mógł daleko odejść. Konie tak nie znikają. Ludzie tak... znikają. Konie nie. |
| `b_przetrwanie_05.mp3` | [scared, quietly] Ślady kopyt. Prowadzą w las. No oczywiście, że w las. |
| `b_przetrwanie_06.mp3` | [scared, quietly] Koniu! Ty draniu! Chodź tu. Nie bój się. Ja się boję za nas dwóch. |
| `b_przetrwanie_07.mp3` | [scared, quietly] Dobra. Wracamy. Gdzie był wóz? Tam. Chyba tam. Na pewno tam. |
| `b_przetrwanie_08.mp3` | [scared, quietly] O, dyszel wrócił. Nie pytam. Nie chcę wiedzieć. |
| `b_przetrwanie_09.mp3` | [shouting] Jest! Zaprzęgnięty! Na kozioł, Borubar! JUŻ! |
| `b_glosy_01.mp3` | [scared] Jak ktoś mnie teraz woła, to niech podejdzie. Ja już nie mam siły. |
| `b_glosy_02.mp3` | [scared] Nie idę. Nie idę. Znam takie bajki. Wszystkie źle się kończą. |
| `b_glosy_03.mp3` | [scared] Szef? Tutaj? Szef nie wychodzi z kantoru nawet po wypłatę. |
| `b_glosy_04.mp3` | [scared] Dziecko w lesie, w nocy. Nie. Po prostu nie. |
| `b_glosy_05.mp3` | [scared] Wołaj sobie. Ja stoję przy wozie. |
| `b_glosy_06.mp3` | [scared] Coś tam stoi. Między drzewami. Nie patrz. Patrz. Nie patrz! |
| `b_glosy_07.mp3` | [scared] Było bliżej. Przysięgam, że było bliżej. |
| `b_glosy_08.mp3` | [scared] To tylko drzewo. Drzewa nie mają oczu. Prawda? |
| `b_glosy_09.mp3` | [scared] Czarne oczy. Czemu one są takie czarne? |
| `b_glosy_10.mp3` | [scared] Słyszysz? Dzwoneczki od uprzęży! To on! Gdzieś tam... |
| `b_glosy_11.mp3` | [scared] Nie! Zgasła! Krzesiwo, gdzie krzesiwo... |
| `b_glosy_12.mp3` | [scared] Latarnia... zgasła. Sama. Latarnie same nie gasną. |
| `b_glosy_13.mp3` | [scared, hesitant] ...O kurwa. |
| `b_glosy_14.mp3` | [shouting] Precz! PRECZ! ...Poszło. Na razie poszło. |
| `b_glosy_15.mp3` | [scared] Wynoś się! Ogień! Masz ogień! |
| `b_glosy_16.mp3` | [shouting] Nie dziś! NIE DZIŚ! |
| `b_glosy_17.mp3` | [scared] A masz! I jeszcze raz! |
| `b_glosy_18.mp3` | [scared] Gdzie... Przecież tu stał. Stał tu koń! |
| `b_glosy_19.mp3` | [shouting] Coś... coś biegnie! ZA MNĄ! |
| `b_glosy_20.mp3` | [scared] Po ciemku śladów nie zobaczę. Ogień. Najpierw ogień. |
| `b_glosy_21.mp3` | [scared] Dzwoneczki... Tam! Z tamtej strony. Za śladami. |
| `b_glosy_22.mp3` | [scared] Zgubiłem ślady. Wróć do wozu, Borubar. Ślady zaczynają się przed dyszlem. |
| `b_poscig_01.mp3` | [shouting] Wio! WIO! |
| `b_poscig_02.mp3` | [shouting] Dawaj, koniku! Dawaj! |
| `b_poscig_03.mp3` | [shouting] Szybciej, do cholery! |
| `b_poscig_04.mp3` | [shouting] WIO! Gnaj, koniu! GNAJ! |
| `b_poscig_05.mp3` | [shouting] Jest droga! Skąd tu droga? Nieważne! Jedziemy! |
| `b_poscig_06.mp3` | [shouting] Z PRAWEJ! Z prawej idzie! |
| `b_poscig_07.mp3` | [shouting] Po prawej! Biegnie! |
| `b_poscig_08.mp3` | [shouting] Z LEWEJ! Z lewej! |
| `b_poscig_09.mp3` | [shouting] Lewa strona! Szybkie jest! |
| `b_poscig_10.mp3` | [shouting] Ognia chcesz?! MASZ OGNIA! |
| `b_poscig_11.mp3` | [shouting] Precz od mojego wozu! |
| `b_poscig_12.mp3` | [shouting] Nie dziś, bydlaku! Nie dziś! |
| `b_poscig_13.mp3` | [shouting] Jeszcze raz! No chodź! ...Nie, nie chodź. |
| `b_poscig_14.mp3` | [shouting] Zostaje... zostaje w lesie. Nie wychodzi. Ha! NIE WYCHODZI! |
| `b_final_01.mp3` | [exhausted] Borubar. Transport. Towar do Karoburga. |
| `b_final_02.mp3` | [exhausted] No... ja jeździłem. Chyba. |
| `b_final_03.mp3` | [exhausted] Kurwa, ja już nigdy nie pojadę nocą przez ten las. |
| `b_final_04.mp3` | [exhausted, hesitant] ...Co znowu? |

## Borubar (myśli) (5)

**Opis głosu (Voice Design):** Ten sam głos co Borubar – nagraj jego głosem, szeptem, blisko mikrofonu.

| Plik | Tekst do wklejenia |
|---|---|
| `mysl_podroz_01.mp3` | [whispers] Oczy mi się kleją... Muszę się czymś zająć. |
| `mysl_podroz_02.mp3` | [whispers] Tylko... na chwilkę... zamknę oczy... |
| `mysl_anomalia_01.mp3` | [whispers] Tył wozu. Tylne koło. |
| `mysl_przetrwanie_01.mp3` | [whispers] Potrzebuję światła. Pochodnia była przy koźle. Po lewej. |
| `mysl_przetrwanie_02.mp3` | [whispers] Wóz to jedyne pewne miejsce. Nie odchodź za daleko. I nie gaś ognia. |

## Szef (6)

**Opis głosu (Voice Design):** Thin older man in his sixties, dry, slightly nasal and irritated voice, fast clipped delivery, a strict transport-company boss who is fed up with his drunk driver. Polish.

| Plik | Tekst do wklejenia |
|---|---|
| `szef_karczma_01.mp3` | [annoyed] Borubar! Ty chyba sobie jaja robisz! W takim stanie chcesz jechać do Karoburga?! |
| `szef_karczma_02.mp3` | [annoyed] Masz przewieźć ten towar przez las. Nie zgubić drogi, nie rozbić wozu i przede wszystkim nie zasnąć! |
| `szef_karczma_03.mp3` | [annoyed] To może przynajmniej jedne miej otwarte! |
| `szef_karczma_04.mp3` | [annoyed] Ech... Sigmarze, miej nas w opiece. |
| `szef_wyjazd_01.mp3` | [shouting] I NIE PIJ JUŻ PO DRODZE! |
| `szef_podroz_01.mp3` | [distant, echoing] ...i przede wszystkim nie zasnąć... |

## Strażnik (3)

**Opis głosu (Voice Design):** City gate guard in his forties, firm gruff commanding baritone, sleepy at dawn and suspicious. Polish.

| Plik | Tekst do wklejenia |
|---|---|
| `straz_final_01.mp3` | [stern] Stój! Kto jedzie o takiej porze?! |
| `straz_final_02.mp3` | [stern] Przez las? Nocą? Nikt nie jeździ nocą przez ten las, człowieku. |
| `straz_final_03.mp3` | [stern] Blady jesteś jak trup. I czemu ten koń tak się trzęsie? |

## Głos z mgły (6)

**Opis głosu (Voice Design):** Hollow, distant, unnatural voice calling through thick fog at night; breathy and drawn out, almost human but slightly wrong. Polish.

| Plik | Tekst do wklejenia |
|---|---|
| `glos_podroz_01.mp3` | [distant, calling] Boruuubaaar... |
| `glos_glosy_01.mp3` | [distant, calling] Boruuubaaar...! |
| `glos_glosy_02.mp3` | [distant, calling] Borubar! Tutaj! Zostaw ten wóz, idioto! |
| `glos_glosy_03.mp3` | _EFEKT DŹWIĘKOWY (Sound Effects): Child sobbing and crying far away in a foggy night forest, faint and echoing_ |
| `glos_glosy_04.mp3` | [distant, calling] Pomocy...! |
| `glos_glosy_05.mp3` | _EFEKT DŹWIĘKOWY (Sound Effects): A single small bell ringing far away in a foggy night forest, faint echo_ |
