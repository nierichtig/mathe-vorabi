const { r, mc, zahl, karte, input, uebung, test, einheit } = require("../inhalte/helfer.js");

// ===================== Funktionsklassen (Merkteil S. 10–11) =====================
const funktionsklassen = einheit("funktionsklassen", "Funktionsklassen", "efunktion",
  "Du erkennst ganzrationale Funktionen, die e-Funktion und den Logarithmus und weißt, was eine Umkehrfunktion ist.",
  "Merkteil S. 10–11",
  [
    input("fk-1", "Ganzrationale Funktionen", [
      karte("Definition",
        r`Eine Funktion $f$ heißt ganzrational, wenn ihre Gleichung so aussieht:`,
        r`f(x)=a_nx^n+a_{n-1}x^{n-1}+\dots+a_1x+a_0`),
      karte("Grad und Koeffizienten",
        r`Der höchste Exponent $n$ mit $a_n\neq 0$ heißt Grad von $f$. Die Zahlen $a_0$ bis $a_n$ sind die Koeffizienten. $a_0$ ist der Wert an der Stelle $0$, also der $y$-Achsenabschnitt.`),
      karte("Beispiel",
        r`$f(x)=x^3-2x^2-4x+5$: Die höchste Potenz von $x$ ist $3$, also hat $f$ den Grad $3$. Koeffizienten: $a_3=1$, $a_2=-2$, $a_1=-4$, $a_0=5$.`)
    ], [
      mc(r`Welchen Grad hat $f(x)=4x^2-x^5+3$?`, ["$2$", "$3$", "$4$", "$5$"], 3,
        r`Entscheidend ist der höchste Exponent, nicht die Reihenfolge der Summanden. $-x^5$ hat den Exponenten $5$, also Grad $5$.`),
      zahl(r`Wie groß ist der Koeffizient $a_1$ bei $f(x)=2x^3-7x+1$?`, -7, 0.001,
        r`$a_1$ gehört zu $x^1$. Der Summand ist $-7x$, also $a_1=-7$.`)
    ]),
    input("fk-2", "e-Funktion und Logarithmus", [
      karte("Die e-Funktion",
        r`Die Exponentialfunktion mit der Basis $e$ heißt e-Funktion oder natürliche Exponentialfunktion. $e$ ist die Eulersche Zahl. Wie $\pi$ ist sie irrational, hat also unendlich viele Nachkommastellen: $e\approx 2{,}718$.`,
        r`f(x)=e^{x}`),
      karte("Logarithmus",
        r`$\log_a(x)$ ist der Exponent, mit dem man die Basis $a$ potenzieren muss, um $x$ zu erhalten. Beispiel: $\log_2(8)=3$, weil $2^3=8$. Die Logarithmusfunktion $f(x)=\log_a(x)$ ist nur für $x>0$ definiert, und es muss $a>0$ und $a\neq 1$ gelten.`,
        r`\log_a(x)=y \iff a^{y}=x`),
      karte("Umkehrfunktion",
        r`Normale Zuordnung $f$: Einem $x$-Wert wird ein $y$-Wert zugeordnet. Umkehrfunktion $f^{-1}$: Dem $y$-Wert wird wieder der $x$-Wert zugeordnet. Den Graphen von $f^{-1}$ bekommt man durch Spiegeln an der Geraden $y=x$ (Winkelhalbierende des I. Quadranten).`),
      karte("Der natürliche Logarithmus",
        r`$y=\log_a(x)$ ist die Umkehrfunktion von $y=a^x$. Die Umkehrfunktion der e-Funktion hat die Basis $e$ und heißt natürliche Logarithmusfunktion. Man schreibt statt $\log_e(x)$ kurz $\ln(x)$.`,
        r`e^{\ln x}=x \qquad \ln\left(e^{x}\right)=x`)
    ], [
      mc(r`Was ist $\log_3(81)$?`, ["$3$", "$4$", "$9$", "$27$"], 1,
        r`Gesucht ist der Exponent: $3^4=81$, also $\log_3(81)=4$.`),
      mc(r`Wie entsteht der Graph von $y=\ln(x)$ aus dem Graphen von $y=e^{x}$?`,
        ["Spiegeln an der $x$-Achse", "Spiegeln an der $y$-Achse", "Spiegeln an der Geraden $y=x$", "Verschieben um $1$ nach rechts"], 2,
        r`$\ln$ ist die Umkehrfunktion von $e^x$. Den Graphen einer Umkehrfunktion erhält man durch Spiegeln an der Winkelhalbierenden $y=x$.`)
    ]),
    uebung("fk-3", "Funktionen üben", [
      zahl(r`Löse $e^{x}=10$. Gib $x$ auf zwei Nachkommastellen an.`, Math.log(10), 0.01,
        r`Auf beiden Seiten $\ln$ anwenden: $x=\ln 10\approx 2{,}30$.`),
      zahl(r`Berechne $\log_2(32)$.`, 5, 0.001, r`$2^5=32$, also $\log_2(32)=5$.`),
      mc(r`Für welche $x$ ist $f(x)=\ln(x)$ definiert?`, [r`für alle $x\in\mathbb{R}$`, r`für $x\geq 0$`, "für $x>0$", r`für $x\neq 0$`], 2,
        r`Der Logarithmus ist nur für positive Zahlen definiert, denn $e^{y}$ ist immer positiv. Also $x>0$.`),
      mc(r`Welche Funktion ist ganzrational?`, ["$f(x)=2^x+1$", r`$f(x)=\tfrac{1}{x}+x$`, r`$f(x)=3x^4-x+\sqrt2$`, r`$f(x)=\sqrt{x}+x^2$`], 2,
        r`Ganzrational heißt: nur Potenzen von $x$ mit natürlichen Exponenten. $\sqrt2$ ist nur eine Zahl (Koeffizient), das ist erlaubt. $2^x$, $\tfrac1x$ und $\sqrt x$ sind keine solchen Potenzen.`),
      zahl(r`Löse $\ln(x)=2$. Gib $x$ auf zwei Nachkommastellen an.`, Math.exp(2), 0.01,
        r`Umkehrfunktion anwenden: $x=e^{2}\approx 7{,}39$.`),
      mc(r`Die Funktion $f(x)=2x+4$ hat die Umkehrfunktion …`, [r`$f^{-1}(x)=\tfrac12x-2$`, r`$f^{-1}(x)=\tfrac12x+4$`, "$f^{-1}(x)=-2x-4$", "$f^{-1}(x)=2x-4$"], 0,
        r`$y=2x+4$ nach $x$ auflösen: $x=\tfrac{y-4}{2}=\tfrac12y-2$. Variablen tauschen: $f^{-1}(x)=\tfrac12x-2$.`)
    ]),
    test("fk-test", [
      mc(r`Welchen Grad hat $f(x)=(x^2+1)\cdot x$?`, ["$1$", "$2$", "$3$", "$4$"], 2,
        r`Ausmultiplizieren: $f(x)=x^3+x$. Höchster Exponent $3$.`),
      zahl(r`Welchen $y$-Achsenabschnitt hat $f(x)=-x^4+3x^2-6$?`, -6, 0.001, r`$f(0)=a_0=-6$.`),
      zahl(r`Löse $e^{2x}=5$. Gib $x$ auf zwei Nachkommastellen an.`, Math.log(5) / 2, 0.01,
        r`$2x=\ln 5$, also $x=\tfrac{\ln 5}{2}\approx 0{,}80$.`),
      mc(r`Was ist $\ln(1)$?`, ["$0$", "$1$", "$e$", "nicht definiert"], 0, r`$e^{0}=1$, also $\ln(1)=0$.`),
      mc(r`Welche Aussage über $e$ stimmt?`, ["$e$ ist ein Bruch", r`$e\approx 2{,}718$ und irrational`, "$e=2{,}7$ genau", r`$e\approx 3{,}14$`], 1,
        r`$e$ ist wie $\pi$ irrational, hat also unendlich viele Nachkommastellen ohne Periode. $e\approx 2{,}718$.`),
      zahl(r`Berechne $\log_{10}(0{,}01)$.`, -2, 0.001, r`$10^{-2}=0{,}01$, also $\log_{10}(0{,}01)=-2$.`),
      mc(r`Welcher Punkt liegt sicher auf dem Graphen von $y=\log_a(x)$ (für jede erlaubte Basis $a$)?`, [r`$(0\mid 1)$`, r`$(1\mid 0)$`, r`$(1\mid 1)$`, r`$(a\mid 0)$`], 1,
        r`$a^0=1$ für jede Basis, also $\log_a(1)=0$. Der Punkt $(1\mid 0)$ liegt immer auf dem Graphen. Er ist das Spiegelbild von $(0\mid 1)$ auf $y=a^x$.`)
    ])
  ]);

