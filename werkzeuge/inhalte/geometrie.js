const { r, mc, zahl, karte, input, uebung, test, einheit } = require("../inhalte/helfer.js");

// Spaltenvektor kurz: v(1,2,3) -> \begin{pmatrix}1\\2\\3\end{pmatrix}
function v(a, b, c) { return r`\begin{pmatrix}` + a + r`\\` + b + r`\\` + c + r`\end{pmatrix}`; }

// ===================== Raum und Vektoren (S. 116–133, 180–189, Formeldokument S. 3–6) =====================
const raumVektoren = einheit("raum-vektoren", "Raum und Vektoren", "geometrie",
  "Du arbeitest im 3D-Koordinatensystem, rechnest mit Vektoren und nutzt Skalar- und Kreuzprodukt.",
  "Merkteil S. 116–133, 180–189, Formeldokument S. 3–6",
  [
    input("rv-1", "Das räumliche Koordinatensystem", [
      karte("Drei Achsen",
        r`Das kartesische Koordinatensystem im Raum hat drei Achsen, die paarweise senkrecht aufeinander stehen: $x$-Achse (nach vorn und hinten), $y$-Achse (rechts und links) und $z$-Achse (oben und unten). Ein Punkt hat drei Koordinaten: $P(x\mid y\mid z)$.`),
      karte("Zeichnen",
        r`1. $y$- und $z$-Achse senkrecht zeichnen, $1$ cm pro Einheit. 2. Die $x$-Achse im $45^\circ$-Winkel durch den Ursprung zeichnen. Eine Einheit auf der $x$-Achse ist eine Kästchendiagonale (verkürzt).`),
      karte("Koordinatenebenen",
        r`Je zwei Achsen spannen eine Ebene auf. $xy$-Ebene: $z=0$. $xz$-Ebene: $y=0$. $yz$-Ebene: $x=0$. Ein Punkt liegt auf einer Achse, wenn die beiden anderen Koordinaten null sind, z. B. $(0\mid 0\mid 5)$ auf der $z$-Achse.`)
    ], [
      mc(r`Wo liegt der Punkt $P(3\mid 0\mid -2)$?`, ["in der $xz$-Ebene", "in der $xy$-Ebene", "in der $yz$-Ebene", "auf der $x$-Achse"], 0, r`$y=0$, also in der $xz$-Ebene.`)
    ]),
    input("rv-2", "Abstände und Mittelpunkte", [
      karte("Abstand zweier Punkte",
        r`Mit dem Satz des Pythagoras (in der Ebene einmal, im Raum zweimal) bekommt man den Abstand. In der Ebene: $d(A;B)=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$. Im Raum:`,
        r`d(A;B)=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2+(z_2-z_1)^2}`),
      karte("Mittelpunkt einer Strecke",
        r`Die Koordinaten des Mittelpunkts sind die Mittelwerte der Koordinaten:`,
        r`M_{AB}\left(\tfrac{x_1+x_2}{2}\;\middle|\;\tfrac{y_1+y_2}{2}\;\middle|\;\tfrac{z_1+z_2}{2}\right)`),
      karte("Anwendung",
        r`Mit der Abstandsformel kann man Seitenlängen von Figuren berechnen, z. B. um zu zeigen, dass ein Dreieck gleichschenklig ist.`)
    ], [
      zahl(r`Abstand von $A(1\mid 2\mid 3)$ und $B(3\mid 5\mid 9)$?`, 7, 0.001, r`$\sqrt{2^2+3^2+6^2}=\sqrt{49}=7$.`)
    ]),
    uebung("rv-3", "Koordinaten und Abstände üben", [
      mc(r`Auf welcher Achse liegt $P(0\mid 4\mid 0)$?`, ["$x$-Achse", "$y$-Achse", "$z$-Achse", "auf keiner"], 1, r`$x=0$ und $z=0$: $y$-Achse.`),
      zahl(r`Abstand von $A(1\mid 1)$ und $B(4\mid 5)$ in der Ebene?`, 5, 0.001, r`$\sqrt{3^2+4^2}=5$.`),
      mc(r`Mittelpunkt von $A(2\mid 0\mid 4)$ und $B(6\mid 2\mid -2)$?`, [r`$(4\mid 1\mid 1)$`, r`$(4\mid 2\mid 2)$`, r`$(8\mid 2\mid 2)$`, r`$(2\mid 1\mid 3)$`], 0, r`$\left(\tfrac{8}{2}\mid\tfrac22\mid\tfrac22\right)=(4\mid 1\mid 1)$.`),
      zahl(r`Abstand des Punktes $P(2\mid -1\mid 2)$ vom Ursprung?`, 3, 0.001, r`$\sqrt{4+1+4}=3$.`),
      mc(r`Die Gleichung der $yz$-Ebene lautet …`, ["$x=0$", "$y=0$", "$z=0$", "$y=z$"], 0, r`In der $yz$-Ebene ist die $x$-Koordinate immer null.`),
      zahl(r`Ein Würfel hat die Ecken $O(0\mid0\mid0)$ und $G(2\mid2\mid2)$ gegenüber. Wie lang ist die Raumdiagonale? (zwei Nachkommastellen)`, Math.sqrt(12), 0.01, r`$\sqrt{4+4+4}=\sqrt{12}\approx 3{,}46$.`)
    ]),
    input("rv-4", "Was ist ein Vektor?", [
      karte("Vektor und Skalar",
        r`Vektoren kann man als Pfeile darstellen. Sie haben eine Länge, eine Richtung und eine Orientierung (Richtungssinn), z. B. Kräfte oder Geschwindigkeiten. Alle Pfeile mit gleicher Länge, Richtung und Orientierung beschreiben denselben Vektor. Ein Skalar ist dagegen nur eine Zahl.`),
      karte("Arten von Vektoren",
        r`Spaltenvektor: Verschiebung nach Koordinaten. Verbindungsvektor $\overrightarrow{AB}$: von $A$ nach $B$. Ortsvektor $\overrightarrow{OA}$: vom Ursprung zu $A$. Nullvektor $\vec 0$. Gegenvektor $-\vec a$: gleiche Länge, entgegengesetzte Orientierung. Einheitsvektor: Länge $1$.`),
      karte("Verbindungsvektor berechnen",
        r`„Spitze minus Fuß“: Endpunkt minus Anfangspunkt.`,
        r`\overrightarrow{AB}=\begin{pmatrix}b_1-a_1\\b_2-a_2\\b_3-a_3\end{pmatrix}`)
    ], [
      mc(r`$A(2\mid 1\mid 3)$, $B(4\mid 1\mid 8)$. $\overrightarrow{AB}=\;?$`, ["$" + v(2, 0, 5) + "$", "$" + v(6, 2, 11) + "$", "$" + v(-2, 0, -5) + "$", "$" + v(2, 1, 5) + "$"], 0, r`$B-A=(4-2\mid 1-1\mid 8-3)$.`)
    ]),
    input("rv-5", "Rechnen mit Vektoren", [
      karte("Addition und Subtraktion",
        r`Koordinatenweise rechnen. Geometrisch: Pfeile aneinanderhängen.`,
        v("a_1", "a_2", "a_3") + "+" + v("b_1", "b_2", "b_3") + "=" + v("a_1+b_1", "a_2+b_2", "a_3+b_3")),
      karte("Skalarmultiplikation",
        r`Jede Koordinate wird mit der Zahl $k$ multipliziert. Der Pfeil wird $|k|$-mal so lang; bei $k<0$ dreht sich die Orientierung um.`,
        r`k\cdot\vec a=` + v("k\\,a_1", "k\\,a_2", "k\\,a_3")),
      karte("Betrag",
        r`Die Länge eines Vektors:`, r`|\vec a|=\sqrt{a_1^2+a_2^2+a_3^2}`)
    ], [
      mc(r`$` + v(1, 2, 3) + r`+2\cdot` + v(0, 1, -1) + r`=\;?$`, ["$" + v(1, 4, 1) + "$", "$" + v(1, 3, 2) + "$", "$" + v(2, 6, 4) + "$", "$" + v(1, 4, 5) + "$"], 0, r`$2\cdot(0\mid1\mid-1)=(0\mid2\mid-2)$, dazu $(1\mid2\mid3)$: $(1\mid4\mid1)$.`)
    ]),
    input("rv-6", "Skalarprodukt, Winkel, Kreuzprodukt", [
      karte("Skalarprodukt (Formeldokument)",
        r`Das Ergebnis ist eine Zahl. Außerdem gilt $\vec a\cdot\vec a=|\vec a|^2$.`,
        r`\vec a\cdot\vec b=a_1b_1+a_2b_2+a_3b_3=|\vec a|\cdot|\vec b|\cdot\cos\varphi`),
      karte("Orthogonal",
        r`Zwei Vektoren (ungleich $\vec 0$) stehen genau dann senkrecht aufeinander, wenn ihr Skalarprodukt null ist.`,
        r`\vec a\perp\vec b\iff\vec a\cdot\vec b=0`),
      karte("Winkel zwischen Vektoren",
        r`Aus dem Skalarprodukt folgt:`, r`\cos\varphi=\frac{\vec a\cdot\vec b}{|\vec a|\cdot|\vec b|}`),
      karte("Kreuzprodukt",
        r`Das Vektorprodukt $\vec a\times\vec b$ ist ein Vektor, der auf $\vec a$ und $\vec b$ senkrecht steht. Sein Betrag ist der Flächeninhalt des aufgespannten Parallelogramms.`,
        r`\vec a\times\vec b=` + v("a_2b_3-a_3b_2", "a_3b_1-a_1b_3", "a_1b_2-a_2b_1"))
    ], [
      zahl(r`Berechne $` + v(1, 2, 3) + r`\cdot` + v(4, -1, 2) + r`$.`, 8, 0.001, r`$4-2+6=8$.`)
    ]),
    uebung("rv-7", "Vektoren üben", [
      zahl(r`Betrag von $\vec a=` + v(2, 3, 6) + r`$?`, 7, 0.001, r`$\sqrt{4+9+36}=7$.`),
      zahl(r`Für welches $t$ sind $` + v(1, 2, "t") + r`$ und $` + v(3, -1, 1) + r`$ orthogonal?`, -1, 0.001, r`$3-2+t=0\Rightarrow t=-1$.`),
      zahl(r`Winkel zwischen $` + v(1, 0, 0) + r`$ und $` + v(1, 1, 0) + r`$ in Grad?`, 45, 0.01, r`$\cos\varphi=\tfrac{1}{1\cdot\sqrt2}\Rightarrow\varphi=45^\circ$.`),
      mc(r`$` + v(1, 0, 0) + r`\times` + v(0, 1, 0) + r`=\;?$`, ["$" + v(0, 0, 1) + "$", "$" + v(0, 0, -1) + "$", "$" + v(1, 1, 0) + "$", "$0$"], 0, r`Mit der Formel: $(0\cdot0-0\cdot1\mid 0\cdot0-1\cdot0\mid 1\cdot1-0\cdot0)=(0\mid0\mid1)$.`),
      mc(r`Gegenvektor von $` + v(3, -2, 1) + r`$?`, ["$" + v(-3, 2, -1) + "$", "$" + v(3, 2, 1) + "$", "$" + v(1, -2, 3) + "$", "$" + v(-3, -2, -1) + "$"], 0, r`Alle Koordinaten mit $-1$ multiplizieren.`),
      zahl(r`Flächeninhalt des Parallelogramms, das $` + v(2, 0, 0) + r`$ und $` + v(0, 3, 0) + r`$ aufspannen?`, 6, 0.001, r`$\vec a\times\vec b=(0\mid0\mid6)$, Betrag $6$. (Rechteck $2\cdot3$.)`),
      mc(r`Welcher Vektor ist ein Einheitsvektor?`, ["$" + v(0.6, 0.8, 0).replace(/0\.6/, "0{,}6").replace(/0\.8/, "0{,}8") + "$", "$" + v(1, 1, 0) + "$", "$" + v(1, 1, 1) + "$", "$" + v(0, 0, 2) + "$"], 0, r`$\sqrt{0{,}36+0{,}64}=1$.`)
    ]),
    input("rv-8", "Grundwissen Figuren und Körper", [
      karte("Besondere Vierecke",
        r`Quadrat: alle Seiten gleich, alle Winkel $90^\circ$. Rechteck: gegenüberliegende Seiten gleich und parallel, alle Winkel $90^\circ$. Parallelogramm: gegenüberliegende Seiten parallel und gleich lang. Raute: alle Seiten gleich lang. Trapez: ein Paar paralleler Seiten. Drachen: je zwei benachbarte Seiten gleich lang.`),
      karte("Flächen (Formeldokument)",
        r`Dreieck $A=\tfrac12gh$, Parallelogramm $A=gh$, Trapez $A=\tfrac12(a+c)h$, Drachen $A=\tfrac12ef$, Kreis $A=\pi r^2$ und $U=2\pi r$.`),
      karte("Körper (Formeldokument)",
        r`Prisma und Zylinder $V=G\cdot h$. Pyramide und Kegel $V=\tfrac13G\cdot h$. Kugel $V=\tfrac43\pi r^3$, $O=4\pi r^2$.`),
      karte("Dreiecke",
        r`Pythagoras: $u^2+v^2=w^2$ (Katheten $u,v$, Hypotenuse $w$). Rechtwinklig: $\sin\varphi=\tfrac uw$, $\cos\varphi=\tfrac vw$, $\tan\varphi=\tfrac uv$. Ähnliche Dreiecke haben gleiche Winkel und gleiche Seitenverhältnisse. Binomische Formeln: $(a\pm b)^2=a^2\pm2ab+b^2$, $(a+b)(a-b)=a^2-b^2$.`),
      karte("Mit Vektoren nachweisen",
        r`Parallelogramm $ABCD$: $\overrightarrow{AB}=\overrightarrow{DC}$. Rechter Winkel bei $B$: $\overrightarrow{BA}\cdot\overrightarrow{BC}=0$. Raute: zusätzlich alle Seiten gleich lang.`)
    ], [
      mc(r`Welches Viereck hat genau ein Paar paralleler Seiten?`, ["Trapez", "Raute", "Parallelogramm", "Drachen"], 0, r`Das ist die Definition des Trapezes.`)
    ]),
    uebung("rv-9", "Figuren und Körper üben", [
      zahl(r`Trapez mit $a=8$, $c=4$, $h=3$. Flächeninhalt?`, 18, 0.001, r`$\tfrac12(8+4)\cdot3=18$.`),
      zahl(r`Drachen mit Diagonalen $e=6$ und $f=10$. Flächeninhalt?`, 30, 0.001, r`$\tfrac12\cdot6\cdot10=30$.`),
      zahl(r`Pyramide mit Grundfläche $36$ und Höhe $5$. Volumen?`, 60, 0.001, r`$\tfrac13\cdot36\cdot5=60$.`),
      zahl(r`Rechtwinkliges Dreieck mit Katheten $5$ und $12$. Hypotenuse?`, 13, 0.001, r`$\sqrt{25+144}=13$.`),
      mc(r`$A(0\mid0\mid0)$, $B(4\mid0\mid0)$, $C(4\mid4\mid0)$. Welcher Punkt $D$ macht $ABCD$ zum Quadrat?`, [r`$(0\mid4\mid0)$`, r`$(4\mid0\mid4)$`, r`$(0\mid0\mid4)$`, r`$(8\mid4\mid0)$`], 0, r`$\overrightarrow{AB}=\overrightarrow{DC}=(4\mid0\mid0)$ liefert $D=C-\overrightarrow{AB}=(0\mid4\mid0)$.`),
      zahl(r`Volumen einer Kugel mit $r=3$? (zwei Nachkommastellen)`, 36 * Math.PI, 0.01, r`$\tfrac43\pi\cdot27=36\pi\approx 113{,}10$.`)
    ]),
    test("rv-test", [
      zahl(r`Abstand von $A(-1\mid 2\mid 0)$ und $B(1\mid 6\mid 4)$?`, 6, 0.001, r`$\sqrt{4+16+16}=6$.`),
      mc(r`$\overrightarrow{OA}$ ist …`, ["der Ortsvektor von $A$", "der Gegenvektor von $A$", "ein Einheitsvektor", "der Nullvektor"], 0, r`Ortsvektor: vom Ursprung $O$ zum Punkt $A$.`),
      zahl(r`$\vec a\cdot\vec b$ für $\vec a=` + v(2, -1, 3) + r`$, $\vec b=` + v(1, 4, 2) + r`$?`, 4, 0.001, r`$2-4+6=4$.`),
      zahl(r`Winkel zwischen $` + v(1, 2, 2) + r`$ und $` + v(2, -2, 1) + r`$ in Grad?`, 90, 0.01, r`Skalarprodukt $2-4+2=0$, also $90^\circ$.`),
      mc(r`Was ist das Ergebnis eines Skalarprodukts?`, ["eine Zahl", "ein Vektor", "ein Punkt", "eine Gerade"], 0, r`Daher der Name: ein Skalar, also eine Zahl.`),
      zahl(r`Betrag von $` + v(4, 0, -3) + r`$?`, 5, 0.001, r`$\sqrt{16+9}=5$.`),
      mc(r`Steht $` + v(1, 1, 0) + r`\times` + v(0, 1, 1) + r`$ senkrecht auf beiden Vektoren?`, ["Ja, immer", "Nur wenn die Vektoren orthogonal sind", "Nein", "Nur in der Ebene"], 0, r`Das Kreuzprodukt steht immer senkrecht auf beiden Ausgangsvektoren. Hier: $(1\mid-1\mid1)$.`),
      zahl(r`Kegel mit $r=3$ und $h=4$. Volumen? (zwei Nachkommastellen)`, 12 * Math.PI, 0.01, r`$\tfrac13\pi\cdot9\cdot4=12\pi\approx 37{,}70$.`)
    ])
  ]);

