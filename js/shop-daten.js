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
    { id: "designs", name: "App-Designs", unter: "Farbpaletten, Tafel, Karopapier, Nacht" },
    { id: "extras", name: "Extras", unter: "Streak-Schutz, Leben, Kartenpakete" },
    { id: "truhen", name: "Truhen", unter: "Mit Kopfrechnen aufwerten" }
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
    // Nicht käuflich, nur per supabase/15-admin-badge.sql vergeben.
    { id: "abzeichen:admin", art: "abzeichen", kat: "profil", name: "Admin", zeichen: "∀", klasse: "chrom", text: "Admin der Seite", preis: 1000000, versteckt: true },
    // Nicht käuflich, nur aus Truhen (supabase/18-truhen.sql).
    { id: "abzeichen:truhe-nabla", art: "abzeichen", kat: "profil", name: "Nabla", zeichen: "∇", klasse: "truhe-episch", text: "Aus einer Truhe", preis: 1000000, versteckt: true },
    { id: "abzeichen:truhe-partiell", art: "abzeichen", kat: "profil", name: "Partiell", zeichen: "∂", klasse: "truhe-episch", text: "Aus einer Truhe", preis: 1000000, versteckt: true },
    { id: "abzeichen:truhe-senkrecht", art: "abzeichen", kat: "profil", name: "Senkrecht", zeichen: "⊥", klasse: "truhe-episch", text: "Aus einer Truhe", preis: 1000000, versteckt: true },
    { id: "abzeichen:truhe-aleph", art: "abzeichen", kat: "profil", name: "Aleph", zeichen: "ℵ", klasse: "truhe-legendaer", text: "Aus einer legendären Truhe", preis: 1000000, versteckt: true },
    { id: "abzeichen:truhe-ringintegral", art: "abzeichen", kat: "profil", name: "Ringintegral", zeichen: "∮", klasse: "truhe-legendaer", text: "Aus einer legendären Truhe", preis: 1000000, versteckt: true },
    { id: "abzeichen:truhe-zeta", art: "abzeichen", kat: "profil", name: "Zeta", zeichen: "ζ", klasse: "truhe-legendaer", text: "Aus einer legendären Truhe", preis: 1000000, versteckt: true },

    // ---------- App-Farbpaletten (css/paletten.css, Preise auch in supabase/11-erklaeren-dm.sql) ----------
    { id: "appfarbe:minzeis", art: "appfarbe", kat: "designs", name: "Farbpalette Minzeis", preis: 80, text: "Frisches Grün, ruhig für lange Lernabende." },
    { id: "appfarbe:ozean", art: "appfarbe", kat: "designs", name: "Farbpalette Ozean", preis: 80, text: "Türkis und tiefes Blau." },
    { id: "appfarbe:kirschbluete", art: "appfarbe", kat: "designs", name: "Farbpalette Kirschblüte", preis: 80, text: "Rosa mit dunklem Beerenton." },
    { id: "appfarbe:lavendel", art: "appfarbe", kat: "designs", name: "Farbpalette Lavendel", preis: 80, text: "Sanftes Lila, kühles Grau." },
    { id: "appfarbe:kuerbis", art: "appfarbe", kat: "designs", name: "Farbpalette Kürbis", preis: 80, text: "Warmes Orange wie im Herbst." },
    { id: "appfarbe:tomate", art: "appfarbe", kat: "designs", name: "Farbpalette Tomate", preis: 80, text: "Kräftiges Rot mit Creme." },
    { id: "appfarbe:graphit", art: "appfarbe", kat: "designs", name: "Farbpalette Graphit", preis: 150, text: "Fast schwarz-weiß, nur ein Hauch Blau." },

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

  // Vorschaufarben der App-Farbpaletten: Papier, Akzent, vier Abschnitte. Die echten Werte stehen in css/paletten.css.
  appfarben: {
    minzeis: { p: "#f2f7f3", a: "#7fe0b0", s: ["#2a8c6b", "#7fe0b0", "#9ac7e8", "#f29e7d"] },
    ozean: { p: "#eff6f8", a: "#4fd3e0", s: ["#1a5fb4", "#4fd3e0", "#7cc6a4", "#f2a65a"] },
    kirschbluete: { p: "#fbf3f4", a: "#ff9ec0", s: ["#a33a63", "#ff9ec0", "#c8a2e8", "#f6c26b"] },
    lavendel: { p: "#f5f3fa", a: "#b9a4ff", s: ["#5b3fc4", "#b9a4ff", "#7fd1c7", "#ff9f8a"] },
    kuerbis: { p: "#fbf4ec", a: "#ffab4c", s: ["#b4501d", "#ffab4c", "#6fae74", "#5d8fd6"] },
    tomate: { p: "#fbf4ef", a: "#ff6b57", s: ["#c93a28", "#ff6b57", "#3d8f8a", "#f2b544"] },
    graphit: { p: "#f3f3f1", a: "#2b2e33", s: ["#2b2e33", "#6b7079", "#4a6fa5", "#a9adb4"] }
  },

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
