# Lernpfad-Inhalte

Die Inhalte des Lernpfads (Merkteil Mathe Klasse 11 plus Formeldokument) stehen in `werkzeuge/inhalte/`:

| Datei | Abschnitt | Einheiten |
|---|---|---|
| `analysis.js` | Analysis | Funktionsklassen, Kurvenscharen, Grenzwerte und Stetigkeit, Ableitung, Tangente/Normale/Winkel, Kurvendiskussion, Rekonstruktion und Optimierung |
| `integral.js` | Integralrechnung | Integral und Hauptsatz, Flächen, Bestände, Rotationskörper und Bogenlänge |
| `geometrie.js` | Analytische Geometrie | Raum und Vektoren, Geraden und Lagebeziehungen, Lineare Abhängigkeit (mit Ausblick Ebenen) |
| `stochastik.js` | Stochastik | Zufallsgrößen, Kombinatorik und Bernoulli, Binomialverteilung, Ausblick Normalverteilung und Testen |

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

## Korrekturlesen

`werkzeuge/vorschau.html` (über einen lokalen Webserver öffnen, z. B. `python3 -m http.server` im Repo) zeigt alle Karten und Aufgaben mit Lösung untereinander.
