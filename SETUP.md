# Backend einrichten (Supabase)

Dauer: etwa 15 Minuten. Du brauchst nur einen Browser.

## 1. Projekt anlegen
1. Auf https://supabase.com mit GitHub anmelden und **New project** wählen (Free-Plan reicht).
2. Name z. B. `mathe-vorabi`, Region **Frankfurt (eu-central-1)**, ein Datenbank-Passwort vergeben und gut aufheben.

## 2. Datenbank-Skript ausführen
1. Links **SQL Editor** öffnen, dann **New query**.
2. Den kompletten Inhalt von `supabase/schema.sql` einfügen und **Run** drücken. Es muss „Success“ erscheinen.
   Danach genauso `supabase/lernpfad.sql` ausführen (Lernpfad: welche Lektion jemand geschafft hat). Ohne diesen Schritt speichert der Lernpfad nur auf dem jeweiligen Gerät und Lektionen geben online keine XP.
   Danach `supabase/03-xp-sperre.sql` ausführen: XP gibt es pro Lektion im Lernpfad nur einmal in 7 Tagen. Wiederholen geht weiter, zählt für den Streak, bringt aber keine XP.

## 2b. Nachrichten, Profilbilder und Streaks
1. Wieder **SQL Editor > New query**.
2. Den kompletten Inhalt von `supabase/02-sozial.sql` einfügen und **Run** drücken. Es muss „Success“ erscheinen.
   Das Skript legt die Tabellen `nachrichten` und `lerntage` an, ergänzt `profile` um Streak und Profilbild
   und richtet den Speicher `profilbilder` ein. Es löscht nichts und darf mehrfach laufen.

## 2c. Quizduell mit Elo
1. Wieder **SQL Editor > New query**.
2. Den kompletten Inhalt von `supabase/03-duell.sql` einfügen und **Run** drücken. Es muss „Success“ erscheinen.
   Das Skript ergänzt `profile` um Elo (Start 1000) und Duell-Bilanz, legt die Tabelle `duelle` an
   und richtet die Funktionen für Herausfordern, Spielen, Aufgeben und Auswerten ein. Es löscht nichts und darf mehrfach laufen.
3. Prüfen: Links **Table Editor** öffnen. Dort muss jetzt die Tabelle **duelle** stehen, und in **profile** gibt es die Spalte **elo**.

## 2d. Kurs-Boss, Ligen und Feed
1. Wieder **SQL Editor > New query**.
2. Den kompletten Inhalt von `supabase/04-boss-liga.sql` einfügen und **Run** drücken. Es muss „Success“ erscheinen.
   Das Skript legt die Tabellen für Feed-Antworten, Scrollzeit, Boss-Siege und Ligen an. Es löscht nichts und darf mehrfach laufen.
3. Vorabi-Datum eintragen (dann kommt in dieser Woche der Endboss, und das Hauptmenü zählt die Tage herunter):
   ```sql
   update public.kurs_einstellungen set vorabi_datum = '2027-03-15';
   ```
   Das Datum durch euren Termin ersetzen. Ohne Datum gibt es keinen Endboss und keinen Countdown.
4. Prüfen: Im **Table Editor** gibt es jetzt **kurs_einstellungen**, **feed_antworten** und **liga_stand**.

## 2e. Likes und Kommentare im Feed
1. Wieder **SQL Editor > New query**.
2. Den kompletten Inhalt von `supabase/05-feed-sozial.sql` einfügen und **Run** drücken. Es muss „Success“ erscheinen.
   Das Skript legt die Tabellen `feed_likes` und `feed_kommentare` an. Es löscht nichts und darf mehrfach laufen.

## 2f. Memes liken und kommentieren
1. Wieder **SQL Editor > New query**.
2. Den kompletten Inhalt von `supabase/06-memes.sql` einfügen und **Run** drücken. Es muss „Success“ erscheinen.
   Danach lassen sich auch die Memes im Feed liken und kommentieren. Es löscht nichts und darf mehrfach laufen.

