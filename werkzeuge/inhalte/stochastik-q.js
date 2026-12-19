// Stochastik aus Merkteil 13 (Klasse 12): Normalverteilung, Sigma-Regeln, Prognose- und Konfidenzintervalle, Stichprobenumfang.
const { r, mc, zahl, karte, input, uebung, test, einheit } = require("../inhalte/helfer.js");

// Standardnormalverteilung: Simpson-Integration, auf 1e-9 genau.
function Phi(z) {
  const a = Math.abs(z), n = 2000, h = a / n;
  let s = 0;
  for (let i = 0; i <= n; i++) {
    const w = i === 0 || i === n ? 1 : (i % 2 ? 4 : 2);
    s += w * Math.exp(-(i * h) * (i * h) / 2);
  }
  const teil = s * h / 3 / Math.sqrt(2 * Math.PI);
  return z >= 0 ? 0.5 + teil : 0.5 - teil;
}
function normCdf(a, b, mu, s) { return Phi((b - mu) / s) - Phi((a - mu) / s); }
function invNorm(p, mu, s) {
  let lo = -10, hi = 10;
  for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (Phi(m) < p) lo = m; else hi = m; }
  return mu + s * (lo + hi) / 2;
}
// Konfidenzintervall: alle p mit |h-p| <= c*sqrt(p(1-p)/n)
function ki(h, n, c) {
  const c2 = c * c, wurzel = c * Math.sqrt(h * (1 - h) / n + c2 / (4 * n * n)), nenner = 1 + c2 / n, mitte = h + c2 / (2 * n);
  return [(mitte - wurzel) / nenner, (mitte + wurzel) / nenner];
}
// Zahl deutsch formatieren für LaTeX
function f(x, d) { return x.toFixed(d).replace(".", "{,}"); }

