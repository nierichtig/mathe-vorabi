// Shop für Gedankenstriche: alle Artikel mit Preis.
// Die Preise stehen auch in supabase/08-gedankenstriche.sql (Tabelle shop_artikel).
// Ändern: hier UND dort, oder `node werkzeuge/shop-sql.js` ausführen und den Block ins Skript kopieren.
window.SHOP_DATEN = {
  // Wert beim Verkaufen einer Karte, nach Seltenheit 0 bis 3.
  kartenWert: [2, 8, 25, 80],
  seltenheiten: [
    { id: 0, name: "Gewöhnlich", klasse: "gewoehnlich" },
    { id: 1, name: "Selten", klasse: "selten" },
    { id: 2, name: "Episch", klasse: "episch" },
    { id: 3, name: "Legendär", klasse: "legendaer" }
  ],
  // Fraktal-Upgrades: Tiefe 2 bis 5 kosten einen Anteil vom Grundpreis.
  tiefeAnteil: [0.25, 0.5, 0.75, 1],
  formAnteil: 0.5,
  animationPreis: 60,
  goldPreis: 150,

  kategorien: [
    { id: "fraktale", name: "Fraktale", unter: "Statussymbole für dein Profil" },
    { id: "profil", name: "Profil", unter: "Titel, Namensfarbe, Rahmen, Abzeichen" },
    { id: "designs", name: "App-Designs", unter: "Tafel, Karopapier, Millimeterpapier, Nacht" },
    { id: "extras", name: "Extras", unter: "Streak-Schutz, Leben, Kartenpakete" }
  ],

  artikel: [
    // ---------- Fraktale ----------
    { id: "fraktal:cantor", art: "fraktal", kat: "fraktale", name: "Cantor-Staub", preis: 40, text: "Aus jeder Strecke fällt das mittlere Drittel heraus. Übrig bleibt unendlich viel Staub mit Länge null." },
    { id: "fraktal:sierpinski", art: "fraktal", kat: "fraktale", name: "Sierpinski-Dreieck", preis: 80, text: "Färbt man im Pascal-Dreieck alle ungeraden Binomialkoeffizienten, entsteht genau dieses Muster." },
    { id: "fraktal:koch", art: "fraktal", kat: "fraktale", name: "Kochsche Schneeflocke", preis: 100, text: "Unendlich langer Rand um eine endliche Fläche. Jede Stufe macht den Umfang um ein Drittel länger." },
    { id: "fraktal:pythagoras", art: "fraktal", kat: "fraktale", name: "Pythagoras-Baum", preis: 120, text: "Auf jedes Quadrat kommen zwei kleinere, die mit ihm ein rechtwinkliges Dreieck bilden." },
    { id: "fraktal:hilbert", art: "fraktal", kat: "fraktale", name: "Hilbert-Kurve", preis: 120, ohneForm: true, text: "Eine einzige Linie, die im Grenzfall jeden Punkt eines Quadrats trifft." },
    { id: "fraktal:drachen", art: "fraktal", kat: "fraktale", name: "Drachenkurve", preis: 150, text: "Falte einen Papierstreifen immer wieder in der Mitte und klapp ihn rechtwinklig auf." },
    { id: "fraktal:teppich", art: "fraktal", kat: "fraktale", name: "Sierpinski-Teppich", preis: 150, text: "Aus jedem Quadrat wird das mittlere Neuntel entfernt. Die Fläche geht gegen null." },
    { id: "fraktal:barnsley", art: "fraktal", kat: "fraktale", name: "Barnsley-Farn", preis: 200, text: "Vier affine Abbildungen, zufällig ausgewählt, ergeben einen täuschend echten Farn." },
    { id: "fraktal:apollonius", art: "fraktal", kat: "fraktale", name: "Apollonisches Kreisfenster", preis: 250, text: "In jede Lücke zwischen drei Kreisen passt genau ein neuer Kreis, der alle drei berührt." },
    { id: "fraktal:newton", art: "fraktal", kat: "fraktale", name: "Newton-Fraktal", preis: 300, text: "Jeder Punkt ist danach gefärbt, zu welcher Nullstelle ihn das Newton-Verfahren führt." },
    { id: "fraktal:julia", art: "fraktal", kat: "fraktale", name: "Julia-Menge", preis: 350, text: "Mit dem Form-Upgrade wählst du dein eigenes c und hast ein Unikat." },
    { id: "fraktal:mandelbrot", art: "fraktal", kat: "fraktale", name: "Mandelbrot-Menge", preis: 400, text: "Alle c, für die z² + c nicht ins Unendliche flieht. Mit dem Form-Upgrade zoomst du hinein." },
    { id: "fraktal:lorenz", art: "fraktal", kat: "fraktale", name: "Lorenz-Attraktor", preis: 600, text: "Der Schmetterling aus der Chaostheorie. Winzige Änderungen am Start führen zu völlig anderen Bahnen." },

    // ---------- Farbpaletten für Fraktale ----------
    { id: "palette:tafel", art: "palette", kat: "fraktale", name: "Palette Tafel", preis: 30 },
    { id: "palette:ozean", art: "palette", kat: "fraktale", name: "Palette Ozean", preis: 30 },
    { id: "palette:glut", art: "palette", kat: "fraktale", name: "Palette Glut", preis: 30 },
    { id: "palette:pastell", art: "palette", kat: "fraktale", name: "Palette Pastell", preis: 30 },
    { id: "palette:neon", art: "palette", kat: "fraktale", name: "Palette Neon", preis: 40 },

    // ---------- Profil ----------
    { id: "titel:integral-imperator", art: "titel", kat: "profil", name: "Integral-Imperator", preis: 40 },
    { id: "titel:ableitungs-ass", art: "titel", kat: "profil", name: "Ableitungs-Ass", preis: 40 },
    { id: "titel:vektor-virtuose", art: "titel", kat: "profil", name: "Vektor-Virtuose", preis: 40 },
    { id: "titel:stochastik-schamane", art: "titel", kat: "profil", name: "Stochastik-Schamane", preis: 40 },
    { id: "titel:kurvenfluesterer", art: "titel", kat: "profil", name: "Kurvenflüsterer", preis: 40 },
    { id: "titel:nullstellen-ninja", art: "titel", kat: "profil", name: "Nullstellen-Ninja", preis: 40 },
    { id: "titel:grenzwert-gourmet", art: "titel", kat: "profil", name: "Grenzwert-Gourmet", preis: 40 },
    { id: "titel:asymptoten-akrobat", art: "titel", kat: "profil", name: "Asymptoten-Akrobat", preis: 40 },
    { id: "titel:binomial-boss", art: "titel", kat: "profil", name: "Binomial-Boss", preis: 40 },
    { id: "titel:wendepunkt-wizard", art: "titel", kat: "profil", name: "Wendepunkt-Wizard", preis: 40 },

    { id: "farbe:blau", art: "farbe", kat: "profil", name: "Name in Blau", preis: 50 },
    { id: "farbe:minze", art: "farbe", kat: "profil", name: "Name in Minze", preis: 50 },
    { id: "farbe:koralle", art: "farbe", kat: "profil", name: "Name in Koralle", preis: 50 },
    { id: "farbe:lila", art: "farbe", kat: "profil", name: "Name in Lila", preis: 50 },
    { id: "farbe:gold", art: "farbe", kat: "profil", name: "Name in Gold", preis: 80 },

    { id: "rahmen:karton", art: "rahmen", kat: "profil", name: "Kartonrahmen", preis: 30 },
    { id: "rahmen:gepunktet", art: "rahmen", kat: "profil", name: "Gepunkteter Rahmen", preis: 40 },
    { id: "rahmen:gold", art: "rahmen", kat: "profil", name: "Goldrahmen", preis: 80 },
    { id: "rahmen:regenbogen", art: "rahmen", kat: "profil", name: "Regenbogenrahmen", preis: 100 },

    { id: "abzeichen:integral", art: "abzeichen", kat: "profil", name: "Abzeichen ∫", zeichen: "∫", preis: 25 },
    { id: "abzeichen:pi", art: "abzeichen", kat: "profil", name: "Abzeichen π", zeichen: "π", preis: 25 },
    { id: "abzeichen:summe", art: "abzeichen", kat: "profil", name: "Abzeichen Σ", zeichen: "Σ", preis: 25 },
    { id: "abzeichen:unendlich", art: "abzeichen", kat: "profil", name: "Abzeichen ∞", zeichen: "∞", preis: 25 },
    { id: "abzeichen:e", art: "abzeichen", kat: "profil", name: "Abzeichen e", zeichen: "e", preis: 25 },
    { id: "abzeichen:wurzel", art: "abzeichen", kat: "profil", name: "Abzeichen √", zeichen: "√", preis: 25 },
    { id: "abzeichen:phi", art: "abzeichen", kat: "profil", name: "Abzeichen φ", zeichen: "φ", preis: 25 },

    // ---------- App-Designs ----------
    { id: "design:tafel", art: "design", kat: "designs", name: "Tafel", preis: 120, text: "Dunkelgrüne Schultafel mit Kreide." },
    { id: "design:karopapier", art: "design", kat: "designs", name: "Karopapier", preis: 120, text: "Wie im Matheheft, 5-mm-Kästchen." },
    { id: "design:millimeter", art: "design", kat: "designs", name: "Millimeterpapier", preis: 120, text: "Feines Raster in Orange, wie zum Funktionen-Zeichnen." },
    { id: "design:nacht", art: "design", kat: "designs", name: "Nacht", preis: 120, text: "Dunkles Papier für spätes Lernen." },

    // ---------- Extras (verbrauchbar) ----------
    { id: "extra:streak-schutz", art: "verbrauch", kat: "extras", name: "Streak-Schutz", preis: 30, text: "Rettet deinen Streak, wenn du einen Tag verpasst. Du kannst höchstens 2 auf Vorrat haben." },
    { id: "extra:leben", art: "verbrauch", kat: "extras", name: "Leben auffüllen", preis: 10, text: "Füllt im Lernpfad sofort alle 5 Leben auf." },
    { id: "extra:kartenpaket", art: "verbrauch", kat: "extras", name: "Kartenpaket", preis: 40, text: "3 zufällige Sammelkarten." },
    { id: "extra:tipp", art: "verbrauch", kat: "extras", name: "Tipp", preis: 3, versteckt: true, text: "Zeigt in einer Aufgabe den ersten Schritt des Lösungswegs." }
  ],

  // Farben für Fraktale: Hintergrund und bis zu drei Linienfarben.
  paletten: {
    karton: { name: "Karton", bg: "#f7f2e6", farben: ["#2f63c9", "#5cc98a", "#ee6c5b", "#d9a54a"] },
    tafel: { name: "Tafel", bg: "#22362d", farben: ["#f4f1e8", "#a9dcc4", "#f2c879"] },
    ozean: { name: "Ozean", bg: "#0e2238", farben: ["#4cc9f0", "#4895ef", "#b8f2e6"] },
    glut: { name: "Glut", bg: "#1c0e09", farben: ["#ffba08", "#f48c06", "#dc2f02"] },
    pastell: { name: "Pastell", bg: "#fbf5ff", farben: ["#b392d6", "#ff8fb8", "#7cb7f2"] },
    neon: { name: "Neon", bg: "#0a0a16", farben: ["#f72585", "#b14aed", "#4cc9f0"] },
    gold: { name: "Gold", bg: "#191307", farben: ["#f9e076", "#d4af37", "#fff1b8"] }
  }
};
