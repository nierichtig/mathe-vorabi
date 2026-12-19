// Analysis aus Merkteil 13 (Klasse 12) und Lehrplan Thüringen 4.1: e-Funktion vertieft, Wachstum, Sinus und Kosinus.
const { r, mc, zahl, karte, input, uebung, test, einheit } = require("../inhalte/helfer.js");

// ===================== e-Funktion: Ableiten, ln und Gleichungen (Merkteil 13 S. 7–26, 36–49) =====================
const eFunktion = einheit("e-funktion", "e-Funktion: Ableiten, ln, Gleichungen", "efunktion",
  "Du leitest e- und ln-Funktionen ab, löst Exponentialgleichungen und untersuchst Funktionen und Scharen mit e.",
  "Merkteil 13 S. 7–26 und 36–49",
  [
    input("ef-1", "Die Eulersche Zahl e", [
      karte("Zinsen immer öfter",
        r`$1$ Mio. € werden $10$ Jahre angelegt, insgesamt $100\,\%$ Zinsen. Jährlich verzinst ($10\,\%$ pro Jahr): $1\cdot\left(1+\tfrac{1}{10}\right)^{10}\approx 2{,}594$ Mio. €. Halbjährlich: $\left(1+\tfrac{1}{20}\right)^{20}\approx 2{,}653$. Je kürzer die Zeiträume, desto mehr, aber nie mehr als etwa $2{,}718$ Mio. €.`),
      karte("Die Eulersche Zahl",
        r`Der Grenzwert ist eine irrationale Zahl. Er heißt Eulersche Zahl $e\approx 2{,}718281828$. Die Funktion $f(x)=e^x$ heißt natürliche Exponentialfunktion oder e-Funktion. Mit ihr modelliert man natürliches Wachstum.`,
        r`e=\lim_{n\to\infty}\left(1+\frac{1}{n}\right)^{n}`),
      karte("Eigenschaften von e hoch x",
        r`Definitionsbereich $\mathbb{R}$, Wertebereich $y>0$. Keine Nullstelle. Schnittpunkt mit der $y$-Achse $(0\mid 1)$. Streng monoton steigend. Für $x\to-\infty$ geht $e^x\to 0$, die $x$-Achse ist waagerechte Asymptote. Für $x\to\infty$ geht $e^x\to\infty$.`),
      karte("Verschieben, spiegeln, strecken",
        r`$e^x+1$: um $1$ nach oben. $e^{x-2}$: um $2$ nach rechts. $-e^x$: an der $x$-Achse gespiegelt. $e^{-x}$: an der $y$-Achse gespiegelt. $2e^x$: mit Faktor $2$ in $y$-Richtung gestreckt.`)
    ], [
      zahl(r`Berechne $\left(1+\tfrac{1}{100}\right)^{100}$ auf drei Nachkommastellen.`, Math.pow(1.01, 100), 0.001,
        r`$1{,}01^{100}\approx 2{,}705$. Schon nah an $e\approx 2{,}718$, aber noch darunter.`),
      mc(r`Wie entsteht der Graph von $g(x)=e^{x-2}$ aus dem von $e^x$?`, ["Verschiebung um $2$ nach rechts", "Verschiebung um $2$ nach links", "Verschiebung um $2$ nach unten", "Streckung mit Faktor $2$"], 0,
        r`Ein Minus im Exponenten zusammen mit $x$ verschiebt nach rechts: Der Wert $e^0=1$ wird jetzt erst bei $x=2$ erreicht.`)
    ]),
    input("ef-2", "e-Funktionen ableiten", [
      karte("Die e-Funktion bleibt",
        r`Die Ableitung der e-Funktion ist die e-Funktion selbst. Steigung und Funktionswert sind an jeder Stelle gleich.`,
        r`(e^{x})'=e^{x}`),
      karte("Andere Basen",
        r`Für $f(x)=a^x$ gilt $f'(x)=f'(0)\cdot a^x$. Der Faktor $f'(0)$ ist genau $\ln(a)$. Nur bei $a=e$ ist er $1$.`,
        r`(a^{x})'=\ln(a)\cdot a^{x}`),
      karte("Kettenregel im Exponenten",
        r`Bei $e^{g(x)}$ steckt die innere Funktion im Exponenten. Äußere Ableitung mal innere Ableitung. Beispiel: $f(x)=5e^{-2x+7}$, innere Ableitung $-2$, also $f'(x)=5e^{-2x+7}\cdot(-2)=-10e^{-2x+7}$.`,
        r`\left(e^{g(x)}\right)'=g'(x)\cdot e^{g(x)}`),
      karte("Produktregel mit e",
        r`$f(x)=x\cdot e^{x}$: $u=x$, $v=e^x$. $f'(x)=1\cdot e^x+x\cdot e^x=(1+x)\,e^x$. Tipp: $e^x$ ausklammern, dann sieht man Nullstellen der Ableitung sofort.`)
    ], [
      mc(r`$f(x)=e^{3x}$. $f'(x)=\;?$`, [r`$3e^{3x}$`, r`$e^{3x}$`, r`$3xe^{3x-1}$`, r`$e^{3}$`], 0,
        r`Innere Funktion $3x$, innere Ableitung $3$.`)
    ]),
    uebung("ef-3", "e-Funktionen ableiten üben", [
      mc(r`$f(x)=4e^{-x}$. $f'(x)=\;?$`, [r`$-4e^{-x}$`, r`$4e^{-x}$`, r`$-4e^{x}$`, r`$4xe^{-x-1}$`], 0, r`Innere Ableitung $-1$: $4e^{-x}\cdot(-1)=-4e^{-x}$.`),
      mc(r`$f(x)=e^{x^2}$. $f'(x)=\;?$`, [r`$2x\,e^{x^2}$`, r`$e^{2x}$`, r`$x^2e^{x^2-1}$`, r`$2e^{x^2}$`], 0, r`Innere Funktion $x^2$, innere Ableitung $2x$.`),
      zahl(r`$f(x)=x^2\cdot e^{x}$. Berechne $f'(1)$ auf zwei Nachkommastellen.`, 3 * Math.E, 0.01,
        r`Produktregel: $f'(x)=2xe^x+x^2e^x=(x^2+2x)e^x$. $f'(1)=3e\approx 8{,}15$.`),
      zahl(r`$f(x)=2^x$. Berechne $f'(0)$ auf drei Nachkommastellen.`, Math.LN2, 0.001, r`$f'(x)=\ln(2)\cdot 2^x$, also $f'(0)=\ln 2\approx 0{,}693$.`),
      mc(r`$f(x)=(2x+1)\,e^{-x}$. $f'(x)=\;?$`, [r`$(1-2x)\,e^{-x}$`, r`$(2x+3)\,e^{-x}$`, r`$-2e^{-x}$`, r`$(2x-1)\,e^{-x}$`], 0,
        r`$u'v+uv'=2e^{-x}+(2x+1)(-e^{-x})=(2-2x-1)e^{-x}=(1-2x)e^{-x}$.`),
      zahl(r`$f(x)=e^{2x}$. Welche Steigung hat der Graph an der Stelle $x=0$?`, 2, 0.001, r`$f'(x)=2e^{2x}$, $f'(0)=2\cdot 1=2$.`),
      mc(r`$f(x)=e^{x}$. Wie sieht $f''(x)$ aus?`, [r`$e^x$`, r`$0$`, r`$2e^x$`, r`$xe^{x}$`], 0, r`Jede Ableitung der e-Funktion ist wieder $e^x$.`)
    ]),
    input("ef-4", "Die ln-Funktion", [
      karte("Umkehrfunktion von e hoch x",
        r`Spiegelt man $y=e^x$ an der Winkelhalbierenden $y=x$, erhält man die natürliche Logarithmusfunktion $y=\ln(x)$. Die beiden heben sich gegenseitig auf.`,
        r`\ln\left(e^{x}\right)=x \qquad e^{\ln(x)}=x`),
      karte("Ableitung",
        r`Die Ableitung von $\ln(x)$ ist $\tfrac1x$. Verkettungen leitest du mit der Kettenregel ab, zum Beispiel $\big(\ln(3x)\big)'=\tfrac{1}{3x}\cdot 3=\tfrac1x$.`,
        r`\big(\ln(x)\big)'=\frac{1}{x}`),
      karte("Eigenschaften von ln",
        r`Definitionsbereich $x>0$, Wertebereich $\mathbb{R}$. Nullstelle $(1\mid 0)$. Streng monoton steigend. Für $x\to 0^+$ geht $\ln(x)\to-\infty$ (die $y$-Achse ist senkrechte Asymptote), für $x\to\infty$ geht $\ln(x)\to\infty$, aber sehr langsam. Keine Symmetrie.`),
      karte("Rechenregeln",
        r`$\ln(a\cdot b)=\ln a+\ln b$, $\ln\left(\tfrac ab\right)=\ln a-\ln b$, $\ln\left(a^r\right)=r\cdot\ln a$. Jede Potenz lässt sich mit $e$ schreiben: $a^x=e^{x\ln a}$.`)
    ], [
      zahl(r`Berechne $\ln\left(e^{5}\right)-e^{\ln 2}$.`, 3, 0.001, r`$\ln(e^5)=5$ und $e^{\ln 2}=2$. Also $5-2=3$.`)
    ]),
    input("ef-5", "Exponentialgleichungen", [
      karte("Was ist das?",
        r`Eine Exponentialgleichung hat die Unbekannte im Exponenten. Du brauchst Äquivalenzumformungen, Potenzgesetze und vor allem $\ln(e^x)=x$. Wofür: Nullstellen und Schnittstellen von e-Funktionen.`),
      karte("Isolieren und ln anwenden",
        r`$0=2e^{\frac12x}-1$. Erst die Potenz allein stellen: $e^{\frac12x}=\tfrac12$. Dann $\ln$ auf beiden Seiten: $\tfrac12x=\ln\left(\tfrac12\right)$, also $x=2\ln\left(\tfrac12\right)=-2\ln 2\approx-1{,}386$.`),
      karte("Ausklammern",
        r`$e^{2x}-a\cdot e^{x}=0$. $e^x$ ausklammern: $e^x\left(e^x-a\right)=0$. Satz vom Nullprodukt: $e^x=0$ hat keine Lösung, denn $e^x>0$. Bleibt $e^x=a$, also $x=\ln a$ (für $a>0$).`),
      karte("Substitution",
        r`$e^{2x}-3e^x+2=0$. Setze $z=e^x$, dann ist $e^{2x}=z^2$: $z^2-3z+2=0$, also $z=1$ oder $z=2$. Zurück: $e^x=1\Rightarrow x=0$ und $e^x=2\Rightarrow x=\ln 2$. Negative $z$ fallen weg.`)
    ], [
      zahl(r`Löse $3e^{x}=12$. Gib $x$ auf drei Nachkommastellen an.`, Math.log(4), 0.001, r`$e^x=4$, also $x=\ln 4\approx 1{,}386$.`)
    ]),
    uebung("ef-6", "Exponentialgleichungen lösen", [
      zahl(r`Löse $e^{2x-1}=7$. Gib $x$ auf zwei Nachkommastellen an.`, (Math.log(7) + 1) / 2, 0.01, r`$2x-1=\ln 7$, also $x=\tfrac{\ln 7+1}{2}\approx 1{,}47$.`),
      zahl(r`Nullstelle von $f(x)=4-2e^{0{,}5x}$? (zwei Nachkommastellen)`, 2 * Math.log(2), 0.01, r`$2e^{0{,}5x}=4\Rightarrow e^{0{,}5x}=2\Rightarrow 0{,}5x=\ln 2\Rightarrow x=2\ln 2\approx 1{,}39$.`),
      mc(r`Wie viele Lösungen hat $e^{x}=-3$?`, ["keine", "eine", "zwei", "unendlich viele"], 0, r`$e^x$ ist immer positiv, kann also nie $-3$ sein.`),
      mc(r`Lösungen von $x\cdot e^{x}-2e^{x}=0$?`, [r`nur $x=2$`, r`$x=0$ und $x=2$`, r`nur $x=0$`, "keine"], 0,
        r`Ausklammern: $e^x(x-2)=0$. $e^x\neq 0$, also nur $x=2$.`),
      zahl(r`Löse $e^{2x}-5e^{x}+6=0$. Gib die größere Lösung auf drei Nachkommastellen an.`, Math.log(3), 0.001,
        r`$z=e^x$: $z^2-5z+6=0$, $z=2$ oder $z=3$. Also $x=\ln 2$ oder $x=\ln 3\approx 1{,}099$.`),
      zahl(r`Schnittstelle von $f(x)=e^{x}$ und $g(x)=4e^{-x}$? (drei Nachkommastellen)`, Math.log(2), 0.001,
        r`$e^x=4e^{-x}\;\big|\cdot e^x$: $e^{2x}=4\Rightarrow 2x=\ln 4\Rightarrow x=\ln 2\approx 0{,}693$.`),
      zahl(r`Löse $\ln(x+1)=2$. (zwei Nachkommastellen)`, Math.exp(2) - 1, 0.01, r`$x+1=e^2\Rightarrow x=e^2-1\approx 6{,}39$.`)
    ]),
    input("ef-7", "Kurvendiskussion und Scharen mit e", [
      karte("Ablauf wie immer",
        r`Ableitungen bilden, $f(x)=0$ für Nullstellen, $f'(x)=0$ und $f''$ für Extrempunkte, $f''(x)=0$ und $f'''$ für Wendepunkte, $y$-Werte ausrechnen. Neu bei e: $e^{\dots}$ ausklammern und nutzen, dass $e^{\dots}$ nie null ist.`),
      karte("Beispiel x mal e hoch minus x",
        r`$f(x)=x\,e^{-x}$. $f'(x)=(1-x)e^{-x}$, $f''(x)=(x-2)e^{-x}$. Extremstelle bei $x=1$, $f''(1)<0$: Hochpunkt $\left(1\mid \tfrac1e\right)$. Wendepunkt bei $x=2$. Für $x\to\infty$ gewinnt $e^{-x}$ gegen $x$, also $f(x)\to 0$.`),
      karte("e gewinnt immer",
        r`Für jedes Polynom $p$ gilt $\lim\limits_{x\to\infty}\tfrac{p(x)}{e^x}=0$ und $\lim\limits_{x\to-\infty}p(x)\,e^x=0$. Die e-Funktion bestimmt das Verhalten im Unendlichen.`),
      karte("Schar mit e",
        r`$f_a(x)=e^{2x}-a\,e^x$ mit $a>0$. Nullstelle: $e^x(e^x-a)=0\Rightarrow x=\ln a$. $f_a'(x)=2e^{2x}-a\,e^x=e^x(2e^x-a)=0\Rightarrow x=\ln\left(\tfrac a2\right)$. Einsetzen: Tiefpunkt $\left(\ln\tfrac a2\mid -\tfrac{a^2}{4}\right)$. Für $x\to-\infty$ geht $f_a(x)\to 0$, für $x\to\infty$ geht $f_a(x)\to\infty$.`)
    ], [
      zahl(r`$f(x)=x\,e^{-x}$. $y$-Wert des Hochpunkts? (drei Nachkommastellen)`, 1 / Math.E, 0.001, r`$f(1)=1\cdot e^{-1}=\tfrac1e\approx 0{,}368$.`)
    ]),
    uebung("ef-8", "e-Funktionen untersuchen", [
      zahl(r`$f(x)=(x-1)\,e^{x}$. An welcher Stelle hat $f$ ein Extremum?`, 0, 0.001, r`$f'(x)=e^x+(x-1)e^x=x\,e^x=0\Rightarrow x=0$.`),
      mc(r`$f(x)=(x-1)\,e^{x}$. Was ist der Punkt $(0\mid -1)$?`, ["Tiefpunkt", "Hochpunkt", "Wendepunkt", "Sattelpunkt"], 0,
        r`$f''(x)=(x+1)e^x$, $f''(0)=1>0$, also Tiefpunkt. $f(0)=-1$.`),
      mc(r`$\lim\limits_{x\to-\infty}x^3e^{x}=\;?$`, ["$0$", r`$-\infty$`, r`$\infty$`, "$1$"], 0, r`Die e-Funktion gewinnt: $e^x\to 0$ schneller, als $x^3$ wächst.`),
      zahl(r`$f_a(x)=e^{2x}-a\,e^{x}$. Für welches $a$ liegt die Nullstelle bei $x=\ln 5$?`, 5, 0.001, r`Nullstelle $x=\ln a$, also $a=5$.`),
      zahl(r`$f_4(x)=e^{2x}-4e^{x}$. $y$-Wert des Tiefpunkts?`, -4, 0.001, r`$-\tfrac{a^2}{4}=-\tfrac{16}{4}=-4$. Probe: $x=\ln 2$, $f_4(\ln 2)=4-8=-4$.`),
      mc(r`Welche Kurve beschreibt die Tiefpunkte $\left(\ln\tfrac a2\mid -\tfrac{a^2}{4}\right)$ der Schar (Ortskurve)?`, [r`$y=-e^{2x}$`, r`$y=-\tfrac14e^{x}$`, r`$y=-e^{x}$`, r`$y=-x^2$`], 0,
        r`$x=\ln\tfrac a2\Rightarrow a=2e^x$. In $y=-\tfrac{a^2}{4}$ einsetzen: $y=-\tfrac{4e^{2x}}{4}=-e^{2x}$.`),
      zahl(r`$f(x)=x\,e^{-x}$. An welcher Stelle liegt der Wendepunkt?`, 2, 0.001, r`$f''(x)=(x-2)e^{-x}=0\Rightarrow x=2$, und $f'''(2)\neq 0$.`)
    ]),
    test("ef-test", [
      mc(r`$f(x)=3e^{-2x}$. $f'(x)=\;?$`, [r`$-6e^{-2x}$`, r`$3e^{-2x}$`, r`$6e^{-2x}$`, r`$-6xe^{-2x}$`], 0, r`$3\cdot(-2)\cdot e^{-2x}$.`),
      zahl(r`Löse $5e^{x}-10=0$. (drei Nachkommastellen)`, Math.log(2), 0.001, r`$e^x=2\Rightarrow x=\ln 2\approx 0{,}693$.`),
      mc(r`$\big(\ln(x^2)\big)'=\;?$`, [r`$\tfrac2x$`, r`$\tfrac{1}{x^2}$`, r`$2\ln x$`, r`$\tfrac{2}{x^2}$`], 0, r`$\tfrac{1}{x^2}\cdot 2x=\tfrac2x$. Oder: $\ln(x^2)=2\ln x$.`),
      mc(r`Welche Aussage über $\ln(x)$ ist falsch?`, ["Sie ist für alle $x$ definiert", r`Sie hat die Nullstelle $x=1$`, "Sie ist streng monoton steigend", r`Sie ist die Umkehrfunktion von $e^x$`], 0, r`$\ln$ ist nur für $x>0$ definiert.`),
      zahl(r`Berechne $\lim\limits_{n\to\infty}\left(1+\tfrac1n\right)^{n}$ auf drei Nachkommastellen.`, Math.E, 0.001, r`Das ist die Definition von $e\approx 2{,}718$.`),
      zahl(r`$f(x)=(2-x)\,e^{x}$. An welcher Stelle liegt der Hochpunkt?`, 1, 0.001, r`$f'(x)=-e^x+(2-x)e^x=(1-x)e^x=0\Rightarrow x=1$. $f''(1)=-e<0$.`),
      zahl(r`Löse $e^{2x}-e^{x}=0$.`, 0, 0.001, r`$e^x(e^x-1)=0\Rightarrow e^x=1\Rightarrow x=0$.`),
      mc(r`Der Graph von $h(x)=-e^{x}$ entsteht aus $e^x$ durch …`, ["Spiegeln an der $x$-Achse", "Spiegeln an der $y$-Achse", "Verschieben nach unten", "Spiegeln an $y=x$"], 0, r`Das Minus vor der Funktion dreht alle $y$-Werte um.`)
    ])
  ]);