## 2g. Gedankenstriche, Shop, Sammelkarten und Videos
1. Wieder **SQL Editor > New query**.
2. Den kompletten Inhalt von `supabase/08-gedankenstriche.sql` einfügen und **Run** drücken. Es muss „Success“ erscheinen.
   Das Skript legt Konto, Shop-Artikel, Sammelkarten, Tausch und die Videoliste an. Alle bekommen 50 Gedankenstriche Startguthaben. Es löscht nichts und darf mehrfach laufen.
3. Neue Videos oder Artikel: in `js/videos-daten.js` bzw. `js/shop-daten.js` eintragen, `node werkzeuge/shop-sql.js` ausführen, die Zeilen im Skript ersetzen und es erneut ausführen.

## 2h. Achievements und Badges
1. Wieder **SQL Editor > New query**.
2. Den kompletten Inhalt von `supabase/09-erfolge.sql` einfügen und **Run** drücken. Es muss „Success“ erscheinen.
   Das Skript legt den Achievement-Katalog und die drei Badge-Plätze an. Wer schon etwas geschafft hat, bekommt es beim nächsten Öffnen der App gutgeschrieben. Es darf mehrfach laufen.
3. Achievements ändern: in `js/erfolge-daten.js` bearbeiten, `node werkzeuge/erfolge-sql.js` ausführen (schreibt den Katalog ins Skript) und das Skript erneut ausführen.

## 2i. Profil, Streak-Kalender und Kurs-Aktivität
1. Wieder **SQL Editor > New query**.
2. Den kompletten Inhalt von `supabase/10-profil.sql` einfügen und **Run** drücken. Es muss „Success“ erscheinen.
   Das Skript legt den Schalter „Statistik verbergen“, die Eisflammen-Tage für den Kalender und die Kurs-Aktivität auf der Startseite an. Es löscht nichts und darf mehrfach laufen.

## 2j. Erklär-Feed, DM-Einstellungen, anonyme Fragen, App-Farbpaletten
1. Wieder **SQL Editor > New query**.
2. Den kompletten Inhalt von `supabase/11-erklaeren-dm.sql` einfügen und **Run** drücken. Es muss „Success“ erscheinen.
   Das Skript legt den Erklär-Feed mit Bewertungen, den Speicher für Sprachaufnahmen (Bucket `erklaerungen`), die DM-Einstellungen, anonyme Fragen und die sieben Farbpaletten im Shop an. Es löscht nichts und darf mehrfach laufen.

## 2k. Neue Inhalte aus Merkteil 13 und Lehrplan 11/12

1. Im Supabase-Dashboard links **SQL Editor** öffnen, **New query**.
2. Den kompletten Inhalt von `supabase/12-neue-inhalte.sql` einfügen und **Run** drücken. Es muss „Success“ erscheinen.
3. Das Skript trägt 14 neue Sammelkarten ein und schreibt den Achievement-Katalog neu (28 Einheiten). Verdiente Achievements bleiben erhalten.

## 2l. Shorts teilen
1. Wieder **SQL Editor > New query**.
2. Den kompletten Inhalt von `supabase/13-shorts-teilen.sql` einfügen und **Run** drücken.

## 2m. Fehler „DELETE requires a WHERE clause“ beheben
1. Wieder **SQL Editor > New query**.
2. Den kompletten Inhalt von `supabase/14-liga-fix.sql` einfügen und **Run** drücken. Es muss „Success“ erscheinen.
   Danach laden Profil, Liga und Statistik auch zu Wochenbeginn wieder. Das Skript löscht keine Daten und darf mehrfach laufen.

## 2n. Abi-Fitness
1. Wieder **SQL Editor > New query**.
2. Den kompletten Inhalt von `supabase/16-fitness.sql` einfügen und **Run** drücken. Es muss „Success“ erscheinen.
   Ab dann merkt sich die App jede beantwortete Aufgabe (Lernpfad, Feed, Duell) mit Thema und Format und rechnet daraus die Abi-Fitness unter `#fitness`.

