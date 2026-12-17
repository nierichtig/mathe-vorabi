// Aufgabenpool des Grundgerüsts. Mathe in $...$ wird mit KaTeX gesetzt.
// typ "mc": optionen + richtig (Index). typ "zahl": loesung + toleranz.
window.THEMEN = [
  {
    id: "efunktion",
    titel: "e-Funktion",
    kurz: "Ableiten, Gleichungen mit ln, Grenzwerte",
    formel: "f(x)=e^{x}",
    aufgaben: [
      {
        typ: "mc",
        frage: "Was ist die Ableitung von $f(x)=e^{2x}$?",
        optionen: ["$e^{2x}$", "$2e^{2x}$", "$2x\\,e^{2x-1}$", "$\\tfrac12 e^{2x}$"],
        richtig: 1,
        weg: "Kettenregel: äußere Ableitung $e^{2x}$, innere Ableitung $2$. Also $f'(x)=2e^{2x}$."
      },
      {
        typ: "zahl",
        frage: "Löse $e^{x}=5$. Gib $x$ auf zwei Nachkommastellen an.",
        loesung: Math.log(5),
        toleranz: 0.01,
        weg: "Beide Seiten logarithmieren: $x=\\ln 5\\approx 1{,}61$."
      },
      {
        typ: "mc",
        frage: "Was ist die Ableitung von $f(x)=x\\cdot e^{x}$?",
        optionen: ["$e^{x}$", "$x\\,e^{x}$", "$(x+1)\\,e^{x}$", "$(x-1)\\,e^{x}$"],
        richtig: 2,
        weg: "Produktregel: $f'(x)=1\\cdot e^{x}+x\\cdot e^{x}=(x+1)\\,e^{x}$."
      },
      {
        typ: "zahl",
        frage: "Berechne $f(0)$ für $f(x)=3e^{-0{,}5x}$.",
        loesung: 3,
        toleranz: 0.001,
        weg: "$e^{0}=1$, also $f(0)=3\\cdot 1=3$."
      },
      {
        typ: "mc",
        frage: "Wogegen strebt $e^{x}$ für $x\\to-\\infty$?",
        optionen: ["$-\\infty$", "$0$", "$1$", "$+\\infty$"],
        richtig: 1,
        weg: "Für sehr kleine $x$ wird $e^{x}=\\tfrac{1}{e^{-x}}$ beliebig klein, bleibt aber positiv. Grenzwert $0$, die $x$-Achse ist Asymptote."
      },
      {
        typ: "zahl",
        frage: "Berechne $\\displaystyle\\int_0^1 e^{x}\\,dx$ auf zwei Nachkommastellen.",
        loesung: Math.E - 1,
        toleranz: 0.01,
        weg: "Stammfunktion $F(x)=e^{x}$. $F(1)-F(0)=e-1\\approx 1{,}72$."
      }
    ]
  },
  {
    id: "kurvendiskussion",
    titel: "Kurvendiskussion",
    kurz: "Nullstellen, Extrema, Wendepunkte, Symmetrie",
    formel: "f'(x_0)=0",
    aufgaben: [
      {
        typ: "mc",
        frage: "An welchen Stellen hat $f(x)=x^{3}-3x$ Extremstellen?",
        optionen: ["$x=0$", "$x=\\pm 1$", "$x=\\pm\\sqrt3$", "$x=3$"],
        richtig: 1,
        weg: "$f'(x)=3x^{2}-3=0\\Rightarrow x^{2}=1\\Rightarrow x=\\pm1$. Wegen $f''(x)=6x\\neq0$ dort sind beides Extremstellen."
      },
      {
        typ: "zahl",
        frage: "Bei welchem $x$ liegt der Tiefpunkt von $f(x)=x^{2}-4x+1$?",
        loesung: 2,
        toleranz: 0.001,
        weg: "$f'(x)=2x-4=0\\Rightarrow x=2$. $f''(x)=2>0$, also Tiefpunkt."
      },
      {
        typ: "mc",
        frage: "Wo hat $f(x)=x^{3}-6x^{2}$ seine Wendestelle?",
        optionen: ["$x=0$", "$x=2$", "$x=4$", "$x=6$"],
        richtig: 1,
        weg: "$f''(x)=6x-12=0\\Rightarrow x=2$, und $f'''(x)=6\\neq0$."
      },
      {
        typ: "mc",
        frage: "Welche Bedingung reicht für einen Hochpunkt bei $x_0$?",
        optionen: [
          "$f(x_0)=0$ und $f'(x_0)>0$",
          "$f'(x_0)=0$ und $f''(x_0)<0$",
          "$f'(x_0)=0$ und $f''(x_0)>0$",
          "$f''(x_0)=0$"
        ],
        richtig: 1,
        weg: "Notwendig ist $f'(x_0)=0$. Ist zusätzlich $f''(x_0)<0$, ist der Graph dort rechtsgekrümmt: ein Hochpunkt."
      },
      {
        typ: "zahl",
        frage: "Wie heißt die positive Nullstelle von $f(x)=x^{2}-9$?",
        loesung: 3,
        toleranz: 0.001,
        weg: "$x^{2}=9\\Rightarrow x=\\pm3$. Positiv ist $x=3$."
      },
      {
        typ: "mc",
        frage: "Welche Symmetrie hat $f(x)=x^{4}-2x^{2}$?",
        optionen: [
          "Achsensymmetrisch zur $y$-Achse",
          "Punktsymmetrisch zum Ursprung",
          "Beides",
          "Keine"
        ],
        richtig: 0,
        weg: "Nur gerade Exponenten, also $f(-x)=f(x)$: achsensymmetrisch zur $y$-Achse."
      }
    ]
  },
  {
    id: "geometrie",
    titel: "Geraden, Ebenen, Vektoren",
    kurz: "Längen, Skalarprodukt, Lage, Abstände",
    formel: "\\vec a\\cdot\\vec b",
    aufgaben: [
      {
        typ: "zahl",
        frage: "Wie lang ist der Vektor $\\vec v=\\begin{pmatrix}2\\\\3\\\\6\\end{pmatrix}$?",
        loesung: 7,
        toleranz: 0.001,
        weg: "$|\\vec v|=\\sqrt{2^{2}+3^{2}+6^{2}}=\\sqrt{49}=7$."
      },
      {
        typ: "zahl",
        frage: "Berechne $\\begin{pmatrix}1\\\\2\\\\3\\end{pmatrix}\\cdot\\begin{pmatrix}4\\\\-1\\\\2\\end{pmatrix}$.",
        loesung: 8,
        toleranz: 0.001,
        weg: "$1\\cdot4+2\\cdot(-1)+3\\cdot2=4-2+6=8$."
      },
      {
        typ: "mc",
        frage: "Wie liegen $g:\\ \\vec x=\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}+t\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$ und $h:\\ \\vec x=\\begin{pmatrix}0\\\\0\\\\1\\end{pmatrix}+s\\begin{pmatrix}2\\\\2\\\\0\\end{pmatrix}$ zueinander?",
        optionen: ["Identisch", "Echt parallel", "Schneiden sich", "Windschief"],
        richtig: 1,
        weg: "Die Richtungsvektoren sind Vielfache. Der Aufpunkt $(0|0|1)$ von $h$ liegt nicht auf $g$ (die $z$-Koordinate von $g$ ist immer $0$). Also echt parallel."
      },
      {
        typ: "mc",
        frage: "Welcher Vektor ist ein Normalenvektor der Ebene $E:\\ 2x-y+3z=5$?",
        optionen: [
          "$\\begin{pmatrix}2\\\\-1\\\\3\\end{pmatrix}$",
          "$\\begin{pmatrix}2\\\\1\\\\3\\end{pmatrix}$",
          "$\\begin{pmatrix}5\\\\0\\\\0\\end{pmatrix}$",
          "$\\begin{pmatrix}1\\\\2\\\\0\\end{pmatrix}$"
        ],
        richtig: 0,
        weg: "In der Koordinatenform $ax+by+cz=d$ sind die Koeffizienten der Normalenvektor: $(2|-1|3)$."
      },
      {
        typ: "zahl",
        frage: "Wie groß ist der Abstand von $P(1|2|2)$ zur Ebene $E:\\ 2x+y-2z=4$? Zwei Nachkommastellen.",
        loesung: 4 / 3,
        toleranz: 0.01,
        weg: "Hessesche Normalform: $d=\\frac{|2\\cdot1+2-2\\cdot2-4|}{\\sqrt{4+1+4}}=\\frac{4}{3}\\approx1{,}33$."
      },
      {
        typ: "mc",
        frage: "Wann stehen zwei Vektoren $\\vec a,\\vec b\\neq\\vec 0$ senkrecht aufeinander?",
        optionen: [
          "Wenn $\\vec a\\cdot\\vec b=0$",
          "Wenn $|\\vec a|=|\\vec b|$",
          "Wenn $\\vec a=k\\cdot\\vec b$",
          "Wenn $\\vec a\\cdot\\vec b=1$"
        ],
        richtig: 0,
        weg: "$\\vec a\\cdot\\vec b=|\\vec a|\\,|\\vec b|\\cos\\varphi$ ist genau dann $0$, wenn $\\varphi=90^\\circ$."
      }
    ]
  },
  {
    id: "stochastik",
    titel: "Normal- und Binomialverteilung",
    kurz: "Bernoulli, Erwartungswert, Sigma-Regeln",
    formel: "\\binom{n}{k}p^{k}(1-p)^{n-k}",
    aufgaben: [
      {
        typ: "zahl",
        frage: "$X$ ist $B(10;\\,0{,}5)$-verteilt. Berechne $P(X=5)$ auf drei Nachkommastellen.",
        loesung: 252 / 1024,
        toleranz: 0.001,
        weg: "$P(X=5)=\\binom{10}{5}\\cdot0{,}5^{10}=\\frac{252}{1024}\\approx0{,}246$."
      },
      {
        typ: "zahl",
        frage: "Wie groß ist der Erwartungswert von $X\\sim B(20;\\,0{,}3)$?",
        loesung: 6,
        toleranz: 0.001,
        weg: "$\\mu=n\\cdot p=20\\cdot0{,}3=6$."
      },
      {
        typ: "zahl",
        frage: "Wie groß ist die Standardabweichung von $X\\sim B(100;\\,0{,}5)$?",
        loesung: 5,
        toleranz: 0.001,
        weg: "$\\sigma=\\sqrt{n\\,p\\,(1-p)}=\\sqrt{100\\cdot0{,}5\\cdot0{,}5}=\\sqrt{25}=5$."
      },
      {
        typ: "mc",
        frage: "Wie viel Prozent liegen bei einer Normalverteilung etwa in $[\\mu-\\sigma;\\,\\mu+\\sigma]$?",
        optionen: ["$50\\,\\%$", "$68{,}3\\,\\%$", "$95{,}4\\,\\%$", "$99{,}7\\,\\%$"],
        richtig: 1,
        weg: "Sigma-Regeln: $1\\sigma\\approx68{,}3\\,\\%$, $2\\sigma\\approx95{,}4\\,\\%$, $3\\sigma\\approx99{,}7\\,\\%$."
      },
      {
        typ: "mc",
        frage: "Was gehört nicht zu einer Bernoulli-Kette?",
        optionen: [
          "Jede Stufe hat genau zwei Ergebnisse",
          "Die Trefferwahrscheinlichkeit bleibt gleich",
          "Die Stufen sind unabhängig",
          "Die Trefferwahrscheinlichkeit ist $0{,}5$"
        ],
        richtig: 3,
        weg: "$p$ darf jeden Wert zwischen $0$ und $1$ haben. Es muss nur auf jeder Stufe gleich sein."
      },
      {
        typ: "zahl",
        frage: "$X$ ist normalverteilt mit $\\mu=100$ und $\\sigma=15$. Welchen $z$-Wert hat $x=130$?",
        loesung: 2,
        toleranz: 0.001,
        weg: "$z=\\frac{x-\\mu}{\\sigma}=\\frac{130-100}{15}=2$."
      }
    ]
  }
];