// ===================== Wachstum und Zerfall (Lehrplan 4.1, Merkteil 13 S. 8–10) =====================
const wachstum = einheit("wachstum", "Wachstum und Zerfall", "efunktion",
  "Du modellierst Wachstums- und Zerfallsprozesse mit der e-Funktion und berechnest Verdopplungs- und Halbwertszeiten.",
  "Lehrplan 4.1 (Exponentialfunktionen zur Modellierung), Merkteil 13 S. 8–10",
  [
    input("wz-1", "Exponentielles Wachstum", [
      karte("Das Modell",
        r`Ein Bestand $f(t)$ wächst exponentiell, wenn er in gleichen Zeitspannen um den gleichen Faktor wächst. Mit $e$ geschrieben: $f(0)$ ist der Anfangsbestand, $k$ die Wachstumskonstante. $k>0$: Wachstum. $k<0$: Zerfall.`,
        r`f(t)=f(0)\cdot e^{k\cdot t}`),
      karte("Von a hoch t zu e hoch kt",
        r`Wächst etwas um $5\,\%$ pro Jahr, ist der Faktor $a=1{,}05$: $f(t)=f(0)\cdot 1{,}05^t$. Wegen $a^t=e^{t\ln a}$ ist $k=\ln(1{,}05)\approx 0{,}0488$.`),
      karte("Verdopplung und Halbierung",
        r`Verdopplungszeit: $e^{kT}=2\Rightarrow T_D=\tfrac{\ln 2}{k}$. Halbwertszeit bei Zerfall: $e^{kT}=\tfrac12\Rightarrow T_H=\tfrac{\ln 2}{|k|}$. Beides hängt nicht vom Anfangsbestand ab.`,
        r`T_D=\frac{\ln 2}{k}\qquad T_H=\frac{\ln 2}{|k|}`),
      karte("Änderungsrate",
        r`$f'(t)=k\cdot f(t)$: Die Wachstumsgeschwindigkeit ist proportional zum Bestand. Je mehr da ist, desto schneller wächst es.`)
    ], [
      zahl(r`Eine Bakterienkultur wächst nach $f(t)=200\cdot e^{0{,}3t}$ ($t$ in Stunden). Wie viele Bakterien sind es nach $5$ Stunden? (ganze Zahl)`, 200 * Math.exp(1.5), 1,
        r`$200\cdot e^{1{,}5}\approx 896$.`)
    ]),
    uebung("wz-2", "Wachstum und Zerfall üben", [
      zahl(r`$f(t)=50\cdot e^{0{,}2t}$. Verdopplungszeit? (zwei Nachkommastellen)`, Math.LN2 / 0.2, 0.01, r`$T_D=\tfrac{\ln 2}{0{,}2}\approx 3{,}47$.`),
      zahl(r`Ein Medikament wird mit $k=-0{,}1$ pro Stunde abgebaut. Halbwertszeit in Stunden? (zwei Nachkommastellen)`, Math.LN2 / 0.1, 0.01, r`$T_H=\tfrac{\ln 2}{0{,}1}\approx 6{,}93$ Stunden.`),
      zahl(r`Ein Kapital wächst um $3\,\%$ pro Jahr. Bestimme $k$ in $f(t)=f(0)\cdot e^{kt}$. (vier Nachkommastellen)`, Math.log(1.03), 0.0001, r`$k=\ln(1{,}03)\approx 0{,}0296$.`),
      zahl(r`Ein Bestand wächst von $100$ (bei $t=0$) auf $150$ (bei $t=4$). Bestimme $k$. (drei Nachkommastellen)`, Math.log(1.5) / 4, 0.001,
        r`$100e^{4k}=150\Rightarrow e^{4k}=1{,}5\Rightarrow k=\tfrac{\ln 1{,}5}{4}\approx 0{,}101$.`),
      mc(r`Welche Funktion beschreibt Zerfall?`, [r`$f(t)=80\,e^{-0{,}05t}$`, r`$f(t)=80\,e^{0{,}05t}$`, r`$f(t)=80\cdot 1{,}05^t$`, r`$f(t)=0{,}5\,e^{t}$`], 0, r`Zerfall heißt $k<0$ (oder Faktor $a<1$).`),
      zahl(r`$f(t)=200\,e^{-0{,}4t}$. Wann ist nur noch $50$ übrig? (zwei Nachkommastellen)`, Math.log(4) / 0.4, 0.01,
        r`$e^{-0{,}4t}=\tfrac14\Rightarrow -0{,}4t=\ln\tfrac14\Rightarrow t=\tfrac{\ln 4}{0{,}4}\approx 3{,}47$. Das sind genau zwei Halbwertszeiten.`),
      zahl(r`$f(t)=200\,e^{0{,}3t}$. Wie schnell wächst der Bestand bei $t=0$ (Bakterien pro Stunde)?`, 60, 0.01, r`$f'(t)=0{,}3\cdot f(t)$, $f'(0)=0{,}3\cdot 200=60$.`)
    ]),
    input("wz-3", "Begrenztes Wachstum", [
      karte("Mit Grenze",
        r`Viele Prozesse laufen auf eine Schranke $S$ zu, etwa ein Tee, der auf Zimmertemperatur abkühlt. Der Abstand zur Schranke nimmt exponentiell ab.`,
        r`f(t)=S-\big(S-f(0)\big)\cdot e^{-k\cdot t}\qquad k>0`),
      karte("Änderungsrate",
        r`$f'(t)=k\cdot\big(S-f(t)\big)$: Je näher der Bestand an der Schranke ist, desto langsamer ändert er sich. Für $t\to\infty$ geht $f(t)\to S$.`),
      karte("Beispiel Tee",
        r`Tee mit $90\,{}^\circ$C, Zimmer $20\,{}^\circ$C, $k=0{,}05$ pro Minute. Abkühlung: $f(t)=20+70\,e^{-0{,}05t}$. Hier ist $S=20$ und $S-f(0)=-70$, darum steht ein Plus da.`)
    ], [
      zahl(r`Tee: $f(t)=20+70\,e^{-0{,}05t}$. Temperatur nach $10$ Minuten? (eine Nachkommastelle)`, 20 + 70 * Math.exp(-0.5), 0.1, r`$20+70e^{-0{,}5}\approx 62{,}5\,{}^\circ$C.`)
    ]),
    uebung("wz-4", "Begrenztes Wachstum üben", [
      mc(r`$f(t)=500-400\,e^{-0{,}2t}$. Gegen welchen Wert strebt $f$?`, ["$500$", "$400$", "$100$", "$0$"], 0, r`$e^{-0{,}2t}\to 0$, also $f(t)\to 500$.`),
      zahl(r`$f(t)=500-400\,e^{-0{,}2t}$. Anfangsbestand $f(0)$?`, 100, 0.001, r`$500-400=100$.`),
      zahl(r`$f(t)=500-400\,e^{-0{,}2t}$. Wann ist $f(t)=400$? (zwei Nachkommastellen)`, Math.log(4) / 0.2, 0.01,
        r`$400e^{-0{,}2t}=100\Rightarrow e^{-0{,}2t}=\tfrac14\Rightarrow t=\tfrac{\ln 4}{0{,}2}\approx 6{,}93$.`),
      zahl(r`$f(t)=500-400\,e^{-0{,}2t}$. Wachstumsgeschwindigkeit bei $t=0$?`, 80, 0.01, r`$f'(t)=80e^{-0{,}2t}$, $f'(0)=80$. Oder $k(S-f(0))=0{,}2\cdot 400$.`),
      mc(r`Tee kühlt nach $f(t)=20+70\,e^{-0{,}05t}$ ab. Wann kühlt er am schnellsten ab?`, ["direkt am Anfang", "nach $20$ Minuten", "wenn er $20\,{}^\circ$C hat", "die Geschwindigkeit ist immer gleich"], 0,
        r`$|f'(t)|=3{,}5\,e^{-0{,}05t}$ ist bei $t=0$ am größten. Der Abstand zur Zimmertemperatur ist dort am größten.`)
    ]),
    test("wz-test", [
      zahl(r`$f(t)=1000\,e^{0{,}04t}$. Verdopplungszeit? (eine Nachkommastelle)`, Math.LN2 / 0.04, 0.1, r`$\tfrac{\ln 2}{0{,}04}\approx 17{,}3$.`),
      zahl(r`Ein Stoff hat die Halbwertszeit $10$ Jahre. Wie groß ist $k$ in $f(t)=f(0)e^{kt}$? (vier Nachkommastellen)`, -Math.LN2 / 10, 0.0001,
        r`$e^{10k}=\tfrac12\Rightarrow k=\tfrac{\ln 0{,}5}{10}\approx-0{,}0693$.`),
      mc(r`$f(t)=80\cdot 0{,}9^t$ in e-Schreibweise?`, [r`$80\,e^{\ln(0{,}9)\,t}$`, r`$80\,e^{0{,}9t}$`, r`$80\,e^{-0{,}9t}$`, r`$e^{80\cdot 0{,}9t}$`], 0, r`$a^t=e^{t\ln a}$ mit $\ln 0{,}9\approx-0{,}105$.`),
      zahl(r`$f(t)=40-30\,e^{-0{,}1t}$. Wert nach $5$ Zeiteinheiten? (zwei Nachkommastellen)`, 40 - 30 * Math.exp(-0.5), 0.01, r`$40-30e^{-0{,}5}\approx 21{,}80$.`),
      mc(r`Was gilt beim exponentiellen Wachstum $f(t)=f(0)e^{kt}$?`, [r`$f'(t)=k\cdot f(t)$`, r`$f'(t)=k$`, r`$f'(t)=e^{t}$`, r`$f'(t)=k\cdot(S-f(t))$`], 0, r`Kettenregel: $f'(t)=f(0)\cdot k\cdot e^{kt}=k\cdot f(t)$. Die letzte Option gehört zum begrenzten Wachstum.`),
      zahl(r`Eine Population wächst nach $f(t)=300\,e^{0{,}1t}$. Nach wie vielen Jahren sind es $900$? (zwei Nachkommastellen)`, Math.log(3) / 0.1, 0.01, r`$e^{0{,}1t}=3\Rightarrow t=10\ln 3\approx 10{,}99$.`)
    ])
  ]);