// ===================== Geraden und Lagebeziehungen (S. 134–171) =====================
const geraden = einheit("geraden", "Geraden und Lagebeziehungen", "geometrie",
  "Du stellst Geraden auf, prüfst Punkte, findest Spurpunkte, Lagebeziehungen, Winkel und Abstände.",
  "Merkteil S. 134–171",
  [
    input("gr-1", "Geradengleichungen", [
      karte("Parametergleichung",
        r`Ist $A$ ein Punkt der Geraden und $\vec u$ ein Vektor in ihrer Richtung, dann gilt die Gleichung unten. $\overrightarrow{OA}$ heißt Stützvektor, $\vec u$ Richtungsvektor, $r$ Parameter. Jedes $r$ liefert einen Punkt der Geraden. $r\in\mathbb R$ immer angeben!`,
        r`g:\ \vec x=\overrightarrow{OA}+r\cdot\vec u,\quad r\in\mathbb R`),
      karte("Zwei-Punkte-Gleichung",
        r`Durch $A$ und $B$: Stützvektor $\overrightarrow{OA}$, Richtungsvektor $\overrightarrow{AB}$.`,
        r`g:\ \vec x=` + v("a_1", "a_2", "a_3") + r`+r\cdot` + v("b_1-a_1", "b_2-a_2", "b_3-a_3"))
    ], [
      mc(r`Gerade durch $A(1\mid 2\mid 3)$ und $B(3\mid 2\mid 7)$. Ein Richtungsvektor ist …`, ["$" + v(2, 0, 4) + "$", "$" + v(4, 4, 10) + "$", "$" + v(1, 2, 3) + "$", "$" + v(3, 2, 7) + "$"], 0, r`$\overrightarrow{AB}=B-A=(2\mid0\mid4)$.`)
    ]),
    input("gr-2", "Strecke, Strahl und Punktprobe", [
      karte("Gerade, Strahl, Strecke",
        r`Gerade: ohne Anfang und Ende, $r\in\mathbb R$. Strahl: hat einen Anfangspunkt, $r\geq0$. Strecke $\overline{AB}$: Anfangs- und Endpunkt, mit $\vec x=\overrightarrow{OA}+r\cdot\overrightarrow{AB}$ und $r\in[0;1]$.`),
      karte("Teilungsverhältnis",
        r`$r=\tfrac12$ liefert den Mittelpunkt der Strecke. $r=\tfrac13$ den Punkt, der $\overline{AB}$ im Verhältnis $1:2$ teilt.`),
      karte("Punktprobe",
        r`Liegt $P$ auf $g$? Ortsvektor von $P$ mit der Geradengleichung gleichsetzen. Liefern alle drei Zeilen dasselbe $r$, liegt $P$ auf $g$. Sonst nicht.`,
        r`\overrightarrow{OP}=\overrightarrow{OA}+r\cdot\vec u`)
    ], [
      zahl(r`$g:\ \vec x=` + v(1, 0, 2) + r`+r\cdot` + v(2, 1, -1) + r`$. Für welches $r$ erhält man $P(5\mid 2\mid 0)$?`, 2, 0.001, r`$1+2r=5\Rightarrow r=2$. Probe: $0+2=2$ und $2-2=0$. Passt, $P$ liegt auf $g$.`)
    ]),
    uebung("gr-3", "Geraden üben", [
      mc(r`Welcher Punkt liegt auf $g:\ \vec x=` + v(1, 0, 2) + r`+r\cdot` + v(2, 1, -1) + r`$?`, [r`$(7\mid 3\mid -1)$`, r`$(7\mid 3\mid 1)$`, r`$(3\mid 2\mid 1)$`, r`$(2\mid 1\mid -1)$`], 0, r`$r=3$: $(1+6\mid 0+3\mid 2-3)=(7\mid3\mid-1)$.`),
      mc(r`Liegt $Q(3\mid 1\mid 2)$ auf derselben Geraden?`, ["Ja, mit $r=1$", "Nein, die Zeilen liefern verschiedene $r$", "Ja, mit $r=2$", "Ja, mit $r=0$"], 1, r`$1+2r=3\Rightarrow r=1$, aber dritte Zeile $2-r=2\Rightarrow r=0$. Widerspruch.`),
      mc(r`Für welche $r$ beschreibt $\vec x=\overrightarrow{OA}+r\cdot\overrightarrow{AB}$ die Strecke $\overline{AB}$?`, [r`$r\in[0;1]$`, r`$r\geq0$`, r`$r\in\mathbb R$`, r`$r\in[-1;1]$`], 0, r`$r=0$ ist $A$, $r=1$ ist $B$.`),
      mc(r`$A(0\mid0\mid0)$, $B(6\mid3\mid9)$. Welcher Punkt teilt $\overline{AB}$ im Verhältnis $1:2$ (von $A$ aus)?`, [r`$(2\mid1\mid3)$`, r`$(3\mid1{,}5\mid4{,}5)$`, r`$(4\mid2\mid6)$`, r`$(1\mid0{,}5\mid1{,}5)$`], 0, r`$r=\tfrac13$: $\tfrac13\cdot(6\mid3\mid9)=(2\mid1\mid3)$.`),
      mc(r`Was ist an $g:\ \vec x=` + v(1, 1, 1) + r`+r\cdot` + v(2, 0, 1) + r`$ falsch notiert, wenn „$r\in\mathbb R$“ fehlt?`, ["Man weiß nicht, ob Gerade, Strahl oder Strecke gemeint ist", "Nichts", "Der Richtungsvektor fehlt", "Der Stützvektor fehlt"], 0, r`Erst der Bereich von $r$ legt fest, ob es eine Gerade, ein Strahl oder eine Strecke ist.`),
      zahl(r`Die Strecke $\overline{AB}$ mit $A(1\mid2\mid3)$ und $B(5\mid2\mid6)$ hat welche Länge?`, 5, 0.001, r`$|\overrightarrow{AB}|=|(4\mid0\mid3)|=5$.`)
    ]),
    input("gr-4", "Spurpunkte und Koordinatenebenen", [
      karte("Spurpunkte",
        r`Spurpunkte sind die Schnittpunkte einer Geraden mit den Koordinatenebenen. Für $S_{xy}$ die $z$-Zeile null setzen, $r$ ausrechnen und einsetzen. Entsprechend $S_{xz}$ ($y=0$) und $S_{yz}$ ($x=0$).`),
      karte("Lage zu Koordinatenebenen",
        r`Eine Gerade kann zu einer Koordinatenebene parallel sein, ganz in ihr liegen oder sie in einem Spurpunkt schneiden.`),
      karte("Schnell erkennen",
        r`Eine $0$ im Richtungsvektor: parallel zur Koordinatenebene, in der diese Koordinate $0$ ist (z. B. $u_3=0$: parallel zur $xy$-Ebene). Zwei Nullen: parallel zur Achse, wo keine $0$ steht. Ist dieselbe Koordinate auch im Stützvektor $0$, liegt die Gerade sogar in der Ebene.`)
    ], [
      mc(r`Spurpunkt $S_{xy}$ von $g:\ \vec x=` + v(1, 2, 3) + r`+r\cdot` + v(1, 1, -1) + r`$?`, [r`$(4\mid 5\mid 0)$`, r`$(1\mid 2\mid 0)$`, r`$(0\mid 1\mid 4)$`, r`$(-2\mid -1\mid 0)$`], 0, r`$3-r=0\Rightarrow r=3$. $(1+3\mid 2+3\mid 0)$.`)
    ]),
    input("gr-5", "Lagebeziehungen von Geraden", [
      karte("Vier Möglichkeiten",
        r`Identisch: liegen genau aufeinander. Parallel: überall gleicher Abstand, kein gemeinsamer Punkt. Schneidend: genau ein Schnittpunkt. Windschief: weder parallel noch schneidend (nur im Raum möglich).`),
      karte("Vorgehen",
        r`1. Sind die Richtungsvektoren kollinear (Vielfache voneinander)? Ja: Punktprobe mit dem Stützpunkt der einen Geraden in der anderen. Liegt er drauf: identisch, sonst parallel. 2. Nicht kollinear: Gleichungen gleichsetzen und LGS lösen. Lösbar: Schnittpunkt. Nicht lösbar: windschief.`)
    ], [
      mc(r`Die Richtungsvektoren zweier Geraden sind nicht kollinear, das LGS hat keine Lösung. Die Geraden sind …`, ["windschief", "parallel", "identisch", "schneidend"], 0, r`Nicht parallel und kein gemeinsamer Punkt: windschief.`)
    ]),
    uebung("gr-6", "Spurpunkte und Lagebeziehungen üben", [
      mc(r`$g:\ \vec x=` + v(2, 1, 0) + r`+r\cdot` + v(1, 3, 0) + r`$. Wie liegt $g$ zur $xy$-Ebene?`, ["$g$ liegt in der $xy$-Ebene", "$g$ ist parallel zur $xy$-Ebene, liegt aber nicht darin", "$g$ schneidet die $xy$-Ebene", "$g$ ist parallel zur $z$-Achse"], 0, r`$u_3=0$ und auch die $z$-Koordinate des Stützvektors ist $0$: $g$ liegt in der $xy$-Ebene.`),
      mc(r`Eine Gerade hat den Richtungsvektor $` + v(0, 0, 1) + r`$. Sie ist …`, ["parallel zur $z$-Achse", "parallel zur $xy$-Ebene", "parallel zur $x$-Achse", "windschief zur $z$-Achse"], 0, r`Zwei Nullen: parallel zur Achse, wo keine $0$ steht.`),
      mc(r`$g:\ \vec x=` + v(1, 0, 0) + r`+r\cdot` + v(1, 1, 0) + r`$, $h:\ \vec x=` + v(0, 1, 0) + r`+s\cdot` + v(2, 2, 0) + r`$. Lage?`, ["parallel", "identisch", "schneidend", "windschief"], 0,
        r`Richtungsvektoren kollinear ($2\cdot$). Punktprobe $(0\mid1\mid0)$ in $g$: $1+r=0\Rightarrow r=-1$, aber $r=1$ aus der zweiten Zeile. Widerspruch, also parallel.`),
      zahl(r`$g:\ \vec x=r\cdot` + v(1, 1, 0) + r`$, $h:\ \vec x=` + v(2, 0, 0) + r`+s\cdot` + v(0, 1, 0) + r`$. Welche $y$-Koordinate hat der Schnittpunkt?`, 2, 0.001, r`$r=2$, $r=s$, $0=0$. Also $s=2$ und $S(2\mid2\mid0)$.`),
      mc(r`$g:\ \vec x=r\cdot` + v(1, 0, 0) + r`$, $h:\ \vec x=` + v(0, 1, 1) + r`+s\cdot` + v(0, 1, 0) + r`$. Lage?`, ["windschief", "schneidend", "parallel", "identisch"], 0, r`Nicht kollinear. Dritte Zeile: $0=1$, keine Lösung. Windschief.`),
      zahl(r`Spurpunkt $S_{yz}$ von $g:\ \vec x=` + v(4, 0, 2) + r`+r\cdot` + v(-2, 1, 1) + r`$. Welche $z$-Koordinate hat er?`, 4, 0.001, r`$4-2r=0\Rightarrow r=2$. $S_{yz}(0\mid2\mid4)$.`)
    ]),
    input("gr-7", "Schnittwinkel und Abstände", [
      karte("Schnittwinkel",
        r`Man nimmt die Richtungsvektoren $\vec a$ und $\vec b$. Der Betrag im Zähler sorgt dafür, dass der Winkel höchstens $90^\circ$ ist.`,
        r`\cos\gamma=\frac{|\vec a\cdot\vec b|}{|\vec a|\cdot|\vec b|}`),
      karte("Abstand Punkt und Gerade",
        r`Lotfußpunktverfahren für $A$ und $g:\ \vec x=\overrightarrow{OP}+t\,\vec v$: 1. Allgemeinen Geradenpunkt $X_t$ nehmen und $\vec v\cdot\overrightarrow{AX_t}=0$ nach $t$ lösen. 2. $t$ einsetzen: Lotfußpunkt $F$. 3. $d(A,g)=|\overrightarrow{AF}|$.`),
      karte("Abstand paralleler Geraden",
        r`Erst Parallelität zeigen. Dann einen Punkt $P$ auf $g$ nehmen und seinen Abstand zu $h$ mit dem Lotfußpunktverfahren berechnen. Den Abstand windschiefer Geraden brauchst du nicht.`)
    ], [
      zahl(r`Schnittwinkel zweier Geraden mit den Richtungsvektoren $` + v(1, 0, 0) + r`$ und $` + v(1, 1, 0) + r`$ in Grad?`, 45, 0.01, r`$\cos\gamma=\tfrac{1}{\sqrt2}$, $\gamma=45^\circ$.`)
    ]),
    uebung("gr-8", "Winkel und Abstände üben", [
      zahl(r`Abstand von $A(4\mid 2\mid 4)$ zu $g:\ \vec x=` + v(1, 0, 0) + r`+t\cdot` + v(0, 1, 0) + r`$?`, 5, 0.001,
        r`$X_t=(1\mid t\mid 0)$, $\overrightarrow{AX_t}=(-3\mid t-2\mid -4)$. Mal $(0\mid1\mid0)$: $t-2=0\Rightarrow t=2$. $F(1\mid2\mid0)$, $d=\sqrt{9+0+16}=5$.`),
      zahl(r`Abstand von $A(3\mid 4\mid 5)$ zu $g:\ \vec x=t\cdot` + v(1, 1, 0) + r`$? (zwei Nachkommastellen)`, Math.sqrt(25.5), 0.01,
        r`$\overrightarrow{AX_t}=(t-3\mid t-4\mid -5)$. Mal $(1\mid1\mid0)$: $2t-7=0\Rightarrow t=3{,}5$. $\overrightarrow{AF}=(0{,}5\mid-0{,}5\mid-5)$, $d=\sqrt{25{,}5}\approx 5{,}05$.`),
      zahl(r`Abstand der parallelen Geraden $g:\ \vec x=t\cdot` + v(1, 0, 0) + r`$ und $h:\ \vec x=` + v(0, 3, 4) + r`+s\cdot` + v(2, 0, 0) + r`$?`, 5, 0.001,
        r`Punkt $(0\mid3\mid4)$ von $h$. Lotfußpunkt auf $g$ ist $(0\mid0\mid0)$, Abstand $\sqrt{9+16}=5$.`),
      zahl(r`Schnittwinkel bei den Richtungsvektoren $` + v(1, 1, 0) + r`$ und $` + v(-1, 0, 0) + r`$ in Grad?`, 45, 0.01, r`$|\vec a\cdot\vec b|=|-1|=1$. $\cos\gamma=\tfrac{1}{\sqrt2}$, also $45^\circ$ (nicht $135^\circ$, dafür sorgt der Betrag).`),
      mc(r`Wozu dient der Lotfußpunkt?`, ["Er ist der Punkt auf $g$, der $A$ am nächsten liegt", "Er ist der Schnittpunkt mit der $xy$-Ebene", "Er ist der Stützpunkt", "Er halbiert die Gerade"], 0, r`Die Verbindung $\overrightarrow{AF}$ steht senkrecht auf $g$, also ist $|\overrightarrow{AF}|$ der kürzeste Abstand.`)
    ]),
    input("gr-9", "Geradenscharen", [
      karte("Parallele Geraden",
        r`Steht der zusätzliche Parameter im Stützvektor, haben alle Geraden der Schar denselben Richtungsvektor. Sie sind alle parallel.`,
        r`g_a:\ \vec x=` + v(1, "a", 0) + r`+r\cdot` + v(1, 0, 1)),
      karte("Geradenbüschel",
        r`Steht der Parameter im Richtungsvektor, haben alle Geraden denselben Stützpunkt (Trägerpunkt). Sie gehen alle durch diesen Punkt und liegen in einer Ebene (Trägerebene).`,
        r`g_k:\ \vec x=` + v(1, 1, 1) + r`+r\cdot` + v(1, "k", 0)),
      karte("Typische Fragen",
        r`Liegt ein Punkt auf einer Geraden der Schar? Welche Gerade der Schar schneidet $h$ oder ist parallel zu $h$? Welche Gerade hat eine besondere Eigenschaft? Wie verläuft die Schar im Raum?`)
    ], [
      zahl(r`Für welches $a$ liegt $P(3\mid 2\mid 2)$ auf $g_a:\ \vec x=` + v(1, "a", 0) + r`+r\cdot` + v(1, 0, 1) + r`$?`, 2, 0.001, r`$1+r=3\Rightarrow r=2$, $0+r=2$ passt. Zweite Zeile: $a=2$.`)
    ]),
    test("gr-test", [
      mc(r`Durch welchen Punkt gehen alle Geraden $g_k:\ \vec x=` + v(1, 1, 1) + r`+r\cdot` + v(1, "k", 0) + r`$?`, [r`$(1\mid1\mid1)$`, r`$(0\mid0\mid0)$`, r`$(1\mid k\mid 0)$`, "durch keinen gemeinsamen"], 0, r`Gemeinsamer Stützpunkt, Geradenbüschel.`),
      zahl(r`Für welches $k$ ist $g_k$ (Richtung $` + v(1, "k", 0) + r`$) parallel zu einer Geraden mit Richtung $` + v(2, 4, 0) + r`$?`, 2, 0.001, r`$(2\mid4\mid0)=2\cdot(1\mid2\mid0)$, also $k=2$.`),
      mc(r`Zwei Geraden haben kollineare Richtungsvektoren und einen gemeinsamen Punkt. Sie sind …`, ["identisch", "parallel", "windschief", "schneidend"], 0, r`Gleiche Richtung und ein gemeinsamer Punkt: Sie liegen aufeinander.`),
      zahl(r`Spurpunkt $S_{xz}$ von $g:\ \vec x=` + v(0, 4, 1) + r`+r\cdot` + v(1, -2, 3) + r`$. Welche $z$-Koordinate hat er?`, 7, 0.001, r`$4-2r=0\Rightarrow r=2$. $S_{xz}(2\mid0\mid7)$.`),
      zahl(r`Schnittwinkel bei den Richtungsvektoren $` + v(1, 2, 2) + r`$ und $` + v(0, 0, 1) + r`$ in Grad? (eine Nachkommastelle)`, Math.acos(2 / 3) * 180 / Math.PI, 0.1, r`$\cos\gamma=\tfrac{2}{3\cdot1}$, $\gamma\approx 48{,}2^\circ$.`),
      zahl(r`Abstand von $A(0\mid 0\mid 3)$ zu $g:\ \vec x=` + v(4, 0, 0) + r`+t\cdot` + v(0, 1, 0) + r`$?`, 5, 0.001, r`Lotfußpunkt $F(4\mid0\mid0)$, $\overrightarrow{AF}=(4\mid0\mid-3)$, $d=5$.`),
      mc(r`Welche Lagebeziehung gibt es in der Ebene nicht, im Raum aber schon?`, ["windschief", "parallel", "schneidend", "identisch"], 0, r`Zwei Geraden in einer Ebene sind nie windschief.`),
      mc(r`Bei $g_a:\ \vec x=` + v("a", 0, 1) + r`+r\cdot` + v(1, 1, 0) + r`$ steht der Parameter im Stützvektor. Die Schar besteht aus …`, ["parallelen Geraden", "einem Geradenbüschel", "windschiefen Geraden zu jeder anderen", "einer einzigen Geraden"], 0, r`Gleicher Richtungsvektor für alle $a$: parallel.`)
    ])
  ]);