// ===================== Kurvenscharen (S. 12–15) =====================
const kurvenscharen = einheit("kurvenscharen", "Parameter und Kurvenscharen", "kurvendiskussion",
  "Du rechnest mit Funktionsscharen und bestimmst Fixpunkte und Ortskurven.",
  "Merkteil S. 12–15",
  [
    input("ks-1", "Funktionsscharen", [
      karte("Parameter in der Oberstufe",
        r`In schwierigeren Aufgaben steht für manche Werte keine Zahl, sondern ein Buchstabe. Man löst dann allgemein, und das Ergebnis hängt vom Parameter ab. Oft braucht man eine Fallunterscheidung.`),
      karte("Was ist eine Kurvenschar?",
        r`Eine Funktionsschar hängt von einem zusätzlichen Parameter ab. Man erkennt sie am tiefgestellten Buchstaben, z. B. $f_t(x)$. Der Parameter verschiebt oder streckt den Graphen. Das Argument bleibt $x$. Mit dem Parameter rechnet man wie mit einer Zahl.`,
        r`f_t(x)=x^2-t\,x`),
      karte("Fixpunkt",
        r`Ein Fixpunkt liegt auf allen Graphen der Schar, egal welchen Parameter man einsetzt. Rechnung: $f_{t_1}(x)=f_{t_2}(x)$ für $t_1\neq t_2$ setzen, oder prüfen, für welches $x$ der Parameter herausfällt.`),
      karte("Ortskurve",
        r`Die Ortskurve ist die Kurve, auf der sich ein besonderer Punkt (z. B. der Scheitelpunkt) bewegt, wenn sich der Parameter ändert. Vorgehen: 1. Punkt in Abhängigkeit vom Parameter bestimmen. 2. $x=\dots$ und $y=\dots$ aufschreiben. 3. Eine Gleichung nach dem Parameter auflösen. 4. In die andere einsetzen.`),
      karte("Beispiel Ortskurve",
        r`$f_k(x)=(x-k)^2+2k$ hat den Scheitelpunkt $S(k\mid 2k)$. Also $x=k$ und $y=2k$. Aus $x=k$ folgt $y=2x$. Alle Scheitelpunkte liegen auf der Geraden $y=2x$.`)
    ], [
      zahl(r`Berechne $f_t(2)$ für $f_t(x)=x^2-t\,x$ und $t=3$.`, -2, 0.001, r`$f_3(2)=2^2-3\cdot 2=4-6=-2$.`)
    ]),
    uebung("ks-2", "Scharen üben", [
      mc(r`Welcher Punkt liegt auf allen Graphen von $f_t(x)=t\,x^2+1$?`, [r`$(0\mid 0)$`, r`$(0\mid 1)$`, r`$(1\mid 1)$`, r`$(1\mid t)$`], 1,
        r`Für $x=0$ ist $f_t(0)=t\cdot 0+1=1$, unabhängig von $t$. Fixpunkt $(0\mid 1)$.`),
      mc(r`Die Scheitelpunkte von $f_a(x)=(x-a)^2+a^2$ liegen auf der Ortskurve …`, ["$y=x$", "$y=x^2$", "$y=2x$", "$y=-x^2$"], 1,
        r`Scheitel $S(a\mid a^2)$. $x=a$ einsetzen in $y=a^2$: $y=x^2$.`),
      zahl(r`Für welchen Wert von $t$ geht der Graph von $f_t(x)=x^2+t\,x$ durch den Punkt $P(2\mid 10)$?`, 3, 0.001,
        r`$f_t(2)=4+2t=10\Rightarrow 2t=6\Rightarrow t=3$.`),
      mc(r`Was ist bei $f_t(x)$ das Argument der Funktion?`, ["$t$", "$x$", "$f$", "$t$ und $x$"], 1,
        r`Der Parameter $t$ wählt eine Funktion der Schar aus. Eingesetzt wird weiterhin $x$.`),
      zahl(r`$f_k(x)=-x^2+2kx$ hat seinen Hochpunkt bei $x=k$. Für welches $k$ liegt der Hochpunkt bei $y=9$ (mit $k>0$)?`, 3, 0.001,
        r`$f_k(k)=-k^2+2k^2=k^2=9\Rightarrow k=3$ (wegen $k>0$).`),
      mc(r`Die Ortskurve der Tiefpunkte $T(t\mid -t+1)$ lautet …`, ["$y=x+1$", "$y=-x+1$", "$y=-x-1$", "$y=1$"], 1,
        r`$x=t$, also $y=-x+1$.`)
    ]),
    test("ks-test", [
      zahl(r`Berechne $f_a(1)$ für $f_a(x)=a\,x^3-2x$ mit $a=5$.`, 3, 0.001, r`$f_5(1)=5-2=3$.`),
      mc(r`Welcher Punkt ist Fixpunkt von $f_t(x)=t(x-2)+4$?`, [r`$(0\mid 4)$`, r`$(2\mid 0)$`, r`$(2\mid 4)$`, r`$(4\mid 2)$`], 2,
        r`Für $x=2$ fällt der Parameter weg: $f_t(2)=t\cdot 0+4=4$. Fixpunkt $(2\mid 4)$.`),
      mc(r`Scheitelpunkte $S(2k\mid k)$. Ortskurve?`, ["$y=2x$", r`$y=\tfrac12x$`, "$y=x+2$", "$y=x^2$"], 1,
        r`$x=2k\Rightarrow k=\tfrac{x}{2}$. Einsetzen: $y=\tfrac12x$.`),
      zahl(r`Für welches $t$ hat $f_t(x)=x^2-t$ die Nullstelle $x=4$?`, 16, 0.001, r`$16-t=0\Rightarrow t=16$.`),
      mc(r`Wie ändert sich der Graph von $f_t(x)=x^2+t$, wenn $t$ größer wird?`, ["Er wird gestreckt", "Er wird nach oben verschoben", "Er wird nach rechts verschoben", "Er wird gespiegelt"], 1,
        r`$t$ wird zu jedem Funktionswert addiert, der Graph wandert um $t$ nach oben.`),
      zahl(r`$f_k(x)=x^2-2kx$ hat den Tiefpunkt $T(k\mid -k^2)$. Welchen $y$-Wert hat der Tiefpunkt für $k=-3$?`, -9, 0.001,
        r`$y=-k^2=-(-3)^2=-9$.`)
    ])
  ]);

