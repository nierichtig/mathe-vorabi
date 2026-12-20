const { r, mc, zahl, karte, input, uebung, test, einheit } = require("../inhalte/helfer.js");

// ===================== Integral und Hauptsatz (S. 73–87) =====================
const integral = einheit("integral", "Integral und Hauptsatz", "efunktion",
  "Du bildest Stammfunktionen, berechnest bestimmte Integrale mit dem Hauptsatz und kennst die Rechenregeln.",
  "Merkteil S. 73–87, Formeldokument S. 5",
  [
    input("ig-1", "Das bestimmte Integral", [
      karte("Ober- und Untersumme",
        r`Man nähert die Fläche unter dem Graphen mit $n$ Rechtecken an: einmal knapp darüber (Obersumme), einmal knapp darunter (Untersumme). Für $n\to\infty$ gehen beide gegen denselben Wert.`),
      karte("Definition",
        r`Eine stetige Funktion $f$ heißt auf $[a;b]$ integrierbar, wenn Ober- und Untersumme einen gemeinsamen Grenzwert haben. Dieser heißt bestimmtes Integral von $f$ von $a$ bis $b$.`,
        r`\int_a^b f(x)\,dx`),
      karte("Flächenbilanz",
        r`Das bestimmte Integral gibt die Flächenbilanz zwischen Graph und $x$-Achse an. Flächen oberhalb der $x$-Achse zählen positiv, Flächen unterhalb negativ.`),
      karte("Integrieren und Differenzieren",
        r`Integrieren ist die Umkehrung des Differenzierens. Differenzieren: aus dem Bestand die momentane Änderungsrate. Integrieren: aus den Änderungsraten den Bestand.`)
    ], [
      mc(r`Eine Funktion verläuft auf $[0;4]$ ganz unterhalb der $x$-Achse. Dann ist $\int_0^4 f(x)\,dx$ …`, ["positiv", "negativ", "null", "nicht definiert"], 1,
        r`Flächen unterhalb der $x$-Achse gehen negativ in die Bilanz ein.`)
    ]),
    input("ig-2", "Stammfunktionen", [
      karte("Stammfunktion",
        r`$F$ heißt Stammfunktion von $f$, wenn $F'(x)=f(x)$ für jede Stelle $x$ gilt. Mit $F$ ist auch $F(x)+c$ eine Stammfunktion, denn die Konstante fällt beim Ableiten weg. Die Menge aller Stammfunktionen ist das unbestimmte Integral $\int f(x)\,dx$.`),
      karte("Potenzregel",
        r`Exponent um eins erhöhen, durch den neuen Exponenten teilen (für $n\neq -1$).`,
        r`\int x^n\,dx=\frac{x^{n+1}}{n+1}+c`),
      karte("Faktor- und Summenregel",
        r`Konstante Faktoren bleiben stehen, Summen integriert man stückweise.`,
        r`\int a\cdot f(x)\,dx=a\int f(x)\,dx\qquad \int\big(f+g\big)\,dx=\int f\,dx+\int g\,dx`),
      karte("Weitere Stammfunktionen",
        r`$\int\sin x\,dx=-\cos x+c$, $\int\cos x\,dx=\sin x+c$, $\int e^x\,dx=e^x+c$, $\int\tfrac1x\,dx=\ln|x|+c$. Bei linearer Verkettung durch die innere Ableitung teilen:`,
        r`\int (10x+7)^3\,dx=\frac{1}{10}\cdot\frac{(10x+7)^4}{4}+c`)
    ], [
      mc(r`Eine Stammfunktion von $f(x)=6x^2$ ist …`, ["$12x$", "$2x^3$", "$6x^3$", "$3x^2$"], 1, r`$\tfrac{6x^3}{3}=2x^3$. Probe: $(2x^3)'=6x^2$.`)
    ]),
    uebung("ig-3", "Stammfunktionen üben", [
      mc(r`$\int\left(x^3+4x\right)dx=\;?$`, [r`$\tfrac14x^4+2x^2+c$`, "$3x^2+4+c$", "$x^4+4x^2+c$", r`$\tfrac14x^4+4x^2+c$`], 0, r`$\tfrac{x^4}{4}+4\cdot\tfrac{x^2}{2}+c$.`),
      mc(r`$\int\cos x\,dx=\;?$`, [r`$-\sin x+c$`, r`$\sin x+c$`, r`$\cos x+c$`, r`$-\cos x+c$`], 1, r`$(\sin x)'=\cos x$.`),
      mc(r`$\int e^{2x}\,dx=\;?$`, ["$2e^{2x}+c$", "$e^{2x}+c$", r`$\tfrac12e^{2x}+c$`, r`$\tfrac{e^{2x+1}}{2x+1}+c$`], 2, r`Lineare Verkettung: durch die innere Ableitung $2$ teilen.`),
      mc(r`$\int\dfrac{1}{x^2}\,dx=\;?$`, [r`$-\tfrac1x+c$`, r`$\tfrac1x+c$`, r`$\ln(x^2)+c$`, r`$-\tfrac{2}{x^3}+c$`], 0, r`$x^{-2}\to\tfrac{x^{-1}}{-1}=-\tfrac1x$.`),
      zahl(r`$F$ ist die Stammfunktion von $f(x)=2x$ mit $F(0)=5$. Berechne $F(3)$.`, 14, 0.001, r`$F(x)=x^2+c$, $F(0)=c=5$. $F(3)=9+5=14$.`),
      mc(r`Warum sind Stammfunktionen nicht eindeutig?`, ["Weil man beliebige Konstanten addieren kann, die beim Ableiten wegfallen", "Weil jede Funktion zwei Ableitungen hat", "Weil Integrale immer negativ sein können", "Sie sind eindeutig"], 0, r`$(F+c)'=F'=f$ für jedes $c\in\mathbb R$.`)
    ]),
    input("ig-4", "Integralfunktion und Hauptsatz", [
      karte("Integralfunktion",
        r`Die Integralfunktion gibt die Flächenbilanz von einer festen unteren Grenze $a$ bis zu einer variablen Stelle $x$ an. Die untere Grenze ist immer eine Nullstelle: $I_a(a)=0$. Ist $f$ stetig, ist $I_a$ eine Stammfunktion von $f$.`,
        r`I_a(x)=\int_a^x f(t)\,dt \qquad I_a'(x)=f(x)`),
      karte("Hauptsatz (HDI)",
        r`Ist $F$ eine Stammfunktion der stetigen Funktion $f$, dann gilt:`,
        r`\int_a^b f(x)\,dx=\Big[F(x)\Big]_a^b=F(b)-F(a)`),
      karte("Warum ist er so wichtig?",
        r`Er verbindet das bestimmte Integral (Fläche) mit dem unbestimmten Integral (Stammfunktion). Er zeigt, dass Integrieren die Umkehrung des Differenzierens ist, und macht das Rechnen viel einfacher als Ober- und Untersummen.`),
      karte("Vorgehen",
        r`1. Stammfunktion $F$ bestimmen. 2. $F(b)$: obere Grenze einsetzen. 3. $F(a)$: untere Grenze einsetzen. 4. Differenz $F(b)-F(a)$ bilden.`)
    ], [
      zahl(r`Berechne $\displaystyle\int_1^3(2x+1)\,dx$.`, 10, 0.001, r`$F(x)=x^2+x$. $F(3)-F(1)=12-2=10$.`)
    ]),
    input("ig-5", "Rechenregeln für Integrale", [
      karte("Grenzen vertauschen und gleiche Grenzen",
        r`Vertauscht man die Grenzen, ändert sich das Vorzeichen. Sind beide Grenzen gleich, ist das Integral null.`,
        r`\int_a^b f\,dx=-\int_b^a f\,dx \qquad \int_a^a f\,dx=0`),
      karte("Intervalle zusammensetzen",
        r`Man kann ein Integral an einer Zwischenstelle $c$ aufteilen.`,
        r`\int_a^b f\,dx+\int_b^c f\,dx=\int_a^c f\,dx`),
      karte("Faktor und Summe",
        r`Konstante Faktoren darf man vor das Integral ziehen, Summen auseinanderziehen.`,
        r`\int_a^b k\,f\,dx=k\int_a^b f\,dx \qquad \int_a^b(f+g)\,dx=\int_a^b f\,dx+\int_a^b g\,dx`)
    ], [
      zahl(r`Es gilt $\int_0^2 f(x)\,dx=3$ und $\int_2^5 f(x)\,dx=-1$. Berechne $\int_0^5 f(x)\,dx$.`, 2, 0.001, r`Intervalle zusammensetzen: $3+(-1)=2$.`)
    ]),
    uebung("ig-6", "Integrale berechnen", [
      zahl(r`Berechne $\displaystyle\int_0^2 x^2\,dx$ (zwei Nachkommastellen).`, 8 / 3, 0.01, r`$\left[\tfrac{x^3}{3}\right]_0^2=\tfrac83\approx 2{,}67$.`),
      zahl(r`Berechne $\displaystyle\int_0^{\pi}\sin x\,dx$.`, 2, 0.001, r`$[-\cos x]_0^{\pi}=-(-1)-(-1)=2$.`),
      zahl(r`Berechne $\displaystyle\int_{-1}^{1}x^3\,dx$.`, 0, 0.001, r`$\left[\tfrac{x^4}{4}\right]_{-1}^{1}=\tfrac14-\tfrac14=0$. Punktsymmetrie: Die Teilflächen heben sich auf.`),
      zahl(r`Berechne $\displaystyle\int_1^{e}\frac1x\,dx$.`, 1, 0.001, r`$[\ln x]_1^e=1-0=1$.`),
      zahl(r`Es gilt $\int_1^4 f(x)\,dx=6$. Berechne $\int_4^1 3f(x)\,dx$.`, -18, 0.001, r`Faktor herausziehen: $3\cdot 6=18$. Grenzen vertauscht: $-18$.`),
      zahl(r`$I_1(x)=\int_1^x 2t\,dt$. Berechne $I_1(3)$.`, 8, 0.001, r`$I_1(x)=x^2-1$, also $I_1(3)=8$.`),
      mc(r`$I(x)=\int_0^x e^{-t^2}\,dt$. Was ist $I'(x)$?`, ["$e^{-x^2}$", "$-2xe^{-x^2}$", "$e^{-t^2}$", "$0$"], 0, r`Formeldokument: Die Ableitung der Integralfunktion ist die Integrandenfunktion an der Stelle $x$.`)
    ]),
    test("ig-test", [
      zahl(r`Berechne $\displaystyle\int_0^1 3x^2\,dx$.`, 1, 0.001, r`$[x^3]_0^1=1$.`),
      zahl(r`Berechne $\displaystyle\int_0^{\ln 2}e^{x}\,dx$.`, 1, 0.001, r`$e^{\ln 2}-e^0=2-1=1$.`),
      mc(r`Eine Stammfunktion von $f(x)=(3x-1)^4$ ist …`, [r`$\tfrac{(3x-1)^5}{15}$`, r`$\tfrac{(3x-1)^5}{5}$`, "$12(3x-1)^3$", "$(3x-1)^5$"], 0, r`$\tfrac15(3x-1)^5$ und durch die innere Ableitung $3$ teilen.`),
      zahl(r`Berechne $\displaystyle\int_1^2\left(4x^3-2\right)dx$.`, 13, 0.001, r`$[x^4-2x]_1^2=(16-4)-(1-2)=12+1=13$.`),
      mc(r`Welche Nullstelle hat die Integralfunktion $I_3(x)=\int_3^x f(t)\,dt$ sicher?`, ["$x=0$", "$x=3$", "$x=f(3)$", "keine"], 1, r`$I_3(3)=\int_3^3 f\,dt=0$.`),
      zahl(r`$\int_0^3 f(x)\,dx=4$, $\int_0^3 g(x)\,dx=-2$. Berechne $\int_0^3\big(2f(x)+g(x)\big)\,dx$.`, 6, 0.001, r`$2\cdot4+(-2)=6$.`),
      mc(r`Was sagt der Hauptsatz?`, [r`$\int_a^b f\,dx=F(b)-F(a)$`, r`$\int_a^b f\,dx=F(a)-F(b)$`, r`$\int_a^b f\,dx=f(b)-f(a)$`, "$F'(x)=F(x)$"], 0, r`Stammfunktion oben minus Stammfunktion unten.`)
    ])
  ]);

