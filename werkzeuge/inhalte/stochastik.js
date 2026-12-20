const { r, mc, zahl, karte, input, uebung, test, einheit } = require("../inhalte/helfer.js");

function binomP(n, p, k) {
  let c = 1;
  for (let i = 1; i <= k; i++) c = c * (n - k + i) / i;
  return c * Math.pow(p, k) * Math.pow(1 - p, n - k);
}
function binomF(n, p, k) { let s = 0; for (let i = 0; i <= k; i++) s += binomP(n, p, i); return s; }

// ===================== Zufallsgrößen (S. 190–197, Formeldokument S. 7) =====================
const zufallsgroessen = einheit("zufallsgroessen", "Zufallsgrößen", "stochastik",
  "Du stellst Wahrscheinlichkeitsverteilungen auf und berechnest Erwartungswert, Varianz und Standardabweichung.",
  "Merkteil S. 190–197, Formeldokument S. 7",
  [
    input("zg-1", "Wiederholung: Wahrscheinlichkeiten", [
      karte("Pfadregeln",
        r`Im Baumdiagramm: Entlang eines Pfades werden die Wahrscheinlichkeiten multipliziert (1. Pfadregel). Gehören mehrere Pfade zu einem Ereignis, werden ihre Wahrscheinlichkeiten addiert (2. Pfadregel). Die Wahrscheinlichkeiten an einer Verzweigung ergeben zusammen $1$.`),
      karte("Gegenereignis",
        r`Bei „mindestens einmal“ hilft fast immer das Gegenereignis „keinmal“.`,
        r`P(\overline{A})=1-P(A)`),
      karte("Vierfeldertafel",
        r`Zwei Merkmale $A$ und $B$ mit je zwei Ausprägungen. In den vier Feldern stehen $P(A\cap B)$, $P(A\cap\overline B)$, $P(\overline A\cap B)$, $P(\overline A\cap\overline B)$. Zeilen- und Spaltensummen ergeben $P(A)$, $P(B)$ usw., alles zusammen $1$.`),
      karte("Bedingte Wahrscheinlichkeit (Formeldokument)",
        r`$P_A(B)$ ist die Wahrscheinlichkeit von $B$, wenn man schon weiß, dass $A$ eingetreten ist. $A$ und $B$ sind stochastisch unabhängig, wenn $P_A(B)=P(B)$ gilt, gleichwertig $P(A\cap B)=P(A)\cdot P(B)$.`,
        r`P_A(B)=\frac{P(A\cap B)}{P(A)}`)
    ], [
      zahl(r`Eine Urne enthält $3$ rote und $2$ blaue Kugeln. Man zieht zweimal ohne Zurücklegen. Wie groß ist $P(\text{beide rot})$?`, 0.3, 0.001, r`$\tfrac35\cdot\tfrac24=\tfrac{6}{20}=0{,}3$.`)
    ]),
    uebung("zg-2", "Wahrscheinlichkeiten üben", [
      zahl(r`Wie groß ist die Wahrscheinlichkeit, bei zwei Würfen mit einem Würfel mindestens eine $6$ zu werfen? (drei Nachkommastellen)`, 11 / 36, 0.001, r`Gegenereignis „keine 6“: $\left(\tfrac56\right)^2=\tfrac{25}{36}$. Also $1-\tfrac{25}{36}=\tfrac{11}{36}\approx 0{,}306$.`),
      zahl(r`$P(A)=0{,}4$ und $P(A\cap B)=0{,}1$. Berechne $P_A(B)$.`, 0.25, 0.001, r`$\tfrac{0{,}1}{0{,}4}=0{,}25$.`),
      mc(r`$P(A)=0{,}5$, $P(B)=0{,}4$, $P(A\cap B)=0{,}2$. Sind $A$ und $B$ unabhängig?`, ["Ja", "Nein"], 0, r`$P(A)\cdot P(B)=0{,}2=P(A\cap B)$.`),
      zahl(r`$P(A)=0{,}6$, $P(B)=0{,}5$, $P(A\cap B)=0{,}35$. Berechne $P(\overline A\cap\overline B)$.`, 0.25, 0.001, r`$P(A\cup B)=0{,}6+0{,}5-0{,}35=0{,}75$. Also $P(\overline A\cap\overline B)=1-0{,}75=0{,}25$. In der Vierfeldertafel: $P(\overline A)=0{,}4$, davon $P(\overline A\cap B)=0{,}15$ abziehen.`),
      zahl(r`Eine Münze wird dreimal geworfen. Wie groß ist $P(\text{genau zweimal Kopf})$?`, 0.375, 0.001, r`Drei Pfade (KKZ, KZK, ZKK) mit je $\tfrac18$. Zusammen $\tfrac38=0{,}375$.`)
    ]),
    input("zg-3", "Zufallsgröße und Verteilung", [
      karte("Zufallsgröße",
        r`Eine Zufallsgröße (Zufallsvariable) $X$ ordnet jedem Ergebnis eines Zufallsexperiments eine reelle Zahl zu, z. B. die Augensumme zweier Würfel oder den Gewinn in Euro.`),
      karte("Wahrscheinlichkeitsverteilung",
        r`Eine Tabelle: In der ersten Zeile stehen alle möglichen Werte $x_i$, in der zweiten die Wahrscheinlichkeiten $P(X=x_i)$. Alle Wahrscheinlichkeiten zusammen müssen $1$ ergeben.`,
        r`\begin{array}{c|c|c|c} x_i & 1 & 3 & 5\\\hline P(X=x_i) & \tfrac{6}{12} & \tfrac{4}{12} & \tfrac{2}{12}\end{array}`)
    ], [
      zahl(r`$P(X=0)=0{,}2$ und $P(X=1)=0{,}5$. $X$ kann nur noch den Wert $2$ annehmen. Wie groß ist $P(X=2)$?`, 0.3, 0.001, r`Summe muss $1$ sein: $1-0{,}2-0{,}5=0{,}3$.`)
    ]),
    input("zg-4", "Erwartungswert und faires Spiel", [
      karte("Erwartungswert",
        r`$E(X)$ ist der Durchschnitt, der sich auf lange Sicht ergibt, wenn man das Experiment sehr oft wiederholt. Jeder Wert wird mit seiner Wahrscheinlichkeit multipliziert, dann wird alles addiert.`,
        r`E(X)=\sum_{i=1}^{n}x_i\cdot P(X=x_i)`),
      karte("Faires Spiel",
        r`Ein Spiel ist fair, wenn man auf lange Sicht weder gewinnt noch verliert. Ist $X$ der Reingewinn (Auszahlung minus Einsatz), muss gelten: $E(X)=0$.`),
      karte("Beispiel Glücksrad",
        r`$12$ Felder: sechsmal „1“, viermal „3“, zweimal „5“. $E(X)=1\cdot\tfrac{6}{12}+3\cdot\tfrac{4}{12}+5\cdot\tfrac{2}{12}=\tfrac{28}{12}\approx 2{,}33$.`)
    ], [
      zahl(r`$X$ hat die Werte $0$, $1$, $2$ mit den Wahrscheinlichkeiten $0{,}2$, $0{,}5$, $0{,}3$. Berechne $E(X)$.`, 1.1, 0.001, r`$0\cdot0{,}2+1\cdot0{,}5+2\cdot0{,}3=1{,}1$.`)
    ]),
    input("zg-5", "Varianz und Standardabweichung", [
      karte("Streuung",
        r`Die Standardabweichung gibt an, wie eng die Werte um den Erwartungswert streuen. Klein: fast alle Werte liegen nahe am Mittelwert. Groß: viele Werte liegen weit weg. Die Varianz ist die Standardabweichung zum Quadrat.`),
      karte("Formeln (Formeldokument)",
        r`Varianz und Standardabweichung:`,
        r`V(X)=\sum_{i=1}^{n}\big(x_i-E(X)\big)^2\cdot P(X=x_i)\qquad \sigma=\sqrt{V(X)}`),
      karte("Beispiel Noten",
        r`Sechs Schüler: Noten $1, 2, 2, 3, 3, 4$. Mittelwert $\mu=2{,}5$. $V=\tfrac{1{,}5^2+0{,}5^2+0{,}5^2+0{,}5^2+0{,}5^2+1{,}5^2}{6}\approx 0{,}917$, also $\sigma\approx 0{,}96$.`)
    ], [
      zahl(r`$X$: Werte $0$, $1$, $2$ mit $0{,}2$, $0{,}5$, $0{,}3$ und $E(X)=1{,}1$. Berechne $V(X)$.`, 0.49, 0.001, r`$1{,}1^2\cdot0{,}2+0{,}1^2\cdot0{,}5+0{,}9^2\cdot0{,}3=0{,}242+0{,}005+0{,}243=0{,}49$.`)
    ]),
    uebung("zg-6", "Zufallsgrößen üben", [
      mc(r`Eine Münze wird $5$-mal geworfen, $X$ zählt „Kopf“. Welche Werte kann $X$ annehmen?`, [r`$\{0;1;2;3;4;5\}$`, r`$\{1;2;3;4;5\}$`, r`$\{0;1\}$`, r`$\{0;5\}$`], 0, r`Von keinmal bis fünfmal Kopf.`),
      zahl(r`Mit $V(X)=0{,}49$: Wie groß ist $\sigma$?`, 0.7, 0.001, r`$\sqrt{0{,}49}=0{,}7$.`),
      zahl(r`Bei einem Spiel gewinnt man mit Wahrscheinlichkeit $\tfrac16$ eine Auszahlung von $10$ €. Wie hoch muss der Einsatz in € sein, damit das Spiel fair ist? (zwei Nachkommastellen)`, 10 / 6, 0.01, r`$E(\text{Auszahlung})=\tfrac{10}{6}\approx 1{,}67$ €. Fair, wenn der Einsatz genauso groß ist.`),
      zahl(r`Tombola mit $1000$ Losen: $2$ Lose zahlen $50$ €, $40$ Lose $10$ €, $100$ Lose $1$ €. Erwartete Auszahlung pro Los in €?`, 0.6, 0.001, r`$50\cdot0{,}002+10\cdot0{,}04+1\cdot0{,}1=0{,}1+0{,}4+0{,}1=0{,}6$.`),
      zahl(r`Wie groß ist bei dieser Tombola die Wahrscheinlichkeit, irgendeinen Preis zu gewinnen?`, 0.142, 0.001, r`$\tfrac{2+40+100}{1000}=0{,}142$.`),
      mc(r`Ein Spiel hat $E(X)=-0{,}5$ € für den Spieler. Was heißt das?`, ["Auf lange Sicht verliert der Spieler im Schnitt $0{,}50$ € pro Spiel", "Jedes Spiel kostet genau $0{,}50$ €", "Das Spiel ist fair", "Der Spieler gewinnt im Schnitt $0{,}50$ €"], 0, r`Der Erwartungswert ist ein langfristiger Durchschnitt, kein sicheres Einzelergebnis.`)
    ]),
    test("zg-test", [
      zahl(r`Glücksrad: $P(X=2)=0{,}5$, $P(X=4)=0{,}25$, $P(X=8)=0{,}25$. Berechne $E(X)$.`, 4, 0.001, r`$1+1+2=4$.`),
      zahl(r`Berechne für dieses Glücksrad $V(X)$.`, 6, 0.001, r`$(2-4)^2\cdot0{,}5+(4-4)^2\cdot0{,}25+(8-4)^2\cdot0{,}25=2+0+4=6$.`),
      mc(r`Welche Tabelle ist eine Wahrscheinlichkeitsverteilung?`, [r`$0{,}3;\ 0{,}3;\ 0{,}4$`, r`$0{,}5;\ 0{,}6$`, r`$0{,}2;\ 0{,}2;\ 0{,}2$`, r`$-0{,}1;\ 0{,}6;\ 0{,}5$`], 0, r`Alle Werte zwischen $0$ und $1$ und Summe genau $1$.`),
      zahl(r`$P(A)=0{,}3$, $P(B)=0{,}5$, $A$ und $B$ unabhängig. Berechne $P(A\cap B)$.`, 0.15, 0.001, r`Bei Unabhängigkeit: $0{,}3\cdot0{,}5=0{,}15$.`),
      zahl(r`Wie groß ist die Wahrscheinlichkeit, bei vier Würfen mindestens eine $6$ zu werfen? (drei Nachkommastellen)`, 1 - Math.pow(5 / 6, 4), 0.001, r`$1-\left(\tfrac56\right)^4\approx 0{,}518$.`),
      mc(r`Was misst die Standardabweichung?`, ["wie stark die Werte um den Erwartungswert streuen", "den häufigsten Wert", "die Summe aller Wahrscheinlichkeiten", "den größten Wert"], 0, r`Sie ist ein Maß für die Streuung.`),
      zahl(r`Einsatz $2$ €. Mit Wahrscheinlichkeit $0{,}1$ zahlt das Spiel $15$ € aus, sonst nichts. Erwarteter Reingewinn des Spielers in €?`, -0.5, 0.001, r`$0{,}1\cdot15-2=-0{,}5$. Das Spiel ist nicht fair.`)
    ])
  ]);