## 2o. Speedrun (Ableiten/Integrieren gegen die Uhr)
1. Wieder **SQL Editor > New query**.
2. Den kompletten Inhalt von `supabase/17-speedrun.sql` einfügen und **Run** drücken. Es muss „Success“ erscheinen.
   Danach gibt es die Kurs-Bestenliste pro Modus und Zeit, und Speedruns geben XP (4 pro Aufgabe, höchstens 200 am Tag).
   Ohne das Skript läuft der Speedrun trotzdem, merkt sich den Bestwert aber nur auf dem Gerät.
   Die Aufgaben prüft `node werkzeuge/speedrun-test.js` (jede Lösung numerisch gegen die Ableitung).

## 2p. Truhen mit Kopfrechnen
1. Wieder **SQL Editor > New query**.
2. Den kompletten Inhalt von `supabase/18-truhen.sql` einfügen und **Run** drücken. Es muss „Success“ erscheinen.
   Danach gibt es Truhen für die Tagesziele und im Shop, XP-Boosts und unendliche Leben. Das Skript löscht nichts und darf mehrfach laufen.

## 2q. Speedrun-Bestenliste im Rechner
1. Wieder **SQL Editor > New query**.
2. Den kompletten Inhalt von `supabase/19-rechner-speedrun.sql` einfügen und **Run** drücken. Es muss „Success“ erscheinen.
   Danach speichert der Speedrun im Rechner (#rechner-speedrun) die Zeiten und zeigt die Kurs-Bestenliste. Ohne das Skript läuft der Rechner trotzdem, nur die Bestenliste fehlt.

## 2r. Fehlerkiste
1. Wieder **SQL Editor > New query**.
2. Den kompletten Inhalt von `supabase/20-fehlerkiste.sql` einfügen und **Run** drücken. Es muss „Success“ erscheinen.
   Danach kommen falsch gelöste Aufgaben aus Lernpfad, Feed und Duellen nach 1, 3 und 7 Tagen wieder (#fehlerkiste), auf allen Geräten und mit XP
   (5 pro richtiger Aufgabe, für höchstens 20 Aufgaben am Tag). Ohne das Skript bleibt die Kiste auf dem Gerät und gibt keine XP.

## 2s. Probeabitur
1. Wieder **SQL Editor > New query**.
2. Den kompletten Inhalt von `supabase/21-probeabi.sql` einfügen und **Run** drücken. Es muss „Success“ erscheinen.
   Danach gibt das Probeabitur (#probeabi) XP (3 pro BE, dieselbe Prüfung einmal in 7 Tagen), das Achievement „Generalprobe“ und die freiwillige Kurs-Bestenliste.
   Ohne das Skript läuft die Prüfung trotzdem, mit Korrektur und Notenpunkten, aber ohne XP und Bestenliste.
   Die Aufgaben prüft `node werkzeuge/probeabi-test.js` (rechnet jedes Ergebnis unabhängig nach).

## 3. Kursliste füllen
1. Links **Table Editor**, dann Tabelle **kurs_mitglieder**.
2. Mit **Insert row** jede E-Mail-Adresse aus dem Kurs eintragen, **klein geschrieben**, deine eigene auch.
   Nur diese Adressen können ein Konto anlegen.

## 4. Anmeldung einstellen
1. **Authentication > Sign In / Providers**: **Email** muss an sein.
2. Dort **Confirm email** ausschalten. Der kostenlose Mailversand von Supabase schickt nur an Projektmitglieder
   (höchstens 2 Mails pro Stunde), deshalb läuft der Login ohne Bestätigungsmail.
3. **Allow new users to sign up** bleibt an. Die Kursliste aus Schritt 3 blockt alle anderen Adressen.

## 5. Schlüssel in die App eintragen
1. **Project Settings > API Keys**: den **Publishable key** (`sb_publishable_...`) kopieren.
   Die Projekt-URL (`https://<id>.supabase.co`) steht unter **Project Settings > Data API** bzw. auf der Startseite des Projekts.
2. In `js/config.js` beides eintragen:
   ```js
   window.MATHE_CONFIG = {
     supabaseUrl: "https://<id>.supabase.co",
     supabaseKey: "sb_publishable_..."
   };
   ```
   Der Publishable key ist öffentlich und darf in den Code. Den **Secret key** bzw. `service_role` niemals eintragen oder weitergeben.

## 6. Online stellen (GitHub Pages)
1. Neues Repository anlegen und alle Dateien hochladen (`index.html`, `css/`, `js/`).
2. **Settings > Pages**: Source „Deploy from a branch“, Branch `main`, Ordner `/ (root)`.
3. Nach ein bis zwei Minuten läuft die Seite unter `https://<dein-name>.github.io/<repo>/`.

## Gut zu wissen
- XP gibt es nur über die Datenbankfunktion `runde_abschliessen`. Sie prüft: höchstens 5 Aufgaben pro Runde,
  10 bis 15 XP pro richtiger Antwort, höchstens eine Runde alle 20 Sekunden. XP direkt ändern geht nicht.
  Wer sehr entschlossen ist, kann trotzdem „richtige“ Runden vortäuschen, weil die Lösungen im Browser liegen.
- Passwort vergessen: In **Authentication > Users** den Nutzer auswählen und ein neues Passwort setzen
  oder das Konto löschen, damit er sich neu registriert.
- Jemanden entfernen: E-Mail aus `kurs_mitglieder` löschen und das Konto unter **Authentication > Users** löschen.
- Streak: Jeder Tag (deutsche Zeit) mit mindestens einer gespeicherten Runde zählt. Das zählt die Datenbank
  selbst per Trigger, man kann den Streak also nicht von Hand hochsetzen.
- Nachrichten sieht nur, wer sie geschickt oder bekommen hat. Höchstens 20 Nachrichten pro Minute und Person.
- Profilbilder werden im Browser auf 256 × 256 Pixel verkleinert (das entfernt auch Fotodaten wie den Ort)
  und liegen unter einer zufälligen, öffentlichen Adresse im Speicher `profilbilder`.
- Duelle: 4 Runden à 3 Fragen, abwechselnd. Elo-Faktor 40 in den ersten 10 Duellen, danach 20.
  Jede richtige Duellfrage gibt 5 XP, ein Sieg 20 XP, ein Unentschieden 10 XP. Wer 3 Tage nicht zieht,
  kann vom Gegner den Sieg abgefordert bekommen. Lehnt jemand ab, bevor er gespielt hat, zählt das Duell nicht.
- Ohne Einträge in `js/config.js` läuft die App wie bisher im lokalen Modus.
- Kurs-Boss: Jede richtige Aufgabe (Lernpfad, Themen-Runde, Duell, Feed) macht 1 Schaden. Lebenspunkte = 40 pro Kursmitglied,
  in der Vorabi-Woche doppelt. Fällt der Boss bis Sonntag, bekommen alle mit mindestens einem Treffer 50 XP.
  Beides lässt sich in `kurs_einstellungen` ändern (`boss_lp_pro_person`, `boss_belohnung`).
- Ligen: Bronze, Silber, Gold nach Wochen-XP (Montag bis Sonntag, deutsche Zeit). Montags steigen die besten 3 einer Liga auf
  und die letzten 3 ab (bei kleinen Ligen höchstens die Hälfte). Ausgewertet wird beim ersten Öffnen nach dem Wochenwechsel.
- Feed: Jede Aufgabe gibt bei richtiger Antwort 2 XP, aber nur einmal pro Tag. Die Scrollzeit wird pro Tag gespeichert.
- Feed-Likes und -Kommentare sehen alle im Kurs. Löschen kann jede:r nur die eigenen Kommentare, höchstens 10 Kommentare pro Minute.
- Statistik (Start > Statistik): XP der letzten 7 Tage, Streak, Gesamt-XP, aktuelle Liga mit Wochen in Folge und Top-3-Plätze.
  Braucht `supabase/07-statistik.sql`. Wochen in der Liga und Top-3-Plätze zählen ab der ersten Liga-Auswertung nach dem Ausführen.