// ===================== Grenzwerte und Stetigkeit (S. 16–25) =====================
const grenzwerte = einheit("grenzwerte", "Grenzwerte und Stetigkeit", "kurvendiskussion",
  "Du bestimmst das Verhalten im Unendlichen, Grenzwerte an Stellen und prüfst Stetigkeit.",
  "Merkteil S. 16–25, Formeldokument S. 6",
  [
    input("gw-1", "Verhalten im Unendlichen", [
      karte("Die Frage",
        r`Was passiert mit den $y$-Werten, wenn man immer weiter nach rechts ($x\to+\infty$) oder links ($x\to-\infty$) geht? Drei Möglichkeiten: $y\to\infty$, $y\to-\infty$, oder der Graph nähert sich einem Wert an, ohne ihn zu erreichen.`),
      karte("Typische Funktionen",
        r`Für $x\to\infty$: $\tfrac{1}{x^n}\to 0$, $x^n\to\infty$, $-x^n\to-\infty$, $\sin x$ hat keinen Grenzwert.`),
      karte("Der Boss bestimmt",
        r`Das $x$ mit dem meisten Einfluss bestimmt den Grenzwert. Rangfolge: 1. $x$ im Exponenten ($e^x$), 2. höchste Potenz ($x^3$ vor $x^2$), 3. $x$ ohne Exponent, 4. $x$ in der Wurzel.`),
      karte("Schreibweise mit Limes",
        r`„Der Grenzwert von $x^2$ ist unendlich, wenn $x$ gegen plus oder minus unendlich geht.“`,
        r`\lim_{x\to\infty}x^2=\infty \qquad \lim_{x\to-\infty}x^2=\infty`)
    ], [
      mc(r`Bestimme $\lim\limits_{x\to-\infty}\left(-2x^3+x^2\right)$.`, [r`$-\infty$`, "$0$", r`$+\infty$`, "$-2$"], 2,
        r`Der Boss ist $-2x^3$. Für $x\to-\infty$ ist $x^3\to-\infty$, mal $-2$ ergibt $+\infty$.`)
    ]),
    uebung("gw-2", "Verhalten im Unendlichen üben", [
      mc(r`$\lim\limits_{x\to\infty}\dfrac{3}{x^2}=\;?$`, ["$0$", "$3$", r`$\infty$`, "existiert nicht"], 0, r`Der Nenner wird beliebig groß, der Bruch geht gegen $0$.`),
      mc(r`$\lim\limits_{x\to\infty}\left(x^2-e^{x}\right)=\;?$`, [r`$+\infty$`, r`$-\infty$`, "$0$", "$1$"], 1,
        r`$e^{x}$ ist der Boss (x im Exponenten) und wächst schneller als jede Potenz. Wegen des Minus: $-\infty$.`),
      mc(r`Welches Verhalten hat $f(x)=\sin(x)$ für $x\to\infty$?`, ["geht gegen $0$", "geht gegen $1$", "kein Grenzwert", r`geht gegen $\infty$`], 2,
        r`$\sin x$ schwankt immer zwischen $-1$ und $1$ und nähert sich keinem festen Wert an.`),
      zahl(r`Gegen welchen Wert geht $f(x)=4+\dfrac{1}{x}$ für $x\to\infty$?`, 4, 0.001,
        r`$\tfrac1x\to 0$, also $f(x)\to 4$. Die Gerade $y=4$ ist waagerechte Asymptote.`),
      mc(r`$\lim\limits_{x\to-\infty}e^{x}=\;?$`, [r`$-\infty$`, "$0$", "$1$", r`$\infty$`], 1, r`$e^{x}=\tfrac{1}{e^{-x}}$, und $e^{-x}\to\infty$. Also $e^{x}\to 0$.`),
      mc(r`$\lim\limits_{x\to\infty}\left(-x^4+100x^3\right)=\;?$`, [r`$+\infty$`, r`$-\infty$`, "$100$", "$0$"], 1,
        r`Höchste Potenz $-x^4$ ist der Boss, die $100$ vor $x^3$ ändert daran nichts. Ergebnis $-\infty$.`)
    ]),
    input("gw-3", "Grenzwerte an Stellen", [
      karte("Grenzwert an einer Stelle",
        r`Ein Grenzwert $g$ existiert, wenn sich die Funktionswerte $f(x)$ dem Wert $g$ nähern, wenn $x$ sich $x_0$ nähert. Interessant ist das vor allem an Definitionslücken.`,
        r`\lim_{x\to x_0}f(x)=g`),
      karte("Links- und rechtsseitig",
        r`Rechtsseitiger Grenzwert: $x$ kommt von größeren Zahlen ($x\to x_0^{+}$). Linksseitiger: von kleineren Zahlen ($x\to x_0^{-}$). Stimmen beide überein, gibt es einen beidseitigen Grenzwert.`),
      karte("Grenzwertsätze",
        r`Wenn $\lim f(x)=a$ und $\lim g(x)=b$, dann gilt: Summe $a+b$, Differenz $a-b$, Produkt $a\cdot b$ und für $b\neq 0$ Quotient $\tfrac{a}{b}$.`),
      karte("Grenzwerte aus dem Formeldokument",
        r`Für ein Polynom $p$: $\lim\limits_{x\to\infty}\tfrac{p(x)}{e^x}=0$. Für ein nicht konstantes Polynom: $\lim\limits_{x\to\infty}\tfrac{\ln x}{p(x)}=0$. Für ein Polynom ohne konstanten Summanden: $\lim\limits_{x\to 0}\big(p(x)\cdot\ln x\big)=0$.`)
    ], [
      mc(r`$\lim\limits_{x\to\infty}\dfrac{x^{5}}{e^{x}}=\;?$`, ["$0$", "$1$", r`$\infty$`, "$5$"], 0,
        r`Laut Formeldokument gilt für jedes Polynom $\tfrac{p(x)}{e^x}\to 0$. Die e-Funktion gewinnt immer.`)
    ]),
    input("gw-4", "Stetigkeit", [
      karte("Anschaulich",
        r`Eine Funktion ist an einer Stelle stetig, wenn man den Graphen dort zeichnen kann, ohne den Stift abzusetzen. Auf ganz $D_f$ stetig sind z. B. ganzrationale Funktionen, die e-Funktion und $\sin$, $\cos$. Gebrochen-rationale Funktionen wie $\tfrac1x$ sind auf ihrem Definitionsbereich stetig.`),
      karte("Fachliche Definition",
        r`$f$ heißt stetig an der Stelle $x_0\in D_f$, wenn der Grenzwert dort existiert (endlich) und mit dem Funktionswert übereinstimmt. Sonst ist $f$ an $x_0$ unstetig.`,
        r`\lim_{x\to x_0}f(x)=f(x_0)`),
      karte("Stetigkeit prüfen",
        r`1. Funktionswert $f(x_0)$ bestimmen. 2. Grenzwert an $x_0$ bestimmen (ggf. links- und rechtsseitig). 3. Vergleichen: gleich, dann stetig. Ungleich, dann unstetig.`)
    ], [
      mc(r`$f(x)=\begin{cases}x+1 & x<2\\ 2x-1 & x\geq 2\end{cases}$. Ist $f$ bei $x_0=2$ stetig?`, ["Ja", "Nein, links kommt $3$, rechts $4$ heraus", "Nein, $f(2)$ existiert nicht", "Nein, rechts kommt $2$ heraus"], 0,
        r`Links: $\lim\limits_{x\to2^-}(x+1)=3$. Rechts und Funktionswert: $f(2)=2\cdot 2-1=3$. Alles gleich, also stetig.`)
    ]),
    uebung("gw-5", "Grenzwerte und Stetigkeit üben", [
      zahl(r`Bestimme $\lim\limits_{x\to 3}\left(x^2-2x\right)$.`, 3, 0.001, r`Die Funktion ist stetig, also einsetzen: $9-6=3$.`),
      zahl(r`Bestimme $\lim\limits_{x\to 2}\dfrac{x^2-4}{x-2}$.`, 4, 0.001,
        r`Bei $x=2$ steht $\tfrac00$. Kürzen: $\tfrac{(x-2)(x+2)}{x-2}=x+2\to 4$.`),
      mc(r`$\lim\limits_{x\to 0^{+}}\dfrac1x$ ist …`, ["$0$", r`$-\infty$`, r`$+\infty$`, "$1$"], 2,
        r`Für kleine positive $x$ wird $\tfrac1x$ beliebig groß: $+\infty$. Von links käme $-\infty$, es gibt also keinen beidseitigen Grenzwert.`),
      zahl(r`Für welches $a$ ist $f(x)=\begin{cases}x^2 & x\leq 1\\ a\,x+3 & x>1\end{cases}$ bei $x_0=1$ stetig?`, -2, 0.001,
        r`Links: $f(1)=1$. Rechts: $a+3$. Stetig, wenn $a+3=1$, also $a=-2$.`),
      mc(r`$\lim\limits_{x\to\infty}\dfrac{\ln x}{x^2}=\;?$`, ["$0$", r`$\infty$`, "$1$", r`$\tfrac12$`], 0, r`Formeldokument: $\tfrac{\ln x}{p(x)}\to 0$ für jedes nicht konstante Polynom.`),
      mc(r`Welche Aussage stimmt?`, ["Jede Funktion mit Knick ist unstetig", "Ein Sprung im Graphen bedeutet Unstetigkeit", r`$\tfrac1x$ ist bei $x=0$ stetig`, "Stetig heißt, dass $f$ überall positiv ist"], 1,
        r`Bei einem Sprung stimmen links- und rechtsseitiger Grenzwert nicht überein, also unstetig. Ein Knick ist stetig (aber nicht differenzierbar). $x=0$ gehört bei $\tfrac1x$ gar nicht zu $D_f$.`)
    ]),
    test("gw-test", [
      mc(r`$\lim\limits_{x\to\infty}\left(2x^3-5x^4+1\right)=\;?$`, [r`$+\infty$`, r`$-\infty$`, "$1$", "$0$"], 1, r`Boss: $-5x^4\to-\infty$.`),
      zahl(r`Bestimme $\lim\limits_{x\to\infty}\dfrac{6x^2+1}{2x^2-x}$.`, 3, 0.001,
        r`Gleicher Grad oben und unten: Verhältnis der höchsten Koeffizienten $\tfrac62=3$.`),
      mc(r`$\lim\limits_{x\to 0}\left(x\cdot\ln x\right)=\;?$`, [r`$-\infty$`, "$0$", "$1$", "existiert nicht"], 1, r`Formeldokument: $p(x)\cdot\ln x\to 0$ für $x\to 0$, wenn $p$ keinen konstanten Summanden hat. Hier $p(x)=x$.`),
      zahl(r`Bestimme $\lim\limits_{x\to -1}\dfrac{x^2-1}{x+1}$.`, -2, 0.001, r`Kürzen: $\tfrac{(x+1)(x-1)}{x+1}=x-1\to -2$.`),
      mc(r`Wann ist $f$ an $x_0$ stetig?`, ["wenn $f(x_0)=0$", r`wenn $\lim\limits_{x\to x_0}f(x)=f(x_0)$`, "wenn $f'(x_0)=0$", "wenn $f$ dort einen Hochpunkt hat"], 1, r`Das ist genau die fachliche Definition.`),
      zahl(r`Gegen welchen Wert geht $f(x)=2-3e^{-x}$ für $x\to\infty$?`, 2, 0.001, r`$e^{-x}\to 0$, also $f(x)\to 2$.`),
      mc(r`Der linksseitige Grenzwert an $x_0$ ist $5$, der rechtsseitige $5$, und $f(x_0)=7$. Dann ist $f$ an $x_0$ …`, ["stetig", "unstetig", "differenzierbar", "nicht definiert"], 1,
        r`Der Grenzwert $5$ existiert, stimmt aber nicht mit $f(x_0)=7$ überein: unstetig.`)
    ])
  ]);

