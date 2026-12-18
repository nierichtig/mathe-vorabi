// Mathe-Memes für den Feed.
// Neues Meme: Bild nach bilder/memes/ legen und hier einen Eintrag ergänzen.
// id: nur a-z, 0-9 und Bindestrich (wird für Likes/Kommentare als "m:<id>" gespeichert, also nie ändern).
// abschnitt: analysis, integral, geometrie oder stochastik (bestimmt die Farbe der Karte).
window.MEMES = [
  { id: "summe-integral-porygon", datei: "summe-integral-porygon.jpg", abschnitt: "integral", thema: "Integralrechnung", titel: "Summe gegen Integral",
    alt: "Unter dem Summenzeichen ein eckiges, kantiges Pokémon, unter dem Integralzeichen dieselbe Figur in rund und glatt." },
  { id: "summe-treppe-integral-rampe", datei: "summe-treppe-integral-rampe.jpg", abschnitt: "integral", thema: "Integralrechnung", titel: "Treppe oder Rampe",
    alt: "Eine Treppe ist mit dem Summenzeichen beschriftet, die glatte Rampe daneben mit dem Integralzeichen." },
  { id: "verkettung-katze-karton", datei: "verkettung-katze-karton.jpg", abschnitt: "analysis", thema: "Verkettung", titel: "f(g(x)) ist nicht g(f(x))",
    alt: "f(x) ist ein Karton, g(x) eine Katze. f(g(x)) zeigt die Katze im Karton, g(f(x)) die Katze mit einem kleinen Karton auf dem Kopf." },
  { id: "verkettung-pizza-ananas", datei: "verkettung-pizza-ananas.jpg", abschnitt: "analysis", thema: "Verkettung", titel: "Verkettung mit Ananas",
    alt: "f(x) ist eine Pizza, g(x) eine Ananas. f(g(x)) ist eine Pizza mit Ananas, g(f(x)) eine Ananasscheibe mit kleinen Pizzastücken darauf." },
  { id: "keine-reellen-loesungen", datei: "keine-reellen-loesungen.jpg", abschnitt: "analysis", thema: "Quadratische Gleichungen", titel: "Keine reellen Lösungen?",
    alt: "Eine nach oben geöffnete Parabel, die die x-Achse nie berührt. Daneben schaut eine blaue Comicfigur traurig: No real solutions?" },
  { id: "imaginary-madrid", datei: "imaginary-madrid.jpg", abschnitt: "analysis", thema: "Zahlenbereiche", titel: "Real und imaginär",
    alt: "Links das Wappen von Real Madrid, beschriftet mit Real Madrid. Rechts dasselbe Wappen unter einer Wurzel mit Minuszeichen, beschriftet mit imaginary madrid." },
  { id: "gleichungssystem-blumen", datei: "gleichungssystem-blumen.jpg", abschnitt: "geometrie", thema: "Gleichungssysteme", titel: "Gleiches LGS, andere Laune",
    alt: "Oben links ein Gleichungssystem mit x, y und z, darunter ein mürrischer Mann. Oben rechts dasselbe Rätsel mit Blumen statt Variablen, darunter derselbe Mann strahlend." },
  { id: "mitternachtsformel-panzer", datei: "mitternachtsformel-panzer.jpg", abschnitt: "analysis", thema: "Mitternachtsformel", titel: "Mit Kanonen auf Spatzen",
    alt: "Ein Panzer auf einem Tennisplatz, beschriftet mit Me using und der Mitternachtsformel. Auf der anderen Seite steht ein Spieler, beschriftet mit x² − 1 = 0." },
  { id: "i-ate-sum-pi", datei: "i-ate-sum-pi.jpg", abschnitt: "analysis", thema: "Wortspiel", titel: "I ate some pie",
    alt: "T-Shirt mit Wurzel aus −1, 2³, Summenzeichen und π, darunter: and it was delicious!" },
  { id: "e-hoch-x-ableitung", datei: "e-hoch-x-ableitung.jpg", abschnitt: "analysis", thema: "e-Funktion", titel: "e^x übersteht jede Ableitung",
    alt: "Drei Bilder: Eine Gestalt mit der Aufschrift e hoch x, ein Feuerstrahl mit der Aufschrift d/dx, danach steht dieselbe Gestalt unversehrt im Feuer, wieder e hoch x." },
  { id: "null-hoch-null", datei: "null-hoch-null.jpg", abschnitt: "analysis", thema: "Potenzen", titel: "0⁰ = 1",
    alt: "0 hoch 1 ist 0, aber 0 hoch 0 ist 1. Darunter zeigen zwei Spider-Men aufeinander: Mathe hat auf nichts geschaut und 1 gesagt." },
  { id: "pythagoras-schatten", datei: "pythagoras-schatten.jpg", abschnitt: "geometrie", thema: "Satz des Pythagoras", titel: "a² + b² = c²",
    alt: "Ein Mann lehnt schräg an einer Wand. Wand, Boden und sein Körper bilden ein rechtwinkliges Dreieck mit den Seiten a, b und c." },
  { id: "the-floor-is-real", datei: "the-floor-is-real.jpg", abschnitt: "analysis", thema: "Zahlenbereiche", titel: "The floor is real",
    alt: "The floor is real. Darunter springt i = Wurzel aus −1 durch einen Flur, um den Buchstaben ℝ auf dem Boden auszuweichen." },
  { id: "drake-mengenklammern", datei: "drake-mengenklammern.jpg", abschnitt: "stochastik", thema: "Ergebnismengen", titel: "Mengenklammern mit Stil",
    alt: "Drake lehnt saubere geschweifte Klammern ab und zeigt zufrieden auf zwei wackelig gezeichnete Klammern." },
  { id: "drake-titanic", datei: "drake-titanic.jpg", abschnitt: "analysis", thema: "Trigonometrie", titel: "Ti-tan-ic",
    alt: "Drake lehnt ein Foto der Titanic ab und zeigt zufrieden auf Ti, sin durch cos, ic. Denn sin durch cos ist tan." },
  { id: "x-men-y-men", datei: "x-men-y-men.jpg", abschnitt: "geometrie", thema: "Koordinatenachsen", titel: "X-Men und Y-Men",
    alt: "Die X-Men stehen nebeneinander auf der x-Achse. Darunter die Y-Men: dieselben Figuren übereinander auf der y-Achse." }
];
