// Probeabitur: drei komplette Prüfungen (erhöhtes Niveau, 300 Minuten, 100 BE), Aufbau wie in Thüringen:
// Teil A (30 BE, ohne Hilfsmittel): vier Pflichtaufgaben und zwei von sechs Wahlaufgaben, je 5 BE.
// Teil B (70 BE, mit Rechner und Formeldokument): B1 Analysis 30, B2 Analytische Geometrie 20, B3 Stochastik 20.
// Alle Aufgaben sind selbst geschrieben. Prüfen: node werkzeuge/probeabi-test.js (BE-Summen, Lösungen, KaTeX).
//
// Teilaufgabe: T(be, einheit, text, felder, weg, kriterien, extra)
//   felder    []  = Begründung oder Skizze, wird mit der Musterlösung selbst bewertet
//             Z(beschriftung, lösung, toleranz)   Zahl, auch als Term (27/4, sqrt(ln(4)))
//             F(beschriftung, term, bereich)      Term in x, geprüft mit js/formel.js
//   kriterien [be, text, feldIndex?]  Summe = be. Mit feldIndex hakt die App den Punkt ab, wenn das Feld stimmt.
//   extra     kurz: gehört zur Kurzfassung · kiste: eigener Fragetext für die Fehlerkiste, false = nicht in die Kiste
//             plot: Bild zur Musterlösung · hinweis: Rundung o. Ä.
// Reihenfolge und Anzahl der Teilaufgaben nicht ändern: Die Nummern sind die IDs in der Fehlerkiste.
(function () {
  "use strict";
  const r = String.raw;
  const Z = function (l, loesung, tol) { return { art: "zahl", l: l, loesung: loesung, tol: tol == null ? 0.006 : tol }; };
  const F = function (l, term, bereich) { return { art: "term", l: l, term: term, bereich: bereich || [-2, 2] }; };
  const T = function (be, einheit, text, felder, weg, kriterien, extra) {
    return Object.assign({ be: be, einheit: einheit, text: text, felder: felder, weg: weg, kriterien: kriterien }, extra || {});
  };
  const v = function (a, b, c) { return r`\begin{pmatrix}` + a + r`\\` + b + r`\\` + c + r`\end{pmatrix}`; };
  const KURZ = { kurz: true };

  // ==================================================================== Prüfung 1
  const p1 = {
    id: "p1", titel: "Prüfung 1", themen: "Rückhaltebecken, Pyramidendach, Saatgut",
    a: [
      { id: "a1", gebiet: "analysis", text: r`Gegeben ist die Funktion $f$ mit $f(x)=x^3-3x^2+4$.`, teile: [
        T(2, "kurvendiskussion", r`Zeige, dass $x=2$ sowohl Nullstelle als auch Extremstelle von $f$ ist.`, [],
          [r`$f(2)=8-12+4=0$, also ist $2$ eine Nullstelle.`, r`$f'(x)=3x^2-6x$, $f'(2)=12-12=0$ und $f''(x)=6x-6$, $f''(2)=6>0$. Also liegt bei $x=2$ ein Tiefpunkt.`],
          [[1, r`$f(2)=0$ nachgerechnet`], [1, r`$f'(2)=0$ und $f''(2)\neq0$ (oder Vorzeichenwechsel) gezeigt`]], KURZ),
        T(3, "flaechen", r`Der Graph von $f$ und die $x$-Achse schließen zwischen $x=-1$ und $x=2$ eine Fläche ein. Berechne ihren Inhalt.`, [Z("$A=$", 6.75)],
          [r`$f(-1)=-1-3+4=0$ und $f(x)\geq0$ auf $[-1;2]$.`, r`$A=\int_{-1}^{2}f(x)\,dx=\left[\tfrac14x^4-x^3+4x\right]_{-1}^{2}$`, r`$=(4-8+8)-\left(\tfrac14+1-4\right)=4+\tfrac{11}{4}=\tfrac{27}{4}=6{,}75$`],
          [[1, "Integral mit den richtigen Grenzen"], [1, "Stammfunktion"], [1, "Ergebnis", 0]], KURZ)
      ] },
      { id: "a2", gebiet: "analysis", text: r`Gegeben ist die Funktion $f$ mit $f(x)=(4-2x)\cdot e^x$.`, teile: [
        T(1, "e-funktion", r`Gib die Nullstelle von $f$ an.`, [Z("$x=$", 2)], [r`$e^x\neq0$, also $4-2x=0$ und damit $x=2$.`], [[1, "Nullstelle", 0]]),
        T(2, "e-funktion", r`Bestimme eine Gleichung der Ableitung $f'$.`, [F("$f'(x)=$", "(2-2x)*e^x")],
          [r`Produktregel: $f'(x)=-2\cdot e^x+(4-2x)\cdot e^x=(2-2x)\cdot e^x$`], [[1, "Produktregel angesetzt"], [1, "Term richtig", 0]]),
        T(2, "e-funktion", r`Der Graph von $f$ hat genau einen Wendepunkt. Berechne seine Koordinaten.`, [Z("$x_W=$", 0), Z("$y_W=$", 4)],
          [r`$f''(x)=-2e^x+(2-2x)e^x=-2x\cdot e^x$`, r`$f''(x)=0$ für $x=0$, dort wechselt $f''$ das Vorzeichen. $f(0)=4$, also $W(0\mid4)$.`], [[1, r`$f''(x)=0$ gelöst`, 0], [1, r`$y$-Koordinate`, 1]])
      ] },
      { id: "a3", gebiet: "geometrie", text: r`Gegeben sind die Punkte $A(2\mid1\mid0)$, $B(4\mid3\mid1)$ und $C(3\mid-1\mid2)$.`, teile: [
        T(3, "raum-vektoren", r`Zeige, dass das Dreieck $ABC$ rechtwinklig und gleichschenklig ist.`, [],
          [r`$\overrightarrow{AB}=${v(2, 2, 1)}$, $\overrightarrow{AC}=${v(1, -2, 2)}$`, r`$\overrightarrow{AB}\cdot\overrightarrow{AC}=2-4+2=0$, also rechter Winkel bei $A$.`, r`$|\overrightarrow{AB}|=\sqrt{4+4+1}=3$ und $|\overrightarrow{AC}|=\sqrt{1+4+4}=3$, also gleichschenklig.`],
          [[1, "Verbindungsvektoren"], [1, "Skalarprodukt null"], [1, "gleiche Längen"]], KURZ),
        T(2, "raum-vektoren", r`Das Viereck $ABDC$ ist ein Quadrat. Gib die Koordinaten von $D$ an.`, [Z("$d_1=$", 5), Z("$d_2=$", 1), Z("$d_3=$", 3)],
          [r`$\overrightarrow{OD}=\overrightarrow{OB}+\overrightarrow{AC}=${v(4, 3, 1)}+${v(1, -2, 2)}=${v(5, 1, 3)}$`], [[1, r`Ansatz $\overrightarrow{OB}+\overrightarrow{AC}$`], [1, "Koordinaten"]], KURZ)
      ] },
      { id: "a4", gebiet: "stochastik", text: r`Ein Behälter enthält 4 rote und 6 blaue Kugeln.`, teile: [
        T(2, "zufallsgroessen", r`Es werden zwei Kugeln ohne Zurücklegen gezogen. Berechne die Wahrscheinlichkeit dafür, dass genau eine rote dabei ist.`, [Z("$P=$", 8 / 15, 0.003)],
          [r`$P=2\cdot\tfrac{4}{10}\cdot\tfrac{6}{9}=\tfrac{48}{90}=\tfrac{8}{15}$`], [[1, "beide Pfade"], [1, "Ergebnis", 0]]),
        T(3, "zufallsgroessen", r`Ein zweiter Behälter enthält 3 rote Kugeln und eine unbekannte Anzahl blauer Kugeln. Zieht man zweimal mit Zurücklegen, sind mit der Wahrscheinlichkeit $\tfrac{1}{16}$ beide Kugeln rot. Bestimme die Anzahl der blauen Kugeln.`, [Z("Blaue Kugeln:", 9, 0.001)],
          [r`Mit $b$ blauen Kugeln: $\left(\tfrac{3}{3+b}\right)^2=\tfrac{1}{16}$`, r`$\tfrac{3}{3+b}=\tfrac14$, also $3+b=12$ und $b=9$.`], [[1, "Gleichung aufgestellt"], [1, "Wurzel gezogen"], [1, "Anzahl", 0]])
      ] }
    ],
    wahl: [
      { id: "w1", gebiet: "analysis", text: r`Für jedes $a\in\mathbb{R}$ ist $f_a$ mit $f_a(x)=x^2-2ax+a$ gegeben.`, teile: [
        T(3, "kurvenscharen", r`Bestimme eine Gleichung der Ortskurve, auf der die Tiefpunkte aller Graphen liegen.`, [F("$y=$", "x-x^2")],
          [r`$f_a'(x)=2x-2a=0$ für $x=a$.`, r`$f_a(a)=a^2-2a^2+a=a-a^2$, also $T_a(a\mid a-a^2)$.`, r`Mit $a=x$: $y=x-x^2$`], [[1, r`$x_T=a$`], [1, r`$y_T=a-a^2$`], [1, "Ortskurve", 0]]),
        T(2, "kurvenscharen", r`Alle Graphen verlaufen durch einen gemeinsamen Punkt. Berechne seine Koordinaten.`, [Z("$x=$", 0.5, 0.001), Z("$y=$", 0.25, 0.001)],
          [r`$f_a(x)=x^2+a\cdot(1-2x)$. Der Term hängt nicht von $a$ ab, wenn $1-2x=0$, also $x=\tfrac12$.`, r`$y=\tfrac14$, der Punkt ist $\left(\tfrac12\mid\tfrac14\right)$.`], [[1, r`$x$-Koordinate`, 0], [1, r`$y$-Koordinate`, 1]])
      ] },
      { id: "w2", gebiet: "analysis", text: r`Gegeben ist die Funktion $f$ mit $f(x)=2x\cdot e^{x^2}$.`, teile: [
        T(2, "e-integral", r`Zeige, dass $F$ mit $F(x)=e^{x^2}$ eine Stammfunktion von $f$ ist.`, [], [r`Kettenregel: $F'(x)=e^{x^2}\cdot2x=f(x)$`], [[1, r`$F$ abgeleitet`], [1, r`mit $f$ verglichen`]]),
        T(3, "e-integral", r`Bestimme $k>0$ so, dass $\int_0^k f(x)\,dx=3$ gilt.`, [Z("$k=$", Math.sqrt(Math.log(4)), 0.006)],
          [r`$\int_0^k f(x)\,dx=e^{k^2}-1=3$`, r`$e^{k^2}=4$, also $k^2=\ln 4$ und $k=\sqrt{\ln4}$ (etwa $1{,}18$).`], [[1, "Integral berechnet"], [1, "logarithmiert"], [1, "Ergebnis", 0]])
      ], },
      { id: "w3", gebiet: "geometrie", text: r`Gegeben ist die Ebene $E:\ 2x_1+x_2+2x_3=6$.`, teile: [
        T(2, "abstaende", r`Berechne den Abstand des Koordinatenursprungs von $E$.`, [Z("$d=$", 2)], [r`$d=\dfrac{|0-6|}{\sqrt{4+1+4}}=\dfrac63=2$`], [[1, r`$|\vec n|=3$`], [1, "Abstand", 0]]),
        T(3, "abstaende", r`Der Ursprung wird an $E$ gespiegelt. Berechne die Koordinaten des Bildpunkts $O'$.`, [Z("$x_1=$", 8 / 3), Z("$x_2=$", 4 / 3), Z("$x_3=$", 8 / 3)],
          [r`Lotgerade durch $O$: $\vec x=t\cdot${v(2, 1, 2)}$. Einsetzen in $E$: $9t=6$, also $t=\tfrac23$.`, r`Der Bildpunkt gehört zum doppelten Parameter $t=\tfrac43$: $O'\left(\tfrac83\mid\tfrac43\mid\tfrac83\right)$`], [[1, "Lotgerade"], [1, "Parameter des Lotfußpunkts"], [1, "Bildpunkt"]])
      ] },
      { id: "w4", gebiet: "geometrie", text: r`Gegeben sind die Geraden $g_a:\ \vec x=${v(1, 0, 2)}+r\cdot${v("a", 1, 2)}$ mit $a\in\mathbb{R}$ und $h:\ \vec x=${v(3, 5, 3)}+s\cdot${v(2, -4, 1)}$.`, teile: [
        T(2, "geraden", r`Bestimme $a$ so, dass die Richtungsvektoren von $g_a$ und $h$ zueinander senkrecht sind.`, [Z("$a=$", 1)], [r`$2a-4+2=0$, also $a=1$.`], [[1, "Skalarprodukt null gesetzt"], [1, "Ergebnis", 0]]),
        T(3, "geraden", r`Bestimme $a$ so, dass sich $g_a$ und $h$ schneiden.`, [Z("$a=$", 4)],
          [r`Zweite Zeile: $r=5-4s$. Dritte Zeile: $2+2r=3+s$.`, r`Einsetzen: $2+10-8s=3+s$, also $s=1$ und $r=1$.`, r`Erste Zeile: $1+a=3+2=5$, also $a=4$.`], [[1, "Gleichungssystem"], [1, r`$r=1$ und $s=1$`], [1, "Ergebnis", 0]])
      ] },
      { id: "w5", gebiet: "stochastik", text: r`Eine Basketballspielerin trifft bei jedem Freiwurf unabhängig mit der Wahrscheinlichkeit $x$. Sie wirft dreimal.`, teile: [
        T(2, "bernoulli", r`Gib einen Term für die Wahrscheinlichkeit an, dass sie genau zweimal trifft.`, [F("$P(x)=$", "3x^2*(1-x)", [0.05, 0.95])], [r`$P(x)=\binom32\cdot x^2\cdot(1-x)=3x^2(1-x)$`], [[1, "Binomialkoeffizient 3"], [1, "Term vollständig", 0]]),
        T(3, "bernoulli", r`Bestimme die Trefferwahrscheinlichkeit $x$, für die genau zwei Treffer am wahrscheinlichsten sind.`, [Z("$x=$", 2 / 3, 0.004)],
          [r`$P(x)=3x^2-3x^3$, $P'(x)=6x-9x^2=3x(2-3x)$`, r`$P'(x)=0$ für $x=0$ oder $x=\tfrac23$. Bei $x=\tfrac23$ wechselt $P'$ von plus nach minus, also Maximum.`], [[1, "abgeleitet"], [1, "null gesetzt"], [1, r`$x=\tfrac23$`, 0]])
      ] },
      { id: "w6", gebiet: "stochastik", text: r`Eine Zufallsgröße $X$ nimmt nur die Werte $0$, $1$ und $4$ an. Es gilt $P(X=0)=a$, $P(X=1)=b$, $P(X=4)=\tfrac14$ und $E(X)=1{,}5$.`, teile: [
        T(3, "zufallsgroessen", r`Bestimme $a$ und $b$.`, [Z("$a=$", 0.25, 0.001), Z("$b=$", 0.5, 0.001)],
          [r`$E(X)=b+4\cdot\tfrac14=1{,}5$, also $b=\tfrac12$.`, r`$a+b+\tfrac14=1$, also $a=\tfrac14$.`], [[1, "Gleichung für den Erwartungswert"], [1, r`$b$`, 1], [1, r`$a$`, 0]]),
        T(2, "zufallsgroessen", r`Das Zufallsexperiment wird zweimal unabhängig durchgeführt. Berechne die Wahrscheinlichkeit dafür, dass die Summe der beiden Werte $4$ ist.`, [Z("$P=$", 0.125, 0.001)],
          [r`Summe $4$ gibt es nur mit $0$ und $4$ in beiden Reihenfolgen: $P=2\cdot\tfrac14\cdot\tfrac14=\tfrac18$`], [[1, "beide Reihenfolgen"], [1, "Ergebnis", 0]], { kiste: false })
      ] }
    ],
    b: [
      { id: "b1", gebiet: "analysis", titel: "Rückhaltebecken", text: r`Nach einem Gewitter fließt Wasser in ein Rückhaltebecken. Die Zuflussrate wird durch $z(t)=20t\cdot e^{-0{,}25t}$ beschrieben ($t\geq0$ in Stunden, $z(t)$ in $1000\ \mathrm{m^3}$ pro Stunde). Zu Beginn ($t=0$) enthält das Becken $50\,000\ \mathrm{m^3}$ Wasser.`, teile: [
        T(3, "kurvendiskussion", r`Berechne, wann die Zuflussrate am größten ist, und gib diese Rate an.`, [Z("$t=$", 4), Z("$z=$", 80 / Math.E, 0.06)],
          [r`$z'(t)=20e^{-0{,}25t}-5t\,e^{-0{,}25t}=(20-5t)e^{-0{,}25t}=0$ für $t=4$, Vorzeichenwechsel von plus nach minus.`, r`$z(4)=80e^{-1}\approx29{,}4$, also rund $29\,400\ \mathrm{m^3}$ pro Stunde. Am Rand ist $z(0)=0$, und für $t\to\infty$ geht $z$ gegen $0$.`],
          [[1, r`$z'(t)=0$ angesetzt`], [1, "Zeitpunkt", 0], [1, "Rate", 1]]),
        T(3, "bestaende", r`Zeige, dass $z'(t)=(20-5t)\cdot e^{-0{,}25t}$ gilt. Erkläre, was $z'(t)<0$ für $t>4$ bedeutet und warum die Wassermenge im Becken trotzdem weiter wächst.`, [],
          [r`Produkt- und Kettenregel: $z'(t)=20\cdot e^{-0{,}25t}+20t\cdot(-0{,}25)e^{-0{,}25t}=(20-5t)e^{-0{,}25t}$`, r`$z'(t)<0$ heißt: Die Zuflussrate nimmt ab.`, r`Weil $z(t)$ weiter positiv ist, fließt immer noch Wasser zu, nur langsamer. Die Menge wächst also.`],
          [[1, "Ableitung gezeigt"], [1, "Rate nimmt ab"], [1, r`$z(t)>0$, also wächst die Menge`]]),
        T(3, "kurvendiskussion", r`Berechne, wann die Zuflussrate am stärksten abnimmt, und gib die Änderungsrate zu diesem Zeitpunkt an.`, [Z("$t=$", 8), Z("$z'=$", -20 * Math.exp(-2), 0.01)],
          [r`Gesucht ist das Minimum von $z'$: $z''(t)=(1{,}25t-10)e^{-0{,}25t}=0$ für $t=8$, Vorzeichenwechsel von minus nach plus.`, r`$z'(8)=-20e^{-2}\approx-2{,}71$, also etwa $-2710\ \mathrm{m^3}$ pro Stunde je Stunde.`], [[1, r`$z''(t)=0$ angesetzt`], [1, "Zeitpunkt", 0], [1, "Änderungsrate", 1]]),
        T(3, "wachstum", r`Bestimme den Zeitraum, in dem mehr als $20\,000\ \mathrm{m^3}$ pro Stunde zufließen.`, [Z("von $t_1=$", 1.4296, 0.011), Z("bis $t_2=$", 8.6132, 0.011)],
          [r`Mit dem Rechner: $z(t)=20$ hat die Lösungen $t_1\approx1{,}43$ und $t_2\approx8{,}61$.`, r`Dazwischen ist $z(t)>20$, also gut $7$ Stunden lang.`], [[1, r`Gleichung $z(t)=20$`], [1, r`$t_1$`, 0], [1, r`$t_2$`, 1]]),
        T(2, "e-integral", r`Zeige, dass $Z$ mit $Z(t)=-(80t+320)\cdot e^{-0{,}25t}$ eine Stammfunktion von $z$ ist.`, [],
          [r`$Z'(t)=-80e^{-0{,}25t}+0{,}25(80t+320)e^{-0{,}25t}$`, r`$=(-80+20t+80)e^{-0{,}25t}=20t\cdot e^{-0{,}25t}=z(t)$`], [[1, "Produkt- und Kettenregel"], [1, r`zu $z(t)$ zusammengefasst`]]),
        T(3, "bestaende", r`Berechne die Wassermenge im Becken nach $12$ Stunden (in $1000\ \mathrm{m^3}$).`, [Z("Menge:", 306.27, 0.4)],
          [r`$50+\int_0^{12}z(t)\,dt=50+Z(12)-Z(0)$`, r`$=50-1280e^{-3}+320\approx306{,}3$, also etwa $306\,300\ \mathrm{m^3}$.`], [[1, "Integral über die Rate"], [1, "Anfangsbestand addiert"], [1, "Ergebnis", 0]]),
        T(3, "bestaende", r`Das Becken fasst $350\,000\ \mathrm{m^3}$. Bestimme, nach wie vielen Stunden es voll ist.`, [Z("$t=$", 17.889, 0.06)],
          [r`$50+Z(t)-Z(0)=350$, also $320-(80t+320)e^{-0{,}25t}=300$`, r`Der Rechner liefert $t\approx17{,}9$ Stunden (die zweite Lösung ist negativ).`], [[1, "Gleichung für den Bestand"], [1, "mit dem Rechner gelöst"], [1, "Ergebnis", 0]]),
        T(2, "kurvenscharen", r`Andere Gewitter beschreibt $z_k(t)=20t\cdot e^{-kt}$ mit $k>0$. Bestimme $k$ so, dass die Zuflussrate nach $5$ Stunden am größten ist.`, [Z("$k=$", 0.2, 0.001)],
          [r`$z_k'(t)=20(1-kt)e^{-kt}=0$ für $t=\tfrac1k$. Aus $\tfrac1k=5$ folgt $k=0{,}2$.`], [[1, r`$t=\tfrac1k$`], [1, "Ergebnis", 0]]),
        T(3, "kurvenscharen", r`Für $z_k(t)=20t\cdot e^{-kt}$ fließen langfristig insgesamt $\int_0^\infty z_k(t)\,dt=\tfrac{20}{k^2}$ (in $1000\ \mathrm{m^3}$) zu. Begründe das und bestimme $k$ für einen Gesamtzufluss von $125\,000\ \mathrm{m^3}$.`, [Z("$k=$", 0.4, 0.001)],
          [r`Stammfunktion: $-\left(\tfrac{20t}{k}+\tfrac{20}{k^2}\right)e^{-kt}$. Für $t\to\infty$ geht sie gegen $0$, bei $t=0$ ist sie $-\tfrac{20}{k^2}$. Also ist das Integral $\tfrac{20}{k^2}$.`, r`$\tfrac{20}{k^2}=125$, also $k^2=0{,}16$ und $k=0{,}4$.`], [[2, "Grenzwert mit Stammfunktion oder Rechner begründet"], [1, "Ergebnis", 0]], { selbst: true, kiste: r`Der Gesamtzufluss in ein Becken ist $\tfrac{20}{k^2}$ (in $1000\ \mathrm{m^3}$) mit $k>0$. Für welches $k$ sind es $125\,000\ \mathrm{m^3}$?` }),
        T(3, "rekonstruktion", r`Eine Rampe führt vom Damm auf den Weg. Ihr Profil wird durch eine ganzrationale Funktion $p$ dritten Grades beschrieben. Es beginnt im Punkt $(0\mid4)$ und endet im Punkt $(6\mid0)$, in beiden Punkten verläuft es waagerecht. Bestimme eine Gleichung von $p$.`, [F("$p(x)=$", "x^3/27-x^2/3+4", [0, 6])],
          [r`$p(x)=ax^3+bx^2+cx+d$ mit $p(0)=4$, $p'(0)=0$, $p(6)=0$, $p'(6)=0$`, r`$d=4$, $c=0$, $216a+36b+4=0$, $108a+12b=0$`, r`$b=-9a$, also $-108a+4=0$, $a=\tfrac{1}{27}$ und $b=-\tfrac13$: $p(x)=\tfrac{1}{27}x^3-\tfrac13x^2+4$`], [[1, "vier Bedingungen"], [1, "Gleichungssystem"], [1, "Funktionsgleichung", 0]]),
        T(2, "tangenten", r`Berechne für $p(x)=\tfrac{1}{27}x^3-\tfrac13x^2+4$ die Größe des Neigungswinkels der Rampe an der steilsten Stelle.`, [Z("Winkel in Grad:", 45, 0.1)],
          [r`$p''(x)=\tfrac29x-\tfrac23=0$ für $x=3$, $p'(3)=\tfrac{27}{9}\cdot\tfrac13-2=-1$`, r`$\tan\alpha=1$, also $\alpha=45^\circ$.`], [[1, r`steilste Stelle $x=3$ mit Steigung $-1$`], [1, "Winkel", 0]])
      ] },
      { id: "b2", gebiet: "geometrie", titel: "Pyramidendach", text: r`Das Dach eines Turms ist eine gerade Pyramide mit der quadratischen Grundfläche $A(0\mid0\mid0)$, $B(6\mid0\mid0)$, $C(6\mid6\mid0)$, $D(0\mid6\mid0)$ und der Spitze $S(3\mid3\mid4)$. Eine Längeneinheit entspricht einem Meter.`, teile: [
        T(2, "raum-vektoren", r`Berechne das Volumen des Dachraums in $\mathrm{m^3}$.`, [Z("$V=$", 48)], [r`$V=\tfrac13\cdot6^2\cdot4=48$`], [[1, "Formel mit Grundfläche und Höhe"], [1, "Ergebnis", 0]]),
        T(3, "ebenen", r`Die Dachfläche $BCS$ liegt in einer Ebene $E$. Bestimme die fehlenden Zahlen in $E:\ 4x_1+b\,x_2+c\,x_3=d$.`, [Z("$b=$", 0), Z("$c=$", 3), Z("$d=$", 24)],
          [r`$\overrightarrow{BC}\times\overrightarrow{BS}=${v(0, 6, 0)}\times${v(-3, 3, 4)}=${v(24, 0, 18)}$, gekürzt $\vec n=${v(4, 0, 3)}$`, r`Mit $B$: $d=4\cdot6=24$, also $E:\ 4x_1+3x_3=24$.`], [[1, "Spannvektoren"], [1, "Normalenvektor", 1], [1, r`$d$`, 2]]),
        T(2, "ebenen-lage", r`Berechne die Größe des Neigungswinkels der Dachfläche $BCS$ gegen die Grundfläche.`, [Z("Winkel in Grad:", 53.13, 0.1)],
          [r`$\cos\alpha=\dfrac{\left|${v(4, 0, 3)}\cdot${v(0, 0, 1)}\right|}{5\cdot1}=\dfrac35$, also $\alpha\approx53{,}1^\circ$.`], [[1, "Ansatz"], [1, "Ergebnis", 0]]),
        T(2, "raum-vektoren", r`Die vier Dachflächen sollen neu gedeckt werden. Berechne ihren gesamten Flächeninhalt in $\mathrm{m^2}$.`, [Z("$A=$", 60)],
          [r`Höhe einer Seitenfläche: $\sqrt{3^2+4^2}=5$`, r`$A=4\cdot\tfrac12\cdot6\cdot5=60$`], [[1, "Höhe der Seitenfläche"], [1, "Ergebnis", 0]]),
        T(2, "abstaende", r`Berechne den Abstand des Mittelpunkts $M(3\mid3\mid0)$ der Grundfläche von der Dachfläche in der Ebene $E:\ 4x_1+3x_3=24$.`, [Z("$d=$", 2.4)], [r`$d=\dfrac{|12+0-24|}{5}=2{,}4$`], [[1, "Abstandsformel"], [1, "Ergebnis", 0]]),
        T(3, "abstaende", r`Im Dachraum wird eine möglichst große Kugel aufgehängt, die die Grundfläche und alle vier Dachflächen berührt. Berechne ihren Radius in Metern.`, [Z("$r=$", 1.5)],
          [r`Der Mittelpunkt liegt aus Symmetriegründen bei $(3\mid3\mid r)$.`, r`Abstand von $E:\ 4x_1+3x_3=24$: $\dfrac{|12+3r-24|}{5}=r$`, r`$12-3r=5r$, also $r=1{,}5$.`], [[1, r`Mittelpunkt $(3\mid3\mid r)$`], [1, r`Gleichung Abstand $=r$`], [1, "Ergebnis", 0]]),
        T(3, "geraden", r`Sonnenstrahlen fallen in Richtung $\vec v=${v(1, 2, -2)}$ ein. Berechne die Koordinaten des Schattenpunkts $S'$ der Spitze in der Ebene $x_3=0$.`, [Z("$x_1=$", 5), Z("$x_2=$", 7), Z("$x_3=$", 0)],
          [r`Gerade durch $S$: $\vec x=${v(3, 3, 4)}+t\cdot${v(1, 2, -2)}$`, r`$4-2t=0$, also $t=2$ und $S'(5\mid7\mid0)$. Der Schatten der Spitze liegt außerhalb der Grundfläche.`], [[1, "Gerade"], [1, r`$t=2$`], [1, "Schattenpunkt"]]),
        T(3, "abstaende", r`Von $A$ aus soll eine möglichst kurze Leitung zu einem Punkt $P$ auf der Dachkante $BS$ führen. Berechne die Koordinaten von $P$.`, [Z("$x_1=$", 6 - 27 / 17, 0.011), Z("$x_2=$", 27 / 17, 0.011), Z("$x_3=$", 36 / 17, 0.011)],
          [r`$P(6-3s\mid3s\mid4s)$ mit $0\leq s\leq1$. Die Leitung ist am kürzesten, wenn $\overrightarrow{AP}\perp\overrightarrow{BS}$.`, r`$-3(6-3s)+3\cdot3s+4\cdot4s=-18+34s=0$, also $s=\tfrac{9}{17}$.`, r`$P(4{,}41\mid1{,}59\mid2{,}12)$`], [[1, r`$P$ mit Parameter`], [1, "Orthogonalität oder Minimum"], [1, "Koordinaten"]])
      ] },
      { id: "b3", gebiet: "stochastik", titel: "Saatgut", text: r`Eine Gärtnerei verkauft Sonnenblumensamen. Jeder Samen keimt unabhängig mit der Wahrscheinlichkeit $0{,}85$.`, teile: [
        T(2, "binomial", r`Es werden $50$ Samen gesät. Berechne die Wahrscheinlichkeit dafür, dass genau $43$ keimen.`, [Z("$P=$", 0.1575, 0.001)], [r`$X\sim B(50;\,0{,}85)$: $P(X=43)=\binom{50}{43}\cdot0{,}85^{43}\cdot0{,}15^{7}\approx0{,}157$`], [[1, "Binomialverteilung mit Parametern"], [1, "Ergebnis", 0]], KURZ),
        T(2, "binomial", r`Berechne die Wahrscheinlichkeit dafür, dass von $50$ Samen mindestens $40$ keimen.`, [Z("$P=$", 0.8801, 0.001)], [r`$P(X\geq40)=1-P(X\leq39)\approx0{,}880$`], [[1, "Gegenereignis oder Bereich"], [1, "Ergebnis", 0]], KURZ),
        T(3, "bernoulli", r`Bestimme, wie viele Samen man mindestens säen muss, damit mit einer Wahrscheinlichkeit von mindestens $99\,\%$ wenigstens einer nicht keimt.`, [Z("$n=$", 29, 0.001)],
          [r`$1-0{,}85^n\geq0{,}99$, also $0{,}85^n\leq0{,}01$`, r`$n\geq\dfrac{\ln0{,}01}{\ln0{,}85}\approx28{,}3$, also mindestens $29$ Samen.`], [[1, "Ansatz mit Gegenereignis"], [1, "Ungleichung gelöst"], [1, "aufgerundet", 0]], KURZ),
        T(4, "prognose", r`Auf einem Feld werden $400$ Samen gesät. Berechne Erwartungswert und Standardabweichung der Anzahl der keimenden Samen und die Wahrscheinlichkeit dafür, dass die Anzahl höchstens um eine Standardabweichung vom Erwartungswert abweicht.`, [Z(r`$\mu=$`, 340), Z(r`$\sigma=$`, 7.1414, 0.011), Z("$P=$", 0.7066, 0.003)],
          [r`$\mu=400\cdot0{,}85=340$, $\sigma=\sqrt{400\cdot0{,}85\cdot0{,}15}\approx7{,}14$`, r`$P(333\leq X\leq347)\approx0{,}707$`], [[1, r`$\mu$`, 0], [1, r`$\sigma$`, 1], [1, r`ganzzahlige Grenzen $333$ und $347$`], [1, "Wahrscheinlichkeit", 2]]),
        T(2, "normal-dichte", r`Die Höhe der Pflanzen nach drei Wochen ist normalverteilt mit $\mu=24\ \mathrm{cm}$ und $\sigma=3\ \mathrm{cm}$. Berechne die Wahrscheinlichkeit dafür, dass eine Pflanze zwischen $20\ \mathrm{cm}$ und $28\ \mathrm{cm}$ hoch ist.`, [Z("$P=$", 0.8176, 0.001)], [r`$P(20\leq H\leq28)\approx0{,}818$ (normCdf mit $\mu=24$, $\sigma=3$)`], [[1, "Ansatz"], [1, "Ergebnis", 0]]),
        T(2, "normal-dichte", r`Die Höhe ist normalverteilt mit $\mu=24\ \mathrm{cm}$ und $\sigma=3\ \mathrm{cm}$. Die höchsten $10\,\%$ der Pflanzen werden als „Premium“ verkauft. Bestimme die Mindesthöhe in cm.`, [Z("Höhe:", 27.845, 0.06)], [r`$P(H\leq h)=0{,}9$, mit invNorm folgt $h\approx27{,}8$.`], [[1, r`$P(H\leq h)=0{,}9$`], [1, "Ergebnis", 0]]),
        T(3, "zufallsgroessen", r`Eine Samenmischung besteht zu $60\,\%$ aus Sorte $A$ und zu $40\,\%$ aus Sorte $B$. Insgesamt keimen $85\,\%$ der Samen, von Sorte $A$ sind es $90\,\%$. Berechne den Anteil der Samen der Sorte $B$, die keimen.`, [Z("Anteil:", 0.775, 0.001)],
          [r`Totale Wahrscheinlichkeit: $0{,}6\cdot0{,}9+0{,}4\cdot p=0{,}85$`, r`$p=\dfrac{0{,}85-0{,}54}{0{,}4}=0{,}775$`], [[1, "Baumdiagramm oder Vierfeldertafel"], [1, "Gleichung"], [1, "Ergebnis", 0]], KURZ),
        T(2, "zufallsgroessen", r`Eine Samenmischung besteht zu $60\,\%$ aus Sorte $A$, davon keimen $90\,\%$. Insgesamt keimen $85\,\%$ der Mischung. Ein zufällig gewählter Samen ist nicht gekeimt. Berechne die Wahrscheinlichkeit dafür, dass er zu Sorte $A$ gehört.`, [Z("$P=$", 0.4, 0.001)], [r`$P=\dfrac{0{,}6\cdot0{,}1}{0{,}15}=0{,}4$`], [[1, "bedingte Wahrscheinlichkeit angesetzt"], [1, "Ergebnis", 0]])
      ] }
    ]
  };

  // ==================================================================== Prüfung 2
  const p2 = {
    id: "p2", titel: "Prüfung 2", themen: "Solaranlage, Drohnen, Displays",
    a: [
      { id: "a1", gebiet: "analysis", text: r`Gegeben ist die Funktion $f$ mit $f(x)=\tfrac14x^4-2x^2$.`, teile: [
        T(2, "kurvendiskussion", r`Berechne alle Nullstellen von $f$, der Größe nach.`, [Z("$x_1=$", -2 * Math.SQRT2, 0.02), Z("$x_2=$", 0, 0.001), Z("$x_3=$", 2 * Math.SQRT2, 0.02)],
          [r`$x^2\left(\tfrac14x^2-2\right)=0$, also $x=0$ oder $x^2=8$.`, r`$x_1=-\sqrt8$, $x_2=0$, $x_3=\sqrt8$`], [[1, "ausgeklammert", 1], [1, r`$\pm\sqrt8$`, 2]], KURZ),
        T(3, "tangenten", r`Bestimme eine Gleichung der Tangente an den Graphen von $f$ im Punkt $P(1\mid f(1))$.`, [F("$t(x)=$", "-3x+5/4")],
          [r`$f(1)=\tfrac14-2=-\tfrac74$, $f'(x)=x^3-4x$, $f'(1)=-3$`, r`$-\tfrac74=-3\cdot1+n$, also $n=\tfrac54$ und $t(x)=-3x+\tfrac54$.`], [[1, r`$f(1)$`], [1, r`$f'(1)=-3$`], [1, "Gleichung", 0]], KURZ)
      ] },
      { id: "a2", gebiet: "analysis", text: r`Betrachtet werden Integrale mit der Funktion $x\mapsto\tfrac2x$ für $x>0$.`, teile: [
        T(2, "e-integral", r`Berechne $\int_1^e\left(\tfrac2x+2x\right)dx$.`, [Z("Wert:", Math.E * Math.E + 1, 0.012)], [r`$\left[2\ln x+x^2\right]_1^e=(2+e^2)-(0+1)=e^2+1$`], [[1, "Stammfunktion"], [1, "Ergebnis", 0]]),
        T(3, "e-integral", r`Bestimme $k>1$ so, dass $\int_1^k\tfrac2x\,dx=6$ gilt.`, [Z("$k=$", Math.exp(3), 0.02)], [r`$2\ln k-2\ln1=6$, also $\ln k=3$ und $k=e^3$.`], [[1, "Integral als Term"], [1, r`$\ln k=3$`], [1, "Ergebnis", 0]])
      ] },
      { id: "a3", gebiet: "geometrie", text: r`Gegeben sind die Geraden $g:\ \vec x=${v(1, 2, 3)}+r\cdot${v(2, -1, 2)}$ und $h:\ \vec x=${v(2, 1, 6)}+s\cdot${v(1, 0, -1)}$.`, teile: [
        T(3, "geraden", r`Die Geraden schneiden sich. Berechne die Koordinaten des Schnittpunkts.`, [Z("$x_1=$", 3), Z("$x_2=$", 1), Z("$x_3=$", 5)],
          [r`Zweite Zeile: $2-r=1$, also $r=1$. Erste Zeile: $1+2=2+s$, also $s=1$.`, r`Dritte Zeile: $3+2=5$ und $6-1=5$, passt. $S(3\mid1\mid5)$`], [[1, "gleichgesetzt"], [1, r`$r=1$, $s=1$ mit Probe`], [1, "Schnittpunkt"]]),
        T(2, "geraden", r`Zeige, dass $g$ und $h$ zueinander senkrecht sind.`, [], [r`$${v(2, -1, 2)}\cdot${v(1, 0, -1)}=2+0-2=0$, also stehen die Richtungsvektoren senkrecht aufeinander.`], [[1, "Skalarprodukt der Richtungsvektoren"], [1, "Folgerung"]])
      ] },
      { id: "a4", gebiet: "stochastik", text: r`Bei einem Glücksrad gewinnt man mit der Wahrscheinlichkeit $0{,}5$ nichts, mit der Wahrscheinlichkeit $0{,}3$ zwei Euro und mit der Wahrscheinlichkeit $0{,}2$ fünf Euro. Der Einsatz pro Spiel beträgt zwei Euro.`, teile: [
        T(2, "zufallsgroessen", r`Berechne den Erwartungswert des Gewinns pro Spiel (Auszahlung minus Einsatz) in Euro.`, [Z("$E=$", -0.4, 0.001)], [r`$E=0{,}3\cdot2+0{,}2\cdot5-2=1{,}6-2=-0{,}4$`], [[1, "erwartete Auszahlung"], [1, "Ergebnis", 0]], KURZ),
        T(3, "zufallsgroessen", r`Statt fünf Euro wird ein anderer Betrag ausgezahlt, alles andere bleibt. Bestimme diesen Betrag so, dass das Spiel fair ist.`, [Z("Betrag in €:", 7, 0.001)], [r`Fair heißt: erwartete Auszahlung gleich Einsatz.`, r`$0{,}3\cdot2+0{,}2\cdot x=2$, also $0{,}2x=1{,}4$ und $x=7$.`], [[1, "Bedingung für fair"], [1, "Gleichung"], [1, "Ergebnis", 0]], KURZ)
      ] }
    ],
    wahl: [
      { id: "w1", gebiet: "analysis", text: r`Für jedes $k>0$ ist $f_k$ mit $f_k(x)=x\cdot e^{-kx}$ gegeben. Der Graph hat genau einen Hochpunkt.`, teile: [
        T(3, "kurvenscharen", r`Bestimme eine Gleichung der Ortskurve der Hochpunkte.`, [F("$y=$", "x/e", [0.2, 4])],
          [r`$f_k'(x)=(1-kx)e^{-kx}=0$ für $x=\tfrac1k$`, r`$f_k\left(\tfrac1k\right)=\tfrac1k e^{-1}$`, r`Mit $x=\tfrac1k$: $y=\tfrac{x}{e}$`], [[1, r`$x_H=\tfrac1k$`], [1, r`$y_H=\tfrac{1}{ke}$`], [1, "Ortskurve", 0]]),
        T(2, "kurvenscharen", r`Bestimme $k$ so, dass der Hochpunkt die $y$-Koordinate $1$ hat.`, [Z("$k=$", 1 / Math.E, 0.004)], [r`$\tfrac{1}{k\cdot e}=1$, also $k=\tfrac1e$.`], [[1, "Gleichung"], [1, "Ergebnis", 0]])
      ] },
      { id: "w2", gebiet: "analysis", text: r`Der Graph von $f$ mit $f(x)=2\sqrt x$ rotiert über dem Intervall $[0;3]$ um die $x$-Achse.`, teile: [
        T(2, "rotation", r`Berechne das Volumen des entstehenden Körpers.`, [Z("$V=$", 18 * Math.PI, 0.06)], [r`$V=\pi\int_0^3 4x\,dx=\pi\left[2x^2\right]_0^3=18\pi$`], [[1, "Integral"], [1, "Ergebnis", 0]]),
        T(3, "rotation", r`Die Ebene senkrecht zur $x$-Achse an der Stelle $x=c$ teilt den Körper in zwei Teile mit gleichem Volumen. Bestimme $c$.`, [Z("$c=$", 3 / Math.SQRT2, 0.011)], [r`$\pi\int_0^c4x\,dx=2\pi c^2=9\pi$`, r`$c^2=4{,}5$, also $c=\sqrt{4{,}5}=\tfrac{3}{\sqrt2}$ (etwa $2{,}12$).`], [[1, "Teilvolumen als Term"], [1, "Gleichung"], [1, "Ergebnis", 0]])
      ] },
      { id: "w3", gebiet: "geometrie", text: r`Gegeben sind die Punkte $A(0\mid0\mid0)$, $B(4\mid0\mid0)$ und $C_t(t\mid3\mid4)$ mit $t\in\mathbb{R}$.`, teile: [
        T(3, "raum-vektoren", r`Zeige, dass der Flächeninhalt des Dreiecks $ABC_t$ nicht von $t$ abhängt.`, [],
          [r`$\overrightarrow{AB}\times\overrightarrow{AC_t}=${v(4, 0, 0)}\times${v("t", 3, 4)}=${v(0, -16, 12)}$`, r`$A=\tfrac12\sqrt{16^2+12^2}=10$ für jedes $t$. (Oder: Die Höhe über $AB$ ist immer $\sqrt{3^2+4^2}=5$.)`], [[1, "Ansatz mit Kreuzprodukt oder Höhe"], [1, "Rechnung"], [1, r`Ergebnis $10$, unabhängig von $t$`]]),
        T(2, "raum-vektoren", r`Begründe, dass das Dreieck für kein $t$ einen rechten Winkel bei $C_t$ hat.`, [],
          [r`$\overrightarrow{C_tA}\cdot\overrightarrow{C_tB}=-t(4-t)+9+16=t^2-4t+25$`, r`$=(t-2)^2+21>0$, das Skalarprodukt wird also nie null.`], [[1, "Skalarprodukt als Term"], [1, "nie null, mit Begründung"]])
      ] },
      { id: "w4", gebiet: "geometrie", text: r`Für jedes $a\in\mathbb{R}$ ist die Ebene $E_a:\ a\,x_1+2x_2-a\,x_3=4$ gegeben.`, teile: [
        T(2, "abstaende", r`Bestimme $a$ so, dass der Punkt $P(3\mid1\mid1)$ in $E_a$ liegt.`, [Z("$a=$", 1)], [r`$3a+2-a=4$, also $2a=2$ und $a=1$.`], [[1, "eingesetzt"], [1, "Ergebnis", 0]]),
        T(3, "abstaende", r`Zeige, dass die Gerade $g:\ \vec x=${v(0, 2, 0)}+r\cdot${v(1, 0, 1)}$ in allen Ebenen $E_a$ liegt.`, [],
          [r`Punkt auf $g$: $(r\mid2\mid r)$. Einsetzen: $a\cdot r+2\cdot2-a\cdot r=4$`, r`Das stimmt für alle $r$ und alle $a$, also liegt $g$ in jeder Ebene.`], [[1, r`allgemeiner Punkt $(r\mid2\mid r)$`], [1, "eingesetzt"], [1, r`Aussage für alle $r$ und $a$`]])
      ] },
      { id: "w5", gebiet: "stochastik", text: r`Eine binomialverteilte Zufallsgröße $X$ hat den Erwartungswert $12$ und die Standardabweichung $3$.`, teile: [
        T(3, "binomial", r`Bestimme die Parameter $n$ und $p$.`, [Z("$n=$", 48, 0.001), Z("$p=$", 0.25, 0.001)],
          [r`$n\cdot p=12$ und $n\cdot p\cdot(1-p)=9$`, r`$1-p=\tfrac{9}{12}$, also $p=\tfrac14$ und $n=48$.`], [[1, "beide Gleichungen"], [1, r`$p$`, 1], [1, r`$n$`, 0]]),
        T(2, "binomial", r`Die Zufallsgröße $Y$ ist binomialverteilt mit $n=48$ und $p=\tfrac34$, $X$ mit $n=48$ und $p=\tfrac14$. Gib die Zahl $k$ an, für die $P(Y=k)=P(X=10)$ aus Symmetriegründen gilt.`, [Z("$k=$", 38, 0.001)], [r`$10$ Treffer bei $p=\tfrac14$ sind so wahrscheinlich wie $10$ Nieten bei $p=\tfrac34$, also $k=48-10=38$.`], [[1, "Treffer und Nieten getauscht"], [1, "Ergebnis", 0]])
      ] },
      { id: "w6", gebiet: "stochastik", text: r`$A$ und $B$ sind stochastisch unabhängige Ereignisse mit $P(A)=0{,}4$ und $P(A\cup B)=0{,}7$.`, teile: [
        T(3, "zufallsgroessen", r`Berechne $P(B)$.`, [Z("$P(B)=$", 0.5, 0.001)], [r`$P(A\cup B)=P(A)+P(B)-P(A)\cdot P(B)$`, r`$0{,}7=0{,}4+0{,}6\cdot P(B)$, also $P(B)=0{,}5$.`], [[1, "Additionssatz"], [1, "Unabhängigkeit benutzt"], [1, "Ergebnis", 0]]),
        T(2, "zufallsgroessen", r`Berechne die Wahrscheinlichkeit dafür, dass genau eines der beiden Ereignisse eintritt.`, [Z("$P=$", 0.5, 0.001)], [r`$P=0{,}4\cdot0{,}5+0{,}6\cdot0{,}5=0{,}5$`], [[1, "beide Fälle"], [1, "Ergebnis", 0]])
      ] }
    ],
    b: [
      { id: "b1", gebiet: "analysis", titel: "Solaranlage", text: r`Die Leistung einer Solaranlage an einem wolkenlosen Tag wird durch $P(t)=0{,}005\,t^2(12-t)^2$ für $0\leq t\leq12$ beschrieben ($t$ in Stunden nach 6 Uhr, $P(t)$ in Kilowatt).`, teile: [
        T(2, "kurvendiskussion", r`Skizziere den Graphen von $P$ für $0\leq t\leq12$.`, [],
          [r`Der Graph berührt die $t$-Achse bei $0$ und $12$, ist symmetrisch zu $t=6$ und hat dort seinen Hochpunkt bei $6{,}48$.`], [[1, r`Form: Berührstellen bei $0$ und $12$, symmetrisch`], [1, r`Hochpunkt bei etwa $(6\mid6{,}5)$, Achsen beschriftet`]], { skizze: true, plot: { term: "0.005*x^2*(12-x)^2", x: [0, 12], y: [0, 7], namen: ["t", "P"] } }),
        T(3, "kurvendiskussion", r`Berechne, wann die Leistung am größten ist, und gib die größte Leistung an.`, [Z("$t=$", 6), Z("$P=$", 6.48)],
          [r`$P'(t)=0{,}01\,t(12-t)(12-2t)=0$ für $t=0$, $t=6$, $t=12$`, r`$P(0)=P(12)=0$ und $P(6)=0{,}005\cdot36\cdot36=6{,}48$, also um 12 Uhr mit $6{,}48\ \mathrm{kW}$.`], [[1, r`$P'(t)=0$ angesetzt`], [1, "Zeitpunkt", 0], [1, "Leistung", 1]]),
        T(3, "kurvendiskussion", r`Berechne, wann die Leistung am Vormittag am stärksten zunimmt, und gib die momentane Änderungsrate dort an (in kW pro Stunde).`, [Z("$t=$", 2.5359, 0.011), Z("$P'=$", 1.6628, 0.006)],
          [r`$P''(t)=0{,}06\,(t^2-12t+24)=0$ für $t=6\pm\sqrt{12}$`, r`Vormittags: $t=6-\sqrt{12}\approx2{,}54$, also gegen 8:32 Uhr. $P'(2{,}54)\approx1{,}66$`], [[1, r`$P''(t)=0$ angesetzt`], [1, "Zeitpunkt", 0], [1, "Änderungsrate", 1]]),
        T(3, "bestaende", r`Berechne die Energie, die die Anlage an diesem Tag liefert (in kWh).`, [Z("$W=$", 41.472, 0.05)], [r`$W=\int_0^{12}P(t)\,dt=0{,}005\left[\tfrac15t^5-6t^4+48t^3\right]_0^{12}\approx41{,}5$`], [[1, "Energie als Integral"], [1, "Grenzen 0 und 12"], [1, "Ergebnis", 0]]),
        T(3, "kurvendiskussion", r`Bestimme den Zeitraum, in dem die Leistung über $4\ \mathrm{kW}$ liegt.`, [Z("von $t_1=$", 3.2223, 0.011), Z("bis $t_2=$", 8.7777, 0.011)],
          [r`$P(t)=4$ mit dem Rechner: $t_1\approx3{,}22$ und $t_2\approx8{,}78$ (von etwa 9:13 Uhr bis 14:47 Uhr).`], [[1, r`Gleichung $P(t)=4$`], [1, r`$t_1$`, 0], [1, r`$t_2$`, 1]]),
        T(2, "integral", r`Die Anlage liefert zwischen 6 und 18 Uhr insgesamt $41{,}472\ \mathrm{kWh}$. Berechne die mittlere Leistung in diesen zwölf Stunden (in kW).`, [Z(r`$\overline P=$`, 3.456, 0.01)], [r`$\overline P=\tfrac{1}{12}\int_0^{12}P(t)\,dt=\tfrac{41{,}472}{12}\approx3{,}46$`], [[1, "Mittelwert über das Integral"], [1, "Ergebnis", 0]]),
        T(4, "flaechen", r`Das Haus verbraucht durchgehend $2\ \mathrm{kW}$. Liefert die Anlage mehr, fließt der Überschuss in einen Speicher. Berechne die Energie, die an diesem Tag in den Speicher fließt (in kWh).`, [Z("$W=$", 22.528, 0.05)],
          [r`$P(t)=2$: $t(12-t)=20$, also $t=2$ und $t=10$.`, r`$\int_2^{10}(P(t)-2)\,dt=38{,}528-16\approx22{,}5$`], [[2, r`Grenzen $2$ und $10$`], [1, r`Integral über $P(t)-2$`], [1, "Ergebnis", 0]]),
        T(3, "wachstum", r`Nach Sonnenuntergang kühlt ein Solarmodul ab: $T(t)=20+30\cdot e^{-kt}$ ($t$ in Minuten, $T$ in °C). Nach $10$ Minuten ist es noch $38$ °C warm. Bestimme $k$.`, [Z("$k=$", 0.05108, 0.0006)],
          [r`$20+30e^{-10k}=38$, also $e^{-10k}=0{,}6$`, r`$k=-\tfrac{\ln0{,}6}{10}\approx0{,}0511$`], [[1, "Gleichung"], [1, "logarithmiert"], [1, "Ergebnis", 0]]),
        T(2, "wachstum", r`Für die Temperatur eines Solarmoduls gilt $T(t)=20+30\cdot e^{-0{,}0511t}$ ($t$ in Minuten). Berechne, nach wie vielen Minuten es noch $25$ °C warm ist.`, [Z("$t=$", 35.07, 0.12)], [r`$e^{-0{,}0511t}=\tfrac16$, also $t=\tfrac{\ln6}{0{,}0511}\approx35{,}1$`], [[1, "Gleichung"], [1, "Ergebnis", 0]]),
        T(2, "e-funktion", r`Für die Temperatur eines Solarmoduls gilt $T(t)=20+30\cdot e^{-0{,}0511t}$ ($t$ in Minuten, $T$ in °C). Berechne die momentane Änderungsrate zu Beginn (in °C pro Minute).`, [Z("$T'(0)=$", -1.533, 0.006)], [r`$T'(t)=-0{,}0511\cdot30\cdot e^{-0{,}0511t}$, $T'(0)\approx-1{,}53$`], [[1, "Ableitung"], [1, "Ergebnis mit Vorzeichen", 0]]),
        T(3, "kurvenscharen", r`Größere Anlagen beschreibt $P_a(t)=a\,t^2(12-t)^2$ mit $a>0$. Begründe, dass das Maximum für jedes $a$ um 12 Uhr liegt, und bestimme $a$ für eine Tagesenergie von $50\ \mathrm{kWh}$.`, [Z("$a=$", 0.006028, 0.00004)],
          [r`$a$ ist nur ein positiver Faktor: $P_a'(t)=a\cdot(t^2(12-t)^2)'$ hat für jedes $a$ dieselben Nullstellen mit denselben Vorzeichenwechseln.`, r`$a\cdot\int_0^{12}t^2(12-t)^2\,dt=8294{,}4\,a=50$, also $a\approx0{,}00603$.`], [[1, r`Begründung mit dem Faktor $a$`], [1, r`$8294{,}4\,a=50$`], [1, "Ergebnis", 0]], { selbst: true, kiste: false })
      ] },
      { id: "b2", gebiet: "geometrie", titel: "Drohnen", text: r`Zwei Drohnen fliegen geradlinig mit konstanter Geschwindigkeit. Nach $t$ Sekunden ist die erste im Punkt $\vec x=${v(0, 50, 20)}+t\cdot${v(6, 2, 3)}$ und die zweite im Punkt $\vec x=${v(80, 10, 66)}+t\cdot${v(-2, 6, -3)}$. Eine Längeneinheit entspricht einem Meter, der Boden liegt in der Ebene $x_3=0$.`, teile: [
        T(2, "raum-vektoren", r`Berechne die Geschwindigkeit der ersten Drohne in Metern pro Sekunde und in Kilometern pro Stunde.`, [Z("in m/s:", 7), Z("in km/h:", 25.2, 0.02)], [r`$\sqrt{36+4+9}=7$, also $7\ \mathrm{m/s}=7\cdot3{,}6\ \mathrm{km/h}=25{,}2\ \mathrm{km/h}$.`], [[1, "in m/s", 0], [1, "in km/h", 1]], KURZ),
        T(2, "geraden", r`Berechne, nach wie vielen Sekunden die erste Drohne $110\ \mathrm{m}$ hoch ist und wie viele Meter sie bis dahin geflogen ist.`, [Z("$t=$", 30), Z("Strecke:", 210)], [r`$20+3t=110$, also $t=30$.`, r`Strecke: $30\cdot7=210$ Meter`], [[1, "Zeit", 0], [1, "Strecke", 1]], KURZ),
        T(2, "ebenen-lage", r`Berechne die Größe des Winkels, unter dem die erste Drohne gegenüber der Horizontalen steigt.`, [Z("Winkel in Grad:", 25.377, 0.1)], [r`$\sin\alpha=\tfrac37$, also $\alpha\approx25{,}4^\circ$.`], [[1, "Ansatz"], [1, "Ergebnis", 0]], KURZ),
        T(4, "geraden", r`Zeige, dass die Flugbahnen der beiden Drohnen windschief sind.`, [],
          [r`Die Richtungsvektoren $${v(6, 2, 3)}$ und $${v(-2, 6, -3)}$ sind keine Vielfachen voneinander, also sind die Bahnen nicht parallel.`, r`Gleichsetzen: $6r=80-2s$, $50+2r=10+6s$, $20+3r=66-3s$`, r`Aus den ersten beiden Gleichungen: $r=10$, $s=10$. Dritte Gleichung: $20+30=50$, aber $66-30=36$. Widerspruch.`, r`Kein Schnittpunkt und nicht parallel, also windschief.`], [[1, "nicht parallel"], [1, "Gleichungssystem"], [1, "Widerspruch"], [1, "Folgerung windschief"]], KURZ),
        T(4, "abstaende", r`Beide Drohnen starten gleichzeitig ($t=0$). Bestimme, wann sie sich am nächsten sind, und gib ihren Abstand zu diesem Zeitpunkt an.`, [Z("$t=$", 9.2759, 0.03), Z("Abstand:", 11.6264, 0.03)],
          [r`Verbindungsvektor zur Zeit $t$: $${v("80-8t", "-40+4t", "46-6t")}$`, r`$d(t)=\sqrt{(80-8t)^2+(4t-40)^2+(46-6t)^2}$`, r`Minimum mit dem Rechner oder über $d^2$: $t\approx9{,}28$ und $d\approx11{,}6$ Meter`], [[1, "Verbindungsvektor zur gleichen Zeit"], [1, "Abstandsfunktion"], [1, "Zeitpunkt", 0], [1, "Abstand", 1]]),
        T(3, "ebenen-lage", r`Ein Hang liegt in der Ebene $E:\ x_1-2x_2+6x_3=8$. Berechne die Koordinaten des Punkts, in dem die zweite Drohne den Hang trifft.`, [Z("$x_1=$", 52), Z("$x_2=$", 94), Z("$x_3=$", 24)],
          [r`Einsetzen: $(80-2t)-2(10+6t)+6(66-3t)=456-32t=8$`, r`$t=14$, Treffpunkt $(52\mid94\mid24)$`], [[1, "Gerade in Ebene eingesetzt"], [1, r`$t=14$`], [1, "Punkt"]]),
        T(3, "ebenen-lage", r`Berechne die Größe des Winkels zwischen der Flugrichtung $${v(-2, 6, -3)}$ der zweiten Drohne und dem Hang $E:\ x_1-2x_2+6x_3=8$.`, [Z("Winkel in Grad:", 45.556, 0.1)],
          [r`$\sin\beta=\dfrac{\left|${v(-2, 6, -3)}\cdot${v(1, -2, 6)}\right|}{7\cdot\sqrt{41}}=\dfrac{32}{7\sqrt{41}}\approx0{,}714$`, r`$\beta\approx45{,}6^\circ$`], [[1, "Skalarprodukt mit Normalenvektor"], [1, "Sinus statt Kosinus"], [1, "Ergebnis", 0]])
      ] },
      { id: "b3", gebiet: "stochastik", titel: "Displays", text: r`Ein Werk stellt Displays her. Erfahrungsgemäß sind $4\,\%$ davon defekt, unabhängig voneinander.`, teile: [
        T(2, "binomial", r`Berechne die Wahrscheinlichkeit dafür, dass unter $200$ Displays höchstens $8$ defekt sind.`, [Z("$P=$", 0.5926, 0.001)], [r`$X\sim B(200;\,0{,}04)$: $P(X\leq8)\approx0{,}593$`], [[1, "Binomialverteilung mit Parametern"], [1, "Ergebnis", 0]]),
        T(3, "binomial", r`Berechne die Wahrscheinlichkeit dafür, dass unter $200$ Displays mindestens $5$ und höchstens $12$ defekt sind.`, [Z("$P=$", 0.8451, 0.001)], [r`$P(5\leq X\leq12)=P(X\leq12)-P(X\leq4)\approx0{,}845$`], [[1, "Bereich richtig übersetzt"], [1, "Ansatz mit Verteilungsfunktion"], [1, "Ergebnis", 0]]),
        T(2, "bernoulli", r`Die Displays laufen nacheinander vom Band. Berechne die Wahrscheinlichkeit dafür, dass das zehnte Display das erste defekte ist.`, [Z("$P=$", 0.0277, 0.0004)], [r`$P=0{,}96^9\cdot0{,}04\approx0{,}0277$`], [[1, "neunmal intakt, dann defekt"], [1, "Ergebnis", 0]]),
        T(2, "zufallsgroessen", r`Ein Prüfgerät meldet ein defektes Display mit der Wahrscheinlichkeit $0{,}98$. Ein intaktes meldet es fälschlich mit der Wahrscheinlichkeit $0{,}03$. Berechne die Wahrscheinlichkeit dafür, dass es bei einem zufälligen Display einen Defekt meldet.`, [Z("$P=$", 0.068, 0.0006)], [r`$0{,}04\cdot0{,}98+0{,}96\cdot0{,}03=0{,}0392+0{,}0288=0{,}068$`], [[1, "beide Pfade"], [1, "Ergebnis", 0]]),
        T(3, "zufallsgroessen", r`Ein Prüfgerät meldet ein defektes Display mit der Wahrscheinlichkeit $0{,}98$ und ein intaktes fälschlich mit der Wahrscheinlichkeit $0{,}03$. Es meldet bei einem Display einen Defekt. Berechne die Wahrscheinlichkeit dafür, dass das Display wirklich defekt ist.`, [Z("$P=$", 0.5765, 0.002)], [r`$P(\text{defekt}\mid\text{Meldung})=\dfrac{0{,}04\cdot0{,}98}{0{,}068}\approx0{,}576$`], [[1, "bedingte Wahrscheinlichkeit"], [1, "Zähler und Nenner"], [1, "Ergebnis", 0]]),
        T(3, "konfidenz", r`Nach einer Umstellung sind in einer Stichprobe von $500$ Displays $32$ defekt. Bestimme ein Konfidenzintervall für den Anteil defekter Displays zur Sicherheitswahrscheinlichkeit $95\,\%$ ($c=1{,}96$).`, [Z("untere Grenze:", 0.0457, 0.0036), Z("obere Grenze:", 0.089, 0.0038)],
          [r`$h=\tfrac{32}{500}=0{,}064$`, r`$|0{,}064-p|\leq1{,}96\sqrt{\dfrac{p(1-p)}{500}}$ mit dem Rechner lösen: $[0{,}046;\,0{,}089]$`, r`Mit der Näherung $h\pm1{,}96\sqrt{\tfrac{h(1-h)}{n}}$ kommt $[0{,}043;\,0{,}085]$ heraus. Beides zählt.`], [[1, r`$h=0{,}064$`], [1, "Ansatz"], [1, "Intervall"]]),
        T(2, "konfidenz", r`Das $95\,\%$-Konfidenzintervall für den Anteil defekter Displays nach der Umstellung ist etwa $[0{,}046;\,0{,}089]$. Beurteile, ob die Angabe „$4\,\%$ defekt“ noch zum Ergebnis der Stichprobe passt.`, [],
          [r`$0{,}04$ liegt nicht im Intervall. Die Stichprobe spricht dafür, dass der Anteil gestiegen ist.`, r`Sicher ist das nicht: Das Verfahren liefert nur in etwa $95\,\%$ der Fälle ein Intervall, das den wahren Anteil enthält.`], [[1, r`$0{,}04$ liegt nicht im Intervall`], [1, "Folgerung ohne absolute Sicherheit"]]),
        T(3, "konfidenz", r`Der Anteil $p$ defekter Displays ist unbekannt. Bestimme, wie groß eine Stichprobe mindestens sein muss, damit das $95\,\%$-Konfidenzintervall ($c=1{,}96$) für jedes mögliche $p$ höchstens $0{,}04$ breit ist. Rechne mit der Näherungsformel.`, [Z("$n=$", 2401, 0.5)],
          [r`Breite: $2\cdot1{,}96\sqrt{\dfrac{p(1-p)}{n}}\leq0{,}04$, am größten für $p=0{,}5$`, r`$n\geq\dfrac{1{,}96^2\cdot0{,}25}{0{,}02^2}=2401$`], [[1, "Breite als Term"], [1, r`ungünstigster Fall $p=0{,}5$`], [1, "Ergebnis", 0]])
      ] }
    ]
  };

  // ==================================================================== Prüfung 3
  const p3 = {
    id: "p3", titel: "Prüfung 3", themen: "Hafen und Welle, Sonnensegel, E-Bikes",
    a: [
      { id: "a1", gebiet: "analysis", text: r`Gegeben ist die Funktion $f$ mit $f(x)=x^3-6x^2+9x$.`, teile: [
        T(3, "kurvendiskussion", r`Berechne die Koordinaten des Hochpunkts des Graphen von $f$.`, [Z("$x_H=$", 1), Z("$y_H=$", 4)],
          [r`$f'(x)=3x^2-12x+9=3(x-1)(x-3)=0$ für $x=1$ und $x=3$`, r`$f''(x)=6x-12$, $f''(1)=-6<0$, also Hochpunkt $H(1\mid4)$.`], [[1, r`$f'(x)=0$ angesetzt`], [1, r`$x=1$ als Maximum`, 0], [1, r`$y$-Koordinate`, 1]]),
        T(2, "kurvendiskussion", r`Berechne die Koordinaten des Wendepunkts.`, [Z("$x_W=$", 2), Z("$y_W=$", 2)], [r`$f''(x)=6x-12=0$ für $x=2$, $f'''(2)=6\neq0$, $f(2)=8-24+18=2$. Also $W(2\mid2)$.`], [[1, r`$x$-Koordinate`, 0], [1, r`$y$-Koordinate`, 1]])
      ] },
      { id: "a2", gebiet: "analysis", text: r`Gegeben ist die Funktion $g$ mit $g(x)=e^{2x}-4e^x$.`, teile: [
        T(2, "e-funktion", r`Berechne die Nullstelle von $g$.`, [Z("$x=$", Math.log(4), 0.006)], [r`$e^x\cdot(e^x-4)=0$, also $e^x=4$ und $x=\ln4$.`], [[1, r`$e^x$ ausgeklammert`], [1, "Nullstelle", 0]]),
        T(3, "e-funktion", r`Der Graph von $g$ hat genau einen Tiefpunkt. Berechne seine Koordinaten.`, [Z("$x_T=$", Math.log(2), 0.006), Z("$y_T=$", -4)],
          [r`$g'(x)=2e^{2x}-4e^x=2e^x(e^x-2)=0$ für $x=\ln2$`, r`$g(\ln2)=4-8=-4$, also $T(\ln2\mid-4)$.`], [[1, "Ableitung"], [1, r`$x$-Koordinate`, 0], [1, r`$y$-Koordinate`, 1]])
      ] },
      { id: "a3", gebiet: "geometrie", text: r`Die Ebene $E$ enthält die Punkte $A(3\mid0\mid0)$, $B(0\mid3\mid0)$ und $C(0\mid0\mid1{,}5)$.`, teile: [
        T(2, "ebenen", r`Bestimme die fehlenden Zahlen in $E:\ x_1+b\,x_2+c\,x_3=d$.`, [Z("$b=$", 1), Z("$c=$", 2), Z("$d=$", 3)], [r`Achsenabschnittsform: $\tfrac{x_1}{3}+\tfrac{x_2}{3}+\tfrac{x_3}{1{,}5}=1$. Mal $3$: $x_1+x_2+2x_3=3$`], [[1, "Ansatz"], [1, "Gleichung"]], KURZ),
        T(3, "ebenen-lage", r`Eine Gerade $g$ verläuft durch $P(2\mid2\mid4)$ und steht senkrecht auf $E:\ x_1+x_2+2x_3=3$. Berechne die Koordinaten des Schnittpunkts von $g$ und $E$.`, [Z("$x_1=$", 0.5), Z("$x_2=$", 0.5), Z("$x_3=$", 1)],
          [r`$g:\ \vec x=${v(2, 2, 4)}+r\cdot${v(1, 1, 2)}$`, r`$(2+r)+(2+r)+2(4+2r)=12+6r=3$, also $r=-1{,}5$.`, r`Schnittpunkt $(0{,}5\mid0{,}5\mid1)$`], [[1, "Gerade mit Normalenvektor"], [1, "Parameter"], [1, "Schnittpunkt"]], KURZ)
      ] },
      { id: "a4", gebiet: "stochastik", text: r`Die Zufallsgröße $X$ ist normalverteilt mit dem Erwartungswert $50$. Es gilt $P(X\leq46)=0{,}2$.`, teile: [
        T(2, "normal-dichte", r`Gib $P(46\leq X\leq54)$ an.`, [Z("$P=$", 0.6, 0.001)], [r`Symmetrie zu $50$: $P(X\geq54)=0{,}2$, also $P=1-2\cdot0{,}2=0{,}6$.`], [[1, "Symmetrie benutzt"], [1, "Ergebnis", 0]], KURZ),
        T(3, "normal-dichte", r`Das Zufallsexperiment wird dreimal unabhängig durchgeführt. Berechne die Wahrscheinlichkeit dafür, dass mindestens einmal ein Wert über $54$ auftritt.`, [Z("$P=$", 0.488, 0.001)], [r`$P(X>54)=0{,}2$`, r`$P=1-0{,}8^3=1-0{,}512=0{,}488$`], [[1, r`$P(X>54)=0{,}2$`], [1, "Gegenereignis"], [1, "Ergebnis", 0]], KURZ)
      ] }
    ],
    wahl: [
      { id: "w1", gebiet: "analysis", text: r`Einem Parabelbogen zu $f(x)=12-x^2$ wird oberhalb der $x$-Achse ein Rechteck einbeschrieben. Eine Seite liegt auf der $x$-Achse, die oberen Ecken liegen bei $(-x\mid f(x))$ und $(x\mid f(x))$ mit $0<x<\sqrt{12}$.`, teile: [
        T(2, "rekonstruktion", r`Gib einen Term für den Flächeninhalt des Rechtecks an.`, [F("$A(x)=$", "2x*(12-x^2)", [0.2, 3.3])], [r`Breite $2x$, Höhe $f(x)$: $A(x)=2x(12-x^2)=24x-2x^3$`], [[1, r`Breite $2x$`], [1, "Term", 0]]),
        T(3, "rekonstruktion", r`Berechne den größtmöglichen Flächeninhalt.`, [Z(r`$A_{\max}=$`, 32)], [r`$A'(x)=24-6x^2=0$ für $x=2$ (nur positiv)`, r`$A''(2)=-24<0$, also Maximum. $A(2)=4\cdot8=32$`], [[1, r`$A'(x)=0$`], [1, r`$x=2$ als Maximum`], [1, "Ergebnis", 0]])
      ] },
      { id: "w2", gebiet: "analysis", text: r`Gegeben sind die Funktionen $f(x)=x^2$ und $g_a(x)=a\cdot x$ mit $a>0$. Ihre Graphen schließen eine Fläche ein.`, teile: [
        T(2, "flaechen", r`Berechne den Flächeninhalt für $a=3$.`, [Z("$A=$", 4.5)], [r`Schnittstellen $0$ und $3$: $\int_0^3(3x-x^2)\,dx=\left[\tfrac32x^2-\tfrac13x^3\right]_0^3=13{,}5-9=4{,}5$`], [[1, "Integral mit Grenzen"], [1, "Ergebnis", 0]]),
        T(3, "flaechen", r`Bestimme $a$ so, dass der Flächeninhalt $36$ beträgt.`, [Z("$a=$", 6)], [r`$A(a)=\int_0^a(ax-x^2)\,dx=\tfrac12a^3-\tfrac13a^3=\tfrac16a^3$`, r`$\tfrac16a^3=36$, also $a^3=216$ und $a=6$.`], [[1, r`Grenzen $0$ und $a$`], [1, r`$\tfrac16a^3$`], [1, "Ergebnis", 0]])
      ] },
      { id: "w3", gebiet: "geometrie", text: r`Gegeben sind die Gerade $g:\ \vec x=${v(1, 0, 1)}+r\cdot${v(2, 1, 2)}$ und der Punkt $P(4\mid6\mid4)$.`, teile: [
        T(3, "abstaende", r`Berechne die Koordinaten des Punkts $F$ auf $g$, der $P$ am nächsten liegt.`, [Z("$x_1=$", 5), Z("$x_2=$", 2), Z("$x_3=$", 5)],
          [r`$F(1+2r\mid r\mid1+2r)$, $\overrightarrow{PF}=${v("2r-3", "r-6", "2r-3")}$`, r`$\overrightarrow{PF}\cdot${v(2, 1, 2)}=9r-18=0$, also $r=2$ und $F(5\mid2\mid5)$.`], [[1, r`$\overrightarrow{PF}$ mit Parameter`], [1, "Orthogonalität"], [1, "Lotfußpunkt"]]),
        T(2, "abstaende", r`$P$ wird an der Geraden $g$ gespiegelt. Der Lotfußpunkt ist $F(5\mid2\mid5)$. Gib die Koordinaten des Bildpunkts $P'$ an.`, [Z("$x_1=$", 6), Z("$x_2=$", -2), Z("$x_3=$", 6)], [r`$\overrightarrow{OP'}=\overrightarrow{OP}+2\cdot\overrightarrow{PF}=${v(4, 6, 4)}+2\cdot${v(1, -4, 1)}=${v(6, -2, 6)}$`], [[1, "Ansatz"], [1, "Bildpunkt"]])
      ] },
      { id: "w4", gebiet: "geometrie", text: r`Gegeben sind die Vektoren $\vec a=${v(1, 2, "t")}$, $\vec b=${v(2, 1, 1)}$ und $\vec c=${v(4, 5, 3)}$ mit $t\in\mathbb{R}$.`, teile: [
        T(3, "lineare-abhaengigkeit", r`Bestimme $t$ so, dass die drei Vektoren linear abhängig sind.`, [Z("$t=$", 1)],
          [r`Ansatz $\vec c=r\cdot\vec a+s\cdot\vec b$: $r+2s=4$, $2r+s=5$`, r`Daraus $r=2$ und $s=1$. Dritte Zeile: $2t+1=3$, also $t=1$.`], [[1, "Ansatz"], [1, r`$r$ und $s$`], [1, "Ergebnis", 0]]),
        T(2, "lineare-abhaengigkeit", r`Stelle $\vec c$ für $t=1$ als Linearkombination $\vec c=r\cdot\vec a+s\cdot\vec b$ dar.`, [Z("$r=$", 2), Z("$s=$", 1)], [r`$2\cdot${v(1, 2, 1)}+1\cdot${v(2, 1, 1)}=${v(4, 5, 3)}$`], [[1, r`$r$`, 0], [1, r`$s$`, 1]])
      ] },
      { id: "w5", gebiet: "stochastik", text: r`In einer Gruppe sind fünf Personen, darunter Mira und Jonas.`, teile: [
        T(3, "bernoulli", r`Die fünf stellen sich zufällig in einer Reihe auf. Berechne die Wahrscheinlichkeit dafür, dass Mira und Jonas nebeneinander stehen.`, [Z("$P=$", 0.4, 0.001)], [r`Insgesamt $5!=120$ Reihenfolgen.`, r`Mira und Jonas als Block: $4!\cdot2=48$. Also $P=\tfrac{48}{120}=\tfrac25$.`], [[1, r`$5!$ Reihenfolgen`], [1, r`Block: $4!\cdot2$`], [1, "Ergebnis", 0]]),
        T(2, "bernoulli", r`Drei der fünf Personen werden ausgelost. Berechne die Wahrscheinlichkeit dafür, dass Mira und Jonas beide dabei sind.`, [Z("$P=$", 0.3, 0.001)], [r`$P=\dfrac{\binom22\cdot\binom31}{\binom53}=\dfrac{3}{10}$`], [[1, r`$\binom53=10$ Möglichkeiten`], [1, "Ergebnis", 0]])
      ] },
      { id: "w6", gebiet: "stochastik", text: r`Die Funktion $f$ mit $f(x)=k\cdot x\cdot(2-x)$ für $0\leq x\leq2$ (und $0$ sonst) ist die Dichtefunktion einer Zufallsgröße $X$.`, teile: [
        T(3, "normal-dichte", r`Bestimme $k$.`, [Z("$k=$", 0.75, 0.001)], [r`$\int_0^2(2x-x^2)\,dx=4-\tfrac83=\tfrac43$`, r`$k\cdot\tfrac43=1$, also $k=\tfrac34$.`], [[1, "Fläche muss 1 sein"], [1, "Integral"], [1, "Ergebnis", 0]]),
        T(2, "normal-dichte", r`Gib $P(X\leq1)$ an und begründe ohne neue Rechnung.`, [Z("$P=$", 0.5, 0.001)], [r`Der Graph von $f$ ist symmetrisch zu $x=1$. Also liegt genau die halbe Fläche links davon: $P(X\leq1)=\tfrac12$.`], [[1, "Symmetrie als Begründung"], [1, "Ergebnis", 0]], { selbst: true, kiste: false })
      ] }
    ],
    b: [
      { id: "b1", gebiet: "analysis", titel: "Hafen und Welle", text: r`In einem Hafen wird die Wassertiefe durch $h(t)=3+1{,}5\cdot\sin\left(\tfrac{\pi}{6}t\right)$ beschrieben ($t$ in Stunden nach Mitternacht, $h(t)$ in Metern).`, teile: [
        T(2, "trigonometrie", r`Gib die größte und die kleinste Wassertiefe an.`, [Z("größte:", 4.5), Z("kleinste:", 1.5)], [r`Der Sinus liegt zwischen $-1$ und $1$: größte Tiefe $3+1{,}5=4{,}5$, kleinste $3-1{,}5=1{,}5$.`], [[1, "größte Tiefe", 0], [1, "kleinste Tiefe", 1]], KURZ),
        T(2, "trigonometrie", r`Bestimme die Periode und den ersten Zeitpunkt nach Mitternacht, zu dem das Wasser am höchsten steht.`, [Z("Periode:", 12), Z("$t=$", 3)], [r`Periode $\dfrac{2\pi}{\pi/6}=12$ Stunden`, r`Maximum bei $\tfrac{\pi}{6}t=\tfrac{\pi}{2}$, also $t=3$.`], [[1, "Periode", 0], [1, "Zeitpunkt", 1]], KURZ),
        T(3, "trigonometrie", r`Ein Schiff braucht mindestens $4\ \mathrm{m}$ Wassertiefe. Bestimme den Zeitraum in den ersten zwölf Stunden, in dem es einlaufen kann.`, [Z("von $t_1=$", 1.3937, 0.011), Z("bis $t_2=$", 4.6063, 0.011)],
          [r`$\sin\left(\tfrac{\pi}{6}t\right)=\tfrac23$ für $0\leq t\leq12$`, r`$t_1\approx1{,}39$ und $t_2\approx4{,}61$, also etwa von 1:24 Uhr bis 4:36 Uhr.`], [[1, r`Gleichung $h(t)=4$`], [1, r`$t_1$`, 0], [1, r`$t_2$`, 1]], KURZ),
        T(2, "trigonometrie", r`Berechne, mit welcher größten Geschwindigkeit das Wasser steigt (in Metern pro Stunde).`, [Z(r`$h'_{\max}=$`, 0.7854, 0.006)], [r`$h'(t)=1{,}5\cdot\tfrac{\pi}{6}\cos\left(\tfrac{\pi}{6}t\right)$`, r`Der Kosinus ist höchstens $1$, also $h'_{\max}=\tfrac{\pi}{4}\approx0{,}79$.`], [[1, "Ableitung"], [1, "Ergebnis", 0]]),
        T(3, "integral", r`Berechne die mittlere Wassertiefe in den ersten sechs Stunden.`, [Z(r`$\overline h=$`, 3.9549, 0.006)], [r`$\overline h=\tfrac16\int_0^6h(t)\,dt=\tfrac16\left[3t-\tfrac{9}{\pi}\cos\left(\tfrac{\pi}{6}t\right)\right]_0^6$`, r`$=\tfrac16\left(18+\tfrac{18}{\pi}\right)=3+\tfrac3\pi\approx3{,}95$`], [[1, "Mittelwert als Integral"], [1, "Stammfunktion oder Rechner"], [1, "Ergebnis", 0]], KURZ),
        T(3, "e-funktion", r`Das Profil einer Welle wird durch $f(x)=2x^2\cdot e^{-x}$ für $x\geq0$ beschrieben ($x$ und $f(x)$ in Metern). Berechne die Koordinaten des Hochpunkts.`, [Z("$x_H=$", 2), Z("$y_H=$", 1.0827, 0.006)],
          [r`$f'(x)=(4x-2x^2)e^{-x}=2x(2-x)e^{-x}=0$ für $x=0$ und $x=2$`, r`Bei $x=2$ wechselt $f'$ von plus nach minus. $f(2)=8e^{-2}\approx1{,}08$`], [[1, "Ableitung"], [1, r`$x$-Koordinate`, 0], [1, r`$y$-Koordinate`, 1]]),
        T(3, "e-funktion", r`Berechne die beiden Wendestellen von $f(x)=2x^2\cdot e^{-x}$, die kleinere zuerst.`, [Z("$x_1=$", 2 - Math.SQRT2, 0.006), Z("$x_2=$", 2 + Math.SQRT2, 0.006)],
          [r`$f''(x)=(2x^2-8x+4)e^{-x}=0$, also $x^2-4x+2=0$`, r`$x=2\pm\sqrt2$, also $x_1\approx0{,}59$ und $x_2\approx3{,}41$ (jeweils mit Vorzeichenwechsel).`], [[1, "zweite Ableitung"], [1, r`$x_1$`, 0], [1, r`$x_2$`, 1]]),
        T(2, "kurvendiskussion", r`Skizziere den Graphen von $f(x)=2x^2\cdot e^{-x}$ für $0\leq x\leq6$.`, [], [r`Der Graph startet waagerecht in $(0\mid0)$, steigt bis zum Hochpunkt $(2\mid1{,}08)$ und nähert sich danach der $x$-Achse.`], [[1, "Tiefpunkt im Ursprung und Hochpunkt richtig"], [1, r`Krümmungswechsel, Annäherung an die $x$-Achse`]], { skizze: true, plot: { term: "2x^2*e^(-x)", x: [0, 6], y: [0, 1.25], namen: ["x", "f(x)"] } }),
        T(4, "e-integral", r`Zeige, dass $F(x)=-(2x^2+4x+4)e^{-x}$ eine Stammfunktion von $f(x)=2x^2e^{-x}$ ist, und berechne den Inhalt der Querschnittsfläche der Welle zwischen $x=0$ und $x=6$ (in $\mathrm{m^2}$).`, [Z("$A=$", 3.7521, 0.006)],
          [r`$F'(x)=-(4x+4)e^{-x}+(2x^2+4x+4)e^{-x}=2x^2e^{-x}=f(x)$`, r`$A=F(6)-F(0)=-100e^{-6}+4\approx3{,}75$`], [[1, "Produktregel"], [1, r`zu $f(x)$ zusammengefasst`], [1, r`$F(6)-F(0)$`], [1, "Ergebnis", 0]], { selbst: true, kiste: r`$F(x)=-(2x^2+4x+4)e^{-x}$ ist eine Stammfunktion von $f(x)=2x^2e^{-x}$. Berechne $\int_0^6f(x)\,dx$.` }),
        T(4, "tangenten", r`Vom Ursprung aus geht eine Gerade mit positiver Steigung, die den Graphen von $f(x)=2x^2\cdot e^{-x}$ berührt. Bestimme die Berührstelle und die Steigung der Geraden.`, [Z("$x_B=$", 1), Z("$m=$", 2 / Math.E, 0.006)],
          [r`Berührbedingung: $f'(x)=\dfrac{f(x)}{x}$ für $x>0$`, r`$(4x-2x^2)e^{-x}=2x\,e^{-x}$, also $4-2x=2$ und $x=1$.`, r`$m=f'(1)=2e^{-1}\approx0{,}74$`], [[2, "Berührbedingung aufgestellt"], [1, "Berührstelle", 0], [1, "Steigung", 1]]),
        T(2, "e-integral", r`Untersuche, welchem Wert sich $\int_0^b2x^2e^{-x}\,dx$ für $b\to\infty$ nähert.`, [Z("Grenzwert:", 4)], [r`$\int_0^b f(x)\,dx=4-(2b^2+4b+4)e^{-b}$`, r`Die e-Funktion überwiegt, der zweite Summand geht gegen $0$. Der Grenzwert ist $4$.`], [[1, r`Integral in Abhängigkeit von $b$`], [1, "Grenzwert", 0]])
      ] },
      { id: "b2", gebiet: "geometrie", titel: "Sonnensegel", text: r`Ein dreieckiges Sonnensegel hat die Eckpunkte $P(6\mid1\mid2)$, $Q(0\mid3\mid3)$ und $R(2\mid1\mid4)$. Eine Längeneinheit entspricht einem Meter, der Boden liegt in der Ebene $x_3=0$.`, teile: [
        T(3, "ebenen", r`Das Segel liegt in einer Ebene $E$. Bestimme die fehlenden Zahlen in $E:\ x_1+b\,x_2+c\,x_3=d$.`, [Z("$b=$", 2), Z("$c=$", 2), Z("$d=$", 12)],
          [r`$\overrightarrow{PQ}\times\overrightarrow{PR}=${v(-6, 2, 1)}\times${v(-4, 0, 2)}=${v(4, 8, 8)}$, gekürzt $\vec n=${v(1, 2, 2)}$`, r`Mit $P$: $d=6+2+4=12$, also $E:\ x_1+2x_2+2x_3=12$.`], [[1, "Spannvektoren"], [1, "Normalenvektor", 1], [1, r`$d$`, 2]]),
        T(2, "raum-vektoren", r`Berechne den Flächeninhalt des Segels in $\mathrm{m^2}$.`, [Z("$A=$", 6)], [r`$A=\tfrac12\left|${v(4, 8, 8)}\right|=\tfrac12\cdot12=6$`], [[1, "Ansatz"], [1, "Ergebnis", 0]]),
        T(2, "raum-vektoren", r`Berechne die Größe des Innenwinkels des Segels bei $P$.`, [Z("Winkel in Grad:", 24.775, 0.1)], [r`$\cos\alpha=\dfrac{\overrightarrow{PQ}\cdot\overrightarrow{PR}}{|\overrightarrow{PQ}|\cdot|\overrightarrow{PR}|}=\dfrac{24+0+2}{\sqrt{41}\cdot\sqrt{20}}\approx0{,}908$, also $\alpha\approx24{,}8^\circ$.`], [[1, "Ansatz"], [1, "Ergebnis", 0]]),
        T(2, "ebenen-lage", r`Das Segel liegt in der Ebene $E:\ x_1+2x_2+2x_3=12$. Damit Regen abläuft, muss es gegenüber dem Boden um mindestens $15^\circ$ geneigt sein. Berechne die Größe des Neigungswinkels.`, [Z("Winkel in Grad:", 48.19, 0.1)], [r`$\cos\beta=\dfrac{2}{3\cdot1}$, also $\beta\approx48{,}2^\circ$. Das reicht.`], [[1, "Ansatz mit Normalenvektoren"], [1, "Ergebnis", 0]]),
        T(2, "abstaende", r`Über dem Segel hängt eine Lampe im Punkt $L(4\mid6\mid7)$. Berechne ihren Abstand von der Ebene $E:\ x_1+2x_2+2x_3=12$.`, [Z("$d=$", 6)], [r`$d=\dfrac{|4+12+14-12|}{3}=6$`], [[1, "Abstandsformel"], [1, "Ergebnis", 0]]),
        T(2, "abstaende", r`Berechne den Fußpunkt $F$ des Lots von $L(4\mid6\mid7)$ auf die Ebene $E:\ x_1+2x_2+2x_3=12$.`, [Z("$x_1=$", 2), Z("$x_2=$", 2), Z("$x_3=$", 3)], [r`Lotgerade $\vec x=${v(4, 6, 7)}+t\cdot${v(1, 2, 2)}$ einsetzen: $30+9t=12$, also $t=-2$ und $F(2\mid2\mid3)$.`], [[1, "Lotgerade"], [1, "Fußpunkt"]]),
        T(3, "ebenen", r`Zeige, dass der Punkt $F(2\mid2\mid3)$ im Inneren des Dreiecks $PQR$ liegt.`, [],
          [r`$\overrightarrow{PF}=r\cdot\overrightarrow{PQ}+s\cdot\overrightarrow{PR}$: $-6r-4s=-4$, $2r=1$, $r+2s=1$`, r`$r=\tfrac12$ und $s=\tfrac14$, alle drei Gleichungen stimmen.`, r`$r>0$, $s>0$ und $r+s=\tfrac34<1$, also liegt $F$ im Inneren.`], [[1, "Ansatz"], [1, r`$r$ und $s$`], [1, r`Bedingungen $r,s>0$ und $r+s<1$`]]),
        T(2, "geraden", r`Sonnenstrahlen fallen in Richtung $${v(1, 1, -1)}$ ein. Gib die Koordinaten des Schattenpunkts der Ecke $Q(0\mid3\mid3)$ auf dem Boden $x_3=0$ an.`, [Z("$x_1=$", 3), Z("$x_2=$", 6), Z("$x_3=$", 0)], [r`$${v(0, 3, 3)}+t\cdot${v(1, 1, -1)}$ mit $3-t=0$, also $t=3$: $Q'(3\mid6\mid0)$`], [[1, "Gerade mit Parameter"], [1, "Schattenpunkt"]]),
        T(2, "abstaende", r`Die Lampe $L$ hat vom Segel $PQR$ den Abstand $6\ \mathrm{m}$, das Segel hat den Flächeninhalt $6\ \mathrm{m^2}$. Berechne das Volumen der Pyramide $PQRL$ in $\mathrm{m^3}$.`, [Z("$V=$", 12)], [r`$V=\tfrac13\cdot6\cdot6=12$`], [[1, "Formel"], [1, "Ergebnis", 0]])
      ] },
      { id: "b3", gebiet: "stochastik", titel: "E-Bikes", text: r`In einer Stadt fahren $35\,\%$ der Radfahrerinnen und Radfahrer ein E-Bike.`, teile: [
        T(2, "binomial", r`$80$ zufällig ausgewählte Personen auf dem Rad werden befragt. Berechne die Wahrscheinlichkeit dafür, dass genau $30$ ein E-Bike fahren.`, [Z("$P=$", 0.0824, 0.0006)], [r`$X\sim B(80;\,0{,}35)$: $P(X=30)\approx0{,}082$`], [[1, "Binomialverteilung mit Parametern"], [1, "Ergebnis", 0]]),
        T(2, "binomial", r`Berechne die Wahrscheinlichkeit dafür, dass von $80$ Personen mehr als $25$ ein E-Bike fahren.`, [Z("$P=$", 0.7183, 0.001)], [r`$P(X>25)=1-P(X\leq25)\approx0{,}718$`], [[1, r`$P(X\geq26)$ erkannt`], [1, "Ergebnis", 0]]),
        T(3, "prognose", r`An einem Tag werden $1000$ Räder gezählt. Bestimme ein Prognoseintervall für die Anzahl der E-Bikes zur Sicherheitswahrscheinlichkeit $95\,\%$ ($c=1{,}96$, ganzzahlige Grenzen).`, [Z("von:", 320.7, 0.8), Z("bis:", 379.3, 0.8)],
          [r`$\mu=350$, $\sigma=\sqrt{1000\cdot0{,}35\cdot0{,}65}\approx15{,}08$`, r`$350\pm1{,}96\cdot15{,}08\approx350\pm29{,}6$, also $[321;\,379]$ (nach innen gerundet; $320$ und $380$ zählen auch).`], [[1, r`$\mu$ und $\sigma$`], [1, r`$\mu\pm1{,}96\sigma$`], [1, "Intervall"]]),
        T(3, "binomial", r`Bestimme, wie viele Personen man mindestens befragen muss, um mit einer Wahrscheinlichkeit von mindestens $90\,\%$ wenigstens $10$ E-Bike-Fahrende zu treffen.`, [Z("$n=$", 38, 0.001)],
          [r`Gesucht ist das kleinste $n$ mit $P(X\geq10)\geq0{,}9$.`, r`Ausprobieren mit dem Rechner: $n=37$ gibt $0{,}885$, $n=38$ gibt $0{,}904$. Also $n=38$.`], [[1, r`$P(X\geq10)\geq0{,}9$`], [1, "zwei Nachbarwerte geprüft"], [1, "Ergebnis", 0]]),
        T(2, "normal-dichte", r`Die Ladezeit eines E-Bike-Akkus ist normalverteilt mit $\mu=4{,}5\ \mathrm{h}$ und $\sigma=0{,}6\ \mathrm{h}$. Berechne die Wahrscheinlichkeit dafür, dass das Laden länger als $5{,}4\ \mathrm{h}$ dauert.`, [Z("$P=$", 0.0668, 0.0006)], [r`$P(T>5{,}4)\approx0{,}067$ (das sind $1{,}5\sigma$ über dem Erwartungswert)`], [[1, "Ansatz"], [1, "Ergebnis", 0]]),
        T(3, "normal-dichte", r`Die Ladezeit eines Akkus ist normalverteilt mit $\mu=4{,}5\ \mathrm{h}$ und $\sigma=0{,}6\ \mathrm{h}$. Bestimme das zum Erwartungswert symmetrische Intervall, in dem $80\,\%$ der Ladezeiten liegen.`, [Z("von:", 3.7311, 0.011), Z("bis:", 5.2689, 0.011)],
          [r`Links und rechts bleiben je $10\,\%$: invNorm$(0{,}1;\,4{,}5;\,0{,}6)\approx3{,}73$`, r`Symmetrisch dazu $5{,}27$, also $[3{,}73;\,5{,}27]$.`], [[1, r`je $10\,\%$ außerhalb`], [1, "untere Grenze", 0], [1, "obere Grenze", 1]]),
        T(3, "normal-dichte", r`Die Reichweite eines E-Bike-Modells ist normalverteilt mit $\mu=90\ \mathrm{km}$. $5\,\%$ der Räder schaffen weniger als $75\ \mathrm{km}$. Bestimme die Standardabweichung in Kilometern.`, [Z(r`$\sigma=$`, 9.119, 0.03)],
          [r`$P(R<75)=0{,}05$, also $\dfrac{75-90}{\sigma}=-1{,}645$`, r`$\sigma\approx\dfrac{15}{1{,}645}\approx9{,}12$`], [[1, r`$P(R<75)=0{,}05$`], [1, "standardisiert oder mit dem Rechner gelöst"], [1, "Ergebnis", 0]]),
        T(2, "zufallsgroessen", r`Ein Ladevorgang dauert mit der Wahrscheinlichkeit $0{,}0668$ länger als $5{,}4\ \mathrm{h}$. Berechne die Wahrscheinlichkeit dafür, dass das bei genau einem von zwei unabhängigen Ladevorgängen passiert.`, [Z("$P=$", 0.1247, 0.001)], [r`$2\cdot0{,}0668\cdot0{,}9332\approx0{,}125$`], [[1, "beide Reihenfolgen"], [1, "Ergebnis", 0]])
      ] }
    ]
  };

  // Notenpunkte nach Anteil der Bewertungseinheiten (einheitlicher Schlüssel der Länder, KMK).
  const NOTEN = [[95, 15], [90, 14], [85, 13], [80, 12], [75, 11], [70, 10], [65, 9], [60, 8], [55, 7], [50, 6], [45, 5], [40, 4], [33, 3], [27, 2], [20, 1], [0, 0]];
  const NAMEN = { analysis: "Analysis", geometrie: "Analytische Geometrie", stochastik: "Stochastik" };

  // Nummern vergeben: Aufgabe.nr (A1, B2 …), Teilaufgabe.buchstabe, Teilaufgabe.key und laufende Nummer für die Fehlerkiste.
  const pruefungen = [p1, p2, p3];
  pruefungen.forEach(function (p) {
    let n = 0;
    [["a", "A"], ["wahl", "W"], ["b", "B"]].forEach(function (g) {
      p[g[0]].forEach(function (auf, i) {
        auf.nr = g[1] + (i + 1);
        auf.teil = g[0] === "b" ? "B" : "A";
        auf.titel = auf.titel || NAMEN[auf.gebiet];
        auf.teile.forEach(function (t, j) {
          t.buchstabe = "abcdefghijklmnop"[j];
          t.key = auf.id + t.buchstabe;
          t.index = n++;
          t.kisteId = "probeabi-" + p.id + ":" + t.index;
        });
      });
    });
  });

  const daten = {
    pruefungen: pruefungen, NOTEN: NOTEN, NAMEN: NAMEN,
    ARTEN: {
      voll: { name: "Volle Prüfung", minuten: 300, teilA: 110, be: 100 },
      kurz: { name: "Kurzfassung", minuten: 60, teilA: 35, be: 20 }
    },
    notenpunkte: function (be, max) {
      const p = 100 * be / max;
      return NOTEN.find(function (n) { return p >= n[0] - 1e-9; })[1];
    }
  };
  if (typeof window !== "undefined") window.PROBEABI = daten;
  if (typeof module !== "undefined" && module.exports) module.exports = daten;
})();