// ===================== Ableitung (S. 26–36, Formeldokument S. 5) =====================
const ableitung = einheit("ableitung", "Änderungsrate und Ableitung", "kurvendiskussion",
  "Du berechnest Änderungsraten, verstehst die Ableitung als Grenzwert und leitest mit allen Regeln ab.",
  "Merkteil S. 26–36, Formeldokument S. 5",
  [
    input("ab-1", "Mittlere Änderungsrate", [
      karte("Mittlere Änderungsrate",
        r`Die durchschnittliche Änderung von $f$ auf dem Intervall $[a;b]$. Sie ist die Steigung der Sekante durch Anfangs- und Endpunkt. Berechnet wird sie mit dem Differenzenquotienten.`,
        r`m=\frac{f(b)-f(a)}{b-a}`),
      karte("Die h-Methode",
        r`$h$ ist der Abstand zwischen Anfangs- und Endstelle. Das Intervall heißt dann $[x;\,x+h]$, und der Differenzenquotient wird zu:`,
        r`\frac{f(x+h)-f(x)}{h}`),
      karte("Beispiel",
        r`$f(x)=x^2-3$, $x=3$, $h=2$: $\tfrac{f(5)-f(3)}{2}=\tfrac{22-6}{2}=8$.`)
    ], [
      zahl(r`Berechne die mittlere Änderungsrate von $f(x)=x^2$ auf $[1;4]$.`, 5, 0.001, r`$\tfrac{f(4)-f(1)}{4-1}=\tfrac{16-1}{3}=5$.`)
    ]),
    input("ab-2", "Lokale Änderungsrate und Ableitung", [
      karte("Lokale Änderungsrate",
        r`Nähert sich der Differenzenquotient für $x\to x_0$ von beiden Seiten demselben Wert, heißt dieser Wert Ableitung von $f$ an der Stelle $x_0$, kurz $f'(x_0)$. Sie gibt die lokale (momentane) Änderungsrate an, also die Steigung der Tangente.`),
      karte("Differenzialquotient",
        r`Man lässt $h$ gegen $0$ gehen. Der Grenzwert heißt Differenzialquotient oder Ableitung.`,
        r`f'(x_0)=\lim_{x\to x_0}\frac{f(x)-f(x_0)}{x-x_0}=\lim_{h\to 0}\frac{f(x_0+h)-f(x_0)}{h}`),
      karte("Differenzierbarkeit",
        r`$f$ heißt an $x_0$ differenzierbar, wenn der Differenzialquotient dort existiert. Hat der Graph einen Knick (z. B. $|x|$ bei $0$), ist $f$ dort nicht differenzierbar.`),
      karte("Lineare Approximation",
        r`In einer kleinen Umgebung von $x_0$ kann man den Graphen durch die Tangente ersetzen. Funktion und Gerade haben bei $x_0$ denselben Funktionswert und dieselbe Steigung.`,
        r`f(x)\approx f(x_0)+f'(x_0)\cdot(x-x_0)`)
    ], [
      mc(r`Mit der h-Methode für $f(x)=x^2$ an der Stelle $x_0=3$ ergibt sich $\tfrac{(3+h)^2-9}{h}=\;?$`, ["$6+h$", "$6$", "$9+h$", "$h$"], 0,
        r`$(3+h)^2-9=6h+h^2$. Durch $h$ teilen: $6+h$. Für $h\to 0$ folgt $f'(3)=6$.`)
    ]),
    uebung("ab-3", "Änderungsraten üben", [
      zahl(r`Mittlere Änderungsrate von $f(x)=x^3$ auf $[0;2]$?`, 4, 0.001, r`$\tfrac{8-0}{2}=4$.`),
      zahl(r`Berechne mit der h-Methode $f'(1)$ für $f(x)=3x^2$.`, 6, 0.001,
        r`$\tfrac{3(1+h)^2-3}{h}=\tfrac{6h+3h^2}{h}=6+3h\to 6$.`),
      mc(r`Wo ist $f(x)=|x-2|$ nicht differenzierbar?`, ["bei $x=0$", "bei $x=2$", "bei $x=-2$", "überall differenzierbar"], 1,
        r`Bei $x=2$ hat der Graph einen Knick: links Steigung $-1$, rechts $+1$.`),
      zahl(r`Ein Auto fährt nach $s(t)=2t^2$ (in m, $t$ in s). Wie groß ist die Durchschnittsgeschwindigkeit in m/s zwischen $t=1$ und $t=3$?`, 8, 0.001,
        r`$\tfrac{s(3)-s(1)}{3-1}=\tfrac{18-2}{2}=8$.`),
      zahl(r`Nähere $\sqrt{4{,}1}$ mit der Tangente von $f(x)=\sqrt x$ an $x_0=4$ an (es gilt $f'(4)=\tfrac14$). Auf drei Nachkommastellen.`, 2.025, 0.001,
        r`$f(4{,}1)\approx f(4)+f'(4)\cdot 0{,}1=2+0{,}025=2{,}025$. (Exakt: $2{,}0248\ldots$)`),
      mc(r`Was gibt $f'(x_0)$ geometrisch an?`, ["den $y$-Achsenabschnitt", "die Steigung der Tangente in $x_0$", "die Fläche unter dem Graphen", "die Steigung der Sekante auf $[0;x_0]$"], 1,
        r`Die Ableitung ist die lokale Änderungsrate, also die Tangentensteigung.`)
    ]),
    input("ab-4", "Ableitungsregeln", [
      karte("Grundfunktionen (Formeldokument)",
        r`$(x^r)'=r\,x^{r-1}$, $(\sin x)'=\cos x$, $(\cos x)'=-\sin x$, $(e^x)'=e^x$, $(\ln x)'=\tfrac1x$.`),
      karte("Faktor- und Summenregel",
        r`Konstante Faktoren bleiben stehen, Summen leitet man summandenweise ab.`,
        r`(k\cdot u)'=k\cdot u' \qquad (u+v)'=u'+v'`),
      karte("Produktregel",
        r`Für ein Produkt zweier Funktionen:`,
        r`(u\cdot v)'=u'\cdot v+u\cdot v'`),
      karte("Kettenregel",
        r`Für verkettete Funktionen: äußere Ableitung mal innere Ableitung.`,
        r`\big(u(v(x))\big)'=u'(v(x))\cdot v'(x)`)
    ], [
      mc(r`Ableitung von $f(x)=5x^4$?`, ["$20x^3$", "$5x^3$", "$20x^4$", "$4x^3$"], 0, r`$5\cdot 4x^{3}=20x^3$.`)
    ]),
    uebung("ab-5", "Ableitungsregeln üben", [
      mc(r`$f(x)=\sqrt{x}=x^{1/2}$. $f'(x)=\;?$`, [r`$\tfrac{1}{2\sqrt x}$`, r`$2\sqrt x$`, r`$\tfrac{1}{\sqrt x}$`, r`$\tfrac12\sqrt x$`], 0,
        r`$\tfrac12x^{-1/2}=\tfrac{1}{2\sqrt x}$.`),
      mc(r`$f(x)=x^2\sin x$. $f'(x)=\;?$`, [r`$2x\cos x$`, r`$2x\sin x+x^2\cos x$`, r`$2x\sin x-x^2\cos x$`, r`$x^2\cos x$`], 1,
        r`Produktregel: $u=x^2$, $v=\sin x$. $u'v+uv'=2x\sin x+x^2\cos x$.`),
      mc(r`$f(x)=e^{3x-1}$. $f'(x)=\;?$`, ["$e^{3x-1}$", "$3e^{3x-1}$", "$(3x-1)e^{3x-2}$", "$3e^{3x}$"], 1, r`Kettenregel: innere Ableitung $3$.`),
      mc(r`$f(x)=\ln(x^2+1)$. $f'(x)=\;?$`, [r`$\tfrac{1}{x^2+1}$`, r`$\tfrac{2x}{x^2+1}$`, r`$2x\ln(x^2+1)$`, r`$\tfrac{2}{x}$`], 1,
        r`Äußere Ableitung $\tfrac{1}{x^2+1}$, innere $2x$.`),
      zahl(r`$f(x)=\dfrac{4}{x^2}$. Berechne $f'(2)$.`, -1, 0.001, r`$f(x)=4x^{-2}$, $f'(x)=-8x^{-3}$, $f'(2)=-\tfrac88=-1$.`),
      mc(r`$f(x)=\cos(2x)$. $f'(x)=\;?$`, [r`$-\sin(2x)$`, r`$2\sin(2x)$`, r`$-2\sin(2x)$`, r`$\sin(2x)$`], 2, r`$(\cos)'=-\sin$, innere Ableitung $2$: $-2\sin(2x)$.`),
      zahl(r`$f(x)=x\cdot e^{x}$. Berechne $f'(0)$.`, 1, 0.001, r`$f'(x)=e^x+xe^x=(1+x)e^x$, $f'(0)=1$.`)
    ]),
    input("ab-6", "Graphisches Ableiten", [
      karte("Ableitungsfunktion",
        r`Die Ableitungsfunktion $f'$ ordnet jeder Stelle $x$ die Ableitung $f'(x)$ zu. Sie beschreibt das gesamte Steigungsverhalten von $f$.`),
      karte("Zusammenhänge",
        r`Graph von $f$ steigt: $f'$ liegt oberhalb der $x$-Achse. $f$ fällt: $f'$ liegt unterhalb. Hoch- oder Tiefpunkt von $f$: $f'$ hat eine Nullstelle. Wendepunkt von $f$: $f'$ hat einen Extrempunkt.`)
    ], [
      mc(r`$f$ hat bei $x=2$ einen Tiefpunkt. Was gilt für $f'$?`, ["$f'(2)>0$", "$f'$ hat bei $2$ eine Nullstelle mit Vorzeichenwechsel von $-$ nach $+$", "$f'$ hat bei $2$ einen Hochpunkt", "$f'(2)<0$"], 1,
        r`Vor dem Tiefpunkt fällt $f$ ($f'<0$), danach steigt $f$ ($f'>0$). Bei $2$ ist $f'(2)=0$.`),
      mc(r`$f'$ hat bei $x=1$ einen Hochpunkt. Was hat $f$ bei $x=1$?`, ["einen Hochpunkt", "einen Tiefpunkt", "einen Wendepunkt", "eine Nullstelle"], 2,
        r`Extrempunkte von $f'$ sind Wendestellen von $f$, dort ist die Steigung von $f$ am größten.`)
    ]),
    test("ab-test", [
      zahl(r`Mittlere Änderungsrate von $f(x)=2^x$ auf $[0;3]$? (auf zwei Nachkommastellen)`, 7 / 3, 0.01, r`$\tfrac{8-1}{3}=\tfrac73\approx 2{,}33$.`),
      mc(r`$f(x)=(2x+1)^3$. $f'(x)=\;?$`, ["$3(2x+1)^2$", "$6(2x+1)^2$", "$(2x+1)^2$", "$6(2x+1)^3$"], 1, r`Kettenregel: $3(2x+1)^2\cdot 2$.`),
      zahl(r`$f(x)=x^3-4x$. Berechne $f'(2)$.`, 8, 0.001, r`$f'(x)=3x^2-4$, $f'(2)=12-4=8$.`),
      mc(r`$f(x)=e^{x}\sin x$. $f'(x)=\;?$`, [r`$e^x\cos x$`, r`$e^x(\sin x+\cos x)$`, r`$e^x(\sin x-\cos x)$`, r`$e^x\sin x$`], 1, r`Produktregel: $e^x\sin x+e^x\cos x$.`),
      zahl(r`$f(x)=3\ln x$. Berechne $f'(6)$.`, 0.5, 0.001, r`$f'(x)=\tfrac3x$, $f'(6)=0{,}5$.`),
      mc(r`Welche Aussage stimmt?`, ["Stetige Funktionen sind immer differenzierbar", "Differenzierbare Funktionen sind immer stetig", "Bei einem Knick ist $f$ unstetig", "$|x|$ ist bei $0$ differenzierbar"], 1,
        r`Differenzierbar heißt auch stetig. Umgekehrt gilt das nicht: $|x|$ ist bei $0$ stetig, aber wegen des Knicks nicht differenzierbar.`),
      mc(r`Auf einem Intervall verläuft $f'$ unterhalb der $x$-Achse. Dann ist $f$ dort …`, ["steigend", "fallend", "linksgekrümmt", "konstant"], 1, r`$f'<0$ bedeutet negative Steigung, also fällt $f$.`),
      zahl(r`$f(x)=\sin(x)$. Berechne $f'(0)$.`, 1, 0.001, r`$f'(x)=\cos x$, $\cos 0=1$.`)
    ])
  ]);

