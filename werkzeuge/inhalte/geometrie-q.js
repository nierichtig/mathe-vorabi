// Analytische Geometrie nach Lehrplan Thüringen 4.2 (erhöhtes Niveau): Ebenen, Lagebeziehungen, Winkel, Abstände, Scharen.
// Diese Inhalte stehen noch nicht im Merkteil, sie kommen aus dem Lehrplan.
const { r, mc, zahl, karte, input, uebung, test, einheit } = require("../inhalte/helfer.js");

function v(a, b, c) { return r`\begin{pmatrix}` + a + r`\\` + b + r`\\` + c + r`\end{pmatrix}`; }
function grad(rad) { return rad * 180 / Math.PI; }

// ===================== Ebenengleichungen =====================
const ebenen = einheit("ebenen", "Ebenengleichungen", "geometrie",
  "Du beschreibst Ebenen in Parameter-, Normalen- und Koordinatenform, rechnest um und bestimmst Spurpunkte.",
  "Lehrplan 4.2 (erhöhtes Niveau), noch nicht im Merkteil",
  [
    input("eb-1", "Parameterform", [
      karte("Aufbau",
        r`Eine Ebene braucht einen Stützvektor $\vec a$ (Ortsvektor eines Punktes) und zwei Spannvektoren $\vec u$, $\vec v$, die nicht kollinear sind. Jeder Punkt der Ebene entsteht für passende Zahlen $r$ und $s$.`,
        r`E:\ \vec x=\vec a+r\cdot\vec u+s\cdot\vec v`),
      karte("Aus drei Punkten",
        r`Drei Punkte $A$, $B$, $C$, die nicht auf einer Geraden liegen, legen genau eine Ebene fest. Stützvektor $\overrightarrow{OA}$, Spannvektoren $\overrightarrow{AB}$ und $\overrightarrow{AC}$.`),
      karte("Beispiel",
        r`$A(1\mid0\mid2)$, $B(3\mid1\mid2)$, $C(1\mid2\mid5)$:`,
        r`E:\ \vec x=` + v(1, 0, 2) + r`+r\cdot` + v(2, 1, 0) + r`+s\cdot` + v(0, 2, 3)),
      karte("Punktprobe",
        r`Liegt $P$ in $E$? Setze $\overrightarrow{OP}$ für $\vec x$ ein. Das gibt drei Gleichungen mit zwei Unbekannten $r$, $s$. Aus zwei Zeilen $r$ und $s$ bestimmen, in der dritten prüfen. Passt sie, liegt $P$ in $E$.`)
    ], [
      mc(r`Liegt $P(3\mid3\mid5)$ in der Ebene aus dem Beispiel?`, ["Ja, mit $r=1$ und $s=1$", "Nein", "Ja, mit $r=2$ und $s=0$", "Das kann man nicht prüfen"], 0,
        r`$(1\mid0\mid2)+1\cdot(2\mid1\mid0)+1\cdot(0\mid2\mid3)=(3\mid3\mid5)$.`)
    ]),
    input("eb-2", "Normalen- und Koordinatenform", [
      karte("Normalenvektor",
        r`Ein Normalenvektor $\vec n$ steht senkrecht auf der Ebene, also auf beiden Spannvektoren: $\vec n\cdot\vec u=0$ und $\vec n\cdot\vec v=0$. Am schnellsten mit dem Kreuzprodukt $\vec n=\vec u\times\vec v$.`),
      karte("Normalenform",
        r`Ein Punkt $X$ liegt genau dann in $E$, wenn $\overrightarrow{AX}$ senkrecht auf $\vec n$ steht.`,
        r`E:\ \vec n\cdot\left(\vec x-\vec a\right)=0`),
      karte("Koordinatenform",
        r`Normalenform ausmultiplizieren. Die Koeffizienten vor $x_1$, $x_2$, $x_3$ sind genau die Koordinaten von $\vec n$, und $d=\vec n\cdot\vec a$.`,
        r`E:\ n_1x_1+n_2x_2+n_3x_3=d`),
      karte("Beispiel",
        r`$\vec u=(2\mid1\mid0)$, $\vec v=(0\mid2\mid3)$: $\vec n=\vec u\times\vec v=(3\mid-6\mid4)$. Mit $A(1\mid0\mid2)$: $d=3\cdot1-6\cdot0+4\cdot2=11$. Also $E:\ 3x_1-6x_2+4x_3=11$. Punktprobe hier: einfach einsetzen.`)
    ], [
      zahl(r`$E:\ 3x_1-6x_2+4x_3=11$. Für welches $a$ liegt $P(1\mid a\mid 2)$ in $E$?`, 0, 0.001, r`$3-6a+8=11\Rightarrow a=0$.`)
    ]),
    uebung("eb-3", "Ebenengleichungen aufstellen", [
      mc(r`Welcher Vektor ist ein Normalenvektor von $E:\ 2x_1-x_2+3x_3=4$?`, ["$" + v(2, -1, 3) + "$", "$" + v(2, 1, 3) + "$", "$" + v(4, 2, 3) + "$", "$" + v(-1, 3, 4) + "$"], 0, r`Die Koeffizienten vor $x_1$, $x_2$, $x_3$.`),
      mc(r`Liegt $P(1\mid1\mid1)$ in $E:\ 2x_1-x_2+3x_3=4$?`, ["Ja", "Nein"], 0, r`$2-1+3=4$. Passt.`),
      zahl(r`Ebene durch $A(1\mid2\mid3)$ mit $\vec n=` + v(2, 0, 1) + r`$ in Koordinatenform $2x_1+x_3=d$. Wie groß ist $d$?`, 5, 0.001, r`$d=\vec n\cdot\vec a=2\cdot1+0\cdot2+1\cdot3=5$.`),
      mc(r`Spannvektoren $` + v(1, 0, 0) + r`$ und $` + v(0, 1, 0) + r`$. Welcher Normalenvektor passt?`, ["$" + v(0, 0, 1) + "$", "$" + v(1, 1, 0) + "$", "$" + v(1, 0, 0) + "$", "$" + v(1, 1, 1) + "$"], 0, r`$\vec u\times\vec v=(0\mid0\mid1)$. Die Ebene ist parallel zur $x_1x_2$-Ebene.`),
      zahl(r`$A(0\mid0\mid1)$, $B(1\mid0\mid1)$, $C(0\mid1\mid1)$ liegen in einer Ebene. Welchen Wert hat $x_3$ für jeden Punkt dieser Ebene?`, 1, 0.001, r`Alle drei Punkte haben $x_3=1$, die Spannvektoren haben $x_3$-Koordinate $0$. Also $E:\ x_3=1$.`),
      mc(r`Was bedeutet $\vec n\cdot(\vec x-\vec a)=0$?`, [r`$\overrightarrow{AX}$ steht senkrecht auf $\vec n$`, r`$\vec x$ ist parallel zu $\vec n$`, r`$\vec x$ und $\vec a$ sind gleich lang`, r`$\vec n$ ist der Nullvektor`], 0, r`Skalarprodukt null heißt senkrecht. Genau die Punkte der Ebene erfüllen das.`)
    ]),
    input("eb-4", "Spurpunkte und besondere Lagen", [
      karte("Spurpunkte",
        r`Die Schnittpunkte mit den Koordinatenachsen. Zwei Koordinaten null setzen. $E:\ 2x_1+3x_2+6x_3=6$: $S_1(3\mid0\mid0)$, $S_2(0\mid2\mid0)$, $S_3(0\mid0\mid1)$. Mit den Spurpunkten kann man die Ebene als Dreieck skizzieren.`),
      karte("Achsenabschnittsform",
        r`Teilt man durch $d$, stehen die Achsenabschnitte direkt im Nenner. Für das Beispiel: $\tfrac{x_1}{3}+\tfrac{x_2}{2}+\tfrac{x_3}{1}=1$.`),
      karte("Fehlende Variable",
        r`Fehlt eine Variable, ist die Ebene parallel zu dieser Achse: $x_1+x_2=2$ ist parallel zur $x_3$-Achse. Fehlen zwei, ist sie parallel zu einer Koordinatenebene: $x_3=4$ ist parallel zur $x_1x_2$-Ebene. Ist $d=0$, geht die Ebene durch den Ursprung.`),
      karte("Koordinatenform zu Parameterform",
        r`Drei Punkte der Ebene suchen, etwa die Spurpunkte, und daraus die Parameterform bauen: $\vec x=\overrightarrow{OS_1}+r\cdot\overrightarrow{S_1S_2}+s\cdot\overrightarrow{S_1S_3}$.`)
    ], [
      zahl(r`$E:\ 4x_1-2x_2+x_3=8$. An welcher Stelle schneidet $E$ die $x_1$-Achse?`, 2, 0.001, r`$x_2=x_3=0$: $4x_1=8\Rightarrow x_1=2$.`)
    ]),
    uebung("eb-5", "Spurpunkte und Umrechnen üben", [
      zahl(r`$E:\ 4x_1-2x_2+x_3=8$. An welcher Stelle schneidet $E$ die $x_3$-Achse?`, 8, 0.001, r`$x_1=x_2=0$: $x_3=8$.`),
      zahl(r`$E:\ 4x_1-2x_2+x_3=8$. An welcher Stelle schneidet $E$ die $x_2$-Achse?`, -4, 0.001, r`$-2x_2=8\Rightarrow x_2=-4$.`),
      mc(r`Wie liegt $E:\ 3x_2=6$?`, ["parallel zur $x_1x_3$-Ebene", "parallel zur $x_1x_2$-Ebene", "durch den Ursprung", "parallel zur $x_2$-Achse"], 0, r`$E:\ x_2=2$. Nur $x_2$ ist festgelegt, $x_1$ und $x_3$ sind frei.`),
      mc(r`Zu welcher Achse ist $E:\ x_1+x_3=4$ parallel?`, ["$x_2$-Achse", "$x_1$-Achse", "$x_3$-Achse", "zu keiner"], 0, r`$x_2$ fehlt, also parallel zur $x_2$-Achse.`),
      zahl(r`$E:\ \vec x=` + v(1, 1, 1) + r`+r\cdot` + v(1, 0, 1) + r`+s\cdot` + v(0, 1, 1) + r`$. In Koordinatenform $x_1+x_2-x_3=d$. Wie groß ist $d$?`, 1, 0.001,
        r`$\vec n=(1\mid0\mid1)\times(0\mid1\mid1)=(-1\mid-1\mid1)$, also auch $(1\mid1\mid-1)$. $d=1+1-1=1$.`),
      mc(r`Welche Ebene geht durch den Ursprung?`, [r`$x_1-3x_2+x_3=0$`, r`$x_1+x_2=1$`, r`$x_3=2$`, r`$2x_1+x_2+x_3=4$`], 0, r`$(0\mid0\mid0)$ einsetzen: nur bei $d=0$ passt es.`)
    ]),
    test("eb-test", [
      mc(r`Normalenvektor von $E:\ x_1-4x_2+2x_3=7$?`, ["$" + v(1, -4, 2) + "$", "$" + v(1, 4, 2) + "$", "$" + v(7, -4, 2) + "$", "$" + v(-4, 2, 7) + "$"], 0, r`Koeffizienten ablesen.`),
      zahl(r`Ebene durch $A(2\mid1\mid0)$ mit $\vec n=` + v(1, 1, 1) + r`$: $x_1+x_2+x_3=d$. $d=\;?$`, 3, 0.001, r`$2+1+0=3$.`),
      zahl(r`$E:\ 3x_1+4x_2+6x_3=12$. Spurpunkt auf der $x_2$-Achse: $x_2=\;?$`, 3, 0.001, r`$4x_2=12\Rightarrow x_2=3$.`),
      mc(r`$\vec u=` + v(1, 1, 0) + r`$, $\vec v=` + v(0, 0, 1) + r`$. $\vec u\times\vec v=\;?$`, ["$" + v(1, -1, 0) + "$", "$" + v(0, 0, 1) + "$", "$" + v(1, 1, 1) + "$", "$" + v(-1, -1, 0) + "$"], 0,
        r`$(1\cdot1-0\cdot0\mid 0\cdot0-1\cdot1\mid 1\cdot0-1\cdot0)=(1\mid-1\mid0)$.`),
      mc(r`Liegt $P(2\mid2\mid2)$ in $E:\ 3x_1-6x_2+4x_3=11$?`, ["Nein", "Ja"], 0, r`$6-12+8=2\neq 11$.`),
      mc(r`Wie viele Punkte legen eine Ebene eindeutig fest?`, ["drei, die nicht auf einer Geraden liegen", "zwei", "drei beliebige", "vier"], 0, r`Liegen sie auf einer Geraden, gibt es unendlich viele Ebenen durch sie.`),
      zahl(r`$E:\ \tfrac{x_1}{2}+\tfrac{x_2}{4}+\tfrac{x_3}{5}=1$. Spurpunkt auf der $x_3$-Achse: $x_3=\;?$`, 5, 0.001, r`Achsenabschnittsform: Der Nenner ist der Achsenabschnitt.`)
    ])
  ]);

