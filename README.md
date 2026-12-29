# Micul Paris

Joc 3D open-world în București, direct în browser, pe laptop și pe telefon. Singur sau cu prietenii.

**Joacă:** https://andrei1000z.github.io/micul-paris/

## Multiplayer

Scrie-ți numele în meniu, apasă „Copiază link de invitație” și trimite linkul. Cine e pe același wifi se conectează și singur, fără invitație. Până la 8 jucători. Vă vedeți personajele și mașinile, vă puteți ciocni și lovi, iar metroul are același orar pentru toți, deci puteți merge în același tren. Traficul, poliția și misiunile sunt deocamdată separate pentru fiecare.

Conexiunea e directă între browsere (WebRTC), deci jucătorii conectați își pot afla adresa IP. Jucați cu oameni pe care îi știți.

## Comenzi

| Acțiune | Tastatură | Telefon |
|---|---|---|
| Mers, condus | WASD | joystick, pedale |
| Fugă | Shift | joystick împins la maximum |
| Salt, frână de mână | Space | Sari, Mână |
| Urcă, coboară, vorbește | E | butonul care apare |
| Pumn, spart grilajul | click sau F | Pumn |
| Claxon, radio, hartă, oră, cameră | H, Q, M, T, V | butoanele din dreapta |
| Pune mașina pe roți | R | – |
| Calitatea imaginii | G | Calitate |
| Cadre pe secundă | P | – |
| Meniu, salvări | Esc | Meniu |

## Magazinele

Intri de pe trotuar în orice magazin cu ușa deschisă. E ia de pe raft produsul din fața ta, iar la casă plătești coșul. Dacă ieși fără să plătești, vânzătorul te vede, mai puțin când servește pe altcineva. Un pumn la tejghea înseamnă jaf. Fiecare firmă are program: non-stopul, amanetul, florăria, șaorma și păcănelele merg toată noaptea, restul trag grilajul. Patru pumni în grilaj îl rup și pornesc alarma. Poliția intră după tine, iar al doilea polițist păzește ușa. Marfa furată o cumpără amanetul.

## Metroul

18 stații pe două linii, cu schimb la Unirii. Cobori scările, iei bilet de la automat (E, 5 lei) sau sari poarta (Space), apoi intri în tren pe ușă. În tren te poți plimba între vagoane; în tunel, E te lasă să ațipești două stații. Controlorii urcă din când în când: fără bilet plătești 60 de lei, fugi la prima stație sau te așteaptă poliția la ieșire.

## Salvare

Trei partide, salvate singure la câteva secunde și la închiderea paginii: locul, mașina, banii, hainele, garajul, misiunea începută, covrigii, reputația și poliția de pe urme. „Mută pe alt aparat” face un cod de vreo 200 de caractere, pe care îl lipești dincolo.

## Structură

- `game.js` bucla jocului, trafic, poliție, misiuni, cameră, hartă
- `city.js` planul orașului: străzi, clădiri, monumente, copaci, coliziuni
- `stream.js` încărcarea pe bucăți de 200 m în jurul jucătorului, `ground.js` solul și distanța până la drum
- `car.js` modelul și fizica mașinii, `people.js` personaje, `sky.js` cer, `post.js` imagine, `audio.js` sunet
- `cull.js` ascunderea a ce e după clădiri, `quality.js` treptele de calitate și alegerea automată
- `lod.json` variantele ușoare ale personajelor, făcute cu `tools/lod.mjs.txt`
- `save.js` partidele și codul lor; un câmp nou se adaugă în `fresh()`, `clean()` și în `snap()`/`restore()` din `game.js`
- `materials.js` texturile și materialele pentru fațade și sol
- `interiors.js` magazinele în care intri de pe stradă: încăperi, program, grilaj, vânzători, clienți și drumurile lor (`path`). Clienții sunt trecători obișnuiți cu `p.sh` completat
- `goods.js` marfa: formele, etichetele și prețurile (`STOCK`). Un produs nou e o linie în listă
- `metro.js` metroul: orarul, șase feluri de stații, porți și bilete, trenuri, călători, controlori. Trenurile sunt o funcție de ceas (`arr`), deci toți jucătorii le văd la fel. O stație nouă se adaugă în `LINES` și în `LOOK`
- `net.js` multiplayer, `p2p.js` conexiunea directă (folosită doar pe GitHub Pages și local)
- `tools/test.py.txt` test automat: `python3 tools/test.py.txt .`, iar `tools/test2.py.txt` pentru doi jucători. Înainte de fiecare versiune joacă și robotul, `python3 tools/robot.py.txt .`: termină misiunile și conduce prin toate cartierele numai cu tastele, apoi spune unde s-a blocat

## Cum crește harta

Străzile sunt în `city.js`: `NP` are intersecțiile (est, nord, în metri comprimați), `EP` are străzile dintre ele. La pornire se face numai planul, ca listă de comenzi. Geometria se construiește în felii de câteva milisecunde când te apropii și se eliberează când pleci. Un strat nou de obiecte se adaugă cu `city.stream.layer('near', function*(bucată){…})`. Testul merge și pe o hartă sintetică de peste zece ori mai mare decât orașul inițial.

## Performanță

- Tot ce se vede are trei trepte de detaliu: clădiri și copaci (`stream.js`, `city.js`), mașini (întreagă, simplă, desenată la grămadă prin `flock` din `game.js`), oameni (plin, ușor, un singur obiect).
- `cull.js` ține minte cât de sus acoperă clădirile fiecare direcție. Un obiect nou trebuie adăugat în `cull()` din `game.js`; testul verifică să nu dispară nimic vizibil. Clădirile care pot ascunde sunt cele din `building()`; monumentele nu, fiindcă au forme neregulate.
- Calitatea automată țintește 60 de cadre: întâi reduce rezoluția, apoi coboară o treaptă, și încearcă din nou în sus când e loc.

Rulare locală: `python3 -m http.server 8000`, apoi http://localhost:8000. Nu există pas de compilare.

## Credite

- Personaje: [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), licență MIT, © 2020 Microsoft
- Texturi de asfalt, trotuar, piatră, tencuială, beton, acoperiș, iarbă și scoarță: [Poly Haven](https://polyhaven.com), CC0. Culorile sunt alese după fotografii reale din București; nicio fotografie nu e folosită în joc
- [three.js](https://threejs.org), [PeerJS](https://peerjs.com), licență MIT
- Fonturi: Barlow Condensed, Yeseva One, SIL Open Font License

Firmele și personajele din joc sunt inventate.