// ===================== Normalverteilung (Merkteil 13 S. 56–92) =====================
const normalDichte = einheit("normal-dichte", "Normalverteilung", "stochastik",
  "Du unterscheidest diskrete und stetige Zufallsgrößen, kennst die Gaußsche Glockenkurve und berechnest Wahrscheinlichkeiten und Grenzen.",
  "Merkteil 13 S. 56–92",
  [
    input("nd-1", "Von der Säule zur Glocke", [
      karte("Viele Würfe",
        r`Würfelt man $n$-mal und zählt die Sechsen, ist das binomialverteilt. Bei $n=60$ sieht man noch einzelne Säulen. Bei $n=200$ und mehr wird das Histogramm immer glatter und gleicht einer Glocke.`),
      karte("Diskret oder stetig",
        r`Diskrete Zufallsgrößen nehmen einzelne Werte an, „dazwischen nichts“, zum Beispiel die Anzahl der Sechsen (Binomialverteilung). Stetige Zufallsgrößen nehmen beliebige reelle Werte an, zum Beispiel die Körpergröße (Normalverteilung).`),
      karte("Dichtefunktion",
        r`Bei stetigen Zufallsgrößen beschreibt eine Dichtefunktion $f$, wo die Werte liegen. Regeln: $f(x)\geq 0$, die Fläche unter $f$ ist $1$, und $P(X=a)=0$. Wahrscheinlichkeiten gibt es nur für Intervalle.`,
        r`P(a\leq X\leq b)=\int_a^b f(x)\,dx`)
    ], [
      mc(r`Die Körpergröße $X$ ist normalverteilt. Wie groß ist $P(X=180)$?`, ["$0$", r`etwa $0{,}04$`, r`$\tfrac{1}{180}$`, r`$0{,}5$`], 0,
        r`Bei stetigen Zufallsgrößen hat ein einzelner Wert die Wahrscheinlichkeit $0$. Nur Intervalle wie $P(179{,}5\leq X\leq 180{,}5)$ sind sinnvoll.`)
    ]),
    input("nd-2", "Die Gaußsche Glockenkurve", [
      karte("Beispiele",
        r`Normalverteilt sind etwa Körpergröße, Intelligenzquotient, Geburtsgewicht, Messfehler und Längen von Bauteilen wie Schrauben.`),
      karte("Die Funktion",
        r`$X$ ist normalverteilt mit Erwartungswert $\mu$ und Standardabweichung $\sigma$, wenn ihre Dichte die Gaußsche Glockenfunktion ist. Ihre Stammfunktion $\Phi_{\mu;\sigma}$ heißt Verteilungsfunktion (Gaußsche Integralfunktion).`,
        r`\varphi_{\mu;\sigma}(x)=\frac{1}{\sigma\sqrt{2\pi}}\cdot e^{-\frac{(x-\mu)^2}{2\sigma^2}}`),
      karte("Eigenschaften",
        r`Maximum bei $x=\mu$. Wendestellen bei $\mu-\sigma$ und $\mu+\sigma$. Achsensymmetrisch zur Geraden $x=\mu$. Für $x\to\pm\infty$ geht $\varphi\to 0$. Bei $\mu$ gilt: Mittelwert = Median = Modus.`),
      karte("Die Rolle von sigma",
        r`$\sigma$ gibt an, wie stark die Werte um $\mu$ streuen. Kleines $\sigma$: Glocke schmal und steil. Großes $\sigma$: breit und flach. $\sigma$ hat dieselbe Einheit wie die Daten. Faustregel 68-95-99,7: so viel Prozent liegen in $\mu\pm1\sigma$, $\mu\pm2\sigma$, $\mu\pm3\sigma$.`)
    ], [
      zahl(r`Körpergröße mit $\mu=180$ cm und $\sigma=10$ cm. An welcher Stelle liegt die rechte Wendestelle der Glockenkurve?`, 190, 0.001, r`Wendestellen bei $\mu\pm\sigma$, also $170$ und $190$.`)
    ]),
    uebung("nd-3", "Glockenkurve üben", [
      zahl(r`$\mu=180$, $\sigma=10$. Wie hoch ist das Maximum der Dichte? (vier Nachkommastellen)`, 1 / (10 * Math.sqrt(2 * Math.PI)), 0.0005,
        r`$\varphi(\mu)=\tfrac{1}{10\sqrt{2\pi}}\approx 0{,}0399$.`),
      mc(r`Was passiert mit der Glocke, wenn $\sigma$ größer wird?`, ["Sie wird breiter und flacher", "Sie wird schmaler und höher", "Sie verschiebt sich nach rechts", "Die Fläche darunter wird größer"], 0, r`Die Fläche bleibt $1$. Mehr Streuung heißt breiter, also muss sie flacher werden.`),
      mc(r`Welche Zufallsgröße ist stetig?`, ["die Zeit bis zum nächsten Bus", "die Anzahl der Sechsen bei 20 Würfen", "die Zahl der Kinder in einer Familie", "die Augensumme zweier Würfel"], 0, r`Zeit kann jeden reellen Wert annehmen. Die anderen sind Anzahlen.`),
      mc(r`Wie groß ist die gesamte Fläche unter einer Dichtefunktion?`, ["$1$", r`$\mu$`, r`$\sigma$`, "unendlich"], 0, r`Alle Werte zusammen haben die Wahrscheinlichkeit $1$.`),
      zahl(r`IQ mit $\mu=100$ und $\sigma=15$. Wie viel Prozent haben einen IQ zwischen $85$ und $115$? (eine Nachkommastelle)`, 100 * normCdf(85, 115, 100, 15), 0.2,
        r`Das ist $\mu\pm\sigma$: etwa $68{,}3\,\%$.`),
      mc(r`Wo hat die Glockenkurve mit $\mu=50$ und $\sigma=4$ ihre Wendestellen?`, [r`bei $46$ und $54$`, r`bei $42$ und $58$`, r`nur bei $50$`, r`bei $48$ und $52$`], 0, r`$\mu\pm\sigma=50\pm4$.`)
    ]),
    input("nd-4", "Wahrscheinlichkeiten und Grenzen", [
      karte("Intervalle",
        r`$P(a\leq X\leq b)$ ist die Fläche unter der Glocke von $a$ bis $b$. Im Rechner: normCdf(a,b,μ,σ). Für $P(X\leq b)$ ist die untere Grenze $-\infty$. Ob $<$ oder $\leq$, ist bei stetigen Größen egal.`),
      karte("Gegenwahrscheinlichkeit",
        r`$P(X>a)=1-P(X\leq a)$. Oder direkt normCdf(a,∞,μ,σ).`),
      karte("Grenzen rückwärts",
        r`Gesucht ist $a$ mit $P(X\leq a)=0{,}4$? invNorm(0.4,μ,σ). invNorm rechnet die Fläche immer von links ($-\infty$) bis $a$. Bei $P(X>a)=0{,}2$ also invNorm(0.8,μ,σ). Alternativ: normCdf mit solve.`)
    ], [
      zahl(r`Kaffeepackungen: $\mu=500$ g, $\sigma=5$ g. Berechne $P(X\leq 510)$. (vier Nachkommastellen)`, Phi(2), 0.0005, r`$\tfrac{510-500}{5}=2$ Standardabweichungen: $P\approx 0{,}9772$.`)
    ]),
    uebung("nd-5", "Normalverteilung berechnen", [
      zahl(r`$\mu=25$, $\sigma=3$. Bestimme $a$ mit $P(X<a)=0{,}4$. (zwei Nachkommastellen)`, invNorm(0.4, 25, 3), 0.02, r`invNorm(0.4,25,3) $\approx ` + f(invNorm(0.4, 25, 3), 2) + r`$. Etwas links von $\mu$, weil $0{,}4<0{,}5$.`),
      zahl(r`$\mu=25$, $\sigma=3$. Bestimme $a$ mit $P(X>a)=0{,}2$. (zwei Nachkommastellen)`, invNorm(0.8, 25, 3), 0.02, r`$P(X\leq a)=0{,}8$, invNorm(0.8,25,3) $\approx ` + f(invNorm(0.8, 25, 3), 2) + r`$.`),
      zahl(r`Greifhöhe: $\mu=178$ cm, $\sigma=9$ cm. In welcher Höhe muss ein Produkt höchstens liegen, damit $90\,\%$ der Kunden es erreichen? (eine Nachkommastelle)`, invNorm(0.1, 178, 9), 0.1,
        r`Gesucht $a$ mit $P(X\geq a)=0{,}9$, also $P(X<a)=0{,}1$: invNorm(0.1,178,9) $\approx ` + f(invNorm(0.1, 178, 9), 1) + r`$ cm.`),
      zahl(r`Greifhöhe: $\mu=178$ cm, $\sigma=9$ cm. Wie hoch liegt ein Produkt, das für genau $5\,\%$ der Kunden zu hoch ist? (eine Nachkommastelle)`, invNorm(0.05, 178, 9), 0.1,
        r`Zu hoch für Kunden mit Greifhöhe unter $a$: $P(X<a)=0{,}05$, $a\approx ` + f(invNorm(0.05, 178, 9), 1) + r`$ cm.`),
      zahl(r`Kaffee: $\mu=500$ g, $\sigma=5$ g. $P(495\leq X\leq 505)$? (drei Nachkommastellen)`, normCdf(495, 505, 500, 5), 0.001, r`$\mu\pm\sigma$: $\approx 0{,}683$.`),
      zahl(r`Kaffee: $\mu=500$ g, $\sigma=5$ g. $P(X>510)$? (vier Nachkommastellen)`, 1 - Phi(2), 0.0005, r`$1-P(X\leq 510)\approx 1-0{,}9772=0{,}0228$.`),
      mc(r`$\mu=25$, $\sigma=3$. Welcher Befehl liefert $a$ mit $P(X>a)=0{,}2$?`, ["invNorm(0.8,25,3)", "invNorm(0.2,25,3)", "normCdf(0.2,25,3)", "normPdf(0.8,25,3)"], 0, r`invNorm misst von links. Rechts $0{,}2$ heißt links $0{,}8$.`)
    ]),
    input("nd-6", "Satz von Moivre-Laplace", [
      karte("Binomial wird normal",
        r`Für große $n$ nähert sich die Binomialverteilung der Normalverteilung an. Man darf dann mit der Normalverteilung rechnen, mit denselben Kennwerten:`,
        r`\mu=n\cdot p\qquad\sigma=\sqrt{n\cdot p\cdot(1-p)}`),
      karte("Laplace-Bedingung",
        r`Die Näherung ist gut, wenn $\sigma>3$ gilt. Das heißt Laplace-Bedingung. Dann gelten auch die Sigma-Regeln für die Binomialverteilung.`),
      karte("Beispiel",
        r`$200$ Würfe, $X$ = Anzahl Sechsen: $\mu=\tfrac{200}{6}\approx 33{,}3$, $\sigma=\sqrt{200\cdot\tfrac16\cdot\tfrac56}\approx 5{,}27>3$. Die Bedingung ist erfüllt.`)
    ], [
      mc(r`$n=100$, $p=0{,}5$. Ist die Laplace-Bedingung erfüllt?`, [r`Ja, $\sigma=5>3$`, r`Nein, $\sigma=2{,}5$`, r`Nein, $\sigma=25$`, "Das hängt von $k$ ab"], 0, r`$\sigma=\sqrt{100\cdot0{,}5\cdot0{,}5}=\sqrt{25}=5$.`)
    ]),
    test("nd-test", [
      mc(r`Wo liegen die Wendestellen der Glockenkurve?`, [r`bei $\mu-\sigma$ und $\mu+\sigma$`, r`bei $\mu$`, r`bei $\mu\pm2\sigma$`, "es gibt keine"], 0, r`Genau eine Standardabweichung links und rechts von $\mu$.`),
      zahl(r`$X$ ist normalverteilt mit $\mu=40$. Wie groß ist $P(X\leq 40)$?`, 0.5, 0.001, r`Die Glocke ist symmetrisch zu $\mu$, links davon liegt die halbe Fläche.`),
      zahl(r`$\mu=180$, $\sigma=10$. $P(170\leq X\leq 190)$? (drei Nachkommastellen)`, normCdf(170, 190, 180, 10), 0.001, r`$\mu\pm\sigma$: $\approx 0{,}683$.`),
      zahl(r`$\mu=180$, $\sigma=10$. $P(X\geq 200)$? (vier Nachkommastellen)`, 1 - Phi(2), 0.0005, r`$200=\mu+2\sigma$. $1-0{,}9772=0{,}0228$.`),
      zahl(r`IQ: $\mu=100$, $\sigma=15$. Ab welchem IQ gehört man zu den besten $2\,\%$? (eine Nachkommastelle)`, invNorm(0.98, 100, 15), 0.1, r`invNorm(0.98,100,15) $\approx ` + f(invNorm(0.98, 100, 15), 1) + r`$.`),
      mc(r`Welche Verteilung ist diskret?`, ["Binomialverteilung", "Normalverteilung", "Gaußsche Glockenkurve", "jede Dichtefunktion"], 0, r`Die Binomialverteilung zählt Treffer, nimmt also nur ganze Zahlen an.`),
      mc(r`$n=50$, $p=0{,}1$. Laplace-Bedingung?`, [r`nicht erfüllt, $\sigma\approx 2{,}12$`, r`erfüllt, $\sigma=5$`, r`erfüllt, $\sigma=4{,}5$`, "nicht prüfbar"], 0, r`$\sigma=\sqrt{50\cdot0{,}1\cdot0{,}9}=\sqrt{4{,}5}\approx 2{,}12<3$.`)
    ])
  ]);

