# Mathe-Shorts

Kurze Erklärvideos (9:16, 30 bis 60 s). Das Bild rendert der Browser live aus einem JSON-Skript
(`js/shorts-player.js`), der Ton ist eine fertig gemischte MP3. In der App: `#shorts` und `#short-<id>`,
außerdem oben in der Videoliste jeder Lernpfad-Einheit und als Karte im Feed (Beitrag `v:<id>`).
XP: 10 pro Short, einmal, ab 80 % wirklich gelaufener Sekunden (`supabase/13-shorts-teilen.sql`).

## Neues Short

1. Skript anlegen: `werkzeuge/shorts/skripte/<id>.json` (Vorlage: eines der vorhandenen).
2. Ton bauen, schreibt `shorts/<id>.mp3`, `shorts/<id>.json` und `js/shorts-daten.js`:

       python3 werkzeuge/shorts/ton.py werkzeuge/shorts/skripte/<id>.json --material <materialordner>

   Der Materialordner enthält `musik/` (mit `katalog.json`), `sfx/` und `stimmen/de_DE-thorsten-high.onnx`.
   Er liegt nicht im Repo, weil er rund 120 MB groß ist (Projektdateien: `shorts/`).
3. Datenbank nachziehen: `node werkzeuge/erfolge-sql.js` schreibt die Liste der Shorts in
   `supabase/13-shorts-teilen.sql`. Das Skript danach in Supabase erneut ausführen, sonst gibt es für das neue Short keine XP.
4. Ansehen: `werkzeuge/shorts/player.html?ids=<id>,<id2>` über einen lokalen Server,
   oder alles in eine Datei packen: `node werkzeuge/shorts/vorschau.mjs vorschau.html --libs <node_modules>`.
5. Optional als MP4: `node werkzeuge/shorts/aufnehmen.cjs vorschau.html mp4/`.

Voraussetzungen: `pip install piper-tts`, ffmpeg, für Vorschau und MP4 Node mit Playwright sowie
`npm i katex@0.16.11 @fontsource/outfit@5.1.0`.

## Skript

- Kopf: `id`, `nr` (Reihenfolge), `titel`, `thema` (analysis, integral, geometrie, stochastik), `einheit` (ID aus dem Lernpfad), `kicker`
- `stimme` (optional): `modell`, `tempo` (Standard 1,1), `vorlauf`, `pause`, `abspann`
- `musik`: `datei` aus `musik/`, `ab` (Startsekunde im Track), `lautstaerke_db` (Standard -12, die Musik wird unter der Stimme zusätzlich leiser)
- `graph` (optional): `funktionen` (JS-Ausdrücke in x, Math ist eingebunden), `bereich` {x, y}, `achsen`, `nur_x_achse`, `x_beschriftung`, `schritt`
- `szenen`: je `sprecher`, `titel`, `markiert` (Wort mit Textmarker), `buehne`, `sfx` [{datei, bei, db}]

Zeitangaben (`ab`, `bei`, `von`, `bis`, `zeilen_ab`, `formel_ab`, `unter_ab`) sind Sekunden ab Szenenstart
oder ein Wort aus dem Sprechertext, z. B. `"Tangente"` oder `"Tangente#2"` für das zweite Vorkommen.

### Bühnen

- `formel`: `tex`, `unter`, `unter_markiert`, `unter_ab`
- `rechnung`: `zeilen` (TeX), `zeilen_ab`, `markiert_zeile`
- `liste`: `punkte` [{text | tex, markiert, ab}]
- `merksatz`: `tex`, `unter`
- `graph`: `formel`, `formel_ab`, `bereich`, `objekte`

### Graph-Objekte

Bleibt ein Objekt von einer Graph-Szene zur nächsten gleich (oder hat dieselbe `id`), steht es einfach weiter da.
Neue Objekte blenden ein, weggefallene blenden aus. Jedes Objekt kennt `ab` und `farbe`
(tinte, leise, blau, minze, koralle, sand, marker).

- `kurve`: `f`, `von`, `bis`, `zeichnen`, `label`, `label_x`, `label_dx`, `label_dy`, `label_ausrichtung`, `gestrichelt`, `breite`
- `punkt`: `x`, `y` oder `f`, `name`, `seite` (links, rechts, oben, unten)
- `lot`: `x`, `f`
- `gerade`: `m` und `b`, oder `durch`, oder `senkrecht`; `gestrichelt`, `marker`, `label`, `label_x`
- `tangente`: `f`, `x0`, `von`, `bis`, `marker` (Standard an)
- `sekante`: `f`, `x0`, `h` (Zahl oder [von, bis], animiert zwischen `von` und `bis`), `q_name`, `h_klammer`
- `chip`: `text` (`{m}` und `{h}` kommen aus der Sekante), `ecke`, `farbe` (marker = gelb gefüllt)
- `flaeche`: `f`, `g` (sonst x-Achse), `a`, `b`, `vorzeichen` (grün oben, rot unten), `wachsen`, `deckkraft`
- `streifen`: `f`, `a`, `b`, `n` (Zahl oder [von, bis]), `art` (mitte, links), `zaehler`
- `vektor`: `von`, `nach`, `name`, `zeichnen`, `seite`
- `winkel`: `bei`, `a`, `b`, `rechter`, `text`
- `text`: `x`, `y`, `text`, `groesse`
- `kante` und `knoten` für Baumdiagramme (mit `achsen: false`), `kante` kann `marker` und `text`

## Material und Lizenzen

Alles CC0 1.0, also ohne Namensnennung frei nutzbar.

- Stimme: Piper `de_DE-thorsten-high` (Thorsten Müller)
- Musik: HoliznaCC0 und Kevin MacLeod (FreePD), aus github.com/SoundSafari/CC0-1.0-Music, Liste in `musik/katalog.json`
- Effekte: Kenney Interface Sounds (github.com/Calinou/kenney-interface-sounds) und SoundKit von Soundza (github.com/soundza/soundkit, Dateien `sk-*`)