// ===================== Tangente, Normale, Sekante, Winkel (S. 37–45, Formeldok. S. 6) =====================
const tangenten = einheit("tangenten", "Tangente, Normale und Winkel", "kurvendiskussion",
  "Du stellst Tangenten-, Normalen- und Sekantengleichungen auf und berechnest Steigungs- und Schnittwinkel.",
  "Merkteil S. 37–45, Formeldokument S. 6",
  [
    input("tn-1", "Tangente, Normale, Sekante", [
      karte("Begriffe",
        r`Gegeben ist $P(x_0\mid f(x_0))$ auf dem Graphen. Tangente: berührt $G_f$ in $P$ mit derselben Steigung. Normale: steht in $P$ senkrecht auf der Tangente. Sekante: schneidet $G_f$ in zwei Punkten.`),
      karte("Steigungen",
        r`Tangente: $m_t=f'(x_0)$. Normale: $m_n=-\tfrac{1}{m_t}$, denn senkrechte Geraden erfüllen $m_1\cdot m_2=-1$. Sekante: $m_s=\tfrac{y_2-y_1}{x_2-x_1}$.`),
      karte("Formeln",
        r`Tangente und Normale in $x_0$:`,
        r`t(x)=f'(x_0)(x-x_0)+f(x_0)\qquad n(x)=-\frac{1}{f'(x_0)}(x-x_0)+f(x_0)`),
      karte("Ohne Formel",
        r`1. Steigung berechnen. 2. In $y=mx+n$ einsetzen und einen Punkt einsetzen. 3. $n$ berechnen. 4. Fertige Gleichung hinschreiben.`)
    ], [
      mc(r`Tangente an $f(x)=x^2$ in $x_0=1$?`, ["$t(x)=2x-1$", "$t(x)=2x+1$", "$t(x)=x$", "$t(x)=2x$"], 0,
        r`$f(1)=1$, $f'(1)=2$. $t(x)=2(x-1)+1=2x-1$.`)
    ]),
    uebung("tn-2", "Geraden aufstellen", [
      zahl(r`Tangente an $f(x)=x^3$ in $x_0=2$: $t(x)=mx+n$. Wie groß ist $n$?`, -16, 0.001,
        r`$f(2)=8$, $f'(2)=12$. $t(x)=12(x-2)+8=12x-16$.`),
      zahl(r`Welche Steigung hat die Normale an $f(x)=x^2$ in $x_0=2$?`, -0.25, 0.001, r`$m_t=f'(2)=4$, $m_n=-\tfrac14=-0{,}25$.`),
      zahl(r`Steigung der Sekante durch $P(1\mid f(1))$ und $Q(3\mid f(3))$ für $f(x)=x^2+1$?`, 4, 0.001, r`$\tfrac{10-2}{3-1}=4$.`),
      mc(r`Normale an $f(x)=x^2$ in $x_0=1$?`, [r`$n(x)=-\tfrac12x+\tfrac32$`, "$n(x)=-2x+3$", r`$n(x)=\tfrac12x+\tfrac12$`, r`$n(x)=-\tfrac12x+1$`], 0,
        r`$f(1)=1$, $m_n=-\tfrac12$. $n(x)=-\tfrac12(x-1)+1=-\tfrac12x+\tfrac32$.`),
      mc(r`Zwei Geraden haben die Steigungen $m_1=3$ und $m_2=-\tfrac13$. Sie sind …`, ["parallel", "senkrecht zueinander", "identisch", "keins davon"], 1, r`$3\cdot(-\tfrac13)=-1$, also senkrecht.`),
      zahl(r`An welcher Stelle $x_0$ hat $f(x)=x^2-4x$ eine waagerechte Tangente?`, 2, 0.001, r`$f'(x)=2x-4=0\Rightarrow x_0=2$.`)
    ]),
    input("tn-3", "Winkel, Schneiden und Berühren", [
      karte("Steigungswinkel",
        r`Der Steigungswinkel des Graphen an $x_0$ ist der Steigungswinkel der Tangente. Er übersetzt die Steigung in Grad.`,
        r`\tan\alpha=m \quad\Rightarrow\quad \alpha=\tan^{-1}(m)`),
      karte("Schnittwinkel",
        r`Schneiden sich zwei Graphen bei $x_0$, ist ihr Schnittwinkel der Winkel zwischen den beiden Tangenten dort. Man nimmt den Winkel unter $90^\circ$: $\gamma=|\alpha_1-\alpha_2|$, ggf. $180^\circ-\gamma$.`),
      karte("Schneiden und Berühren",
        r`Zwei Graphen schneiden sich in einem Punkt, wenn sie ihn gemeinsam haben: $f(x_0)=g(x_0)$. Sie berühren sich dort, wenn sie zusätzlich die gleiche Steigung haben: $f'(x_0)=g'(x_0)$.`)
    ], [
      zahl(r`Steigungswinkel einer Geraden mit $m=1$ in Grad?`, 45, 0.01, r`$\tan^{-1}(1)=45^\circ$.`)
    ]),
    test("tn-test", [
      zahl(r`Steigungswinkel von $f(x)=x^2$ bei $x_0=1$ in Grad (eine Nachkommastelle)?`, Math.atan(2) * 180 / Math.PI, 0.1,
        r`$f'(1)=2$, $\tan^{-1}(2)\approx 63{,}4^\circ$.`),
      zahl(r`$f(x)=x$ und $g(x)=-x$ schneiden sich in $0$. Schnittwinkel in Grad?`, 90, 0.01, r`$45^\circ$ und $-45^\circ$, Differenz $90^\circ$.`),
      mc(r`Berühren sich $f(x)=x^2$ und $g(x)=2x-1$ bei $x_0=1$?`, ["Ja", "Nein, kein gemeinsamer Punkt", "Nein, verschiedene Steigungen", "Nein, sie schneiden sich nur"], 0,
        r`$f(1)=1=g(1)$ und $f'(1)=2=g'(1)$. Gemeinsamer Punkt und gleiche Steigung: Berührung.`),
      zahl(r`Tangente an $f(x)=e^{x}$ in $x_0=0$: $t(x)=mx+n$. Wie groß ist $m+n$?`, 2, 0.001, r`$f(0)=1$, $f'(0)=1$. $t(x)=x+1$, also $m+n=2$.`),
      zahl(r`Wie groß ist die Steigung einer Geraden, die senkrecht zu $y=-\tfrac25x+1$ ist?`, 2.5, 0.001, r`$m_2=-\tfrac{1}{m_1}=\tfrac52=2{,}5$.`),
      zahl(r`An welcher Stelle hat $f(x)=x^2$ die Steigung $6$?`, 3, 0.001, r`$2x=6\Rightarrow x=3$.`),
      mc(r`Die Tangente in $P$ hat die Steigung $0$. Die Normale in $P$ ist dann …`, ["waagerecht", "senkrecht (parallel zur $y$-Achse)", "identisch mit der Tangente", "nicht definiert, weil es keinen Punkt gibt"], 1,
        r`Die Normale steht senkrecht auf der waagerechten Tangente, ist also eine senkrechte Gerade $x=x_0$. Die Formel $-\tfrac{1}{m_t}$ funktioniert hier nicht.`)
    ])
  ]);

