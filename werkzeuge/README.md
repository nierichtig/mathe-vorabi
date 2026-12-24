# Lernpfad-Inhalte

Die Inhalte des Lernpfads (Merkteil Mathe Klasse 11 und 13, Formeldokument, Lehrplan Thüringen 11/12) stehen in `werkzeuge/inhalte/`. Die Abschnittsdateien hängen die Einheiten aus den `*-q.js`-Dateien (Klasse 12) an:

| Datei | Abschnitt | Einheiten |
|---|---|---|
| `analysis.js` + `analysis-q.js` | Analysis | Funktionsklassen, Kurvenscharen, Grenzwerte und Stetigkeit, Ableitung, Tangente/Normale/Winkel, Kurvendiskussion, Rekonstruktion und Optimierung; e-Funktion (Ableiten, ln, Gleichungen), Wachstum und Zerfall, Sinus und Kosinus |
| `integral.js` + `integral-q.js` | Integralrechnung | Integral und Hauptsatz, Flächen, Bestände, e-Funktion und 1/x integrieren, Rotationskörper und Bogenlänge |
| `geometrie.js` + `geometrie-q.js` | Analytische Geometrie | Raum und Vektoren, Geraden und Lagebeziehungen, Lineare Abhängigkeit; Ebenengleichungen, Lage und Winkel mit Ebenen, Abstände und Ebenenscharen (aus dem Lehrplan, noch nicht im Merkteil) |
| `stochastik.js` + `stochastik-q.js` | Stochastik | Zufallsgrößen, Kombinatorik und Bernoulli, Binomialverteilung, Normalverteilung, Sigma-Regeln und Prognoseintervalle, Konfidenzintervalle und Stichprobenumfang, Kompakt: Formeldokument und Testen |

Daraus erzeugt `node werkzeuge/bauen.js` die Datei `js/lernpfad-daten.js` (`window.LERNPFAD`), die die App lädt. Nicht von Hand in `js/lernpfad-daten.js` schreiben.

Das Skript prüft dabei: eindeutige IDs, gültiges `thema`, MC-Index, Zahlen-Lösungen, und mit KaTeX jede Formel
(`npm i katex@0.16.11` irgendwo, dann `KATEX_PFAD=/pfad/node_modules/katex node werkzeuge/bauen.js`).

## Format

- Abschnitt → `einheiten` → `lektionen`.
- Einheit: `id`, `titel`, `thema` (eine der vier XP-Themen-IDs `efunktion`, `kurvendiskussion`, `geometrie`, `stochastik`), `ziel`, `quelle` (Seiten im Merkteil), `lektionen`.
- Lektion `typ: "input"`: `karten` (`titel`, `text` mit `$...$`, optional `formel` als Display-LaTeX) und 1 bis 2 `aufgaben` zum Ausprobieren.
- Lektion `typ: "uebung"`: 5 bis 7 `aufgaben`. Lektion `typ: "test"`: letzte Lektion der Einheit, 4 bis 8 `aufgaben`.
- Aufgaben wie in `js/aufgaben.js`: `mc` (`frage`, `optionen`, `richtig` als Index, `weg`) oder `zahl` (`frage`, `loesung`, `toleranz`, `weg`). Die richtige MC-Option steht oft an erster Stelle, die App muss die Optionen also mischen.
- Lektions-IDs nicht umbenennen, der Fortschritt hängt daran.

## Probeabitur

Die Prüfungen stehen direkt in `js/probeabi-daten.js`, der Aufbau ist dort oben erklärt. Nach jeder Änderung `node werkzeuge/probeabi-test.js` laufen lassen: Es prüft die BE-Summen und rechnet jedes Ergebnis unabhängig nach. Für neue Teilaufgaben gehört dort eine Vergleichsrechnung in `SOLL`.

## Korrekturlesen

`werkzeuge/vorschau.html` (über einen lokalen Webserver öffnen, z. B. `python3 -m http.server` im Repo) zeigt alle Karten und Aufgaben mit Lösung untereinander.

Nach neuen Einheiten auch `node werkzeuge/erfolge-sql.js` ausführen (Katalog in `supabase/09` und `12`) und die Schwellen „… komplett“ in `js/erfolge-daten.js` anpassen.