// ===================== Flächenberechnung (S. 88–97) =====================
const flaechen = einheit("flaechen", "Flächen berechnen", "efunktion",
  "Du berechnest Flächen zwischen Graph und x-Achse und zwischen zwei Graphen.",
  "Merkteil S. 88–97",
  [
    input("fl-1", "Flächen und die x-Achse", [
      karte("Oberhalb der x-Achse",
        r`Verläuft $f$ auf $[a;b]$ oberhalb der $x$-Achse, ist der Flächeninhalt einfach das bestimmte Integral.`),
      karte("Unterhalb der x-Achse",
        r`Verläuft $f$ unterhalb, ist das Integral negativ. Flächeninhalte sind positiv, also nimmt man den Betrag.`,
        r`A=\left|\int_a^b f(x)\,dx\right|`),
      karte("Ober- und unterhalb",
        r`Das Integral liefert dann nur die Bilanz. Für die Gesamtfläche: 1. Nullstellen im Intervall bestimmen, sie werden zu neuen inneren Grenzen. 2. Einzelne Integrale berechnen. 3. Beträge addieren.`,
        r`A=\left|\int_a^{x_1} f\,dx\right|+\left|\int_{x_1}^{b} f\,dx\right|`)
    ], [
      zahl(r`Flächeninhalt zwischen $f(x)=x^2-4$ und der $x$-Achse auf $[-2;2]$? (zwei Nachkommastellen)`, 32 / 3, 0.01,
        r`$\left[\tfrac{x^3}{3}-4x\right]_{-2}^{2}=\left(\tfrac83-8\right)-\left(-\tfrac83+8\right)=-\tfrac{32}{3}$. Betrag: $\tfrac{32}{3}\approx 10{,}67$.`)
    ]),
    uebung("fl-2", "Flächen mit der x-Achse üben", [
      zahl(r`Flächeninhalt zwischen $f(x)=-x^2+4x$ und der $x$-Achse (zwischen den Nullstellen)? (zwei Nachkommastellen)`, 32 / 3, 0.01,
        r`Nullstellen $0$ und $4$. $\left[-\tfrac{x^3}{3}+2x^2\right]_0^4=-\tfrac{64}{3}+32=\tfrac{32}{3}\approx 10{,}67$.`),
      zahl(r`Fläche zwischen $f(x)=x^2-3x$ und der $x$-Achse?`, 4.5, 0.01, r`Nullstellen $0$ und $3$. $\left[\tfrac{x^3}{3}-\tfrac32x^2\right]_0^3=9-13{,}5=-4{,}5$. Fläche $4{,}5$.`),
      zahl(r`Gesamtfläche zwischen $f(x)=x^3$ und der $x$-Achse auf $[-1;2]$?`, 4.25, 0.01,
        r`Nullstelle $0$. $\left|\int_{-1}^0x^3dx\right|=\tfrac14$, $\int_0^2x^3dx=4$. Summe $4{,}25$.`),
      zahl(r`Und die Flächenbilanz $\int_{-1}^{2}x^3\,dx$?`, 3.75, 0.01, r`$4-\tfrac14=3{,}75$. Die Fläche unter der Achse wird abgezogen.`),
      zahl(r`Gesamtfläche zwischen $f(x)=\sin x$ und der $x$-Achse auf $[0;2\pi]$?`, 4, 0.01, r`Zwei Bögen mit je Fläche $2$. Das Integral allein wäre $0$.`),
      mc(r`Was ist der erste Schritt, wenn $f$ im Intervall die $x$-Achse schneidet?`, ["Nullstellen im Intervall bestimmen", "Integral über das ganze Intervall bilden", "Ableitung bilden", "den Betrag der Funktion bilden"], 0, r`Die Nullstellen sind die neuen inneren Grenzen.`)
    ]),
    input("fl-3", "Fläche zwischen zwei Graphen", [
      karte("Vorgehen",
        r`1. Schnittstellen berechnen: $f(x)=g(x)$. 2. Sie sind die Grenzen. 3. Integral der Differenz bilden, Betrag nehmen. 4. Bei mehr als zwei Schnittstellen: Teilflächen einzeln berechnen und Beträge addieren.`,
        r`A=\left|\int_{x_1}^{x_2}\big(f(x)-g(x)\big)\,dx\right|`),
      karte("Die x-Achse ist egal",
        r`Liegt einer der Graphen oder beide teilweise unterhalb der $x$-Achse, muss man nichts extra berechnen. Es zählt nur die Differenz $f-g$.`),
      karte("Negatives Ergebnis?",
        r`Kommt ein negatives Ergebnis heraus, hat man „untere minus obere“ Funktion gerechnet. Der Betrag liefert die Fläche.`)
    ], [
      zahl(r`Fläche zwischen $f(x)=x$ und $g(x)=x^2$? (zwei Nachkommastellen)`, 1 / 6, 0.01, r`Schnittstellen $0$ und $1$. $\int_0^1(x-x^2)dx=\tfrac12-\tfrac13=\tfrac16\approx 0{,}17$.`)
    ]),
    uebung("fl-4", "Flächen zwischen Graphen üben", [
      zahl(r`Fläche zwischen $f(x)=4-x^2$ und $g(x)=x+2$?`, 4.5, 0.01,
        r`$4-x^2=x+2\Rightarrow x^2+x-2=0\Rightarrow x=-2,\,x=1$. $\int_{-2}^{1}(2-x-x^2)dx=\left[2x-\tfrac{x^2}{2}-\tfrac{x^3}{3}\right]_{-2}^{1}=\tfrac76+\tfrac{10}{3}=4{,}5$.`),
      zahl(r`Fläche zwischen $f(x)=x^3$ und $g(x)=x$?`, 0.5, 0.01,
        r`Schnittstellen $-1, 0, 1$. Zwei gleich große Teilflächen: $2\int_0^1(x-x^3)dx=2\left(\tfrac12-\tfrac14\right)=0{,}5$.`),
      zahl(r`Fläche zwischen $f(x)=x^2+1$ und $g(x)=2x+1$? (zwei Nachkommastellen)`, 4 / 3, 0.01,
        r`$x^2=2x\Rightarrow x=0,\,x=2$. $\int_0^2(2x-x^2)dx=4-\tfrac83=\tfrac43\approx 1{,}33$.`),
      mc(r`Jemand rechnet $\int_0^1(x^2-x)\,dx$ und bekommt $-\tfrac16$. Was ist passiert?`, [r`Untere minus obere Funktion gerechnet, Fläche ist $\tfrac16$`, "Falsche Grenzen", "Die Fläche ist wirklich negativ", "Die Graphen schneiden sich nicht"], 0, r`Auf $[0;1]$ liegt $x$ über $x^2$. Der Betrag liefert die Fläche $\tfrac16$.`),
      mc(r`$f$ und $g$ liegen beide auf $[a;b]$ unterhalb der $x$-Achse. Was ändert das an der Rechnung?`, ["Nichts", "Man muss beide Integrale einzeln mit Betrag nehmen", "Man muss die Nullstellen von $f$ und $g$ dazunehmen", "Man rechnet $f+g$"], 0, r`Bei Flächen zwischen zwei Graphen zählt nur $f-g$, die $x$-Achse spielt keine Rolle.`)
    ]),
    test("fl-test", [
      zahl(r`Fläche zwischen $f(x)=x^2-2x$ und der $x$-Achse? (zwei Nachkommastellen)`, 4 / 3, 0.01, r`Nullstellen $0, 2$. $\left[\tfrac{x^3}{3}-x^2\right]_0^2=\tfrac83-4=-\tfrac43$. Fläche $\tfrac43\approx 1{,}33$.`),
      zahl(r`Fläche unter $f(x)=e^{x}$ auf $[0;1]$? (zwei Nachkommastellen)`, Math.E - 1, 0.01, r`$e-1\approx 1{,}72$.`),
      zahl(r`Gesamtfläche zwischen $f(x)=2x-2$ und der $x$-Achse auf $[0;3]$?`, 5, 0.01,
        r`Nullstelle $1$. $\left|[x^2-2x]_0^1\right|=1$, $[x^2-2x]_1^3=3-(-1)=4$. Summe $5$.`),
      zahl(r`Fläche zwischen $f(x)=x^2$ und $g(x)=4$?`, 32 / 3, 0.01, r`Schnittstellen $\pm2$. $\int_{-2}^{2}(4-x^2)dx=16-\tfrac{16}{3}=\tfrac{32}{3}\approx 10{,}67$.`),
      mc(r`Wann reicht ein einziges Integral für die Fläche zwischen Graph und $x$-Achse?`, ["wenn $f$ im Intervall keinen Vorzeichenwechsel hat", "immer", "nur wenn $f$ eine Gerade ist", "wenn $f(a)=f(b)$"], 0, r`Ohne Nullstelle mit Vorzeichenwechsel liegt alles auf einer Seite, dann genügt der Betrag eines Integrals.`),
      zahl(r`Fläche zwischen $f(x)=\sqrt{x}$ und $g(x)=x$? (zwei Nachkommastellen)`, 1 / 6, 0.01,
        r`Schnittstellen $0, 1$. $\int_0^1(\sqrt x-x)dx=\tfrac23-\tfrac12=\tfrac16\approx 0{,}17$.`)
    ])
  ]);