// ===================== Sinus und Kosinus (Lehrplan 4.1 eA, Merkteil 13 S. 15) =====================
const trigonometrie = einheit("trigonometrie", "Sinus und Kosinus", "kurvendiskussion",
  "Du liest Amplitude, Periode und Verschiebung aus Sinusfunktionen ab, leitest sie ab und bildest Stammfunktionen.",
  "Lehrplan 4.1 (erhöhtes Niveau), Merkteil 13 S. 15",
  [
    input("tg-1", "Sinus und Kosinus im Bogenmaß", [
      karte("Bogenmaß",
        r`In der Analysis rechnet man Winkel im Bogenmaß: $360^\circ$ entsprechen $2\pi$. Taschenrechner auf RAD stellen.`,
        r`x=\frac{\alpha}{180^\circ}\cdot\pi`),
      karte("Die Graphen",
        r`$\sin$ und $\cos$ sind für alle $x$ definiert, Wertebereich $[-1;1]$, Periode $2\pi$. $\sin$ ist punktsymmetrisch zum Ursprung, $\cos$ achsensymmetrisch zur $y$-Achse. $\cos(x)=\sin\left(x+\tfrac\pi2\right)$.`),
      karte("Wichtige Werte",
        r`$\sin 0=0$, $\sin\tfrac\pi2=1$, $\sin\pi=0$, $\sin\tfrac{3\pi}{2}=-1$. $\cos 0=1$, $\cos\tfrac\pi2=0$, $\cos\pi=-1$. Nullstellen: $\sin$ bei $k\pi$, $\cos$ bei $\tfrac\pi2+k\pi$ ($k\in\mathbb{Z}$).`)
    ], [
      zahl(r`Wie viel Grad sind $\tfrac{\pi}{3}$?`, 60, 0.001, r`$\tfrac{\pi}{3}\cdot\tfrac{180^\circ}{\pi}=60^\circ$.`)
    ]),
    input("tg-2", "Parameter in Sinusfunktionen", [
      karte("Die allgemeine Form",
        r`Jeder Parameter hat eine Aufgabe. Gehe in dieser Reihenfolge vor: Skizze von $\sin$, Spiegeln, Strecken, Periode, Verschieben, ablesen.`,
        r`f(x)=a\cdot\sin\big(b\,(x-d)\big)+c`),
      karte("a und c",
        r`$|a|$ ist die Amplitude: Der Graph schwingt zwischen $c-|a|$ und $c+|a|$. Ein negatives $a$ spiegelt an der Mittellinie. $c$ verschiebt in $y$-Richtung, die Mittellinie ist $y=c$.`),
      karte("b und d",
        r`$b$ ändert die Periode: $p=\tfrac{2\pi}{b}$. Großes $b$ heißt schnelle Schwingung. $d$ verschiebt in $x$-Richtung (bei $x-d$ nach rechts).`,
        r`p=\frac{2\pi}{b}`)
    ], [
      zahl(r`Welche Periode hat $f(x)=3\sin(4x)$? (drei Nachkommastellen)`, Math.PI / 2, 0.001, r`$p=\tfrac{2\pi}{4}=\tfrac\pi2\approx 1{,}571$.`)
    ]),
    uebung("tg-3", "Sinusfunktionen ablesen", [
      zahl(r`Amplitude von $f(x)=-2\sin(3x)+1$?`, 2, 0.001, r`$|a|=|-2|=2$. Das Minus spiegelt nur.`),
      zahl(r`Größter Funktionswert von $f(x)=-2\sin(3x)+1$?`, 3, 0.001, r`Mittellinie $y=1$, Amplitude $2$: Maximum $1+2=3$.`),
      zahl(r`Periode von $f(x)=\cos\left(\tfrac{\pi}{2}x\right)$?`, 4, 0.001, r`$p=\tfrac{2\pi}{\pi/2}=4$.`),
      mc(r`Ein Sinus schwingt zwischen $-1$ und $5$ mit Periode $\pi$. Welche Funktion passt?`, [r`$3\sin(2x)+2$`, r`$5\sin(2x)-1$`, r`$3\sin\left(\tfrac12x\right)+2$`, r`$6\sin(\pi x)+2$`], 0,
        r`Mittellinie $\tfrac{-1+5}{2}=2$, Amplitude $3$, $b=\tfrac{2\pi}{\pi}=2$.`),
      zahl(r`Berechne $f\left(\tfrac{\pi}{4}\right)$ für $f(x)=-2\sin(2x)$.`, -2, 0.001, r`$-2\sin\left(\tfrac\pi2\right)=-2\cdot 1=-2$.`),
      mc(r`Wie entsteht $g(x)=\sin\left(x-\tfrac{\pi}{2}\right)$ aus $\sin x$?`, [r`um $\tfrac\pi2$ nach rechts verschoben`, r`um $\tfrac\pi2$ nach links verschoben`, r`um $\tfrac\pi2$ nach oben verschoben`, "Periode halbiert"], 0, r`$x-d$ mit $d=\tfrac\pi2$: Verschiebung nach rechts. Übrigens ist $g(x)=-\cos x$.`)
    ]),
    input("tg-4", "Ableiten und Integrieren", [
      karte("Ableitungen",
        r`Ableiten geht im Kreis: $\sin\to\cos\to-\sin\to-\cos\to\sin$. Bei $\sin(bx)$ kommt mit der Kettenregel der Faktor $b$ dazu.`,
        r`(\sin x)'=\cos x\qquad(\cos x)'=-\sin x`),
      karte("Beispiel",
        r`$f(x)=-2\sin(2x)$. Äußere Ableitung $-2\cos(2x)$, innere Ableitung $2$: $f'(x)=-4\cos(2x)$.`),
      karte("Stammfunktionen",
        r`Rückwärts im Kreis. Bei innerer linearer Funktion $ax+b$ durch $a$ teilen.`,
        r`\int\sin x\,dx=-\cos x+C\qquad\int\cos x\,dx=\sin x+C`),
      karte("Lineare Verkettung",
        r`$\int\sin(ax+b)\,dx=-\tfrac1a\cos(ax+b)+C$ und $\int\cos(ax+b)\,dx=\tfrac1a\sin(ax+b)+C$. Probe durch Ableiten.`)
    ], [
      mc(r`$f(x)=\cos(3x)$. $f'(x)=\;?$`, [r`$-3\sin(3x)$`, r`$3\sin(3x)$`, r`$-\sin(3x)$`, r`$\sin(3x)$`], 0, r`$(\cos)'=-\sin$, innere Ableitung $3$.`)
    ]),
    uebung("tg-5", "Sinus und Kosinus ableiten und integrieren", [
      zahl(r`$f(x)=\sin(2x)$. Berechne $f'(0)$.`, 2, 0.001, r`$f'(x)=2\cos(2x)$, $f'(0)=2$.`),
      zahl(r`Berechne $\displaystyle\int_0^{\pi}\sin x\,dx$.`, 2, 0.001, r`$[-\cos x]_0^\pi=-\cos\pi+\cos 0=1+1=2$.`),
      mc(r`Stammfunktion von $f(x)=\cos(2x)$?`, [r`$\tfrac12\sin(2x)$`, r`$2\sin(2x)$`, r`$-\tfrac12\sin(2x)$`, r`$\sin(2x)$`], 0, r`Durch die innere Ableitung $2$ teilen: $\tfrac12\sin(2x)$.`),
      zahl(r`$f(x)=\sin x$. Wo liegt das erste Maximum für $x>0$? (drei Nachkommastellen)`, Math.PI / 2, 0.001, r`$f'(x)=\cos x=0$ bei $x=\tfrac\pi2$, $f''(\tfrac\pi2)=-1<0$.`),
      zahl(r`Berechne $\displaystyle\int_0^{\pi/2}\cos x\,dx$.`, 1, 0.001, r`$[\sin x]_0^{\pi/2}=1-0=1$.`),
      mc(r`$f(x)=x\cdot\sin x$. $f'(x)=\;?$`, [r`$\sin x+x\cos x$`, r`$\cos x$`, r`$\sin x-x\cos x$`, r`$x\cos x$`], 0, r`Produktregel: $1\cdot\sin x+x\cdot\cos x$.`)
    ]),
    test("tg-test", [
      zahl(r`Periode von $f(x)=5\sin(\pi x)$?`, 2, 0.001, r`$p=\tfrac{2\pi}{\pi}=2$.`),
      zahl(r`Kleinster Funktionswert von $f(x)=3\cos(x)-1$?`, -4, 0.001, r`$-1-3=-4$.`),
      mc(r`$f(x)=-2\sin(2x)$. $f'(x)=\;?$`, [r`$-4\cos(2x)$`, r`$4\cos(2x)$`, r`$-2\cos(2x)$`, r`$4\sin(2x)$`], 0, r`$-2\cdot\cos(2x)\cdot 2$.`),
      zahl(r`Berechne $\displaystyle\int_0^{\pi/4}\cos(2x)\,dx$.`, 0.5, 0.001, r`$\left[\tfrac12\sin(2x)\right]_0^{\pi/4}=\tfrac12\sin\tfrac\pi2=\tfrac12$.`),
      zahl(r`Wie viel ist $135^\circ$ im Bogenmaß? (drei Nachkommastellen)`, 3 * Math.PI / 4, 0.001, r`$\tfrac{135}{180}\pi=\tfrac{3\pi}{4}\approx 2{,}356$.`),
      mc(r`Welche Symmetrie hat $f(x)=\cos x$?`, ["achsensymmetrisch zur $y$-Achse", "punktsymmetrisch zum Ursprung", "keine", "beides"], 0, r`$\cos(-x)=\cos x$.`),
      zahl(r`Wie groß ist die Fläche zwischen dem Graphen von $f(x)=2\sin x$ und der $x$-Achse auf $[0;\pi]$?`, 4, 0.001, r`$2\cdot\int_0^\pi\sin x\,dx=2\cdot 2=4$.`)
    ])
  ]);

module.exports = [eFunktion, wachstum, trigonometrie];