// ===================== Lagebeziehungen und Winkel =====================
const ebenenLage = einheit("ebenen-lage", "Lage und Winkel mit Ebenen", "geometrie",
  "Du untersuchst Gerade und Ebene sowie zwei Ebenen auf ihre Lage, bestimmst Schnittpunkte, Schnittgeraden und Schnittwinkel.",
  "Lehrplan 4.2 (erhöhtes Niveau), noch nicht im Merkteil",
  [
    input("el-1", "Gerade und Ebene", [
      karte("Einsetzen",
        r`Gerade in Parameterform, Ebene in Koordinatenform. Die Koordinaten der Geraden in die Ebenengleichung einsetzen. Es bleibt eine Gleichung für $t$.`),
      karte("Drei Fälle",
        r`Genau eine Lösung für $t$: Die Gerade schneidet $E$, $t$ in $g$ einsetzen gibt den Schnittpunkt. Falsche Aussage wie $1=9$: $g$ ist parallel zu $E$. Wahre Aussage wie $9=9$: $g$ liegt in $E$.`),
      karte("Beispiel",
        r`$E:\ x_1+2x_2+2x_3=9$, $g:\ \vec x=(1\mid0\mid0)+t\,(0\mid1\mid1)$. Einsetzen: $1+2t+2t=9\Rightarrow t=2$. Schnittpunkt $S(1\mid2\mid2)$.`),
      karte("Schnelltest",
        r`Ist $\vec n\cdot\vec u=0$, steht der Richtungsvektor senkrecht auf $\vec n$. Dann ist $g$ parallel zu $E$ oder liegt in $E$. Punktprobe mit dem Stützpunkt entscheidet.`)
    ], [
      zahl(r`$g:\ \vec x=t\cdot` + v(1, 1, 1) + r`$, $E:\ x_1+x_2+x_3=6$. $x_1$-Koordinate des Schnittpunkts?`, 2, 0.001, r`$3t=6\Rightarrow t=2$, $S(2\mid2\mid2)$.`)
    ]),
    input("el-2", "Zwei Ebenen", [
      karte("Parallel oder identisch",
        r`Sind die Normalenvektoren kollinear, sind die Ebenen parallel oder identisch. $x_1+2x_2-x_3=3$ und $2x_1+4x_2-2x_3=6$ sind identisch (zweite durch $2$ teilen). Mit $=5$ statt $=6$ wären sie echt parallel.`),
      karte("Schnittgerade",
        r`Sonst schneiden sich die Ebenen in einer Geraden. Eine Variable als Parameter $t$ setzen und die anderen durch $t$ ausdrücken. Der Richtungsvektor ist auch $\vec n_1\times\vec n_2$.`),
      karte("Beispiel",
        r`$E_1:\ x_1+x_2+x_3=3$, $E_2:\ x_1-x_2=1$. Setze $x_2=t$: $x_1=1+t$, $x_3=3-(1+t)-t=2-2t$.`,
        r`g:\ \vec x=` + v(1, 0, 2) + r`+t\cdot` + v(1, 1, -2))
    ], [
      mc(r`$E_1:\ x_3=2$ und $E_2:\ x_1=1$ schneiden sich. Welcher Richtungsvektor hat die Schnittgerade?`, ["$" + v(0, 1, 0) + "$", "$" + v(1, 0, 0) + "$", "$" + v(0, 0, 1) + "$", "$" + v(1, 0, 1) + "$"], 0,
        r`$x_1=1$ und $x_3=2$ sind fest, nur $x_2$ ist frei: $g:\ \vec x=(1\mid0\mid2)+t\,(0\mid1\mid0)$.`)
    ]),
    uebung("el-3", "Lagebeziehungen üben", [
      zahl(r`$g:\ \vec x=` + v(2, 0, 1) + r`+t\cdot` + v(1, -1, 2) + r`$, $E:\ 2x_1+x_2-x_3=1$. $x_3$-Koordinate des Schnittpunkts?`, 5, 0.001,
        r`$2(2+t)+(-t)-(1+2t)=3-t=1\Rightarrow t=2$. $S(4\mid-2\mid5)$.`),
      mc(r`$\vec n\cdot\vec u=0$ und der Stützpunkt von $g$ liegt nicht in $E$. Dann …`, ["ist $g$ parallel zu $E$", "liegt $g$ in $E$", "schneidet $g$ die Ebene", "steht $g$ senkrecht auf $E$"], 0, r`Richtung parallel zur Ebene, aber kein gemeinsamer Punkt.`),
      mc(r`$g:\ \vec x=` + v(1, 2, 0) + r`+t\cdot` + v(1, 0, -1) + r`$ und $E:\ x_1+x_3=1$. Wie liegen sie?`, ["$g$ liegt in $E$", "$g$ ist parallel zu $E$", "$g$ schneidet $E$", "$g$ steht senkrecht auf $E$"], 0,
        r`Einsetzen: $(1+t)+(-t)=1$, also $1=1$. Wahr für alle $t$.`),
      mc(r`$E_1:\ x_1+2x_2-x_3=3$, $E_2:\ -2x_1-4x_2+2x_3=1$. Wie liegen sie?`, ["parallel", "identisch", "sie schneiden sich", "orthogonal"], 0,
        r`$\vec n_2=-2\vec n_1$. $E_2$ geteilt durch $-2$: $x_1+2x_2-x_3=-\tfrac12\neq 3$. Also echt parallel.`),
      mc(r`Richtungsvektor der Schnittgeraden von $E_1:\ x_1+x_2+x_3=3$ und $E_2:\ x_1-x_2=1$?`, ["$" + v(1, 1, -2) + "$", "$" + v(1, 1, 1) + "$", "$" + v(1, -1, 0) + "$", "$" + v(0, 0, 1) + "$"], 0,
        r`$\vec n_1\times\vec n_2=(1\mid1\mid1)\times(1\mid-1\mid0)=(1\mid1\mid-2)$.`),
      zahl(r`$g:\ \vec x=` + v(1, 0, 0) + r`+t\cdot` + v(0, 1, 1) + r`$, $E:\ x_1+2x_2+2x_3=9$. Für welches $t$ schneiden sie sich?`, 2, 0.001, r`$1+4t=9\Rightarrow t=2$.`)
    ]),
    input("el-4", "Schnittwinkel", [
      karte("Gerade und Ebene",
        r`Der Normalenvektor steht senkrecht auf der Ebene. Der Winkel zwischen $\vec u$ und $\vec n$ ist $90^\circ-\alpha$. Darum steht hier der Sinus.`,
        r`\sin\alpha=\frac{|\vec u\cdot\vec n|}{|\vec u|\cdot|\vec n|}`),
      karte("Ebene und Ebene",
        r`Der Winkel zwischen zwei Ebenen ist der Winkel zwischen ihren Normalenvektoren. Der Betrag sorgt für höchstens $90^\circ$.`,
        r`\cos\alpha=\frac{|\vec n_1\cdot\vec n_2|}{|\vec n_1|\cdot|\vec n_2|}`),
      karte("Orthogonal",
        r`$g$ steht senkrecht auf $E$, wenn $\vec u$ und $\vec n$ kollinear sind. Zwei Ebenen sind orthogonal, wenn $\vec n_1\cdot\vec n_2=0$.`),
      karte("Beispiel",
        r`$\vec u=(0\mid1\mid1)$, $\vec n=(1\mid2\mid2)$: $\sin\alpha=\tfrac{4}{\sqrt2\cdot 3}\approx 0{,}943$, also $\alpha\approx 70{,}5^\circ$.`)
    ], [
      zahl(r`Winkel zwischen $g$ mit $\vec u=` + v(1, 0, 0) + r`$ und $E$ mit $\vec n=` + v(1, 0, 1) + r`$ in Grad?`, 45, 0.05, r`$\sin\alpha=\tfrac{1}{1\cdot\sqrt2}$, also $\alpha=45^\circ$.`)
    ]),
    uebung("el-5", "Schnittwinkel üben", [
      zahl(r`Winkel zwischen $g$ mit $\vec u=` + v(0, 0, 1) + r`$ und der $x_1x_2$-Ebene in Grad?`, 90, 0.05, r`$\vec n=(0\mid0\mid1)$ ist kollinear zu $\vec u$: $\sin\alpha=1$, $\alpha=90^\circ$.`),
      zahl(r`Winkel zwischen $E_1$ mit $\vec n_1=` + v(1, 0, 0) + r`$ und $E_2$ mit $\vec n_2=` + v(1, 1, 0) + r`$ in Grad?`, 45, 0.05, r`$\cos\alpha=\tfrac{1}{\sqrt2}$, $\alpha=45^\circ$.`),
      mc(r`Warum steht beim Winkel zwischen Gerade und Ebene der Sinus?`, [r`Weil $\vec n$ senkrecht zur Ebene steht und der Winkel zu $\vec n$ gerade $90^\circ-\alpha$ ist`, "Weil Ebenen gekrümmt sind", "Weil der Kosinus negativ werden kann", "Das ist nur eine Konvention ohne Grund"], 0,
        r`$\cos(90^\circ-\alpha)=\sin\alpha$.`),
      mc(r`$E_1:\ 2x_1-x_2+x_3=1$ und $E_2:\ x_1+x_2-x_3=4$. Wie stehen sie zueinander?`, ["orthogonal", "parallel", "identisch", "Winkel $45^\circ$"], 0, r`$\vec n_1\cdot\vec n_2=2-1-1=0$.`),
      zahl(r`Winkel zwischen $g$ mit $\vec u=` + v(1, 2, 2) + r`$ und der $x_1x_2$-Ebene in Grad? (eine Nachkommastelle)`, grad(Math.asin(2 / 3)), 0.1,
        r`$\sin\alpha=\tfrac{|2|}{3\cdot1}=\tfrac23$, $\alpha\approx 41{,}8^\circ$.`),
      zahl(r`Winkel zwischen $E_1:\ x_1+x_3=0$ und $E_2:\ x_2+x_3=0$ in Grad?`, 60, 0.05, r`$\cos\alpha=\tfrac{1}{\sqrt2\cdot\sqrt2}=\tfrac12$, $\alpha=60^\circ$.`)
    ]),
    test("el-test", [
      zahl(r`$g:\ \vec x=` + v(1, 1, 1) + r`+t\cdot` + v(1, 0, 0) + r`$, $E:\ x_1=4$. Für welches $t$ schneiden sie sich?`, 3, 0.001, r`$1+t=4\Rightarrow t=3$, $S(4\mid1\mid1)$.`),
      mc(r`$\vec n\cdot\vec u\neq 0$. Dann …`, ["schneidet $g$ die Ebene in genau einem Punkt", "ist $g$ parallel zu $E$", "liegt $g$ in $E$", "ist $g$ windschief zu $E$"], 0, r`Die Richtung ist nicht parallel zur Ebene, es gibt genau einen Schnittpunkt.`),
      mc(r`$E_1:\ x_1+x_2=2$ und $E_2:\ x_1+x_2=5$. Wie liegen sie?`, ["parallel", "identisch", "orthogonal", "sie schneiden sich"], 0, r`Gleicher Normalenvektor, verschiedenes $d$.`),
      zahl(r`Winkel zwischen $g$ mit $\vec u=` + v(1, 1, 0) + r`$ und $E:\ x_3=7$ in Grad?`, 0, 0.05, r`$\vec u\cdot\vec n=0$, also $\sin\alpha=0$: $g$ ist parallel zu $E$.`),
      zahl(r`Winkel zwischen den Ebenen mit $\vec n_1=` + v(1, 0, 1) + r`$ und $\vec n_2=` + v(0, 1, 1) + r`$ in Grad?`, 60, 0.05, r`$\cos\alpha=\tfrac12$.`),
      mc(r`$g:\ \vec x=` + v(0, 0, 3) + r`+t\cdot` + v(1, -1, 0) + r`$ und $E:\ x_1+x_2+x_3=3$?`, ["$g$ liegt in $E$", "$g$ ist parallel zu $E$", r`$g$ schneidet $E$ in $(0\mid0\mid3)$`, "$g$ steht senkrecht auf $E$"], 0, r`$t-t+3=3$ ist immer wahr.`),
      mc(r`Richtungsvektor der Schnittgeraden von $E_1:\ x_1=0$ und $E_2:\ x_2=0$?`, ["$" + v(0, 0, 1) + "$", "$" + v(1, 1, 0) + "$", "$" + v(1, 0, 0) + "$", "$" + v(0, 1, 0) + "$"], 0, r`Das ist die $x_3$-Achse. $\vec n_1\times\vec n_2=(1\mid0\mid0)\times(0\mid1\mid0)=(0\mid0\mid1)$.`)
    ])
  ]);