// ===================== Sigma-Regeln und Prognoseintervalle (Merkteil 13 S. 93–136) =====================
const s150 = Math.sqrt(150 * 0.12 * 0.88);
const s300 = Math.sqrt(300 * 0.06 * 0.94);
const s800 = Math.sqrt(800 * 0.02 * 0.98);
const s500 = Math.sqrt(500 * 0.4 * 0.6);
const prognose = einheit("prognose", "Sigma-Regeln und Prognoseintervalle", "stochastik",
  "Du wendest die Sigma-Regeln an, bestimmst Prognoseintervalle für absolute und relative Häufigkeiten und prüfst, ob ein p zu einer Stichprobe passt.",
  "Merkteil 13 S. 93–136",
  [
    input("pi-1", "Beurteilende Statistik", [
      karte("Beschreiben oder beurteilen",
        r`Deskriptive (beschreibende) Statistik stellt vorhandene Daten übersichtlich dar. Beurteilende Statistik schließt von einer Stichprobe auf die Grundgesamtheit, zum Beispiel von einer Wahlumfrage auf alle Wahlberechtigten.`),
      karte("Grundgesamtheit und Stichprobe",
        r`Grundgesamtheit: alle Objekte oder Personen, um die es geht. Stichprobe: der ausgewählte Teil, der wirklich befragt oder untersucht wird.`),
      karte("Punktschätzung",
        r`Relative Häufigkeiten $h$ schwanken zufällig um die Wahrscheinlichkeit $p$. Bei großem $n$ nimmt man $h$ als Schätzwert für $p$. Je größer $n$, desto zuverlässiger, aber $p$ ist damit nie sicher bekannt.`)
    ], [
      zahl(r`Bei $200$ Würfen fallen $38$ Sechsen. Welche Punktschätzung ergibt sich für $p$?`, 0.19, 0.001, r`$h=\tfrac{38}{200}=0{,}19$.`)
    ]),
    input("pi-2", "Sigma-Regeln", [
      karte("Die Tabelle",
        r`Für normalverteilte Größen und für binomialverteilte mit $\sigma>3$ (Laplace-Bedingung) gilt näherungsweise: $P(\mu-c\sigma\leq X\leq\mu+c\sigma)$ ist bei $c=1$ etwa $68{,}3\,\%$, bei $c=2$ etwa $95{,}4\,\%$, bei $c=3$ etwa $99{,}7\,\%$. Umgekehrt: $90\,\%$ bei $c=1{,}64$, $95\,\%$ bei $c=1{,}96$, $99\,\%$ bei $c=2{,}58$.`),
      karte("Richtung 1: Schrittweite zu Wahrscheinlichkeit",
        r`IQ mit $\mu=100$, $\sigma=15$: Rund $68{,}3\,\%$ haben einen IQ von $85$ bis $115$, rund $95{,}4\,\%$ von $70$ bis $130$, rund $99{,}7\,\%$ von $55$ bis $145$.`),
      karte("Richtung 2: Wahrscheinlichkeit zu Schrittweite",
        r`Kaffee $500$ g, $\sigma=5$ g. $99\,\%$-Bereich: $[\mu-2{,}58\sigma;\,\mu+2{,}58\sigma]=[487{,}1;\,512{,}9]$. $99\,\%$ der Packungen wiegen zwischen $487{,}1$ g und $512{,}9$ g. Die Wahrscheinlichkeiten heißen Sicherheitswahrscheinlichkeiten.`)
    ], [
      zahl(r`IQ: $\mu=100$, $\sigma=15$. Obere Grenze des $2\sigma$-Bereichs?`, 130, 0.001, r`$100+2\cdot15=130$.`)
    ]),
    uebung("pi-3", "Sigma-Regeln üben", [
      zahl(r`Kaffee: $\mu=500$ g, $\sigma=5$ g. Untere Grenze des $99\,\%$-Bereichs? (eine Nachkommastelle)`, 500 - 2.58 * 5, 0.05, r`$500-2{,}58\cdot5=487{,}1$.`),
      zahl(r`$200$-mal würfeln, $X$ = Anzahl Einsen. Berechne $\sigma$. (zwei Nachkommastellen)`, Math.sqrt(200 / 6 * 5 / 6), 0.01, r`$\sigma=\sqrt{200\cdot\tfrac16\cdot\tfrac56}\approx 5{,}27$. Größer als $3$, die Sigma-Regeln gelten.`),
      zahl(r`$20$ rote und $15$ grüne Kugeln, $100$-mal mit Zurücklegen ziehen, $X$ = Anzahl grün. Erwartungswert? (zwei Nachkommastellen)`, 100 * 15 / 35, 0.01, r`$p=\tfrac{15}{35}=\tfrac37$, $\mu=100\cdot\tfrac37\approx 42{,}86$.`),
      zahl(r`$2\,\%$ aller Surfbretter sind fehlerhaft. Wie viele fehlerhafte sind bei $1000$ Brettern zu erwarten?`, 20, 0.001, r`$\mu=1000\cdot0{,}02=20$.`),
      zahl(r`Ein Händler will im Mittel mindestens $1500$ fehlerfreie Surfbretter ($98\,\%$ sind fehlerfrei). Wie viele muss er mindestens bestellen?`, 1531, 0.5, r`$n\cdot0{,}98\geq1500\Rightarrow n\geq1530{,}6$. Also $1531$.`),
      mc(r`Wann darf man die Sigma-Regeln bei einer Binomialverteilung anwenden?`, [r`wenn $\sigma>3$ gilt`, r`wenn $p=0{,}5$ ist`, r`wenn $n>30$ ist`, "immer"], 0, r`Das ist die Laplace-Bedingung.`)
    ]),
    input("pi-4", "Prognoseintervalle für Anzahlen", [
      karte("Was ist ein Prognoseintervall?",
        r`Statt nur den Erwartungswert vorherzusagen, nimmt man ein symmetrisches Intervall um $\mu$. Mit der Sicherheitswahrscheinlichkeit aus der Sigma-Regel liegt die Trefferanzahl darin. Man schließt von der Grundgesamtheit ($p$ bekannt) auf die Stichprobe.`,
        r`\left[\mu-c\cdot\sigma;\ \mu+c\cdot\sigma\right]`),
      karte("Vorgehen",
        r`1. $\mu$ und $\sigma$ berechnen, Laplace-Bedingung prüfen. 2. Sigma-Regel wählen. 3. Grenzen berechnen. 4. Auf ganze Zahlen runden, nach innen, und mit dem Rechner prüfen. 5. Im Sachzusammenhang deuten.`),
      karte("Beispiel",
        r`$n=150$, $p=0{,}12$: $\mu=18$, $\sigma\approx 3{,}98$. $95\,\%$: $[18-1{,}96\cdot3{,}98;\,18+1{,}96\cdot3{,}98]=[10{,}2;\,25{,}8]$, also $[11;\,25]$.`),
      karte("Abweichungen und Verträglichkeit",
        r`Ein Ergebnis außerhalb des $95\,\%$-Prognoseintervalls heißt signifikante Abweichung, außerhalb des $99\,\%$-Intervalls hochsignifikant. Ein vermutetes $p$ ist mit einer Stichprobe verträglich, wenn die beobachtete Trefferzahl im Prognoseintervall zu $p$ liegt.`)
    ], [
      zahl(r`$n=150$, $p=0{,}12$. Obere Grenze des $95\,\%$-Prognoseintervalls, nach innen auf eine ganze Zahl gerundet?`, 25, 0.001, r`$18+1{,}96\cdot` + f(s150, 2) + r`\approx 25{,}8$, nach innen: $25$.`)
    ]),
    uebung("pi-5", "Prognoseintervalle üben", [
      mc(r`$95\,\%$-Prognoseintervall $[11;\,25]$. Beobachtet werden $28$ Treffer. Das ist …`, ["eine signifikante Abweichung", "genau erwartet", "keine Abweichung", "ein Rechenfehler"], 0, r`$28$ liegt außerhalb des $95\,\%$-Intervalls.`),
      mc(r`Früher waren $6\,\%$ Vegetarier. In einer neuen Umfrage unter $300$ Personen sind es $25$. Ist $p=0{,}06$ mit der Umfrage verträglich ($95\,\%$)?`, ["Ja", "Nein"], 0,
        r`$\mu=18$, $\sigma\approx ` + f(s300, 2) + r`$. Intervall $[18-1{,}96\sigma;\,18+1{,}96\sigma]\approx[` + f(18 - 1.96 * s300, 1) + r`;\,` + f(18 + 1.96 * s300, 1) + r`]$. $25$ liegt drin.`),
      zahl(r`$800$ Surfbretter, $2\,\%$ fehlerhaft. Obere Grenze des $99\,\%$-Prognoseintervalls, ungerundet? (zwei Nachkommastellen)`, 16 + 2.58 * s800, 0.02,
        r`$\mu=16$, $\sigma=\sqrt{15{,}68}\approx ` + f(s800, 2) + r`>3$. $16+2{,}58\sigma\approx ` + f(16 + 2.58 * s800, 2) + r`$.`),
      mc(r`Wann heißt eine Abweichung hochsignifikant?`, [r`wenn sie außerhalb des $99\,\%$-Prognoseintervalls liegt`, r`wenn sie außerhalb des $95\,\%$-Intervalls liegt`, r`wenn sie größer als $\mu$ ist`, r`wenn $\sigma>3$ ist`], 0, r`$95\,\%$: signifikant. $99\,\%$: hochsignifikant.`),
      mc(r`In welche Richtung schließt ein Prognoseintervall?`, ["von der Grundgesamtheit auf die Stichprobe", "von der Stichprobe auf die Grundgesamtheit", "von $\\sigma$ auf $\\mu$", "von der Vergangenheit auf $p$"], 0, r`$p$ ist bekannt, vorhergesagt wird die künftige Stichprobe.`),
      zahl(r`$n=500$, $p=0{,}4$. Untere Grenze des $95\,\%$-Prognoseintervalls, nach innen gerundet?`, 179, 0.001, r`$\mu=200$, $\sigma\approx ` + f(s500, 2) + r`$. $200-1{,}96\sigma\approx ` + f(200 - 1.96 * s500, 2) + r`$, nach innen: $179$.`)
    ]),
    input("pi-6", "Relative Häufigkeiten und 1 durch Wurzel n", [
      karte("Alles durch n",
        r`Relative Häufigkeit $h=\tfrac{X}{n}$. Teilt man das Prognoseintervall für $X$ durch $n$, erhält man:`,
        r`\left[p-c\cdot\sqrt{\frac{p\,(1-p)}{n}};\ p+c\cdot\sqrt{\frac{p\,(1-p)}{n}}\right]`),
      karte("Ellipsendiagramm",
        r`Für festes $n$ zeichnet man die Grenzen als Funktionen von $p$: Sie bilden eine Ellipse. Senkrecht über $p$ liest man die untere und obere Grenze für $h$ ab. Wichtig: Das $n$ muss fest sein.`),
      karte("Das 1-durch-Wurzel-n-Gesetz",
        r`Die Länge des Prognoseintervalls ist proportional zu $\tfrac{1}{\sqrt n}$. Willst du die Länge halbieren, musst du den Stichprobenumfang vervierfachen. Mit wachsendem $n$ wird das Intervall enger (Wurzeltrichter), schlechte Vermutungen für $p$ fallen eher auf.`),
      karte("Münze",
        r`$p=0{,}5$, $2\sigma$-Regel: $n=100$: $[0{,}4;\,0{,}6]$. $n=400$: $[0{,}45;\,0{,}55]$. $n=1600$: $[0{,}475;\,0{,}525]$.`)
    ], [
      zahl(r`$2$ grüne, $1$ rote Kugel, $600$-mal ziehen. Obere Grenze des $2\sigma$-Intervalls für die relative Häufigkeit „rot“? (drei Nachkommastellen)`, 1 / 3 + 2 * Math.sqrt((1 / 3) * (2 / 3) / 600), 0.001,
        r`$\tfrac13+2\sqrt{\tfrac{1/3\cdot2/3}{600}}\approx 0{,}333+0{,}038=0{,}372$.`)
    ]),
    uebung("pi-7", "Relative Häufigkeiten üben", [
      zahl(r`Münze, $p=0{,}5$, $n=400$. Obere Grenze des $2\sigma$-Intervalls für $h$?`, 0.55, 0.001, r`$\sqrt{\tfrac{0{,}25}{400}}=0{,}025$, $0{,}5+2\cdot0{,}025=0{,}55$.`),
      zahl(r`Münze, $p=0{,}5$, $n=1600$. Untere Grenze des $2\sigma$-Intervalls für $h$?`, 0.475, 0.001, r`$\sqrt{\tfrac{0{,}25}{1600}}=0{,}0125$, $0{,}5-0{,}025=0{,}475$.`),
      mc(r`Wie ändert sich die Länge des Prognoseintervalls, wenn man $n$ vervierfacht?`, ["sie halbiert sich", "sie viertelt sich", "sie verdoppelt sich", "sie bleibt gleich"], 0, r`Länge $\sim\tfrac{1}{\sqrt n}$, und $\sqrt4=2$.`),
      zahl(r`Lego-Stein: $p=0{,}3$, $n=120$. Untere Grenze des $95\,\%$-Intervalls für $h$? (drei Nachkommastellen)`, 0.3 - 1.96 * Math.sqrt(0.21 / 120), 0.001,
        r`$0{,}3-1{,}96\sqrt{\tfrac{0{,}21}{120}}\approx 0{,}3-0{,}082=0{,}218$.`),
      mc(r`Was muss beim Ablesen im Ellipsendiagramm fest sein?`, ["der Stichprobenumfang $n$", "die relative Häufigkeit $h$", "die Wahrscheinlichkeit $p$", "nichts"], 0, r`Jede Ellipse gehört zu genau einem $n$.`),
      zahl(r`Bei $n=100$ ist ein Prognoseintervall $0{,}2$ lang. Wie lang ist es bei $n=900$ (gleiches $p$)? (drei Nachkommastellen)`, 0.2 / 3, 0.001, r`$\sqrt{900}/\sqrt{100}=3$, also ein Drittel: $\approx 0{,}067$.`)
    ]),
    test("pi-test", [
      zahl(r`Welcher Faktor $c$ gehört zur Sicherheitswahrscheinlichkeit $90\,\%$?`, 1.64, 0.001, r`$90\,\%$: $1{,}64\sigma$.`),
      zahl(r`$n=500$, $p=0{,}4$. Obere Grenze des $95\,\%$-Prognoseintervalls, nach innen gerundet?`, 221, 0.001, r`$200+1{,}96\cdot` + f(s500, 2) + r`\approx ` + f(200 + 1.96 * s500, 2) + r`$, nach innen: $221$.`),
      mc(r`$n=40$, $p=0{,}5$. Laplace-Bedingung?`, [r`erfüllt, $\sigma\approx 3{,}16$`, r`nicht erfüllt, $\sigma=2$`, r`erfüllt, $\sigma=10$`, r`nicht erfüllt, $\sigma=20$`], 0, r`$\sqrt{40\cdot0{,}25}=\sqrt{10}\approx 3{,}16>3$.`),
      zahl(r`$n=1000$, $p=0{,}5$. Obere Grenze des $95\,\%$-Intervalls für $h$? (drei Nachkommastellen)`, 0.5 + 1.96 * Math.sqrt(0.25 / 1000), 0.001, r`$0{,}5+1{,}96\cdot0{,}0158\approx 0{,}531$.`),
      mc(r`Wann ist ein vermutetes $p$ mit einer Stichprobe verträglich?`, ["wenn die Trefferzahl im Prognoseintervall zu $p$ liegt", "wenn $h=p$ genau gilt", "wenn $\\sigma>3$ ist", "wenn die Stichprobe groß ist"], 0, r`So ist Verträglichkeit definiert.`),
      mc(r`Ein Ergebnis liegt außerhalb des $95\,\%$-, aber innerhalb des $99\,\%$-Prognoseintervalls. Die Abweichung ist …`, ["signifikant", "hochsignifikant", "nicht signifikant", "unmöglich"], 0, r`Außerhalb $95\,\%$ heißt signifikant, für hochsignifikant müsste es auch außerhalb $99\,\%$ liegen.`),
      zahl(r`Um welchen Faktor ändert sich die Länge des Prognoseintervalls von $n=100$ auf $n=400$?`, 0.5, 0.001, r`$\tfrac{1}{\sqrt4}=0{,}5$.`),
      mc(r`Was macht die beurteilende Statistik?`, ["Sie schließt von einer Stichprobe auf die Grundgesamtheit", "Sie stellt Daten nur übersichtlich dar", "Sie befragt immer alle", "Sie berechnet nur Mittelwerte"], 0, r`Beschreiben ist deskriptive Statistik.`)
    ])
  ]);

