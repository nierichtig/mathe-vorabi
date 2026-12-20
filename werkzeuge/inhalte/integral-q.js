// Integralrechnung aus Merkteil 13: e-Funktion und 1/x integrieren, Bestände mit e.
const { r, mc, zahl, karte, input, uebung, test, einheit } = require("../inhalte/helfer.js");

// ===================== e-Funktion und 1/x integrieren (Merkteil 13 S. 22–23, 27–35) =====================
const eIntegral = einheit("e-integral", "e-Funktion und 1/x integrieren", "efunktion",
  "Du bildest Stammfunktionen von e-Funktionen und von 1/x und rekonstruierst Bestände aus Änderungsraten mit e.",
  "Merkteil 13 S. 22–23 und 27–35",
  [
    input("ei-1", "Stammfunktionen mit e", [
      karte("Dieselben Regeln",
        r`Für die e-Funktion gelten dieselben Integrationsregeln wie bei ganzrationalen Funktionen: Faktor bleibt stehen, Summen summandenweise. Neu sind drei Grundformeln ($C\in\mathbb{R}$).`),
      karte("Die drei Formeln",
        r`Bei $e^{ax+b}$ teilt man durch die innere Ableitung $a$. Das ist die lineare Kettenregel rückwärts.`,
        r`\int e^{x}\,dx=e^{x}+C\qquad\int e^{-x}\,dx=-e^{-x}+C\qquad\int e^{ax+b}\,dx=\frac1a\,e^{ax+b}+C`),
      karte("Probe",
        r`Stammfunktionen immer durch Ableiten prüfen: $\left(\tfrac13e^{3x-1}\right)'=\tfrac13\cdot 3\cdot e^{3x-1}=e^{3x-1}$. Passt.`)
    ], [
      mc(r`Stammfunktion von $f(x)=e^{4x}$?`, [r`$\tfrac14e^{4x}$`, r`$4e^{4x}$`, r`$e^{4x}$`, r`$\tfrac{1}{4x}e^{4x}$`], 0, r`Durch die innere Ableitung $4$ teilen.`)
    ]),
    input("ei-2", "Integration von 1 durch x", [
      karte("Die Lücke in der Potenzregel",
        r`$\int x^n\,dx=\tfrac{x^{n+1}}{n+1}$ klappt für $n=-1$ nicht, man würde durch $0$ teilen. Die Stammfunktion von $\tfrac1x$ ist der Logarithmus.`,
        r`\int\frac{1}{x}\,dx=\ln|x|+C\qquad(x\neq 0)`),
      karte("Warum Betragsstriche?",
        r`Für $x>0$ kann man sie weglassen. Für $x<0$ braucht man sie, weil $\ln$ nur für positive Zahlen definiert ist. Probe mit Kettenregel: $\big(\ln(-x)\big)'=\tfrac{1}{-x}\cdot(-1)=\tfrac1x$.`),
      karte("Brüche zerlegen",
        r`Stammfunktionen von Brüchen findet man oft, indem man $\tfrac1x$ ausklammert oder aufteilt: $\tfrac{x^2+3}{x}=x+\tfrac3x$, also $\int\tfrac{x^2+3}{x}\,dx=\tfrac12x^2+3\ln|x|+C$.`)
    ], [
      zahl(r`Berechne $\displaystyle\int_1^{e}\frac1x\,dx$.`, 1, 0.001, r`$[\ln x]_1^e=\ln e-\ln 1=1-0=1$.`)
    ]),
    uebung("ei-3", "Integrale mit e und ln üben", [
      zahl(r`Berechne $\displaystyle\int_0^{1}e^{x}\,dx$. (drei Nachkommastellen)`, Math.E - 1, 0.001, r`$[e^x]_0^1=e-1\approx 1{,}718$.`),
      zahl(r`Berechne $\displaystyle\int_0^{2}e^{-x}\,dx$. (drei Nachkommastellen)`, 1 - Math.exp(-2), 0.001, r`$[-e^{-x}]_0^2=-e^{-2}+1\approx 0{,}865$.`),
      mc(r`Stammfunktion von $f(x)=6e^{2x}$?`, [r`$3e^{2x}$`, r`$12e^{2x}$`, r`$6e^{2x}$`, r`$\tfrac{6}{2x}e^{2x}$`], 0, r`$6\cdot\tfrac12e^{2x}=3e^{2x}$.`),
      zahl(r`Berechne $\displaystyle\int_1^{4}\frac2x\,dx$. (drei Nachkommastellen)`, 2 * Math.log(4), 0.001, r`$[2\ln x]_1^4=2\ln 4\approx 2{,}773$.`),
      mc(r`Stammfunktion von $f(x)=\dfrac{1}{x}+e^{x}$ für $x>0$?`, [r`$\ln x+e^{x}$`, r`$-\tfrac{1}{x^2}+e^{x}$`, r`$\ln x+xe^{x}$`, r`$\tfrac1{x^2}+e^x$`], 0, r`Summandenweise: $\ln x$ und $e^x$.`),
      zahl(r`Fläche zwischen $f(x)=e^{\frac12x}$ und der $x$-Achse auf $[0;2]$? (drei Nachkommastellen)`, 2 * (Math.E - 1), 0.001,
        r`$F(x)=2e^{\frac12x}$. $F(2)-F(0)=2e-2\approx 3{,}437$.`),
      zahl(r`Berechne $\displaystyle\int_0^{1}e^{2x-1}\,dx$. (drei Nachkommastellen)`, (Math.E - Math.exp(-1)) / 2, 0.001,
        r`$\left[\tfrac12e^{2x-1}\right]_0^1=\tfrac12(e-e^{-1})\approx 1{,}175$.`)
    ]),
    input("ei-4", "Bestände mit e rekonstruieren", [
      karte("Rate und Bestand",
        r`Ist $r(t)$ eine Änderungsrate (zum Beispiel Zufluss in $\tfrac{\text{m}^3}{\text{h}}$), dann ist der Bestand Anfangswert plus Integral der Rate.`,
        r`B(t)=B(0)+\int_0^{t}r(s)\,ds`),
      karte("Vier typische Fragen",
        r`Freizeitbad mit $300\,\text{m}^3$ um 8 Uhr. Bestand nimmt zu, wo $r(t)>0$. Nimmt ab, wo $r(t)<0$. Maximum des Bestands, wo $r$ von $+$ nach $-$ wechselt. Minimum, wo $r$ von $-$ nach $+$ wechselt, oder an den Rändern.`),
      karte("Rate mit e",
        r`Eine Pflanze wächst mit der Rate $r(t)=2e^{-0{,}5t}$ (cm pro Woche). Zuwachs in den ersten $4$ Wochen: $\int_0^4 2e^{-0{,}5t}\,dt=\left[-4e^{-0{,}5t}\right]_0^4=4-4e^{-2}\approx 3{,}46$ cm.`),
      karte("Wann wird ein Wert erreicht?",
        r`Gesucht ist $t$ mit $B(0)+\int_0^t r(s)\,ds=\text{Zielwert}$. Das Integral als Term in $t$ aufschreiben und die Gleichung lösen, oft mit $\ln$ oder dem Taschenrechner.`)
    ], [
      zahl(r`Pflanze: $r(t)=2e^{-0{,}5t}$ cm pro Woche, Starthöhe $10$ cm. Höhe nach $4$ Wochen? (zwei Nachkommastellen)`, 10 + 4 - 4 * Math.exp(-2), 0.01, r`$10+4-4e^{-2}\approx 13{,}46$ cm.`)
    ]),
    uebung("ei-5", "Bestände üben", [
      zahl(r`Zufluss $r(t)=50e^{-0{,}1t}$ Liter pro Minute. Wie viel fließt in den ersten $10$ Minuten zu? (ganze Liter)`, 500 * (1 - Math.exp(-1)), 1,
        r`$\left[-500e^{-0{,}1t}\right]_0^{10}=500-500e^{-1}\approx 316$ Liter.`),
      mc(r`Die Zuflussrate ist zwischen $t=2$ und $t=5$ negativ. Was passiert dort mit dem Bestand?`, ["er nimmt ab", "er nimmt zu", "er bleibt gleich", "er ist negativ"], 0, r`Negative Rate heißt Abfluss: Der Bestand sinkt, kann aber trotzdem positiv sein.`),
      mc(r`Die Rate wechselt bei $t=3$ von positiv zu negativ. Was gilt bei $t=3$?`, ["Der Bestand ist maximal", "Der Bestand ist minimal", "Der Bestand ist null", "Die Rate ist maximal"], 0, r`Bis $t=3$ kommt etwas dazu, danach fließt etwas ab. Also ist der Bestand bei $t=3$ am größten (lokal).`),
      zahl(r`Pflanze: $r(t)=2e^{-0{,}5t}$, Starthöhe $10$ cm. Welche Höhe nähert sie sich langfristig an?`, 14, 0.01, r`$\int_0^t 2e^{-0{,}5s}\,ds=4-4e^{-0{,}5t}\to 4$. Also $10+4=14$ cm.`),
      zahl(r`Pflanze: $r(t)=2e^{-0{,}5t}$, Starthöhe $10$ cm. Wann ist sie $13$ cm hoch? (zwei Nachkommastellen)`, 2 * Math.log(4), 0.01,
        r`$10+4-4e^{-0{,}5t}=13\Rightarrow e^{-0{,}5t}=\tfrac14\Rightarrow t=2\ln 4\approx 2{,}77$ Wochen.`)
    ]),
    test("ei-test", [
      mc(r`$\displaystyle\int e^{-3x}\,dx=\;?$`, [r`$-\tfrac13e^{-3x}+C$`, r`$-3e^{-3x}+C$`, r`$\tfrac13e^{-3x}+C$`, r`$e^{-3x}+C$`], 0, r`Durch $-3$ teilen.`),
      zahl(r`Berechne $\displaystyle\int_1^{e^2}\frac1x\,dx$.`, 2, 0.001, r`$\ln(e^2)-\ln 1=2$.`),
      mc(r`Warum steht in $\ln|x|$ ein Betrag?`, [r`damit die Stammfunktion auch für $x<0$ definiert ist`, "weil Flächen positiv sind", r`weil $\tfrac1x$ immer positiv ist`, "aus Gewohnheit"], 0, r`$\ln$ ist nur für positive Zahlen definiert, $\tfrac1x$ aber auch für $x<0$.`),
      zahl(r`Berechne $\displaystyle\int_0^{\ln 3}e^{x}\,dx$.`, 2, 0.001, r`$e^{\ln 3}-e^0=3-1=2$.`),
      mc(r`Stammfunktion von $f(x)=\dfrac{x+1}{x}$ für $x>0$?`, [r`$x+\ln x$`, r`$\tfrac12x^2+\ln x$`, r`$1+\ln x$`, r`$\ln(x+1)$`], 0, r`$\tfrac{x+1}{x}=1+\tfrac1x$, Stammfunktion $x+\ln x$.`),
      zahl(r`Wasser fließt mit $r(t)=20e^{-0{,}2t}$ $\tfrac{\text{m}^3}{\text{h}}$ zu, anfangs $100\,\text{m}^3$. Bestand nach $5$ Stunden? (eine Nachkommastelle)`, 100 + 100 * (1 - Math.exp(-1)), 0.1,
        r`$\int_0^5 20e^{-0{,}2t}\,dt=\left[-100e^{-0{,}2t}\right]_0^5=100-100e^{-1}\approx 63{,}2$. Bestand $\approx 163{,}2\,\text{m}^3$.`)
    ])
  ]);

module.exports = [eIntegral];