// ===================== Rekonstruktion von Beständen (S. 98–106) =====================
const bestaende = einheit("bestaende", "Bestände rekonstruieren", "efunktion",
  "Du berechnest aus einer Änderungsrate die Bestandsänderung und die Bestandsfunktion.",
  "Merkteil S. 98–106",
  [
    input("bs-1", "Änderungsrate und Bestand", [
      karte("Idee",
        r`Aus der Zuflussgeschwindigkeit des Wassers kann man auf die Wassermenge im Becken schließen. Die Geschwindigkeit ist die Ableitung $V'(t)$, also die momentane Änderungsrate der Menge.`),
      karte("Begriffe",
        r`Bestand: Wie viel ist in einem Moment da? Bestandsänderung: Wie hat sich der Bestand in einem Zeitraum geändert, das ist das Integral der Änderungsrate. Bestandsfunktion: eine Stammfunktion der Änderungsrate.`,
        r`B(t)=B(0)+\int_0^t f(s)\,ds`),
      karte("Typische Paare",
        r`Geschwindigkeit und zurückgelegter Weg. Wachstumsrate und Bevölkerung oder Preis. Zufluss- oder Abflussrate und Menge.`),
      karte("Beispiel Pflanze",
        r`$f(t)=0{,}03t^2-0{,}6t+3$ (cm pro Tag). Wachstum in den ersten drei Tagen: $\int_0^3 f(t)\,dt=\left[0{,}01t^3-0{,}3t^2+3t\right]_0^3=6{,}57$ cm.`)
    ], [
      zahl(r`Ein Fahrrad fährt mit $v(t)=2t$ (m/s). Welcher Weg in m wird in den ersten $5$ s zurückgelegt?`, 25, 0.01, r`$\int_0^5 2t\,dt=[t^2]_0^5=25$.`)
    ]),
    uebung("bs-2", "Bestände üben", [
      zahl(r`Zufluss $f(t)=3t^2-2$ (m³/h). Um wie viel m³ ändert sich der Bestand zwischen $t=3$ und $t=10$?`, 959, 0.01,
        r`$[t^3-2t]_3^{10}=(1000-20)-(27-6)=959$.`),
      zahl(r`Änderungsrate $f(t)=1-t$ (pro Tag). Um wie viel ändert sich der Bestand zwischen Tag $6$ und Tag $12$?`, -48, 0.01,
        r`$\left[t-\tfrac{t^2}{2}\right]_6^{12}=(12-72)-(6-18)=-48$. Der Bestand nimmt um $48$ ab.`),
      mc(r`Ein Tank enthält anfangs $7$ l, die Änderungsrate ist $f(t)=-0{,}02t$ (l/s). Bestandsfunktion?`, ["$B(t)=7-0{,}01t^2$", "$B(t)=-0{,}01t^2$", "$B(t)=7-0{,}02t$", "$B(t)=7-0{,}04t^2$"], 0,
        r`Stammfunktion $-0{,}01t^2$ plus Anfangsbestand $7$.`),
      zahl(r`Nach wie vielen Sekunden ist dieser Tank mit $B(t)=7-0{,}01t^2$ leer? (eine Nachkommastelle)`, Math.sqrt(700), 0.1, r`$0{,}01t^2=7\Rightarrow t=\sqrt{700}\approx 26{,}5$.`),
      zahl(r`Temperaturänderung $f(t)=-\tfrac18t^2+t$ (°C/h), Anfangstemperatur $32$ °C. Welche Temperatur herrscht nach $6$ h?`, 41, 0.01,
        r`$T(t)=32-\tfrac{t^3}{24}+\tfrac{t^2}{2}$. $T(6)=32-9+18=41$.`),
      mc(r`Was beschreibt $\int_2^5 v(t)\,dt$, wenn $v$ eine Geschwindigkeit ist?`, ["den Weg zwischen den Zeitpunkten $2$ und $5$", "die Beschleunigung", "die Geschwindigkeit bei $t=5$", "die Durchschnittsgeschwindigkeit"], 0, r`Integral der Änderungsrate über den Zeitraum gibt die Bestandsänderung, hier den Weg.`)
    ]),
    test("bs-test", [
      zahl(r`Die Pflanze ($f(t)=0{,}03t^2-0{,}6t+3$ in cm/Tag) ist anfangs $10$ cm hoch. Wie hoch ist sie nach $7$ Tagen? (zwei Nachkommastellen)`, 10 + 0.01 * 343 - 0.3 * 49 + 21, 0.01,
        r`$H(t)=10+0{,}01t^3-0{,}3t^2+3t$. $H(7)=10+3{,}43-14{,}7+21=19{,}73$.`),
      zahl(r`Abfluss mit $f(t)=-4$ (l/min), Anfangsbestand $100$ l. Wie viel l sind nach $15$ min noch da?`, 40, 0.01, r`$100+\int_0^{15}(-4)\,dt=100-60=40$.`),
      mc(r`Die Bestandsfunktion ist …`, ["eine Stammfunktion der Änderungsrate", "die Ableitung der Änderungsrate", "immer eine Gerade", "der Anfangsbestand"], 0, r`Ableiten des Bestands ergibt die Änderungsrate, also ist der Bestand eine Stammfunktion.`),
      zahl(r`Wachstumsrate $f(t)=0{,}5e^{0{,}1t}$ (Tausend pro Jahr). Zunahme in den ersten $10$ Jahren in Tausend? (zwei Nachkommastellen)`, 5 * (Math.E - 1), 0.01,
        r`$\int_0^{10}0{,}5e^{0{,}1t}dt=\left[5e^{0{,}1t}\right]_0^{10}=5e-5\approx 8{,}59$.`),
      mc(r`Ist $f(t)<0$ auf einem Zeitraum, dann …`, ["nimmt der Bestand dort ab", "ist der Bestand negativ", "nimmt der Bestand zu", "bleibt der Bestand gleich"], 0, r`Negative Änderungsrate heißt Abnahme. Der Bestand selbst kann trotzdem positiv sein.`)
    ])
  ]);

