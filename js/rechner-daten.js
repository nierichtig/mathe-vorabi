// Befehle der TI-Nspire-CAS-App für die Oberstufe: Spickzettel und Trainingsaufgaben.
// Syntax geprüft am TI-Nspire CAS Referenzhandbuch (education.ti.com), Stand Dezember 2026.
// Ergebnisse von Zahlenbeispielen mit 6 gültigen Stellen, so wie der Rechner sie standardmäßig zeigt.
//
// Aufgabentypen im Training:
//   wahl:   Multiple Choice, optionen[0] ist richtig (die Oberfläche mischt)
//   tippen: Befehl eintippen, antworten = erlaubte Schreibweisen (Groß/klein, Leerzeichen und * egal)
//   bauen:  Befehl aus Bausteinen legen, teile = richtige Reihenfolge, falle = Ablenker
window.RECHNER = {
  bereiche: [
    {
      id: "grundlagen",
      titel: "Grundlagen",
      unter: "Definieren, Dezimalzahlen, Bedingungen",
      thema: "kurvendiskussion",
      befehle: [
        {
          name: "Define",
          wofuer: "Funktion speichern, damit du sie danach überall mit $f(x)$ aufrufen kannst.",
          syntax: ["Define f(x)=Term", "f(x):=Term"],
          menue: "Menü › Aktionen › Definieren",
          beispiel: { eingabe: "Define f(x)=(2-x)*e^(x)", ausgabe: "Fertig" },
          tipp: "Das Malzeichen zwischen Zahl und Variable setzt der Rechner selbst. Zwischen zwei Buchstaben brauchst du es: a*x, nicht ax."
        },
        {
          name: "approx",
          wofuer: "Exaktes Ergebnis als Dezimalzahl ausgeben.",
          syntax: ["approx(Ausdruck)"],
          menue: "Menü › Zahl › In Dezimalzahl umwandeln",
          beispiel: { eingabe: "approx(ln(5)/2)", ausgabe: "0.804719" },
          tipp: "Schneller geht es mit ctrl und enter statt nur enter. Oder du schreibst eine Zahl mit Punkt, zum Beispiel 2. statt 2."
        },
        {
          name: "|",
          wofuer: "Bedingung anhängen: einen Wert einsetzen, ohne die Funktion neu zu tippen.",
          syntax: ["Ausdruck|x=Wert"],
          menue: "Palette der =-Taste",
          beispiel: { eingabe: "d(f(x),x)|x=3", ausgabe: "-2*e^3" },
          tipp: "Das ist der Mit-Operator. Gelesen: Ableitung von f, wobei x = 3."
        },
        {
          name: "Dezimalpunkt",
          wofuer: "Kommazahlen schreibst du mit Punkt, das Komma trennt die Argumente.",
          syntax: ["0.3", "binomPdf(20,0.3,5)"],
          menue: "Taste .",
          beispiel: { eingabe: "binomPdf(20,0.3,5)", ausgabe: "0.178863" },
          tipp: "Mit 0,3 hätte der Befehl ein Argument zu viel und meldet einen Fehler."
        },
        {
          name: "and",
          wofuer: "Mehrere Gleichungen verbinden, etwa für ein Gleichungssystem in solve.",
          syntax: ["solve(Gl1 and Gl2,{x,y})"],
          menue: "Katalog › and",
          beispiel: { eingabe: "solve(x+y=5 and x-y=1,{x,y})", ausgabe: "x=3 and y=2" },
          tipp: "Die Variablen stehen in geschweiften Klammern."
        }
      ],
      aufgaben: [
        { typ: "wahl", frage: "Du willst $\\frac{\\ln 5}{2}$ als Dezimalzahl. Was tippst du?", optionen: ["approx(ln(5)/2)", "solve(ln(5)/2)", "decimal(ln(5)/2)", "round(ln(5)/2)"], erklaerung: "approx( ) wandelt in eine Dezimalzahl um. Alternativ ctrl und enter drücken." },
        { typ: "tippen", frage: "Definiere $f(x)=x^2\\cdot e^{-x}$ im Rechner.", antworten: ["Define f(x)=x^2*e^(-x)", "f(x):=x^2*e^(-x)", "Define f(x)=e^(-x)*x^2", "f(x):=e^(-x)*x^2"], loesung: "Define f(x)=x^2*e^(-x)", erklaerung: "Mit Define (oder :=) wird f gespeichert. Den Exponenten setzt du in Klammern: e^(-x)." },
        { typ: "wahl", frage: "Wie gibst du $0{,}3$ in einem Befehl ein?", optionen: ["0.3", "0,3", "3/10,0", "0;3"], erklaerung: "Der Rechner nutzt den Dezimalpunkt. Das Komma trennt Argumente." },
        { typ: "bauen", frage: "Setze $x=3$ in die Ableitung von $f$ ein.", teile: ["d(", "f(x)", ",", "x", ")", "|", "x=3"], falle: ["=", "f'"], erklaerung: "Mit dem senkrechten Strich | hängst du die Bedingung x=3 an." },
        { typ: "tippen", frage: "Löse das Gleichungssystem $x+y=5$ und $x-y=1$ mit solve.", antworten: ["solve(x+y=5 and x-y=1,{x,y})", "solve(x-y=1 and x+y=5,{x,y})", "solve(x+y=5 and x-y=1,{y,x})"], loesung: "solve(x+y=5 and x-y=1,{x,y})", erklaerung: "Gleichungen mit and verbinden, Variablen in geschweiften Klammern." },
        { typ: "wahl", frage: "Was zeigt der Rechner nach Define f(x)=x^2 an?", optionen: ["Fertig", "x^2", "f(x)=x^2", "0"], erklaerung: "Define speichert nur. Als Bestätigung steht „Fertig“ da." }
      ]
    },
    {
      id: "analysis",
      titel: "Analysis",
      unter: "e-Funktion und Kurvendiskussion",
      thema: "kurvendiskussion",
      befehle: [
        {
          name: "solve",
          wofuer: "Gleichung nach einer Variablen lösen.",
          syntax: ["solve(Gleichung,Variable)"],
          menue: "Menü › Algebra › Löse",
          beispiel: { eingabe: "solve(e^(2*x)=5,x)", ausgabe: "x=ln(5)/2" },
          tipp: "Die Variable steht nach dem Komma. Bei mehreren Lösungen trennt der Rechner sie mit or."
        },
        {
          name: "zeros",
          wofuer: "Nullstellen eines Terms als Liste.",
          syntax: ["zeros(Term,Variable)"],
          menue: "Menü › Algebra › Nullstellen",
          beispiel: { eingabe: "zeros((2-x)*e^(x),x)", ausgabe: "{2}" },
          tipp: "Gleich wie solve(Term=0,x), nur als Liste in geschweiften Klammern."
        },
        {
          name: "d",
          wofuer: "Ableitung bilden. Mit drittem Argument auch die zweite oder dritte Ableitung.",
          syntax: ["d(Term,Variable)", "d(Term,Variable,Ordnung)", "derivative(Term,Variable)"],
          menue: "Menü › Analysis › Ableitung",
          beispiel: { eingabe: "d((2-x)*e^(x),x)", ausgabe: "-(x-1)*e^x" },
          tipp: "Statt d( kannst du die Ableitungs-Vorlage aus der Vorlagen-Taste nehmen. d(f(x),x,2) ist die zweite Ableitung."
        },
        {
          name: "Extremstellen",
          wofuer: "Notwendige Bedingung $f'(x)=0$ lösen und mit $f''$ prüfen.",
          syntax: ["solve(d(f(x),x)=0,x)", "d(f(x),x,2)|x=Stelle"],
          menue: "Menü › Algebra › Löse und Menü › Analysis › Ableitung",
          beispiel: { eingabe: "solve(d(f(x),x)=0,x)", ausgabe: "x=1" },
          tipp: "Für f(x)=(2-x)·e^x ergibt d(f(x),x,2)|x=1 den Wert -e, also kleiner 0: Hochpunkt."
        },
        {
          name: "fMax / fMin",
          wofuer: "Stelle des Maximums oder Minimums direkt suchen, optional in einem Intervall.",
          syntax: ["fMax(Term,Variable)", "fMax(Term,Variable,untere,obere)", "fMin(Term,Variable)"],
          menue: "Menü › Analysis › Funktionsmaximum",
          beispiel: { eingabe: "fMax((2-x)*e^(x),x)", ausgabe: "x=1" },
          tipp: "Gibt nur die Stelle zurück. Den y-Wert holst du mit f(1)."
        },
        {
          name: "Wendestellen",
          wofuer: "Zweite Ableitung null setzen.",
          syntax: ["solve(d(f(x),x,2)=0,x)"],
          menue: "Menü › Algebra › Löse",
          beispiel: { eingabe: "solve(d(f(x),x,2)=0,x)", ausgabe: "x=0" },
          tipp: "Danach prüfen, ob die dritte Ableitung dort ungleich null ist: d(f(x),x,3)|x=0."
        },
        {
          name: "tangentLine",
          wofuer: "Gleichung der Tangente an einer Stelle.",
          syntax: ["tangentLine(Term,Variable,Stelle)"],
          menue: "Menü › Analysis › Tangententerm",
          beispiel: { eingabe: "tangentLine((2-x)*e^(x),x,0)", ausgabe: "x+2" },
          tipp: "Ergebnis ist der Term mx+b. Die Normale bekommst du mit normalLine( ) genauso."
        },
        {
          name: "limit",
          wofuer: "Grenzwert, zum Beispiel für das Verhalten im Unendlichen.",
          syntax: ["limit(Term,Variable,Stelle)"],
          menue: "Menü › Analysis › Grenzwert",
          beispiel: { eingabe: "limit((2-x)*e^(x),x,-∞)", ausgabe: "0" },
          tipp: "Das Zeichen ∞ findest du in der Symbolpalette. Für den Grenzwert gegen +∞ einfach ∞."
        }
      ],
      aufgaben: [
        { typ: "tippen", frage: "Löse $e^{2x}=5$ nach $x$.", antworten: ["solve(e^(2*x)=5,x)", "solve(e^(2x)=5,x)"], loesung: "solve(e^(2*x)=5,x)", erklaerung: "solve(Gleichung,Variable). Exponent in Klammern." },
        { typ: "tippen", frage: "Gib die erste Ableitung von $f$ ein. $f$ ist schon definiert.", antworten: ["d(f(x),x)", "derivative(f(x),x)"], loesung: "d(f(x),x)", erklaerung: "d(Term,Variable), oder die Ableitungs-Vorlage." },
        { typ: "wahl", frage: "Welcher Befehl liefert die zweite Ableitung von $f$?", optionen: ["d(f(x),x,2)", "d(f(x),2,x)", "d(d(f(x)),x)", "d2(f(x),x)"], erklaerung: "Die Ordnung steht als drittes Argument." },
        { typ: "bauen", frage: "Bestimme die Extremstellen von $f$ über die notwendige Bedingung.", teile: ["solve(", "d(f(x),x)", "=0", ",", "x", ")"], falle: ["zeros(", "d(f(x),x,2)"], erklaerung: "f'(x)=0 lösen: solve(d(f(x),x)=0,x)." },
        { typ: "tippen", frage: "Tangente an $f$ an der Stelle $x=1$.", antworten: ["tangentLine(f(x),x,1)"], loesung: "tangentLine(f(x),x,1)", erklaerung: "tangentLine(Term,Variable,Stelle)." },
        { typ: "wahl", frage: "solve(d(f(x),x,2)=0,x) berechnet …", optionen: ["die Wendestellen (Kandidaten)", "die Extremstellen", "die Nullstellen", "die Tangente"], erklaerung: "f''(x)=0 ist die notwendige Bedingung für Wendestellen." },
        { typ: "wahl", frage: "Wie prüfst du, ob bei $x=1$ ein Hochpunkt liegt?", optionen: ["d(f(x),x,2)|x=1", "d(f(x),x)|x=1", "f(1)", "solve(f(x)=1,x)"], erklaerung: "f''(1) < 0 heißt Hochpunkt. Mit | setzt du x=1 ein." },
        { typ: "tippen", frage: "Nullstellen von $f$ als Liste.", antworten: ["zeros(f(x),x)"], loesung: "zeros(f(x),x)", erklaerung: "zeros(Term,Variable) gibt eine Liste zurück." },
        { typ: "bauen", frage: "Verhalten von $f$ für $x\\to-\\infty$.", teile: ["limit(", "f(x)", ",", "x", ",", "-∞", ")"], falle: ["solve(", "∞"], erklaerung: "limit(Term,Variable,Stelle) mit -∞ als Stelle." },
        { typ: "wahl", frage: "Was gibt fMax(f(x),x) zurück?", optionen: ["Die Stelle, z. B. x=1", "Den y-Wert des Hochpunkts", "Den Punkt (1|e)", "Alle Extremstellen"], erklaerung: "Nur die Stelle. Den Funktionswert holst du mit f(1)." }
      ]
    },
    {
      id: "integral",
      titel: "Integral",
      unter: "Flächen, Stammfunktionen, Mittelwerte",
      thema: "kurvendiskussion",
      befehle: [
        {
          name: "∫ bestimmt",
          wofuer: "Bestimmtes Integral von a bis b.",
          syntax: ["∫(Term,Variable,a,b)", "integral(Term,Variable,a,b)"],
          menue: "Menü › Analysis › Integral",
          beispiel: { eingabe: "∫(x^2,x,0,3)", ausgabe: "9" },
          tipp: "Bequemer ist die Integral-Vorlage aus der Vorlagen-Taste. Dort trägst du Grenzen, Term und dx direkt ein."
        },
        {
          name: "∫ unbestimmt",
          wofuer: "Eine Stammfunktion bestimmen.",
          syntax: ["∫(Term,Variable)"],
          menue: "Menü › Analysis › Integral",
          beispiel: { eingabe: "∫((2-x)*e^(x),x)", ausgabe: "-(x-3)*e^x" },
          tipp: "Der Rechner lässt die Konstante +C weg."
        },
        {
          name: "Fläche zwischen Graphen",
          wofuer: "Schnittstellen bestimmen, dann die Differenz integrieren.",
          syntax: ["solve(f(x)=g(x),x)", "∫(f(x)-g(x),x,a,b)"],
          menue: "Menü › Algebra › Löse und Menü › Analysis › Integral",
          beispiel: { eingabe: "∫(x-x^2,x,0,1)", ausgabe: "1/6" },
          tipp: "Oberer minus unterer Graph. Wenn du nicht sicher bist, nimm den Betrag mit abs( )."
        },
        {
          name: "abs im Integral",
          wofuer: "Fläche, wenn der Graph die x-Achse schneidet.",
          syntax: ["∫(abs(Term),Variable,a,b)"],
          menue: "Vorlagen-Taste › Betrag",
          beispiel: { eingabe: "∫(abs(x^2-1),x,0,2)", ausgabe: "2" },
          tipp: "Ohne abs würden sich Teilflächen unter und über der Achse gegenseitig aufheben."
        },
        {
          name: "nInt",
          wofuer: "Integral numerisch, wenn es keine schöne Stammfunktion gibt.",
          syntax: ["nInt(Term,Variable,a,b)"],
          menue: "Menü › Analysis › Numerische Berechnungen › Numerisches Integral",
          beispiel: { eingabe: "nInt(e^(-x^2),x,0,1)", ausgabe: "0.746824" },
          tipp: "Liefert immer eine Dezimalzahl."
        },
        {
          name: "Mittelwert",
          wofuer: "Durchschnittlicher Funktionswert auf $[a;b]$.",
          syntax: ["1/(b-a)*∫(f(x),x,a,b)"],
          menue: "Menü › Analysis › Integral",
          beispiel: { eingabe: "1/(3-0)*∫(x^2,x,0,3)", ausgabe: "3" },
          tipp: "Klammer um b-a nicht vergessen."
        }
      ],
      aufgaben: [
        { typ: "tippen", frage: "Berechne $\\int_0^3 x^2\\,dx$.", antworten: ["∫(x^2,x,0,3)", "integral(x^2,x,0,3)"], loesung: "∫(x^2,x,0,3)", erklaerung: "∫(Term,Variable,untere,obere). Oder die Vorlage." },
        { typ: "wahl", frage: "Welche Eingabe gibt eine Stammfunktion von $f$?", optionen: ["∫(f(x),x)", "∫(f(x),x,0)", "d(f(x),x,-1)", "nInt(f(x),x)"], erklaerung: "Ohne Grenzen rechnet ∫ unbestimmt." },
        { typ: "bauen", frage: "Fläche zwischen $f(x)=x$ und $g(x)=x^2$ auf $[0;1]$.", teile: ["∫(", "x-x^2", ",", "x", ",", "0", ",", "1", ")"], falle: ["x^2-x", "d("], erklaerung: "Oberer minus unterer Graph: auf [0;1] liegt x über x²." },
        { typ: "wahl", frage: "Der Graph von $f$ schneidet zwischen 0 und 2 die x-Achse. Wie bekommst du die Gesamtfläche?", optionen: ["∫(abs(f(x)),x,0,2)", "∫(f(x),x,0,2)", "abs(∫(f(x),x,0,2))", "∫(f(x),x,2,0)"], erklaerung: "Der Betrag muss im Integral stehen, sonst heben sich Teilflächen auf." },
        { typ: "tippen", frage: "Berechne $\\int_0^1 e^{-x^2}\\,dx$ numerisch.", antworten: ["nInt(e^(-x^2),x,0,1)"], loesung: "nInt(e^(-x^2),x,0,1)", erklaerung: "nInt(Term,Variable,a,b) liefert direkt eine Dezimalzahl." },
        { typ: "bauen", frage: "Mittelwert von $f$ auf $[1;5]$.", teile: ["1/(5-1)", "*", "∫(", "f(x)", ",", "x", ",", "1", ",", "5", ")"], falle: ["1/5-1", "d("], erklaerung: "Mittelwert = 1/(b-a) mal Integral von a bis b." },
        { typ: "wahl", frage: "Was liefert ∫(x-x^2,x,0,1)?", optionen: ["1/6", "0.17", "-1/6", "1/3"], erklaerung: "Bei ganzzahligen Grenzen rechnet der CAS exakt: 1/2 - 1/3 = 1/6." }
      ]
    },
    {
      id: "geometrie",
      titel: "Vektoren",
      unter: "Geraden, Ebenen, Winkel und Abstände",
      thema: "geometrie",
      befehle: [
        {
          name: "Vektor eingeben",
          wofuer: "Vektoren stehen in eckigen Klammern.",
          syntax: ["[x,y,z]", "a:=[1,2,3]"],
          menue: "Vorlagen-Taste › Matrix, oder eckige Klammern tippen",
          beispiel: { eingabe: "[1,2,3]+2*[0,1,-1]", ausgabe: "[1 4 1]" },
          tipp: "Mit Semikolon [1;2;3] bekommst du einen Spaltenvektor. Zum Rechnen ist beides gleich gut, nur nicht mischen."
        },
        {
          name: "dotP",
          wofuer: "Skalarprodukt, zum Beispiel für Orthogonalität.",
          syntax: ["dotP(Vektor1,Vektor2)"],
          menue: "Menü › Matrix & Vektor › Vektor › Skalarprodukt",
          beispiel: { eingabe: "dotP([1,2,3],[4,-5,6])", ausgabe: "12" },
          tipp: "Ergebnis 0 heißt: die Vektoren stehen senkrecht."
        },
        {
          name: "crossP",
          wofuer: "Kreuzprodukt, liefert einen Normalenvektor.",
          syntax: ["crossP(Vektor1,Vektor2)"],
          menue: "Menü › Matrix & Vektor › Vektor › Kreuzprodukt",
          beispiel: { eingabe: "crossP([1,2,3],[4,5,6])", ausgabe: "[-3 6 -3]" },
          tipp: "Die beiden Spannvektoren einer Ebene rein, Normalenvektor raus."
        },
        {
          name: "norm",
          wofuer: "Betrag (Länge) eines Vektors.",
          syntax: ["norm(Vektor)"],
          menue: "Menü › Matrix & Vektor › Normen › Norm",
          beispiel: { eingabe: "norm([2,3,6])", ausgabe: "7" },
          tipp: "Abstand zweier Punkte: norm(B-A)."
        },
        {
          name: "Winkel",
          wofuer: "Winkel zwischen zwei Vektoren über das Skalarprodukt.",
          syntax: ["cos⁻¹(dotP(u,v)/(norm(u)*norm(v)))"],
          menue: "Taste trig › cos⁻¹",
          beispiel: { eingabe: "cos⁻¹(dotP([1,0,0],[1,1,0])/(norm([1,0,0])*norm([1,1,0])))", ausgabe: "45" },
          tipp: "Vorher in den Einstellungen den Winkelmodus auf Grad stellen, sonst kommt π/4."
        },
        {
          name: "Schnitt von Geraden",
          wofuer: "Gleichsetzen und das Gleichungssystem für die Parameter lösen.",
          syntax: ["solve(Gl1 and Gl2 and Gl3,{r,s})"],
          menue: "Menü › Algebra › Löse",
          beispiel: { eingabe: "solve(1+r=2 and 2=1+s and 3+r=3+s,{r,s})", ausgabe: "r=1 and s=1" },
          tipp: "Eine Gleichung pro Koordinate. Steht „false“ da, schneiden sich die Geraden nicht."
        },
        {
          name: "rref",
          wofuer: "Lineares Gleichungssystem mit der erweiterten Matrix lösen.",
          syntax: ["rref(Matrix)"],
          menue: "Menü › Matrix & Vektor, Eintrag rref",
          beispiel: { eingabe: "rref([[1,1,1,6][1,-1,0,-1][1,0,1,4]])", ausgabe: "[[1,0,0,1][0,1,0,2][0,0,1,3]]" },
          tipp: "Letzte Spalte ablesen: x=1, y=2, z=3. Eine Nullzeile mit Wert ungleich 0 heißt: keine Lösung."
        }
      ],
      aufgaben: [
        { typ: "tippen", frage: "Skalarprodukt von $\\vec u=\\begin{pmatrix}1\\\\2\\\\3\\end{pmatrix}$ und $\\vec v=\\begin{pmatrix}4\\\\-5\\\\6\\end{pmatrix}$.", antworten: ["dotP([1,2,3],[4,-5,6])", "dotP([1;2;3],[4;-5;6])"], loesung: "dotP([1,2,3],[4,-5,6])", erklaerung: "dotP(Vektor1,Vektor2), Vektoren in eckigen Klammern." },
        { typ: "wahl", frage: "Welcher Befehl liefert einen Normalenvektor der Ebene mit Spannvektoren $\\vec u$ und $\\vec v$?", optionen: ["crossP(u,v)", "dotP(u,v)", "norm(u,v)", "unitV(u)"], erklaerung: "Das Kreuzprodukt steht senkrecht auf beiden Vektoren." },
        { typ: "tippen", frage: "Länge des Vektors $\\begin{pmatrix}2\\\\3\\\\6\\end{pmatrix}$.", antworten: ["norm([2,3,6])", "norm([2;3;6])"], loesung: "norm([2,3,6])", erklaerung: "norm(Vektor) gibt den Betrag, hier 7." },
        { typ: "bauen", frage: "Abstand der Punkte $A$ und $B$ (beide als Vektoren gespeichert).", teile: ["norm(", "b-a", ")"], falle: ["dotP(", "a-b", "abs("], erklaerung: "Länge des Verbindungsvektors: norm(b-a). norm(a-b) wäre genauso richtig." },
        { typ: "wahl", frage: "dotP(u,v) ergibt 0. Was heißt das?", optionen: ["u und v sind orthogonal", "u und v sind parallel", "u ist der Nullvektor", "Die Geraden schneiden sich"], erklaerung: "Skalarprodukt 0 bedeutet: senkrecht zueinander." },
        { typ: "bauen", frage: "Winkel zwischen $\\vec u$ und $\\vec v$ (Grad-Modus).", teile: ["cos⁻¹(", "dotP(u,v)", "/", "(norm(u)*norm(v))", ")"], falle: ["sin⁻¹(", "crossP(u,v)"], erklaerung: "cos α = Skalarprodukt geteilt durch das Produkt der Beträge." },
        { typ: "wahl", frage: "solve für den Schnitt zweier Geraden gibt „false“ aus. Was folgt?", optionen: ["Die Geraden haben keinen Schnittpunkt", "Die Geraden sind identisch", "Du musst nInt nehmen", "Der Schnittpunkt ist der Ursprung"], erklaerung: "false heißt: das Gleichungssystem hat keine Lösung." },
        { typ: "tippen", frage: "Kreuzprodukt von $\\begin{pmatrix}1\\\\2\\\\3\\end{pmatrix}$ und $\\begin{pmatrix}4\\\\5\\\\6\\end{pmatrix}$.", antworten: ["crossP([1,2,3],[4,5,6])", "crossP([1;2;3],[4;5;6])"], loesung: "crossP([1,2,3],[4,5,6])", erklaerung: "crossP(Vektor1,Vektor2) ergibt [-3 6 -3]." }
      ]
    },
    {
      id: "stochastik",
      titel: "Stochastik",
      unter: "Binomial- und Normalverteilung",
      thema: "stochastik",
      befehle: [
        {
          name: "binomPdf",
          wofuer: "$P(X=k)$, genau k Treffer.",
          syntax: ["binomPdf(n,p,k)"],
          menue: "Menü › Wahrscheinlichkeit › Verteilungen › Binomial Pdf",
          beispiel: { eingabe: "binomPdf(20,0.3,5)", ausgabe: "0.178863" },
          tipp: "Reihenfolge merken: erst n, dann p, dann k."
        },
        {
          name: "binomCdf",
          wofuer: "$P(a\\le X\\le b)$, kumuliert von a bis b.",
          syntax: ["binomCdf(n,p,untere,obere)", "binomCdf(n,p,obere)"],
          menue: "Menü › Wahrscheinlichkeit › Verteilungen › Binomial Cdf",
          beispiel: { eingabe: "binomCdf(20,0.3,0,5)", ausgabe: "0.416371" },
          tipp: "P(X ≥ 6) = binomCdf(20,0.3,6,20). Mit nur einer Grenze rechnet der Rechner von 0 bis zu dieser Grenze."
        },
        {
          name: "invBinom",
          wofuer: "Kleinstes k mit $P(X\\le k)\\ge$ Wert. Praktisch für Mindestens-Aufgaben.",
          syntax: ["invBinom(Wahrscheinlichkeit,n,p)"],
          menue: "Menü › Wahrscheinlichkeit › Verteilungen › Inverse Binomial",
          beispiel: { eingabe: "invBinom(0.9,20,0.3)", ausgabe: "9" },
          tipp: "Hier steht die Wahrscheinlichkeit zuerst, anders als bei binomCdf."
        },
        {
          name: "nCr",
          wofuer: "Binomialkoeffizient $\\binom{n}{k}$.",
          syntax: ["nCr(n,k)"],
          menue: "Menü › Wahrscheinlichkeit › Kombinationen",
          beispiel: { eingabe: "nCr(5,2)", ausgabe: "10" },
          tipp: "Für die Formel von Bernoulli: nCr(n,k)*p^k*(1-p)^(n-k)."
        },
        {
          name: "normCdf",
          wofuer: "$P(a\\le X\\le b)$ bei Normalverteilung mit $\\mu$ und $\\sigma$.",
          syntax: ["normCdf(untere,obere,μ,σ)"],
          menue: "Menü › Wahrscheinlichkeit › Verteilungen › Normal Cdf",
          beispiel: { eingabe: "normCdf(85,115,100,15)", ausgabe: "0.682689" },
          tipp: "Erst die Grenzen, dann μ und σ. Für P(X ≤ 110) ist die untere Grenze -∞."
        },
        {
          name: "normPdf",
          wofuer: "Wert der Dichtefunktion (Glockenkurve) an der Stelle x.",
          syntax: ["normPdf(x,μ,σ)"],
          menue: "Menü › Wahrscheinlichkeit › Verteilungen › Normal Pdf",
          beispiel: { eingabe: "normPdf(100,100,15)", ausgabe: "0.026596" },
          tipp: "Das ist keine Wahrscheinlichkeit, sondern die Höhe der Kurve. Für Wahrscheinlichkeiten immer normCdf."
        },
        {
          name: "invNorm",
          wofuer: "Grenze x mit $P(X\\le x)=$ Fläche.",
          syntax: ["invNorm(Fläche,μ,σ)"],
          menue: "Menü › Wahrscheinlichkeit › Verteilungen › Inverse Normal",
          beispiel: { eingabe: "invNorm(0.95,100,15)", ausgabe: "124.673" },
          tipp: "Die Fläche zählt immer von links. Für die oberen 5 % also 0.95 eingeben."
        }
      ],
      aufgaben: [
        { typ: "tippen", frage: "$X\\sim B(20;\\,0{,}3)$. Berechne $P(X=5)$.", antworten: ["binomPdf(20,0.3,5)", "binomPdf(20,.3,5)"], loesung: "binomPdf(20,0.3,5)", erklaerung: "binomPdf(n,p,k). Ergebnis 0.178863." },
        { typ: "tippen", frage: "$X\\sim B(20;\\,0{,}3)$. Berechne $P(X\\le5)$.", antworten: ["binomCdf(20,0.3,0,5)", "binomCdf(20,0.3,5)", "binomCdf(20,.3,0,5)", "binomCdf(20,.3,5)"], loesung: "binomCdf(20,0.3,0,5)", erklaerung: "binomCdf(n,p,untere,obere). Ergebnis 0.416371." },
        { typ: "wahl", frage: "$X\\sim B(20;\\,0{,}3)$. Welche Eingabe berechnet $P(X\\ge6)$?", optionen: ["binomCdf(20,0.3,6,20)", "binomCdf(20,0.3,0,6)", "1-binomCdf(20,0.3,0,6)", "binomPdf(20,0.3,6)"], erklaerung: "Von 6 bis 20 aufsummieren. Gleichwertig: 1-binomCdf(20,0.3,0,5)." },
        { typ: "bauen", frage: "$X\\sim B(50;\\,0{,}2)$. Berechne $P(8\\le X\\le12)$.", teile: ["binomCdf(", "50", ",", "0.2", ",", "8", ",", "12", ")"], falle: ["0,2", "binomPdf("], erklaerung: "binomCdf(50,0.2,8,12) = 0.623533." },
        { typ: "tippen", frage: "IQ ist normalverteilt mit $\\mu=100$, $\\sigma=15$. Berechne $P(85\\le X\\le115)$.", antworten: ["normCdf(85,115,100,15)"], loesung: "normCdf(85,115,100,15)", erklaerung: "normCdf(untere,obere,μ,σ). Ergebnis 0.682689, die bekannte 1σ-Regel." },
        { typ: "wahl", frage: "$X$ normalverteilt, $\\mu=100$, $\\sigma=15$. Welche Eingabe gibt $P(X\\le110)$?", optionen: ["normCdf(-∞,110,100,15)", "normCdf(110,100,15)", "normPdf(110,100,15)", "normCdf(100,15,-∞,110)"], erklaerung: "Untere Grenze -∞, dann die Parameter." },
        { typ: "bauen", frage: "Ab welchem IQ gehört man zu den besten 5 %? ($\\mu=100$, $\\sigma=15$)", teile: ["invNorm(", "0.95", ",", "100", ",", "15", ")"], falle: ["0.05", "normCdf("], erklaerung: "Die Fläche zählt von links: 95 % liegen darunter. Ergebnis 124.673." },
        { typ: "wahl", frage: "Wofür steht normPdf?", optionen: ["Höhe der Glockenkurve an einer Stelle", "Wahrscheinlichkeit für ein Intervall", "Grenze zu einer Fläche", "Erwartungswert"], erklaerung: "Pdf ist die Dichte. Wahrscheinlichkeiten gibt normCdf." },
        { typ: "wahl", frage: "Welche Argument-Reihenfolge hat binomCdf?", optionen: ["n, p, untere, obere", "untere, obere, n, p", "p, n, untere, obere", "n, untere, obere, p"], erklaerung: "Erst die Parameter n und p, dann die Grenzen. Bei normCdf ist es umgekehrt." },
        { typ: "tippen", frage: "Berechne $\\binom{5}{2}$.", antworten: ["nCr(5,2)"], loesung: "nCr(5,2)", erklaerung: "nCr(n,k) ergibt 10." }
      ]
    }
  ]
};