// ===================== Lineare Abhängigkeit (S. 172–180, Formeldokument S. 6) =====================
const linAbh = einheit("lineare-abhaengigkeit", "Lineare Abhängigkeit", "geometrie",
  "Du erkennst kollineare und komplanare Vektoren und prüfst lineare Unabhängigkeit mit einem Gleichungssystem.",
  "Merkteil S. 172–180, Formeldokument S. 6",
  [
    input("la-1", "Linearkombination und Kollinearität", [
      karte("Linearkombination",
        r`Addiert man Vektoren und multipliziert sie mit Zahlen, entsteht ein neuer Vektor. Das nennt man Linearkombination.`,
        r`r\cdot\vec a+s\cdot\vec b+t\cdot\vec c`),
      karte("Kollineare Vektoren",
        r`Zwei Vektoren sind kollinear, wenn sie parallel sind: gleiche Richtung, aber nicht unbedingt gleiche Länge oder Orientierung. Prüfen: Gibt es ein $r$ mit $\vec a=r\cdot\vec b$? Kollineare Vektoren sind linear abhängig.`)
    ], [
      mc(r`Sind $` + v(2, 4, 6) + r`$ und $` + v(1, 2, 3) + r`$ kollinear?`, ["Ja", "Nein"], 0, r`$(2\mid4\mid6)=2\cdot(1\mid2\mid3)$.`)
    ]),
    input("la-2", "Komplanar und linear unabhängig", [
      karte("Komplanare Vektoren",
        r`Drei Vektoren sind komplanar, wenn ihre Pfeile in einer Ebene liegen. Dann lässt sich mindestens einer als Linearkombination der beiden anderen schreiben.`),
      karte("Definition",
        r`$\vec a$, $\vec b$, $\vec c$ sind linear abhängig, wenn es Zahlen $r$, $s$, $t$ gibt, die nicht alle null sind, mit $r\vec a+s\vec b+t\vec c=\vec 0$. Linear unabhängig sind sie, wenn nur $r=s=t=0$ diese Gleichung erfüllt (triviale Lösung).`,
        r`r\cdot\vec a+s\cdot\vec b+t\cdot\vec c=\vec 0`),
      karte("Rechenweg",
        r`Immer ein lineares Gleichungssystem aufstellen und lösen. Nur die triviale Lösung: linear unabhängig. Weitere Lösungen: linear abhängig. Im Raum sind höchstens drei Vektoren linear unabhängig.`)
    ], [
      mc(r`$\vec a=` + v(1, 0, 0) + r`$, $\vec b=` + v(0, 1, 0) + r`$, $\vec c=` + v(1, 1, 0) + r`$ sind …`, ["linear abhängig (komplanar)", "linear unabhängig", "kollinear", "orthogonal"], 0, r`$\vec c=\vec a+\vec b$, alle drei liegen in der $xy$-Ebene.`)
    ]),
    uebung("la-3", "Lineare Abhängigkeit üben", [
      mc(r`Sind $` + v(1, 2, 3) + r`$ und $` + v(2, 4, 5) + r`$ kollinear?`, ["Ja", "Nein"], 1, r`Aus den ersten Zeilen wäre $r=2$, aber $2\cdot3=6\neq5$.`),
      zahl(r`Für welches $t$ sind $` + v(2, "t", 6) + r`$ und $` + v(1, 3, 3) + r`$ kollinear?`, 6, 0.001, r`Faktor $2$ aus erster und dritter Zeile: $t=2\cdot3=6$.`),
      mc(r`Sind $` + v(1, 0, 0) + r`$, $` + v(0, 1, 0) + r`$, $` + v(0, 0, 1) + r`$ linear unabhängig?`, ["Ja", "Nein"], 0, r`$r(1\mid0\mid0)+s(0\mid1\mid0)+t(0\mid0\mid1)=(r\mid s\mid t)=\vec0$ nur für $r=s=t=0$.`),
      zahl(r`$\vec a=` + v(1, 1, 0) + r`$, $\vec b=` + v(3, 1, 2) + r`$. Welche dritte Koordinate hat $2\vec a+\vec b$?`, 2, 0.001, r`$2\cdot(1\mid1\mid0)+(3\mid1\mid2)=(5\mid3\mid2)$.`),
      zahl(r`Wie viele Vektoren im Raum können höchstens linear unabhängig sein?`, 3, 0.001, r`Der Raum ist dreidimensional. Vier Vektoren im Raum sind immer linear abhängig.`),
      mc(r`Das LGS $r\vec a+s\vec b+t\vec c=\vec0$ hat die Lösung $r=1$, $s=-2$, $t=1$. Dann sind die Vektoren …`, ["linear abhängig", "linear unabhängig", "orthogonal", "Einheitsvektoren"], 0, r`Es gibt eine nicht triviale Lösung, also linear abhängig. Zum Beispiel $\vec b=\tfrac12(\vec a+\vec c)$.`)
    ]),
    input("la-4", "Ausblick: Ebenen", [
      karte("Ebenen im Formeldokument",
        r`Parameterform: $\vec x=\vec a+\lambda\vec u+\mu\vec v$, mit zwei nicht kollinearen Spannvektoren $\vec u$, $\vec v$. Koordinatenform: $n_1x_1+n_2x_2+n_3x_3+k=0$. Normalenform: $\vec n\cdot(\vec x-\vec a)=0$, dabei steht $\vec n$ senkrecht auf der Ebene.`),
      karte("Verbindung zu dieser Einheit",
        r`Ein Geradenbüschel liegt in einer Ebene. Drei komplanare Vektoren liegen in einer Ebene. Das Kreuzprodukt der Spannvektoren liefert einen Normalenvektor: $\vec n=\vec u\times\vec v$.`)
    ], [
      mc(r`Welche Spannvektoren sind für eine Ebene ungeeignet?`, ["$" + v(1, 2, 3) + "$ und $" + v(2, 4, 6) + "$", "$" + v(1, 0, 0) + "$ und $" + v(0, 1, 0) + "$", "$" + v(1, 1, 0) + "$ und $" + v(0, 1, 1) + "$", "$" + v(1, 0, 1) + "$ und $" + v(0, 0, 1) + "$"], 0, r`Kollineare Vektoren spannen nur eine Gerade auf, keine Ebene.`)
    ]),
    test("la-test", [
      mc(r`Sind $` + v(-3, 6, 9) + r`$ und $` + v(1, -2, -3) + r`$ kollinear?`, ["Ja", "Nein"], 0, r`$(-3\mid6\mid9)=-3\cdot(1\mid-2\mid-3)$. Die Orientierung ist umgekehrt, das ändert nichts.`),
      mc(r`Drei Vektoren sind komplanar. Dann sind sie …`, ["linear abhängig", "linear unabhängig", "immer kollinear", "orthogonal"], 0, r`Einer lässt sich aus den anderen beiden kombinieren.`),
      zahl(r`Für welches $s$ gilt $` + v(4, 2, 0) + r`=2\cdot` + v(1, 1, 0) + r`+s\cdot` + v(1, 0, 0) + r`$?`, 2, 0.001, r`Erste Zeile: $4=2+s\Rightarrow s=2$. Zweite: $2=2$. Passt.`),
      mc(r`Wann sind drei Vektoren linear unabhängig?`, [r`wenn $r\vec a+s\vec b+t\vec c=\vec 0$ nur für $r=s=t=0$ gilt`, "wenn sie gleich lang sind", "wenn einer der Nullvektor ist", "wenn zwei kollinear sind"], 0, r`Nur die triviale Lösung.`),
      mc(r`Enthält eine Menge von Vektoren den Nullvektor, ist sie …`, ["immer linear abhängig", "immer linear unabhängig", "kollinear zu allen", "nicht definiert"], 0, r`$1\cdot\vec0+0\cdot\vec b+\dots=\vec0$ ist eine nicht triviale Lösung.`),
      zahl(r`Für welches $a$ liegen $` + v(1, 0, 1) + r`$, $` + v(0, 1, 1) + r`$ und $` + v(1, 1, "a") + r`$ in einer Ebene?`, 2, 0.001, r`$\vec c=\vec a+\vec b=(1\mid1\mid2)$, also $a=2$.`)
    ])
  ]);

module.exports = {
  id: "geometrie",
  titel: "Analytische Geometrie",
  einheiten: [raumVektoren, geraden, linAbh, ...require("./geometrie-q.js")]
};