// ===================== Kombinatorik und Bernoulli (S. 198–212) =====================
const bernoulli = einheit("bernoulli", "Kombinatorik und Bernoulli", "stochastik",
  "Du rechnest mit Fakultät und Binomialkoeffizient und berechnest Wahrscheinlichkeiten in Bernoulli-Ketten.",
  "Merkteil S. 198–212, Formeldokument S. 7",
  [
    input("be-1", "Fakultät und Binomialkoeffizient", [
      karte("Fakultät",
        r`$n!$ heißt „$n$ Fakultät“: Man multipliziert alle natürlichen Zahlen von $1$ bis $n$. Es gilt $0!=1$. CAS: n!`,
        r`4!=4\cdot3\cdot2\cdot1=24`),
      karte("Binomialkoeffizient",
        r`Wie viele Möglichkeiten gibt es, $k$ Elemente aus $n$ verschiedenen auszuwählen, wenn die Reihenfolge egal ist (ohne Zurücklegen)? Sprich „$n$ über $k$“. CAS: nCr(n,k).`,
        r`\binom{n}{k}=\frac{n!}{k!\cdot(n-k)!}`),
      karte("Merken",
        r`$\binom{n}{0}=1$ und $\binom{n}{n}=1$. Beispiel: Von sechs freien Parkplätzen werden drei belegt. Welche drei Plätze belegt sind, geht auf $\binom63=20$ Arten.`)
    ], [
      zahl(r`Berechne $\binom{5}{2}$.`, 10, 0.001, r`$\tfrac{5!}{2!\cdot3!}=\tfrac{120}{2\cdot6}=10$.`)
    ]),
    uebung("be-2", "Kombinatorik üben", [
      zahl(r`Berechne $\dfrac{6!}{4!}$.`, 30, 0.001, r`$\tfrac{6\cdot5\cdot4!}{4!}=30$.`),
      zahl(r`Wie viele Möglichkeiten gibt es, aus $10$ Personen ein Team von $2$ zu wählen?`, 45, 0.001, r`$\binom{10}{2}=\tfrac{10\cdot9}{2}=45$.`),
      zahl(r`Lotto „6 aus 49“: Wie viele mögliche Tipps gibt es?`, 13983816, 0.5, r`$\binom{49}{6}=13\,983\,816$.`),
      zahl(r`Berechne $\binom{7}{7}$.`, 1, 0.001, r`Es gibt genau eine Art, alle auszuwählen.`),
      mc(r`Wofür steht $\binom{n}{k}$?`, ["Anzahl der Möglichkeiten, $k$ aus $n$ ohne Beachtung der Reihenfolge auszuwählen", r`$n\cdot k$`, r`$\tfrac nk$`, "die Wahrscheinlichkeit für $k$ Treffer"], 0, r`Ziehen ohne Zurücklegen, Reihenfolge egal.`),
      zahl(r`Berechne $\binom{8}{3}$.`, 56, 0.001, r`$\tfrac{8\cdot7\cdot6}{3\cdot2\cdot1}=56$.`)
    ]),
    input("be-3", "Bernoulli-Experiment", [
      karte("Zwei Ausgänge",
        r`Ein Bernoulli-Experiment hat genau zwei Ausgänge: Treffer (was du willst) und Niete. Es wird einmal durchgeführt. Beispiele: Münzwurf (Kopf oder Zahl), Würfeln mit der Frage „4 oder keine 4“.`),
      karte("Fachsprache",
        r`Die Trefferwahrscheinlichkeit heißt $p$, die Nietenwahrscheinlichkeit $q=1-p$. Es gilt immer $p+q=1$. Erkennungszeichen: Das Ergebnis lässt sich als Ja/Nein-Frage formulieren („Hast du eine 4 gewürfelt?“).`),
      karte("Erwartungswert und Streuung",
        r`Für ein einzelnes Bernoulli-Experiment ($X=1$ bei Treffer, $X=0$ bei Niete):`,
        r`E(X)=p\qquad V(X)=p\cdot(1-p)\qquad \sigma=\sqrt{p\cdot(1-p)}`)
    ], [
      zahl(r`Treffer = „eine 4 würfeln“. Wie groß ist $q$? (drei Nachkommastellen)`, 5 / 6, 0.001, r`$p=\tfrac16$, $q=1-\tfrac16=\tfrac56\approx 0{,}833$.`)
    ]),
    input("be-4", "Bernoulli-Kette", [
      karte("Kette",
        r`Wird dasselbe Bernoulli-Experiment $n$-mal unabhängig wiederholt, entsteht eine Bernoulli-Kette der Länge $n$. $X$ zählt die Treffer.`),
      karte("Bernoulli-Formel",
        r`Der Binomialkoeffizient zählt die Pfade mit genau $k$ Treffern, der Rest ist die Wahrscheinlichkeit eines solchen Pfades.`,
        r`P(X=k)=\binom{n}{k}\cdot p^{k}\cdot(1-p)^{n-k}`),
      karte("Beispiel",
        r`Viermal würfeln, genau zweimal eine 4: $\binom42\cdot\left(\tfrac16\right)^2\cdot\left(\tfrac56\right)^2=6\cdot\tfrac{25}{1296}\approx 0{,}116$. Mit dem Baumdiagramm wären das sechs Pfade.`)
    ], [
      zahl(r`Eine Münze wird $5$-mal geworfen. Wie groß ist $P(\text{genau 3-mal Kopf})$? (vier Nachkommastellen)`, 10 / 32, 0.0001, r`$\binom53\cdot0{,}5^3\cdot0{,}5^2=\tfrac{10}{32}=0{,}3125$.`)
    ]),
    uebung("be-5", "Bernoulli-Ketten üben", [
      zahl(r`$n=10$, $p=0{,}3$. Berechne $P(X=2)$. (drei Nachkommastellen)`, binomP(10, 0.3, 2), 0.001, r`$\binom{10}{2}\cdot0{,}3^2\cdot0{,}7^8=45\cdot0{,}09\cdot0{,}0576\approx 0{,}233$.`),
      zahl(r`Ein Bogenschütze trifft mit $p=0{,}9$. Wie groß ist die Wahrscheinlichkeit, dass er bei $3$ Schüssen immer trifft?`, 0.729, 0.001, r`$0{,}9^3=0{,}729$.`),
      zahl(r`$n=5$, $p=0{,}1$. Wie groß ist $P(X=0)$? (drei Nachkommastellen)`, Math.pow(0.9, 5), 0.001, r`$0{,}9^5\approx 0{,}590$.`),
      zahl(r`Standardabweichung eines Bernoulli-Experiments mit $p=0{,}2$?`, 0.4, 0.001, r`$\sqrt{0{,}2\cdot0{,}8}=\sqrt{0{,}16}=0{,}4$.`),
      mc(r`Welches Experiment ist keine Bernoulli-Kette?`, ["Ziehen ohne Zurücklegen aus einer kleinen Urne", "$10$-mal Münze werfen", "$20$-mal würfeln und Sechsen zählen", "$50$ zufällige Personen nach Linkshändigkeit fragen (große Bevölkerung)"], 0, r`Ohne Zurücklegen ändert sich $p$ von Zug zu Zug. Bei einer großen Bevölkerung ist die Änderung so klein, dass man trotzdem mit Bernoulli rechnet.`),
      zahl(r`$n=4$, $p=0{,}5$. Wie viele Pfade gehören im Baumdiagramm zu genau $2$ Treffern?`, 6, 0.001, r`$\binom42=6$.`)
    ]),
    test("be-test", [
      zahl(r`Berechne $\binom{6}{3}$.`, 20, 0.001, r`$\tfrac{6\cdot5\cdot4}{6}=20$.`),
      zahl(r`Berechne $5!$.`, 120, 0.001, r`$5\cdot4\cdot3\cdot2\cdot1=120$.`),
      zahl(r`Viermal würfeln. Wie groß ist $P(\text{genau zweimal eine 4})$? (drei Nachkommastellen)`, 150 / 1296, 0.001, r`$6\cdot\tfrac{1}{36}\cdot\tfrac{25}{36}\approx 0{,}116$.`),
      mc(r`Was gilt immer für $p$ und $q$?`, ["$p+q=1$", "$p=q$", r`$p\cdot q=1$`, "$p-q=0{,}5$"], 0, r`Treffer und Niete sind Gegenereignisse.`),
      zahl(r`$n=6$, $p=0{,}5$. Berechne $P(X=6)$. (vier Nachkommastellen)`, 1 / 64, 0.0001, r`$0{,}5^6=\tfrac{1}{64}\approx 0{,}0156$.`),
      mc(r`Welcher Faktor in der Bernoulli-Formel zählt die Pfade?`, [r`$\binom nk$`, "$p^k$", "$(1-p)^{n-k}$", "$n$"], 0, r`Der Binomialkoeffizient zählt, wie viele Pfade genau $k$ Treffer haben.`)
    ])
  ]);