// ===================== Konfidenzintervalle und Stichprobenumfang (Merkteil 13 S. 137–169) =====================
const apfel = ki(9 / 75, 75, 1.96), rad = ki(0.36, 100, 1.96), w400 = ki(0.5, 400, 1.96), wahl = ki(0.5, 625, 1.96), t400 = ki(0.2, 400, 1.96), t200 = ki(0.3, 200, 1.96);
const konfidenz = einheit("konfidenz", "Konfidenzintervalle und Stichprobenumfang", "stochastik",
  "Du schätzt ein unbekanntes p mit einem Konfidenzintervall, deutest es richtig und schätzt den nötigen Stichprobenumfang ab.",
  "Merkteil 13 S. 137–169",
  [
    input("ki-1", "Die Idee", [
      karte("Wer hat recht?",
        r`$36$ von $100$ befragten Schülern fahren Rad. Der Schulleiter: „Also $36\,\%$ aller Schüler.“ Eine Schülerin: „Bei einer anderen Stichprobe wären es vielleicht $30\,\%$ oder $40\,\%$.“ Die Schülerin hat recht: $h=0{,}36$ ist nur eine Schätzung.`),
      karte("Alle passenden p",
        r`Man prüft für viele Vermutungen $p$, ob $h=0{,}36$ im $95\,\%$-Prognoseintervall zu $p$ liegt. Alle $p$, bei denen das klappt, bilden das $95\,\%$-Konfidenzintervall. Hier $[0{,}273;\,0{,}458]$.`),
      karte("Ablesen",
        r`Im Ellipsendiagramm zu $n$ die waagerechte Gerade $h=0{,}36$ einzeichnen. Die Schnittpunkte mit der Ellipse sind die Grenzen. Lateinisch confidere heißt vertrauen: Diesen $p$ muss man nicht misstrauen.`)
    ], [
      mc(r`$h=0{,}36$, $n=100$. Ist die Vermutung $p=0{,}30$ verträglich ($95\,\%$)?`, ["Ja", "Nein"], 0,
        r`Prognoseintervall zu $p=0{,}3$: $0{,}3\pm1{,}96\sqrt{\tfrac{0{,}21}{100}}\approx[0{,}210;\,0{,}390]$. $0{,}36$ liegt drin.`)
    ]),
    input("ki-2", "Konfidenzintervall berechnen", [
      karte("Definition",
        r`Bernoulli-Kette der Länge $n$, beobachtete relative Häufigkeit $h$. Das $95\,\%$-Konfidenzintervall enthält alle $p$, für die $h$ im $95\,\%$-Prognoseintervall zu $p$ liegt. Die Grenzen sind die Lösungen von:`,
        r`h=p\pm1{,}96\cdot\sqrt{\frac{p\,(1-p)}{n}}`),
      karte("Im Rechner",
        r`solve(abs(h-p)=1.96*sqrt(p*(1-p)/n),p) mit Zahlen für $h$ und $n$. Für ein anderes Konfidenzniveau ersetzt man $1{,}96$ durch den Faktor aus den Sigma-Regeln, etwa $2{,}58$ für $99\,\%$.`),
      karte("Richtig deuten",
        r`Die Grenzen hängen von der Stichprobe ab, sie sind zufällig. $p$ selbst ist fest, aber unbekannt. Bei sehr vielen Stichproben würden etwa $95\,\%$ der so berechneten Intervalle das wahre $p$ überdecken.`),
      karte("Prognose oder Konfidenz?",
        r`Prognoseintervall: $p$ bekannt, Vorhersage für $h$ (Grundgesamtheit zu Stichprobe). Konfidenzintervall: $h$ beobachtet, Schätzung für $p$ (Stichprobe zu Grundgesamtheit).`)
    ], [
      zahl(r`$h=0{,}36$, $n=100$. Untere Grenze des $95\,\%$-Konfidenzintervalls? (drei Nachkommastellen)`, rad[0], 0.002, r`Gleichung lösen, ergibt $[` + f(rad[0], 3) + r`;\,` + f(rad[1], 3) + r`]$.`)
    ]),
    uebung("ki-3", "Konfidenzintervalle üben", [
      zahl(r`$9$ von $75$ Äpfeln haben eine Druckstelle. Untere Grenze des $95\,\%$-Konfidenzintervalls für den Anteil? (drei Nachkommastellen)`, apfel[0], 0.002,
        r`$h=0{,}12$. Lösen ergibt $[` + f(apfel[0], 3) + r`;\,` + f(apfel[1], 3) + r`]$.`),
      zahl(r`$9$ von $75$ Äpfeln haben eine Druckstelle. Obere Grenze des $95\,\%$-Konfidenzintervalls? (drei Nachkommastellen)`, apfel[1], 0.002, r`$\approx ` + f(apfel[1], 3) + r`$.`),
      mc(r`Wie deutet man ein $95\,\%$-Konfidenzintervall richtig?`, ["Bei vielen Stichproben überdecken etwa $95\\,\\%$ der so berechneten Intervalle das wahre $p$", "$95\\,\\%$ der Stichproben haben genau dieses $h$", "$p$ schwankt zu $95\\,\\%$ in diesem Intervall", "Das Intervall enthält $95\\,\\%$ der Daten"], 0,
        r`$p$ ist fest. Zufällig sind die Intervallgrenzen.`),
      mc(r`Was ist an einem Konfidenzintervall zufällig?`, ["seine Grenzen", "die Wahrscheinlichkeit $p$", "das Konfidenzniveau", "der Faktor $1{,}96$"], 0, r`Die Grenzen hängen von der gezogenen Stichprobe ab.`),
      zahl(r`$n=400$, $h=0{,}5$. Obere Grenze des $95\,\%$-Konfidenzintervalls? (drei Nachkommastellen)`, w400[1], 0.002, r`$\approx ` + f(w400[1], 3) + r`$.`),
      mc(r`$p$ ist bekannt, gesucht ist ein Bereich für das Ergebnis einer künftigen Stichprobe. Was brauchst du?`, ["ein Prognoseintervall", "ein Konfidenzintervall", "einen Stichprobenumfang", "die Dichtefunktion"], 0, r`Von der Grundgesamtheit auf die Stichprobe: Prognose.`)
    ]),
    input("ki-4", "Stichprobenumfang schätzen", [
      karte("Wie groß muss n sein?",
        r`Die relative Häufigkeit $h$ soll mit $95\,\%$ Sicherheit höchstens um $d$ von $p$ abweichen. Aus $1{,}96\sqrt{\tfrac{p(1-p)}{n}}\leq d$ folgt $n\geq\tfrac{1{,}96^2\,p(1-p)}{d^2}$.`),
      karte("Ohne Vorwissen über p",
        r`$p(1-p)$ ist höchstens $0{,}25$ (bei $p=0{,}5$). Damit ist man auf der sicheren Seite:`,
        r`n\geq\left(\frac{1{,}96}{2d}\right)^2\qquad\text{gröber:}\quad n\geq\frac{1}{d^2}`),
      karte("Beispiel Wahl",
        r`Abweichung höchstens $4$ Prozentpunkte, also $d=0{,}04$. Grob: $n\geq\tfrac{1}{0{,}0016}=625$. Probe mit $h=0{,}5$: Konfidenzintervall $\approx[0{,}461;\,0{,}539]$, die Grenzen liegen etwa $4$ Prozentpunkte von $h$ weg.`)
    ], [
      zahl(r`$d=0{,}04$. Mindest-Stichprobenumfang nach $n\geq\left(\tfrac{1{,}96}{2d}\right)^2$?`, 601, 0.5, r`$\left(\tfrac{1{,}96}{0{,}08}\right)^2=600{,}25$, also $n=601$.`)
    ]),
    uebung("ki-5", "Stichprobenumfang üben", [
      zahl(r`$d=0{,}02$. Stichprobenumfang nach der groben Regel $n\geq\tfrac{1}{d^2}$?`, 2500, 0.5, r`$\tfrac{1}{0{,}0004}=2500$.`),
      zahl(r`$d=0{,}03$. Mindestumfang nach $n\geq\left(\tfrac{1{,}96}{2d}\right)^2$?`, 1068, 0.5, r`$\left(\tfrac{1{,}96}{0{,}06}\right)^2\approx 1067{,}1$, also $1068$.`),
      mc(r`Man will die erlaubte Abweichung $d$ halbieren. Wie ändert sich $n$?`, ["vervierfachen", "verdoppeln", "halbieren", "bleibt gleich"], 0, r`$n\sim\tfrac{1}{d^2}$.`),
      zahl(r`Man weiß schon, dass $p\approx 0{,}1$ ist. Welches $n$ braucht man für $d=0{,}03$ ($95\,\%$)?`, 385, 0.5, r`$\tfrac{1{,}96^2\cdot0{,}1\cdot0{,}9}{0{,}03^2}\approx 384{,}2$, also $385$.`),
      mc(r`Warum rechnet man ohne Vorwissen mit $p(1-p)=0{,}25$?`, [r`Das ist der größte mögliche Wert, so ist $n$ sicher groß genug`, r`Weil $p$ immer $0{,}5$ ist`, "Weil es einfacher aussieht", "Weil $d$ dann null wird"], 0, r`Bei $p=0{,}5$ ist die Streuung am größten.`),
      zahl(r`$n=625$, $h=0{,}5$. Obere Grenze des $95\,\%$-Konfidenzintervalls? (drei Nachkommastellen)`, wahl[1], 0.002, r`$\approx ` + f(wahl[1], 3) + r`$, also rund $4$ Prozentpunkte über $h$.`)
    ]),
    test("ki-test", [
      zahl(r`$n=400$, $h=0{,}2$. Untere Grenze des $95\,\%$-Konfidenzintervalls? (drei Nachkommastellen)`, t400[0], 0.002, r`$\approx ` + f(t400[0], 3) + r`$.`),
      zahl(r`$d=0{,}05$. Stichprobenumfang nach $n\geq\tfrac1{d^2}$?`, 400, 0.5, r`$\tfrac{1}{0{,}0025}=400$.`),
      mc(r`Welche $p$ enthält das Konfidenzintervall zu $h$?`, ["alle $p$, in deren Prognoseintervall $h$ liegt", "nur $p=h$", "alle $p$ zwischen $0$ und $1$", "alle $p$ mit $\\sigma>3$"], 0, r`So ist es definiert.`),
      mc(r`Was passiert mit dem Konfidenzintervall, wenn man $99\,\%$ statt $95\,\%$ nimmt?`, ["Es wird breiter", "Es wird schmaler", "Es bleibt gleich", "Es verschiebt sich"], 0, r`$2{,}58$ statt $1{,}96$: mehr Sicherheit kostet Genauigkeit.`),
      zahl(r`$d=0{,}01$. Mindestumfang nach $n\geq\left(\tfrac{1{,}96}{2d}\right)^2$?`, 9604, 0.5, r`$\left(\tfrac{1{,}96}{0{,}02}\right)^2=98^2=9604$.`),
      zahl(r`$n=200$, $h=0{,}3$. Obere Grenze des $95\,\%$-Konfidenzintervalls? (drei Nachkommastellen)`, t200[1], 0.002, r`$\approx ` + f(t200[1], 3) + r`$.`),
      mc(r`Man beobachtet $h$ und will $p$ schätzen. Welche Richtung ist das?`, ["von der Stichprobe auf die Grundgesamtheit", "von der Grundgesamtheit auf die Stichprobe", "von $p$ auf $\\sigma$", "von $n$ auf $d$"], 0, r`Das ist der Kern der beurteilenden Statistik.`)
    ])
  ]);

module.exports = [normalDichte, prognose, konfidenz];