// ===================== Kurvendiskussion (S. 45–66) =====================
const kurvendiskussion = einheit("kurvendiskussion", "Kurvendiskussion", "kurvendiskussion",
  "Du findest Extrem-, Sattel- und Wendepunkte, bestimmst Monotonie, Krümmung und Symmetrie.",
  "Merkteil S. 46–66",
  [
    input("kd-1", "Extrempunkte", [
      karte("Arten",
        r`Lokale Hochpunkte und lokale Tiefpunkte. Ein lokaler Hochpunkt hat in seiner engen Nachbarschaft nur tiefere Punkte. Bei der Berechnung prüft man immer zuerst das notwendige, dann das hinreichende Kriterium.`),
      karte("Notwendiges Kriterium",
        r`Liegt an $x_E$ ein Extrempunkt, dann ist dort die erste Ableitung null. Ohne diese Bedingung kein Extrempunkt.`,
        r`f'(x_E)=0`),
      karte("Hinreichendes Kriterium",
        r`$f'(x_E)=0$ und $f''(x_E)<0$: Hochpunkt. $f'(x_E)=0$ und $f''(x_E)>0$: Tiefpunkt.`),
      karte("Vorgehen",
        r`1. $f'$ und $f''$ bestimmen. 2. $f'(x)=0$ lösen. 3. Lösungen in $f''$ einsetzen und Art bestimmen. 4. $y$-Wert mit $f$ ausrechnen.`)
    ], [
      zahl(r`$f(x)=x^2-6x+5$ hat einen Tiefpunkt. Welchen $y$-Wert hat er?`, -4, 0.001, r`$f'(x)=2x-6=0\Rightarrow x=3$. $f''=2>0$. $f(3)=9-18+5=-4$.`)
    ]),
    uebung("kd-2", "Extrempunkte üben", [
      mc(r`$f(x)=x^3-3x^2$. Wo liegen die Extremstellen?`, ["$x=0$ und $x=2$", "$x=0$ und $x=3$", "nur $x=2$", "$x=1$ und $x=-1$"], 0,
        r`$f'(x)=3x^2-6x=3x(x-2)=0\Rightarrow x=0,\,x=2$. $f''(x)=6x-6$: $f''(0)=-6$, $f''(2)=6$, beides Extremstellen.`),
      mc(r`Welche Art hat der Extrempunkt von $f(x)=x^3-3x^2$ bei $x=0$?`, ["Hochpunkt", "Tiefpunkt", "Sattelpunkt", "Wendepunkt"], 0, r`$f''(0)=-6<0$: Hochpunkt.`),
      zahl(r`$f(x)=-x^2+4x+1$. Welchen $y$-Wert hat der Hochpunkt?`, 5, 0.001, r`$f'(x)=-2x+4=0\Rightarrow x=2$, $f(2)=-4+8+1=5$.`),
      zahl(r`$f(x)=x\,e^{-x}$ hat einen Hochpunkt. An welcher Stelle $x$?`, 1, 0.001,
        r`$f'(x)=e^{-x}-xe^{-x}=(1-x)e^{-x}=0\Rightarrow x=1$, da $e^{-x}\neq 0$.`),
      zahl(r`$f(x)=\tfrac13x^3-4x$. An welcher positiven Stelle liegt ein Extrempunkt?`, 2, 0.001, r`$f'(x)=x^2-4=0\Rightarrow x=\pm2$. Positiv: $x=2$ (Tiefpunkt, $f''(2)=4>0$).`),
      mc(r`$f'(x_0)=0$ und $f''(x_0)=0$. Was kann man sicher sagen?`, ["Es ist ein Hochpunkt", "Es ist ein Tiefpunkt", "Das hinreichende Kriterium entscheidet nicht", "Es ist kein besonderer Punkt"], 2,
        r`Mit $f''=0$ greift das hinreichende Kriterium nicht. Es könnte ein Sattelpunkt sein (z. B. $x^3$) oder doch ein Extrempunkt (z. B. $x^4$).`)
    ]),
    input("kd-3", "Sattelpunkte und Monotonie", [
      karte("Sattelpunkt",
        r`Im Sattelpunkt ist das notwendige Kriterium für Extrempunkte erfüllt, das hinreichende nicht. Es ist ein Wendepunkt mit waagerechter Tangente.`,
        r`f'(x)=0\quad\text{und}\quad f''(x)=0\quad (\text{und } f'''(x)\neq 0)`),
      karte("Monotonie",
        r`Streng monoton steigend: Für $x_1<x_2$ gilt $f(x_1)<f(x_2)$. Streng monoton fallend: Für $x_1<x_2$ gilt $f(x_1)>f(x_2)$.`),
      karte("Monotoniekriterium",
        r`Ist $f'(x)>0$ für alle $x$ aus $I$, ist $f$ dort streng monoton steigend. Ist $f'(x)<0$, ist $f$ streng monoton fallend.`),
      karte("Vorgehen",
        r`Erst die Extremstellen berechnen. Dazwischen ändert sich die Monotonie nicht. Für jedes Intervall einen „schönen“ $x$-Wert in $f'$ einsetzen und das Vorzeichen prüfen.`)
    ], [
      mc(r`Hat $f(x)=x^3$ bei $x=0$ einen Sattelpunkt?`, ["Ja", "Nein, einen Tiefpunkt", "Nein, einen Hochpunkt", "Nein, gar nichts"], 0,
        r`$f'(0)=0$, $f''(0)=0$ und $f'''(0)=6\neq0$: Sattelpunkt.`)
    ]),
    input("kd-4", "Wendepunkte und Krümmung", [
      karte("Wendepunkte",
        r`In Wendepunkten ändert sich die Krümmung. Stell dir vor, du fährst den Graphen entlang: Wo du das Lenkrad umdrehen musst, liegt ein Wendepunkt. Links-Rechts-Wendepunkt: von Links- zu Rechtskurve. Rechts-Links-Wendepunkt: umgekehrt.`),
      karte("Kriterien",
        r`Notwendig: $f''(x_W)=0$. Hinreichend: $f''(x_W)=0$ und $f'''(x_W)<0$: LR-Wendepunkt. $f'''(x_W)>0$: RL-Wendepunkt.`),
      karte("Vorgehen",
        r`1. $f'$, $f''$, $f'''$ bestimmen. 2. $f''(x)=0$ lösen. 3. In $f'''$ einsetzen. 4. $y$-Wert ausrechnen.`),
      karte("Krümmungsverhalten",
        r`$f''(x)<0$ auf $I$: rechtsgekrümmt. $f''(x)>0$ auf $I$: linksgekrümmt.`)
    ], [
      zahl(r`An welcher Stelle hat $f(x)=x^3-6x^2+1$ einen Wendepunkt?`, 2, 0.001, r`$f''(x)=6x-12=0\Rightarrow x=2$. $f'''=6\neq0$.`)
    ]),
    uebung("kd-5", "Monotonie, Wendepunkte, Krümmung üben", [
      mc(r`Auf welchem Intervall ist $f(x)=x^2-4x$ streng monoton fallend?`, ["$x<2$", "$x>2$", "$x<0$", "$x>4$"], 0, r`$f'(x)=2x-4<0\iff x<2$.`),
      mc(r`Welche Art hat der Wendepunkt von $f(x)=-x^3+3x^2$?`, ["Links-Rechts", "Rechts-Links", "Sattelpunkt", "es gibt keinen"], 0,
        r`$f''(x)=-6x+6=0\Rightarrow x=1$. $f'''(x)=-6<0$: LR-Wendepunkt.`),
      zahl(r`$y$-Wert des Wendepunkts von $f(x)=x^3-3x^2+2$?`, 0, 0.001, r`$f''(x)=6x-6=0\Rightarrow x=1$. $f(1)=1-3+2=0$.`),
      mc(r`$f(x)=x^4$. Wie ist $f$ gekrümmt?`, ["überall linksgekrümmt", "überall rechtsgekrümmt", "Wendepunkt bei $0$", "links von $0$ rechtsgekrümmt"], 0,
        r`$f''(x)=12x^2\geq 0$, und nur bei $0$ gleich null. Kein Krümmungswechsel, also kein Wendepunkt, überall linksgekrümmt.`),
      mc(r`$f(x)=e^{x}$ ist …`, ["streng monoton steigend und linksgekrümmt", "streng monoton fallend", "rechtsgekrümmt", "hat einen Wendepunkt"], 0, r`$f'(x)=f''(x)=e^x>0$.`),
      zahl(r`Wie viele Wendestellen hat $f(x)=x^4-6x^2$?`, 2, 0.001, r`$f''(x)=12x^2-12=0\Rightarrow x=\pm1$. $f'''(x)=24x\neq0$ an beiden Stellen. Also $2$.`)
    ]),
    input("kd-6", "Symmetrie", [
      karte("Achsensymmetrie",
        r`Der Graph ist achsensymmetrisch zur $y$-Achse, wenn gilt:`, r`f(-x)=f(x)`),
      karte("Punktsymmetrie",
        r`Der Graph ist punktsymmetrisch zum Koordinatenursprung, wenn gilt:`, r`f(-x)=-f(x)`),
      karte("Vorgehen",
        r`1. $f(-x)$ allgemein berechnen (keine Zahlen einsetzen). 2. Gleich $f(x)$? Dann achsensymmetrisch. 3. Sonst $-f(x)$ berechnen und mit $f(-x)$ vergleichen. Gleich? Punktsymmetrisch. Sonst keine der beiden Symmetrien. Faustregel bei ganzrationalen Funktionen: nur gerade Exponenten heißt achsensymmetrisch, nur ungerade heißt punktsymmetrisch.`)
    ], [
      mc(r`$f(x)=x^4-3x^2+1$ ist …`, ["achsensymmetrisch zur $y$-Achse", "punktsymmetrisch zum Ursprung", "beides", "keins von beiden"], 0, r`Nur gerade Exponenten (auch $1=x^0$): $f(-x)=f(x)$.`),
      mc(r`$f(x)=x^3+x+1$ ist …`, ["achsensymmetrisch", "punktsymmetrisch zum Ursprung", "keins von beiden", "beides"], 2,
        r`$f(-x)=-x^3-x+1$. Das ist weder $f(x)$ noch $-f(x)=-x^3-x-1$. Die $+1$ stört.`)
    ]),
    test("kd-test", [
      zahl(r`$f(x)=2x^3-6x$. Welchen $y$-Wert hat der Hochpunkt?`, 4, 0.001,
        r`$f'(x)=6x^2-6=0\Rightarrow x=\pm1$. $f''(x)=12x$, $f''(-1)<0$: Hochpunkt bei $x=-1$. $f(-1)=-2+6=4$.`),
      mc(r`$f(x)=x\sin x$ ist …`, ["achsensymmetrisch", "punktsymmetrisch", "keins von beiden", "beides"], 0, r`$f(-x)=(-x)\sin(-x)=(-x)(-\sin x)=x\sin x=f(x)$.`),
      zahl(r`An welcher Stelle hat $f(x)=x^3+3x^2-9x$ einen Wendepunkt?`, -1, 0.001, r`$f''(x)=6x+6=0\Rightarrow x=-1$.`),
      mc(r`Wo ist $f(x)=x^3-12x$ streng monoton steigend?`, ["$x<-2$ und $x>2$", "$-2<x<2$", "nur $x>0$", "überall"], 0, r`$f'(x)=3x^2-12>0\iff x^2>4\iff x<-2$ oder $x>2$.`),
      mc(r`$f(x)=(x-1)^3$ hat bei $x=1$ …`, ["einen Tiefpunkt", "einen Hochpunkt", "einen Sattelpunkt", "keinen besonderen Punkt"], 2,
        r`$f'(1)=3(0)^2=0$, $f''(1)=6\cdot0=0$, $f'''=6\neq0$: Sattelpunkt.`),
      zahl(r`$f(x)=e^{x}-x$. Welchen $y$-Wert hat der Tiefpunkt?`, 1, 0.001, r`$f'(x)=e^x-1=0\Rightarrow x=0$. $f''(0)=1>0$. $f(0)=1$.`),
      mc(r`$f''(x)<0$ auf einem Intervall bedeutet …`, ["$f$ ist dort rechtsgekrümmt", "$f$ ist dort linksgekrümmt", "$f$ fällt dort", "$f$ ist dort negativ"], 0, r`Negative zweite Ableitung: Rechtskurve.`),
      zahl(r`Wie viele Extremstellen hat $f(x)=x^3+3x$?`, 0, 0.001, r`$f'(x)=3x^2+3>0$ für alle $x$. Keine Nullstelle von $f'$, also keine Extremstellen.`)
    ])
  ]);