// ===================== Rotationskörper und Bogenlänge (S. 107–115) =====================
const rotation = einheit("rotation", "Rotationskörper und Bogenlänge", "efunktion",
  "Du berechnest Volumen von Rotationskörpern und Längen von Kurven.",
  "Merkteil S. 107–115, Formeldokument S. 6",
  [
    input("rt-1", "Rotationskörper", [
      karte("Idee",
        r`Gläser, Flaschen oder Vasen sind Rotationskörper. Der Graph von $f$ ist die Randkurve, die $x$-Achse die Rotationsachse. Man nähert den Körper durch viele dünne Zylinderscheiben an.`),
      karte("Volumenformel",
        r`Rotiert $f$ auf $[a;b]$ um die $x$-Achse, entsteht ein Körper mit dem Volumen:`,
        r`V=\pi\int_a^b\big(f(x)\big)^2\,dx`),
      karte("Achtung",
        r`Erst quadrieren, dann integrieren. $\big(f(x)\big)^2$ ist nicht dasselbe wie $f(x^2)$.`)
    ], [
      mc(r`$f(x)=r$ rotiert auf $[0;h]$ um die $x$-Achse. Welches Volumen entsteht?`, [r`$\pi r^2h$`, r`$2\pi rh$`, r`$\tfrac13\pi r^2h$`, r`$\pi rh$`], 0, r`$\pi\int_0^h r^2dx=\pi r^2h$. Das ist der Zylinder.`)
    ]),
    input("rt-2", "Bogenlänge", [
      karte("Länge einer Kurve",
        r`Mit dieser Formel berechnet man die Länge des Graphen von $f$ zwischen $a$ und $b$:`,
        r`L=\int_a^b\sqrt{1+\big(f'(x)\big)^2}\,dx`),
      karte("Probe mit einer Geraden",
        r`$f(x)=2x+1$ auf $[0;3]$: $f'=2$, also $L=\int_0^3\sqrt5\,dx=3\sqrt5\approx 6{,}71$. Das passt zu Pythagoras: $\sqrt{3^2+6^2}=\sqrt{45}=3\sqrt5$.`)
    ], [
      zahl(r`Bogenlänge von $f(x)=\tfrac34x$ auf $[0;4]$?`, 5, 0.01, r`$\int_0^4\sqrt{1+\tfrac{9}{16}}dx=4\cdot\tfrac54=5$.`)
    ]),
    uebung("rt-3", "Volumen und Längen üben", [
      zahl(r`Volumen bei Rotation von $f(x)=x^2+1$ auf $[1;2]$? (zwei Nachkommastellen)`, Math.PI * 178 / 15, 0.01,
        r`$\pi\int_1^2(x^4+2x^2+1)dx=\pi\left[\tfrac{x^5}{5}+\tfrac{2x^3}{3}+x\right]_1^2=\pi\cdot\tfrac{178}{15}\approx 37{,}28$.`),
      zahl(r`Volumen bei Rotation von $f(x)=\sqrt{x}$ auf $[0;4]$? (zwei Nachkommastellen)`, 8 * Math.PI, 0.01, r`$\pi\int_0^4x\,dx=8\pi\approx 25{,}13$.`),
      mc(r`$f(x)=\tfrac{r}{h}x$ rotiert auf $[0;h]$. Welcher Körper entsteht?`, [r`Kegel mit $V=\tfrac13\pi r^2h$`, r`Zylinder mit $V=\pi r^2h$`, "Kugel", r`Kegel mit $V=\pi r^2h$`], 0,
        r`$\pi\tfrac{r^2}{h^2}\int_0^hx^2dx=\pi\tfrac{r^2}{h^2}\cdot\tfrac{h^3}{3}=\tfrac13\pi r^2h$.`),
      zahl(r`Bogenlänge von $f(x)=\tfrac23x^{3/2}$ auf $[0;3]$? (zwei Nachkommastellen)`, 14 / 3, 0.01,
        r`$f'(x)=\sqrt x$. $\int_0^3\sqrt{1+x}\,dx=\left[\tfrac23(1+x)^{3/2}\right]_0^3=\tfrac23(8-1)=\tfrac{14}{3}\approx 4{,}67$.`),
      zahl(r`Volumen bei Rotation von $f(x)=\tfrac1x$ auf $[1;2]$? (zwei Nachkommastellen)`, Math.PI / 2, 0.01, r`$\pi\int_1^2x^{-2}dx=\pi\left[-\tfrac1x\right]_1^2=\pi\cdot\tfrac12\approx 1{,}57$.`)
    ]),
    test("rt-test", [
      zahl(r`Volumen bei Rotation von $f(x)=x$ auf $[0;3]$? (zwei Nachkommastellen)`, 9 * Math.PI, 0.01, r`$\pi\int_0^3x^2dx=9\pi\approx 28{,}27$.`),
      zahl(r`Volumen bei Rotation von $f(x)=e^{x}$ auf $[0;1]$? (zwei Nachkommastellen)`, Math.PI * (Math.exp(2) - 1) / 2, 0.01,
        r`$\pi\int_0^1e^{2x}dx=\pi\cdot\tfrac{e^2-1}{2}\approx 10{,}04$.`),
      mc(r`Welche Randkurve erzeugt eine Kugel mit Radius $r$?`, [r`$f(x)=\sqrt{r^2-x^2}$ auf $[-r;r]$`, "$f(x)=r$ auf $[0;r]$", "$f(x)=r-x$ auf $[0;r]$", "$f(x)=x^2$ auf $[-r;r]$"], 0, r`Der Halbkreis $\sqrt{r^2-x^2}$ ergibt bei Rotation die Kugel mit $V=\tfrac43\pi r^3$.`),
      zahl(r`Bogenlänge von $f(x)=5$ auf $[2;9]$?`, 7, 0.01, r`$f'=0$, also $L=\int_2^9 1\,dx=7$.`),
      mc(r`Was rechnet man im Rotationsvolumen unter dem Integral?`, [r`$\big(f(x)\big)^2$`, "$f(x)$", "$f'(x)$", r`$\sqrt{1+f'(x)^2}$`], 0, r`$V=\pi\int_a^b(f(x))^2dx$. Der Wurzelausdruck gehört zur Bogenlänge.`)
    ])
  ]);

module.exports = {
  id: "integralrechnung",
  titel: "Integralrechnung",
  einheiten: [integral, flaechen, bestaende, ...require("./integral-q.js"), rotation]
};