// ===================== Binomialverteilung (S. 211–229, Formeldokument S. 7) =====================
const binomial = einheit("binomial", "Binomialverteilung", "stochastik",
  "Du berechnest kumulierte Wahrscheinlichkeiten, Erwartungswert und Streuung und suchst n, p oder k.",
  "Merkteil S. 211–229, Formeldokument S. 7",
  [
    input("bi-1", "Kumulierte Wahrscheinlichkeiten", [
      karte("Höchstens k Treffer",
        r`Alle Wahrscheinlichkeiten von $0$ bis $k$ addieren. Das Summenzeichen spart Schreibarbeit. CAS: binomCdf(n, p, a, e).`,
        r`P(X\leq k)=\sum_{i=0}^{k}\binom{n}{i}p^{i}(1-p)^{n-i}`),
      karte("Mindestens k Treffer",
        r`Über das Gegenereignis „weniger als $k$“:`,
        r`P(X\geq k)=1-P(X\leq k-1)`),
      karte("Übersetzen",
        r`„höchstens $k$“: $P(X\leq k)$. „weniger als $k$“: $P(X\leq k-1)$. „mehr als $k$“: $1-P(X\leq k)$. „mindestens $k$“: $1-P(X\leq k-1)$. „zwischen $a$ und $b$“: $P(X\leq b)-P(X\leq a-1)$.`)
    ], [
      mc(r`„Weniger als $5$ Treffer“ bedeutet …`, [r`$P(X\leq 4)$`, r`$P(X\leq 5)$`, r`$P(X\geq 5)$`, r`$1-P(X\leq 5)$`], 0, r`Weniger als $5$ heißt $0$ bis $4$.`)
    ]),
    uebung("bi-2", "Kumuliert rechnen", [
      zahl(r`$n=10$, $p=0{,}5$. Berechne $P(X\leq 2)$. (vier Nachkommastellen)`, 56 / 1024, 0.0001, r`$\tfrac{1+10+45}{1024}=\tfrac{56}{1024}\approx 0{,}0547$.`),
      zahl(r`$n=20$, $p=0{,}25$. Berechne $P(X\leq 5)$. (drei Nachkommastellen)`, binomF(20, 0.25, 5), 0.001, r`CAS: binomCdf(20, 0.25, 0, 5) $\approx 0{,}617$.`),
      zahl(r`$n=20$, $p=0{,}25$. Berechne $P(X\geq 8)$. (drei Nachkommastellen)`, 1 - binomF(20, 0.25, 7), 0.001, r`$1-P(X\leq 7)\approx 1-0{,}898=0{,}102$.`),
      zahl(r`$n=20$, $p=0{,}25$. Berechne $P(3\leq X\leq 6)$. (drei Nachkommastellen)`, binomF(20, 0.25, 6) - binomF(20, 0.25, 2), 0.001, r`$P(X\leq 6)-P(X\leq 2)\approx 0{,}786-0{,}091=0{,}695$.`),
      mc(r`„Mehr als $3$ Treffer“ bei $n=10$ berechnet man als …`, [r`$1-P(X\leq 3)$`, r`$1-P(X\leq 2)$`, r`$P(X\leq 3)$`, r`$P(X\geq 3)$`], 0, r`Mehr als $3$ heißt $4$ bis $10$, das Gegenereignis ist $X\leq 3$.`),
      zahl(r`$n=50$, $p=0{,}1$. Berechne $P(X\leq 3)$. (drei Nachkommastellen)`, binomF(50, 0.1, 3), 0.001, r`CAS: binomCdf(50, 0.1, 0, 3) $\approx 0{,}250$.`)
    ]),
    input("bi-3", "Eigenschaften und Histogramme", [
      karte("Wann binomialverteilt?",
        r`Zwei Ausgänge (Treffer, Niete), feste Anzahl $n$, die Versuche sind unabhängig, und $p$ bleibt konstant.`),
      karte("Erwartungswert und Standardabweichung (Formeldokument)",
        r`Für eine binomialverteilte Zufallsgröße mit $n$ und $p$:`,
        r`\mu=n\cdot p\qquad \sigma=\sqrt{n\cdot p\cdot(1-p)}`),
      karte("Histogramme",
        r`Jeder ganzzahlige Wert $k$ bekommt eine Säule der Breite $1$, die Höhe ist $P(X=k)$. Die höchste Säule liegt beim oder neben dem Erwartungswert. Ist $p=0{,}5$, ist das Histogramm symmetrisch. Mit deutlich mehr als $50\,\%$ liegt die Trefferzahl im Intervall $[\mu-\sigma;\,\mu+\sigma]$.`),
      karte("Im Abi (hilfsmittelfreier Teil)",
        r`Bernoulli-Formel für einen Sachverhalt angeben oder erklären. Histogramme lesen, zuordnen, ausschließen. Erwartungswert, Varianz, Standardabweichung rechnen.`)
    ], [
      zahl(r`$n=200$, $p=0{,}7$. Berechne $\mu$.`, 140, 0.001, r`$200\cdot0{,}7=140$.`)
    ]),
    uebung("bi-4", "Erwartungswert und Histogramme üben", [
      zahl(r`$n=200$, $p=0{,}7$. Berechne $\sigma$. (zwei Nachkommastellen)`, Math.sqrt(42), 0.01, r`$\sqrt{200\cdot0{,}7\cdot0{,}3}=\sqrt{42}\approx 6{,}48$.`),
      zahl(r`$n=100$, $p=0{,}5$. Berechne $\sigma$.`, 5, 0.001, r`$\sqrt{100\cdot0{,}25}=5$.`),
      mc(r`Ein Histogramm einer Binomialverteilung ist symmetrisch. Was gilt?`, ["$p=0{,}5$", "$n=10$", "$p=0{,}1$", r`$\mu=0$`], 0, r`Nur bei $p=0{,}5$ sind Treffer und Nieten gleichwertig, dann ist $P(X=k)=P(X=n-k)$.`),
      mc(r`Bei $n=20$ und $p=0{,}2$ liegt die höchste Säule bei …`, ["$k=4$", "$k=10$", "$k=2$", "$k=20$"], 0, r`$\mu=20\cdot0{,}2=4$.`),
      zahl(r`Bei welcher Anzahl $n$ ist bei $p=0{,}25$ der Erwartungswert $\mu=15$?`, 60, 0.001, r`$n\cdot0{,}25=15\Rightarrow n=60$.`),
      mc(r`Welche Aussage über $X$ binomialverteilt mit $n=10$ stimmt?`, ["$X$ kann nur ganze Zahlen von $0$ bis $10$ annehmen", "$X$ kann $10{,}5$ sein", "$X$ ist immer $5$", "$X$ kann negativ sein"], 0, r`$X$ zählt Treffer.`)
    ]),
    input("bi-5", "Suche nach n, p und k", [
      karte("Parameter gesucht",
        r`Oft ist nicht die Wahrscheinlichkeit gesucht, sondern ein Parameter, sodass eine Wahrscheinlichkeit gilt: $n$ (Gesamtzahl), $p$ (Trefferwahrscheinlichkeit) oder $k$ (Grenze). Lösen durch systematisches Probieren mit dem CAS oder mit solve.`),
      karte("Mindestens einer",
        r`„Mit mindestens $95\,\%$ mindestens ein Treffer“: $1-(1-p)^n\geq 0{,}95$. Das kann man mit Logarithmus lösen. Beispiel $p=0{,}7$: $0{,}3^n\leq 0{,}05\Rightarrow n\geq\tfrac{\ln 0{,}05}{\ln 0{,}3}\approx 2{,}49$, also $n=3$.`,
        r`n\geq\frac{\ln(1-0{,}95)}{\ln(1-p)}`),
      karte("Suche nach k",
        r`$200$ Mitarbeiter, je $70\,\%$ mit dem Auto. Wie viele Parkplätze reichen mit mindestens $90\,\%$? Gesucht kleinstes $k$ mit $P(X\leq k)\geq 0{,}9$. Probieren: $P(X\leq 147)\approx 0{,}877$, $P(X\leq 148)\approx 0{,}907$. Also $k=148$.`),
      karte("Achtung beim Ungleichheitszeichen",
        r`Teilt man durch $\ln(1-p)$, dreht sich das Ungleichheitszeichen um, weil $\ln(1-p)<0$ ist.`)
    ], [
      zahl(r`$200$ Mitarbeiter, $p=0{,}7$. Mit welcher Wahrscheinlichkeit reichen $145$ Parkplätze? (drei Nachkommastellen)`, binomF(200, 0.7, 145), 0.001, r`$P(X\leq 145)\approx 0{,}801$.`)
    ]),
    uebung("bi-6", "Parameter suchen üben", [
      zahl(r`Wie oft muss man mindestens würfeln, um mit mindestens $90\,\%$ Wahrscheinlichkeit mindestens eine $6$ zu werfen?`, 13, 0.001, r`$1-\left(\tfrac56\right)^n\geq0{,}9\Rightarrow n\geq\tfrac{\ln0{,}1}{\ln\frac56}\approx 12{,}6$. Also $n=13$.`),
      zahl(r`$20$ Personen werden befragt. Wie groß muss $p$ mindestens sein, damit mit mindestens $80\,\%$ mindestens eine Person „ja“ sagt? (drei Nachkommastellen)`, 1 - Math.pow(0.2, 1 / 20), 0.001,
        r`$1-(1-p)^{20}\geq0{,}8\Rightarrow(1-p)^{20}\leq0{,}2\Rightarrow 1-p\leq0{,}2^{1/20}\approx0{,}9227$. Also $p\geq0{,}077$.`),
      zahl(r`$70\,\%$ kommen mit dem Auto. Wie viele Personen muss man mindestens befragen, damit mit mindestens $95\,\%$ mindestens eine mit dem Auto kommt?`, 3, 0.001, r`$0{,}3^n\leq0{,}05\Rightarrow n\geq2{,}49$, also $3$.`),
      zahl(r`$n=200$, $p=0{,}7$. Kleinstes $k$ mit $P(X\leq k)\geq 0{,}95$?`, 151, 0.001, r`Probieren: $P(X\leq150)\approx0{,}949$, $P(X\leq151)\approx0{,}964$. Also $k=151$.`),
      mc(r`Warum dreht sich bei $0{,}3^n\leq0{,}05\Rightarrow n\geq\tfrac{\ln0{,}05}{\ln0{,}3}$ das Zeichen um?`, [r`weil $\ln0{,}3<0$ ist`, "weil $n$ eine natürliche Zahl ist", "weil $0{,}05<0{,}3$", "es dreht sich nicht um"], 0, r`Teilen durch eine negative Zahl dreht das Ungleichheitszeichen.`)
    ]),
    test("bi-test", [
      zahl(r`$n=10$, $p=0{,}5$. Berechne $P(X\geq 8)$. (vier Nachkommastellen)`, 56 / 1024, 0.0001, r`$\tfrac{45+10+1}{1024}\approx0{,}0547$. Wegen Symmetrie gleich $P(X\leq2)$.`),
      zahl(r`$n=50$, $p=0{,}4$. Berechne $\mu$.`, 20, 0.001, r`$50\cdot0{,}4=20$.`),
      zahl(r`$n=50$, $p=0{,}4$. Berechne $\sigma$. (zwei Nachkommastellen)`, Math.sqrt(12), 0.01, r`$\sqrt{50\cdot0{,}4\cdot0{,}6}=\sqrt{12}\approx3{,}46$.`),
      mc(r`„Mindestens $3$ Treffer“ rechnet man als …`, [r`$1-P(X\leq 2)$`, r`$1-P(X\leq 3)$`, r`$P(X\leq 3)$`, r`$P(X\leq 2)$`], 0, r`Gegenereignis: höchstens $2$ Treffer.`),
      zahl(r`Wie viele Lose muss man mindestens kaufen, um bei $p=0{,}1$ mit mindestens $50\,\%$ mindestens einen Gewinn zu haben?`, 7, 0.001, r`$0{,}9^n\leq0{,}5\Rightarrow n\geq\tfrac{\ln0{,}5}{\ln0{,}9}\approx6{,}58$. Also $7$.`),
      mc(r`Welche Bedingung gehört nicht zur Binomialverteilung?`, ["$p$ ändert sich von Versuch zu Versuch", "genau zwei Ausgänge", "feste Anzahl $n$", "unabhängige Versuche"], 0, r`$p$ muss konstant bleiben.`),
      zahl(r`$n=100$, $p=0{,}5$. Wie groß ist $P(45\leq X\leq 55)$? (drei Nachkommastellen)`, binomF(100, 0.5, 55) - binomF(100, 0.5, 44), 0.001, r`$P(X\leq55)-P(X\leq44)\approx0{,}729$. Das ist ungefähr $\mu\pm\sigma=50\pm5$, und wie erwartet deutlich mehr als $50\,\%$.`)
    ])
  ]);

