// Lernpfad aus dem Merkteil 11. GERÜST: Diese Datei füllt der Aufgaben-Strang.
// Format (abgestimmt):
//   window.LERNPFAD = [ { id, titel, einheiten: [ { id, titel, ziel, quelle, thema, lektionen: [...] } ] } ]
//   thema: "efunktion" | "kurvendiskussion" | "geometrie" | "stochastik" (für XP und Rangliste in Supabase)
//   Lektion: { id, titel, typ: "input" | "uebung" | "test", karten?: [{ titel, text, formel? }], aufgaben?: [...] }
//   Aufgaben wie in js/aufgaben.js: typ "mc" (frage, optionen, richtig, weg) oder "zahl" (frage, loesung, toleranz, weg).
//   Lektionen ohne karten und ohne aufgaben zeigt der Pfad als "kommt bald".
(function () {
  "use strict";

  // Nur fürs Gerüst: Aufgaben aus dem bisherigen Pool leihen.
  function aus(themaId, von, bis) {
    const t = (window.THEMEN || []).find(function (x) { return x.id === themaId; });
    return t ? t.aufgaben.slice(von, bis) : [];
  }
  function stub(id, titel, typ) { return { id: id, titel: titel, typ: typ }; }

  window.LERNPFAD = [
    {
      id: "analysis",
      titel: "Analysis",
      einheiten: [
        {
          id: "funktionsklassen", titel: "Funktionsklassen", thema: "efunktion",
          ziel: "Ganzrationale, Exponential- und Logarithmusfunktionen erkennen und ableiten",
          quelle: "Merkteil S. 9 bis 11",
          lektionen: [
            {
              id: "funktionsklassen-1", titel: "Ganzrationale Funktionen", typ: "input",
              karten: [
                { titel: "Die allgemeine Form", text: "Eine ganzrationale Funktion vom Grad $n$ ist eine Summe von Potenzen von $x$ mit Koeffizienten $a_n,\\dots,a_0$. Der höchste Exponent $n$ ist der Grad.", formel: "f(x)=a_nx^n+a_{n-1}x^{n-1}+\\dots+a_1x+a_0" },
                { titel: "Grad und Leitkoeffizient", text: "Der Summand mit dem höchsten Exponenten bestimmt, wie der Graph für sehr große und sehr kleine $x$ verläuft. Bei $f(x)=x^3-2x+4$ ist der Grad 3 und der Leitkoeffizient 1." }
              ],
              aufgaben: [
                { typ: "mc", frage: "Welchen Grad hat $f(x)=2x^5-x^2+7$?", optionen: ["$2$", "$5$", "$7$", "$3$"], richtig: 1, weg: "Der höchste Exponent ist 5, also Grad 5." }
              ]
            },
            {
              id: "funktionsklassen-2", titel: "e-Funktion", typ: "input",
              karten: [
                { titel: "Die natürliche Exponentialfunktion", text: "Die e-Funktion ist ihre eigene Ableitung. Ihr Graph liegt immer über der $x$-Achse und geht durch $(0|1)$.", formel: "f(x)=e^x,\\quad f'(x)=e^x" },
                { titel: "Logarithmus als Umkehrung", text: "Der natürliche Logarithmus macht die e-Funktion rückgängig. Damit löst du Gleichungen wie $e^x=5$.", formel: "e^x=a\\iff x=\\ln a" }
              ]
            },
            { id: "funktionsklassen-3", titel: "Ableiten und lösen", typ: "uebung", aufgaben: aus("efunktion", 0, 5) },
            { id: "funktionsklassen-test", titel: "Einheitstest", typ: "test", aufgaben: aus("efunktion", 0, 6) }
          ]
        },
        {
          id: "kurvenscharen", titel: "Parameter und Kurvenscharen", thema: "kurvendiskussion",
          ziel: "Funktionsscharen, Fixpunkte und Ortskurven bestimmen", quelle: "Merkteil S. 12 bis 15",
          lektionen: [stub("kurvenscharen-1", "Was ist eine Schar?", "input"), stub("kurvenscharen-2", "Fixpunkte", "uebung"), stub("kurvenscharen-3", "Ortskurven", "uebung"), stub("kurvenscharen-test", "Einheitstest", "test")]
        },
        {
          id: "grenzwerte", titel: "Grenzwerte und Stetigkeit", thema: "kurvendiskussion",
          ziel: "Verhalten im Unendlichen, Limes und Stetigkeit prüfen", quelle: "Merkteil S. 16 bis 25",
          lektionen: [stub("grenzwerte-1", "Verhalten im Unendlichen", "input"), stub("grenzwerte-2", "Grenzwerte berechnen", "uebung"), stub("grenzwerte-3", "Stetigkeit", "input"), stub("grenzwerte-4", "Stetigkeit prüfen", "uebung"), stub("grenzwerte-test", "Einheitstest", "test")]
        },
        {
          id: "ableitung", titel: "Änderungsrate und Ableitung", thema: "kurvendiskussion",
          ziel: "Von der mittleren Änderungsrate zur Ableitungsfunktion", quelle: "Merkteil S. 26 bis 36",
          lektionen: [stub("ableitung-1", "Mittlere Änderungsrate", "input"), stub("ableitung-2", "Die h-Methode", "uebung"), stub("ableitung-3", "Differenzierbarkeit", "input"), stub("ableitung-4", "Graphisches Ableiten", "uebung"), stub("ableitung-test", "Einheitstest", "test")]
        },
        {
          id: "tangenten", titel: "Tangente, Normale, Sekante", thema: "kurvendiskussion",
          ziel: "Geradengleichungen an einen Graphen aufstellen", quelle: "Merkteil S. 37 bis 44",
          lektionen: [stub("tangenten-1", "Drei Geraden am Graphen", "input"), stub("tangenten-2", "Tangente aufstellen", "uebung"), stub("tangenten-3", "Normale aufstellen", "uebung"), stub("tangenten-test", "Einheitstest", "test")]
        },
        {
          id: "kurvendiskussion", titel: "Kurvendiskussion", thema: "kurvendiskussion",
          ziel: "Extrema, Monotonie, Wendepunkte, Krümmung und Symmetrie", quelle: "Merkteil S. 45 bis 66",
          lektionen: [
            stub("kurvendiskussion-1", "Extrempunkte", "input"),
            { id: "kurvendiskussion-2", titel: "Extrema bestimmen", typ: "uebung", aufgaben: aus("kurvendiskussion", 0, 5) },
            stub("kurvendiskussion-3", "Monotonie", "input"),
            stub("kurvendiskussion-4", "Wendepunkte und Krümmung", "uebung"),
            stub("kurvendiskussion-5", "Symmetrie", "uebung"),
            stub("kurvendiskussion-test", "Einheitstest", "test")
          ]
        },
        {
          id: "rekonstruktion", titel: "Rekonstruktion und Optimierung", thema: "kurvendiskussion",
          ziel: "Funktionen aus Bedingungen aufstellen und Extremwertaufgaben lösen", quelle: "Merkteil S. 67 bis 72",
          lektionen: [stub("rekonstruktion-1", "Steckbriefaufgaben", "input"), stub("rekonstruktion-2", "Bedingungen übersetzen", "uebung"), stub("rekonstruktion-3", "Optimieren", "uebung"), stub("rekonstruktion-test", "Einheitstest", "test")]
        }
      ]
    },
    {
      id: "integral",
      titel: "Integralrechnung",
      einheiten: [
        { id: "integral", titel: "Integral und Hauptsatz", thema: "kurvendiskussion", ziel: "Bestimmtes und unbestimmtes Integral, Stammfunktionen, HDI", quelle: "Merkteil S. 73 bis 87",
          lektionen: [stub("integral-1", "Das bestimmte Integral", "input"), stub("integral-2", "Stammfunktionen", "uebung"), stub("integral-3", "Hauptsatz", "input"), stub("integral-test", "Einheitstest", "test")] },
        { id: "flaechen", titel: "Flächenberechnung", thema: "kurvendiskussion", ziel: "Flächen über, unter und zwischen Graphen", quelle: "Merkteil S. 88 bis 97",
          lektionen: [stub("flaechen-1", "Über und unter der x-Achse", "input"), stub("flaechen-2", "Zwischen zwei Graphen", "uebung"), stub("flaechen-test", "Einheitstest", "test")] },
        { id: "bestaende", titel: "Rekonstruktion von Beständen", thema: "kurvendiskussion", ziel: "Aus Änderungsraten Bestände berechnen", quelle: "Merkteil S. 98 bis 106",
          lektionen: [stub("bestaende-1", "Änderungsrate und Bestand", "input"), stub("bestaende-2", "Bestände berechnen", "uebung"), stub("bestaende-test", "Einheitstest", "test")] },
        { id: "rotation", titel: "Rotationskörper", thema: "kurvendiskussion", ziel: "Volumen von Körpern, die durch Rotation entstehen", quelle: "Merkteil S. 107 bis 115",
          lektionen: [stub("rotation-1", "Die Rotationsformel", "input"), stub("rotation-2", "Volumen berechnen", "uebung"), stub("rotation-test", "Einheitstest", "test")] }
      ]
    },
    {
      id: "geometrie",
      titel: "Analytische Geometrie",
      einheiten: [
        { id: "raum-vektoren", titel: "Raum und Vektoren", thema: "geometrie", ziel: "Koordinaten im Raum, Abstände, Rechnen mit Vektoren", quelle: "Merkteil S. 116 bis 133",
          lektionen: [
            stub("raum-vektoren-1", "Das räumliche Koordinatensystem", "input"),
            { id: "raum-vektoren-2", titel: "Länge und Skalarprodukt", typ: "uebung", aufgaben: aus("geometrie", 0, 2).concat(aus("geometrie", 5, 6)) },
            stub("raum-vektoren-3", "Verbindungsvektoren", "uebung"),
            stub("raum-vektoren-test", "Einheitstest", "test")
          ] },
        { id: "geraden", titel: "Geraden und Lagebeziehungen", thema: "geometrie", ziel: "Parametergleichungen, Spurpunkte, Lage und Abstand von Geraden", quelle: "Merkteil S. 134 bis 171",
          lektionen: [stub("geraden-1", "Parametergleichung", "input"), stub("geraden-2", "Punktprobe und Spurpunkte", "uebung"), stub("geraden-3", "Lage zweier Geraden", "uebung"), stub("geraden-4", "Schnittwinkel und Abstand", "uebung"), stub("geraden-test", "Einheitstest", "test")] },
        { id: "lineare-abhaengigkeit", titel: "Lineare Abhängigkeit", thema: "geometrie", ziel: "Linearkombinationen, kollineare und komplanare Vektoren", quelle: "Merkteil S. 172 bis 180",
          lektionen: [stub("lineare-abhaengigkeit-1", "Linearkombination", "input"), stub("lineare-abhaengigkeit-2", "Abhängig oder nicht?", "uebung"), stub("lineare-abhaengigkeit-test", "Einheitstest", "test")] }
      ]
    },
    {
      id: "stochastik",
      titel: "Stochastik",
      einheiten: [
        { id: "zufallsgroessen", titel: "Zufallsgrößen", thema: "stochastik", ziel: "Verteilung und Erwartungswert einer Zufallsgröße", quelle: "Merkteil S. 190 bis 197",
          lektionen: [stub("zufallsgroessen-1", "Was ist eine Zufallsgröße?", "input"), stub("zufallsgroessen-2", "Erwartungswert", "uebung"), stub("zufallsgroessen-test", "Einheitstest", "test")] },
        { id: "bernoulli", titel: "Kombinatorik und Bernoulli", thema: "stochastik", ziel: "Fakultät, Binomialkoeffizient, Bernoulli-Ketten", quelle: "Merkteil S. 198 bis 212",
          lektionen: [stub("bernoulli-1", "Fakultät und Binomialkoeffizient", "input"), stub("bernoulli-2", "Bernoulli-Experimente", "uebung"), stub("bernoulli-3", "Bernoulli-Ketten", "uebung"), stub("bernoulli-test", "Einheitstest", "test")] },
        { id: "binomial", titel: "Binomialverteilung", thema: "stochastik", ziel: "Wahrscheinlichkeiten, Parameter suchen, Histogramme", quelle: "Merkteil S. 213 bis 229",
          lektionen: [
            stub("binomial-1", "Eigenschaften", "input"),
            { id: "binomial-2", titel: "Wahrscheinlichkeiten berechnen", typ: "uebung", aufgaben: aus("stochastik", 0, 3) },
            stub("binomial-3", "Die Suche nach k, n und p", "uebung"),
            stub("binomial-test", "Einheitstest", "test")
          ] }
      ]
    }
  ];
})();