// ===================== Rekonstruktion, Trassierung, Optimierung (S. 67–72) =====================
const rekonstruktion = einheit("rekonstruktion", "Rekonstruktion und Optimierung", "kurvendiskussion",
  "Du stellst Funktionen aus Eigenschaften auf, verbindest Trassen glatt und löst Extremwertprobleme.",
  "Merkteil S. 67–72",
  [
    input("rk-1", "Funktionen rekonstruieren", [
      karte("Vorgehen",
        r`1. Allgemeine Form aufschreiben, z. B. $f(x)=ax^3+bx^2+cx+d$. 2. Nötige Ableitungen bilden. 3. Bekannte Punkte und Eigenschaften notieren. 4. Gleichungen aufstellen: so viele wie Unbekannte. 5. Gleichungssystem lösen. 6. Funktion hinschreiben.`),
      karte("Übersetzungshilfen",
        r`Punkt $(x_0\mid y_0)$: $f(x_0)=y_0$. Nullstelle: $f(x_0)=0$. Extrempunkt: $f'(x_0)=0$. Wendepunkt: $f''(x_0)=0$. Sattelpunkt: $f'(x_0)=0$ und $f''(x_0)=0$. Berührt die $x$-Achse: $f(x_0)=0$ und $f'(x_0)=0$. Tangentensteigung $m$: $f'(x_0)=m$.`),
      karte("Symmetrie nutzen",
        r`Achsensymmetrisch: nur gerade Exponenten ansetzen. Punktsymmetrisch zum Ursprung: nur ungerade. Das spart Unbekannte.`)
    ], [
      mc(r`„Der Graph hat bei $x=2$ einen Wendepunkt.“ Welche Gleichung folgt?`, ["$f(2)=0$", "$f'(2)=0$", "$f''(2)=0$", "$f'''(2)=0$"], 2, r`Notwendige Bedingung für Wendepunkte.`)
    ]),
    uebung("rk-2", "Rekonstruktion üben", [
      mc(r`Eine Parabel $f(x)=ax^2+bx+c$ hat den Scheitel $S(0\mid 3)$. Was folgt?`, ["$b=0$ und $c=3$", "$a=0$ und $c=3$", "$b=3$", "$c=0$"], 0,
        r`$f'(0)=b=0$ und $f(0)=c=3$.`),
      zahl(r`$f(x)=ax^2+3$ geht durch $P(2\mid 11)$. Wie groß ist $a$?`, 2, 0.001, r`$4a+3=11\Rightarrow a=2$.`),
      zahl(r`Wie viele Bedingungen braucht man für eine ganzrationale Funktion 3. Grades ohne Symmetrie?`, 4, 0.001, r`Vier Unbekannte $a,b,c,d$, also vier Gleichungen.`),
      mc(r`Eine Funktion 3. Grades ist punktsymmetrisch zum Ursprung. Welcher Ansatz passt?`, ["$f(x)=ax^3+bx$", "$f(x)=ax^3+bx^2$", "$f(x)=ax^3+c$", "$f(x)=ax^2+bx$"], 0, r`Nur ungerade Exponenten.`),
      zahl(r`$f(x)=ax^3+bx$ hat bei $x=1$ einen Extrempunkt mit $f(1)=-2$. Wie groß ist $a$?`, 1, 0.001,
        r`$f(1)=a+b=-2$, $f'(1)=3a+b=0$. Subtrahieren: $2a=2\Rightarrow a=1$, $b=-3$.`),
      mc(r`„Der Graph berührt die $x$-Achse bei $x=4$.“ Welche zwei Gleichungen folgen?`, ["$f(4)=0$ und $f'(4)=0$", "$f(4)=0$ und $f''(4)=0$", "$f'(4)=0$ und $f''(4)=0$", "nur $f(4)=0$"], 0,
        r`Gemeinsamer Punkt ($f(4)=0$) und waagerechte Steigung wie die $x$-Achse ($f'(4)=0$).`)
    ]),
    input("rk-3", "Trassierung", [
      karte("Begriffe",
        r`Randkurve: eine Funktion, die den Rand eines Objekts bildet. Trasse: Verlauf einer Straße oder eines Gleises, stückweise aus Funktionsgraphen zusammengesetzt.`),
      karte("Übergang an der Stelle a",
        r`Sprungfrei (stetig): $f(a)=g(a)$. Knickfrei (differenzierbar): zusätzlich $f'(a)=g'(a)$. Krümmungsruckfrei: zusätzlich $f''(a)=g''(a)$.`)
    ], [
      mc(r`Eine Straße $g(x)=0$ für $x\leq 0$ geht in $f(x)=x^2$ über. Der Übergang bei $0$ ist …`, ["nur sprungfrei", "sprung- und knickfrei, aber nicht krümmungsruckfrei", "krümmungsruckfrei", "nicht sprungfrei"], 1,
        r`$f(0)=0=g(0)$, $f'(0)=0=g'(0)$, aber $f''(0)=2\neq 0=g''(0)$.`)
    ]),
    input("rk-4", "Extremwertprobleme", [
      karte("Worum geht es?",
        r`Eine Größe soll möglichst groß oder klein werden, z. B. Fläche, Volumen oder Kosten.`),
      karte("Vorgehen",
        r`1. Skizze, Bezeichnungen. 2. Hauptbedingung: Formel für die zu optimierende Größe. 3. Nebenbedingung: Zusammenhang der Variablen. 4. Zielfunktion: Nebenbedingung auflösen und einsetzen, sodass nur eine Variable bleibt. 5. Zweimal ableiten. 6. $Z'(x)=0$ lösen. 7. Mit $Z''$ Max oder Min nachweisen. 8. Randwerte prüfen. 9. Restliche Größen berechnen.`),
      karte("Beispiel",
        r`Rechteck mit Umfang $20$, Fläche maximal. HB: $A=a\cdot b$. NB: $2a+2b=20\Rightarrow b=10-a$. ZF: $A(a)=10a-a^2$. $A'(a)=10-2a=0\Rightarrow a=5$, $A''=-2<0$. Also Quadrat mit $a=b=5$, $A=25$.`)
    ], [
      mc(r`Was ist die Hauptbedingung?`, ["die Formel der Größe, die optimiert werden soll", "der Zusammenhang zwischen den Variablen", "die zweite Ableitung", "der Definitionsbereich"], 0, r`Die Hauptbedingung beschreibt die Zielgröße, die Nebenbedingung den Zusammenhang.`)
    ]),
    uebung("rk-5", "Optimieren üben", [
      zahl(r`Zwei positive Zahlen haben die Summe $12$. Wie groß ist ihr Produkt höchstens?`, 36, 0.001, r`$P(x)=x(12-x)$, $P'(x)=12-2x=0\Rightarrow x=6$. $P=36$.`),
      zahl(r`Ein Rechteck liegt mit einer Seite an einer Mauer, die anderen drei Seiten bilden einen Zaun von $40$ m. Wie groß ist die maximale Fläche in m²?`, 200, 0.01,
        r`NB: $2a+b=40\Rightarrow b=40-2a$. $A(a)=40a-2a^2$, $A'(a)=40-4a=0\Rightarrow a=10$, $b=20$. $A=200$.`),
      zahl(r`Aus einem quadratischen Blech mit $12$ cm Seitenlänge schneidet man an den Ecken Quadrate der Seite $x$ aus und faltet eine offene Schachtel. Für welches $x$ (in cm) wird das Volumen maximal?`, 2, 0.001,
        r`$V(x)=x(12-2x)^2$. $V'(x)=(12-2x)^2-4x(12-2x)=(12-2x)(12-6x)=0\Rightarrow x=2$ (da $x=6$ kein Volumen gibt). $V(2)=128$.`),
      mc(r`Warum prüft man am Ende die Randwerte?`, ["Das Maximum kann auch am Rand des Definitionsbereichs liegen", "weil $Z''$ sonst falsch ist", "damit die Nebenbedingung stimmt", "Randwerte sind immer Minima"], 0,
        r`$Z'(x)=0$ findet nur lokale Extrema im Inneren. Am Rand kann die Zielfunktion noch größer oder kleiner sein.`),
      zahl(r`Der Punkt $P(u\mid 9-u^2)$ mit $0<u<3$ und der Ursprung bilden ein Rechteck unter der Parabel. Für welches $u$ ist die Fläche $A(u)=u(9-u^2)$ maximal? (zwei Nachkommastellen)`, Math.sqrt(3), 0.01,
        r`$A'(u)=9-3u^2=0\Rightarrow u=\sqrt3\approx 1{,}73$. $A''(u)=-6u<0$.`)
    ]),
    test("rk-test", [
      zahl(r`$f(x)=ax^2+bx$ hat den Scheitel bei $x=2$ und geht durch $(1\mid 3)$. Wie groß ist $a$?`, -1, 0.001,
        r`$f'(2)=4a+b=0$, $f(1)=a+b=3$. Subtrahieren: $3a=-3\Rightarrow a=-1$, $b=4$.`),
      mc(r`„Bei $x=1$ hat der Graph die Tangente $y=3x-2$.“ Welche Gleichungen folgen?`, ["$f(1)=1$ und $f'(1)=3$", "$f(1)=3$ und $f'(1)=1$", "$f(1)=-2$ und $f'(1)=3$", "$f'(1)=0$"], 0,
        r`Tangentenpunkt: $y=3\cdot1-2=1$, also $f(1)=1$. Steigung $f'(1)=3$.`),
      mc(r`Krümmungsruckfrei heißt bei $x=a$ …`, ["$f(a)=g(a)$", "$f(a)=g(a)$ und $f'(a)=g'(a)$", "$f(a)=g(a)$, $f'(a)=g'(a)$ und $f''(a)=g''(a)$", "$f''(a)=0$"], 2, r`Alle drei Bedingungen müssen gelten.`),
      zahl(r`Ein Rechteck hat den Flächeninhalt $64$. Wie groß ist der kleinstmögliche Umfang?`, 32, 0.001,
        r`$U(a)=2a+\tfrac{128}{a}$, $U'(a)=2-\tfrac{128}{a^2}=0\Rightarrow a=8$. Quadrat, $U=32$.`),
      zahl(r`Wie viele Unbekannte hat der Ansatz für eine achsensymmetrische Funktion 4. Grades?`, 3, 0.001, r`$f(x)=ax^4+bx^2+c$: drei Unbekannte.`),
      mc(r`Welcher Schritt kommt bei Extremwertproblemen direkt nach der Nebenbedingung?`, ["Zielfunktion aufstellen", "Randwerte prüfen", "zweite Ableitung bilden", "Skizze zeichnen"], 0, r`Nebenbedingung auflösen und in die Hauptbedingung einsetzen ergibt die Zielfunktion.`)
    ])
  ]);

module.exports = {
  id: "analysis",
  titel: "Analysis",
  einheiten: [funktionsklassen, kurvenscharen, grenzwerte, ableitung, tangenten, kurvendiskussion, rekonstruktion, ...require("./analysis-q.js")]
};