// ===================== Ausblick Normalverteilung und Testen (Formeldokument S. 7–8) =====================
const normal = einheit("normalverteilung", "Kompakt: Formeldokument und Testen", "stochastik",
  "Du wiederholst Sigma-Regeln, Prognose- und Konfidenzintervall kompakt nach dem Formeldokument und kennst die Fehler beim Testen.",
  "Formeldokument S. 7–8",
  [
    input("nv-1", "Sigma-Regeln und Intervalle", [
      karte("Normalverteilung",
        r`Die Dichtefunktion einer normalverteilten Zufallsgröße ist die Glockenkurve. Sie ist symmetrisch zu $\mu$, $\sigma$ bestimmt die Breite.`,
        r`\varphi(x)=\frac{1}{\sigma\sqrt{2\pi}}\,e^{-\frac12\left(\frac{x-\mu}{\sigma}\right)^2}`),
      karte("Sigma-Regeln",
        r`$P(\mu-\sigma\leq X\leq\mu+\sigma)\approx68{,}3\,\%$. Bei $1{,}64\sigma$: $90\,\%$. Bei $1{,}96\sigma$: $95\,\%$. Bei $2\sigma$: $95{,}4\,\%$. Bei $2{,}58\sigma$: $99\,\%$. Bei $3\sigma$: $99{,}7\,\%$.`),
      karte("Prognose- und Konfidenzintervall",
        r`Prognoseintervall für die relative Häufigkeit bei bekanntem $p$ (mit $c$ aus den Sigma-Regeln, z. B. $1{,}96$ für $95\,\%$). Die Gleichung $|h-p|=c\sqrt{\tfrac{p(1-p)}{n}}$ liefert die Grenzen eines Konfidenzintervalls für unbekanntes $p$.`,
        r`\left[p-c\sqrt{\tfrac{p(1-p)}{n}}\;;\;p+c\sqrt{\tfrac{p(1-p)}{n}}\right]`),
      karte("Signifikanztest",
        r`Fehler 1. Art: Die Nullhypothese wird abgelehnt, obwohl sie stimmt. Das Signifikanzniveau ist die Grenze, die diese Wahrscheinlichkeit nicht überschreiten soll. Fehler 2. Art: Die Nullhypothese wird nicht abgelehnt, obwohl sie falsch ist.`)
    ], [
      mc(r`$X$ ist normalverteilt mit $\mu=100$ und $\sigma=10$. Wie groß ist etwa $P(90\leq X\leq110)$?`, [r`$68{,}3\,\%$`, r`$95{,}4\,\%$`, r`$50\,\%$`, r`$99{,}7\,\%$`], 0, r`Das ist genau $\mu\pm\sigma$.`)
    ]),
    uebung("nv-2", "Normalverteilung und Testen üben", [
      zahl(r`$\mu=100$, $\sigma=10$. Untere Grenze des $95\,\%$-Intervalls um $\mu$? (eine Nachkommastelle)`, 80.4, 0.05, r`$100-1{,}96\cdot10=80{,}4$.`),
      zahl(r`$p=0{,}5$, $n=100$, $c=1{,}96$. Obere Grenze des Prognoseintervalls? (drei Nachkommastellen)`, 0.598, 0.001, r`$\sqrt{\tfrac{0{,}25}{100}}=0{,}05$. $0{,}5+1{,}96\cdot0{,}05=0{,}598$.`),
      mc(r`Die Nullhypothese stimmt, wird aber abgelehnt. Das ist …`, ["ein Fehler 1. Art", "ein Fehler 2. Art", "kein Fehler", "das Signifikanzniveau"], 0, r`Irrtümlich abgelehnt: Fehler 1. Art.`),
      mc(r`Was passiert mit dem Prognoseintervall, wenn $n$ größer wird?`, ["Es wird schmaler", "Es wird breiter", "Es bleibt gleich", "Es verschiebt sich nach rechts"], 0, r`$n$ steht unter dem Bruchstrich in der Wurzel, die halbe Breite $c\sqrt{\tfrac{p(1-p)}{n}}$ schrumpft.`),
      zahl(r`$\mu=50$, $\sigma=4$. Wie viel Prozent liegen etwa außerhalb von $[38;\,62]$? (eine Nachkommastelle)`, 0.3, 0.05, r`$[38;62]=\mu\pm3\sigma$ enthält etwa $99{,}7\,\%$. Außerhalb: $0{,}3\,\%$.`)
    ]),
    test("nv-test", [
      mc(r`Welche Sigma-Regel gehört zu $99\,\%$?`, [r`$\mu\pm2{,}58\sigma$`, r`$\mu\pm1{,}96\sigma$`, r`$\mu\pm3\sigma$`, r`$\mu\pm\sigma$`], 0, r`Laut Formeldokument $2{,}58\sigma$ für $99\,\%$.`),
      mc(r`Die Nullhypothese ist falsch, wird aber nicht abgelehnt. Das ist …`, ["ein Fehler 2. Art", "ein Fehler 1. Art", "das Signifikanzniveau", "kein Fehler"], 0, r`Irrtümlich nicht abgelehnt: Fehler 2. Art.`),
      zahl(r`$\mu=20$, $\sigma=2$. Obere Grenze des $90\,\%$-Intervalls um $\mu$? (zwei Nachkommastellen)`, 23.28, 0.01, r`$20+1{,}64\cdot2=23{,}28$.`),
      mc(r`Wo liegt das Maximum der Glockenkurve?`, [r`bei $x=\mu$`, r`bei $x=\sigma$`, "bei $x=0$", r`bei $x=\mu+\sigma$`], 0, r`Die Dichtefunktion ist symmetrisch zu $\mu$ und dort am größten.`)
    ])
  ]);

module.exports = {
  id: "stochastik",
  titel: "Stochastik",
  einheiten: [zufallsgroessen, bernoulli, binomial, ...require("./stochastik-q.js"), normal]
};