// ===================== Abstände und Hessesche Normalform =====================
const abstaende = einheit("abstaende", "Abstände und Ebenenscharen", "geometrie",
  "Du berechnest Abstände mit der Hesseschen Normalform und untersuchst Ebenenscharen.",
  "Lehrplan 4.2 (erhöhtes Niveau), noch nicht im Merkteil",
  [
    input("ad-1", "Hessesche Normalform", [
      karte("Idee",
        r`Teilt man die Koordinatenform durch die Länge des Normalenvektors, wird $\vec n$ zum Einheitsvektor $\vec n_0$. Dann liefert Einsetzen eines Punktes direkt seinen Abstand.`,
        r`\frac{n_1x_1+n_2x_2+n_3x_3-d}{|\vec n|}=0`),
      karte("Abstand Punkt und Ebene",
        r`Koordinaten von $P$ einsetzen, Betrag nehmen. Das Vorzeichen ohne Betrag verrät, auf welcher Seite $P$ liegt.`,
        r`d(P,E)=\frac{|n_1p_1+n_2p_2+n_3p_3-d|}{|\vec n|}`),
      karte("Beispiel",
        r`$E:\ 2x_1-x_2+2x_3=5$, $|\vec n|=\sqrt{4+1+4}=3$. $P(4\mid1\mid3)$: $\tfrac{|8-1+6-5|}{3}=\tfrac83$. Der Ursprung hat den Abstand $\tfrac53$.`),
      karte("Lotfußpunkt und Spiegeln",
        r`Lotgerade $\vec x=\overrightarrow{OP}+t\,\vec n$ mit $E$ schneiden: Lotfußpunkt $F$. Den Spiegelpunkt $P'$ erhält man mit dem doppelten $t$.`)
    ], [
      zahl(r`Abstand von $P(1\mid2\mid3)$ zur $x_1x_2$-Ebene $x_3=0$?`, 3, 0.001, r`$\vec n=(0\mid0\mid1)$, $|\vec n|=1$: $d=|3|=3$.`)
    ]),
    uebung("ad-2", "Abstände zu Ebenen üben", [
      zahl(r`Abstand des Ursprungs zu $E:\ x_1+2x_2+2x_3=9$?`, 3, 0.001, r`$\tfrac{|0-9|}{\sqrt{1+4+4}}=\tfrac93=3$.`),
      zahl(r`Abstand von $P(3\mid0\mid4)$ zu $E:\ 2x_1-x_2+2x_3=5$?`, 3, 0.001, r`$\tfrac{|6-0+8-5|}{3}=\tfrac93=3$.`),
      mc(r`Hessesche Normalform von $E:\ x_1+2x_2+2x_3=9$?`, [r`$\tfrac{x_1+2x_2+2x_3-9}{3}=0$`, r`$\tfrac{x_1+2x_2+2x_3-9}{9}=0$`, r`$\tfrac{x_1+2x_2+2x_3-9}{5}=0$`, r`$x_1+2x_2+2x_3-9=0$`], 0, r`$|\vec n|=\sqrt{9}=3$.`),
      zahl(r`Abstand von $P(1\mid1\mid1)$ zu $E:\ 4x_1+3x_3=2$?`, 1, 0.001, r`$|\vec n|=5$. $\tfrac{|4+3-2|}{5}=1$.`),
      zahl(r`$P(2\mid4\mid4)$, $E:\ x_1+2x_2+2x_3=9$. $x_2$-Koordinate des Lotfußpunkts?`, 2, 0.001,
        r`Lotgerade $(2+t\mid4+2t\mid4+2t)$ einsetzen: $18+9t=9\Rightarrow t=-1$. $F(1\mid2\mid2)$.`),
      mc(r`$P(2\mid4\mid4)$ an $E:\ x_1+2x_2+2x_3=9$ gespiegelt ergibt …`, [r`$(0\mid0\mid0)$`, r`$(1\mid2\mid2)$`, r`$(3\mid6\mid6)$`, r`$(-2\mid-4\mid-4)$`], 0, r`Doppeltes $t=-2$: $(2-2\mid4-4\mid4-4)=(0\mid0\mid0)$.`)
    ]),
    input("ad-3", "Weitere Abstände", [
      karte("Gerade oder Ebene parallel zu einer Ebene",
        r`Erst Parallelität zeigen ($\vec n\cdot\vec u=0$ bzw. kollineare Normalenvektoren). Dann den Abstand eines beliebigen Punktes der Geraden oder der zweiten Ebene zur Ebene berechnen. Schneiden sie sich, ist der Abstand $0$.`),
      karte("Punkt und Gerade",
        r`Wie bisher mit dem Lotfußpunktverfahren: $\vec u\cdot\overrightarrow{PX_t}=0$ nach $t$ lösen, Lotfußpunkt $F$, dann $|\overrightarrow{PF}|$.`),
      karte("Windschiefe Geraden",
        r`$g:\ \vec x=\vec p+t\vec u$, $h:\ \vec x=\vec q+s\vec v$. Normalenvektor $\vec n=\vec u\times\vec v$ steht auf beiden. Der Abstand ist die Länge der Projektion von $\vec q-\vec p$ auf $\vec n$.`,
        r`d(g,h)=\frac{\left|(\vec q-\vec p)\cdot\vec n\right|}{|\vec n|}`),
      karte("Beispiel",
        r`$g:\ \vec x=t\,(1\mid0\mid0)$, $h:\ \vec x=(0\mid1\mid2)+s\,(0\mid1\mid0)$. $\vec n=(0\mid0\mid1)$, $\vec q-\vec p=(0\mid1\mid2)$. $d=\tfrac{|2|}{1}=2$.`)
    ], [
      zahl(r`Abstand der parallelen Ebenen $x_1+2x_2+2x_3=3$ und $x_1+2x_2+2x_3=12$?`, 3, 0.001, r`Punkt $(3\mid0\mid0)$ der ersten Ebene in die HNF der zweiten: $\tfrac{|3-12|}{3}=3$.`)
    ]),
    input("ad-4", "Ebenenscharen", [
      karte("Parameter in d",
        r`$E_a:\ x_1+x_2+x_3=a$. Der Normalenvektor hängt nicht von $a$ ab. Alle Ebenen sind parallel. Abstand zum Ursprung: $\tfrac{|a|}{\sqrt3}$.`),
      karte("Parameter im Normalenvektor",
        r`$E_a:\ a\,x_1+x_2+x_3=2$. Alle Punkte mit $x_1=0$ und $x_2+x_3=2$ liegen in jeder Ebene der Schar. Die Ebenen drehen sich um diese Trägergerade $\vec x=(0\mid2\mid0)+t\,(0\mid-1\mid1)$.`),
      karte("Typische Fragen",
        r`Welche Ebene enthält $P$? Punkt einsetzen, nach dem Parameter auflösen. Welche Ebene ist orthogonal zu $F$? $\vec n_a\cdot\vec n_F=0$. Welche ist parallel zu $g$? $\vec n_a\cdot\vec u=0$. Welche hat einen bestimmten Abstand? HNF mit Parameter.`)
    ], [
      zahl(r`$E_a:\ a\,x_1+x_2+x_3=2$. Für welches $a$ liegt $P(1\mid0\mid0)$ in $E_a$?`, 2, 0.001, r`$a\cdot1+0+0=2\Rightarrow a=2$.`)
    ]),
    uebung("ad-5", "Abstände und Scharen üben", [
      zahl(r`Abstand von $g:\ \vec x=` + v(0, 0, 5) + r`+t\cdot` + v(1, 1, 0) + r`$ zu $E:\ x_3=1$?`, 4, 0.001, r`$\vec n\cdot\vec u=0$: parallel. Stützpunkt hat Abstand $|5-1|=4$.`),
      zahl(r`Abstand der windschiefen Geraden $g:\ \vec x=t\cdot` + v(1, 0, 0) + r`$ und $h:\ \vec x=` + v(0, 0, 3) + r`+s\cdot` + v(0, 1, 0) + r`$?`, 3, 0.001,
        r`$\vec n=(1\mid0\mid0)\times(0\mid1\mid0)=(0\mid0\mid1)$, $(\vec q-\vec p)\cdot\vec n=3$.`),
      zahl(r`$E_a:\ x_1+x_2+x_3=a$ mit $a>0$. Für welches $a$ hat $E_a$ vom Ursprung den Abstand $\sqrt3$?`, 3, 0.001, r`$\tfrac{a}{\sqrt3}=\sqrt3\Rightarrow a=3$.`),
      zahl(r`$E_a:\ a\,x_1+x_2+x_3=2$. Für welches $a$ ist $E_a$ orthogonal zu $F:\ x_1+x_2=0$?`, -1, 0.001, r`$(a\mid1\mid1)\cdot(1\mid1\mid0)=a+1=0\Rightarrow a=-1$.`),
      mc(r`Alle Ebenen $E_a:\ 2x_1-x_2+x_3=a$ sind …`, ["zueinander parallel", "durch den Ursprung", "orthogonal zueinander", "um eine Gerade gedreht"], 0, r`Der Parameter steht nur in $d$, der Normalenvektor ist immer $(2\mid-1\mid1)$.`),
      zahl(r`Abstand von $P(5\mid0\mid0)$ zur Geraden $g:\ \vec x=t\cdot` + v(0, 1, 0) + r`$?`, 5, 0.001, r`Lotfußpunkt $F(0\mid0\mid0)$, $|\overrightarrow{PF}|=5$.`)
    ]),
    test("ad-test", [
      zahl(r`Abstand des Ursprungs zu $E:\ 2x_1+2x_2+x_3=6$?`, 2, 0.001, r`$|\vec n|=3$, $\tfrac{6}{3}=2$.`),
      zahl(r`Abstand von $P(1\mid2\mid0)$ zu $E:\ x_3=5$?`, 5, 0.001, r`$|0-5|=5$.`),
      mc(r`Was macht die Hessesche Normalform aus?`, ["Der Normalenvektor hat die Länge $1$", "Die Ebene geht durch den Ursprung", "Es gibt keinen Normalenvektor", "$d$ ist immer positiv und gleich $1$"], 0, r`Man teilt durch $|\vec n|$.`),
      zahl(r`Abstand der Ebenen $2x_1-x_2+2x_3=1$ und $2x_1-x_2+2x_3=10$?`, 3, 0.001, r`$\tfrac{|10-1|}{3}=3$.`),
      zahl(r`Abstand von $g:\ \vec x=t\cdot` + v(0, 1, 0) + r`$ und $h:\ \vec x=` + v(2, 0, 0) + r`+s\cdot` + v(0, 0, 1) + r`$?`, 2, 0.001,
        r`$\vec n=(0\mid1\mid0)\times(0\mid0\mid1)=(1\mid0\mid0)$. $(2\mid0\mid0)\cdot\vec n=2$.`),
      zahl(r`$E_a:\ x_1+a\,x_2+x_3=4$. Für welches $a$ liegt $P(2\mid1\mid0)$ in $E_a$?`, 2, 0.001, r`$2+a=4\Rightarrow a=2$.`),
      mc(r`Eine Gerade schneidet eine Ebene. Wie groß ist ihr Abstand?`, ["$0$", "der Abstand des Stützpunkts", "nicht definiert", r`$|\vec n|$`], 0, r`Sie haben einen gemeinsamen Punkt.`)
    ])
  ]);

module.exports = [ebenen, ebenenLage, abstaende];
