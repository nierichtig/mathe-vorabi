// Erzeugt von werkzeuge/bauen.js aus werkzeuge/inhalte/*.js. Nicht von Hand bearbeiten.
// Inhalte: Merkteil Mathe Klasse 11 und 13, Lehrplan Thüringen 11/12. Mathe in $...$ (inline), karte.formel = Display-LaTeX.
window.LERNPFAD = [
 {
  "id": "analysis",
  "titel": "Analysis",
  "einheiten": [
   {
    "id": "funktionsklassen",
    "titel": "Funktionsklassen",
    "thema": "efunktion",
    "ziel": "Du erkennst ganzrationale Funktionen, die e-Funktion und den Logarithmus und weißt, was eine Umkehrfunktion ist.",
    "quelle": "Merkteil S. 10–11",
    "lektionen": [
     {
      "id": "fk-1",
      "titel": "Ganzrationale Funktionen",
      "typ": "input",
      "karten": [
       {
        "titel": "Definition",
        "text": "Eine Funktion $f$ heißt ganzrational, wenn ihre Gleichung so aussieht:",
        "formel": "f(x)=a_nx^n+a_{n-1}x^{n-1}+\\dots+a_1x+a_0"
       },
       {
        "titel": "Grad und Koeffizienten",
        "text": "Der höchste Exponent $n$ mit $a_n\\neq 0$ heißt Grad von $f$. Die Zahlen $a_0$ bis $a_n$ sind die Koeffizienten. $a_0$ ist der Wert an der Stelle $0$, also der $y$-Achsenabschnitt."
       },
       {
        "titel": "Beispiel",
        "text": "$f(x)=x^3-2x^2-4x+5$: Die höchste Potenz von $x$ ist $3$, also hat $f$ den Grad $3$. Koeffizienten: $a_3=1$, $a_2=-2$, $a_1=-4$, $a_0=5$."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Welchen Grad hat $f(x)=4x^2-x^5+3$?",
        "optionen": [
         "$2$",
         "$3$",
         "$4$",
         "$5$"
        ],
        "richtig": 3,
        "weg": "Entscheidend ist der höchste Exponent, nicht die Reihenfolge der Summanden. $-x^5$ hat den Exponenten $5$, also Grad $5$."
       },
       {
        "typ": "zahl",
        "frage": "Wie groß ist der Koeffizient $a_1$ bei $f(x)=2x^3-7x+1$?",
        "loesung": -7,
        "toleranz": 0.001,
        "weg": "$a_1$ gehört zu $x^1$. Der Summand ist $-7x$, also $a_1=-7$."
       }
      ]
     },
     {
      "id": "fk-2",
      "titel": "e-Funktion und Logarithmus",
      "typ": "input",
      "karten": [
       {
        "titel": "Die e-Funktion",
        "text": "Die Exponentialfunktion mit der Basis $e$ heißt e-Funktion oder natürliche Exponentialfunktion. $e$ ist die Eulersche Zahl. Wie $\\pi$ ist sie irrational, hat also unendlich viele Nachkommastellen: $e\\approx 2{,}718$.",
        "formel": "f(x)=e^{x}"
       },
       {
        "titel": "Logarithmus",
        "text": "$\\log_a(x)$ ist der Exponent, mit dem man die Basis $a$ potenzieren muss, um $x$ zu erhalten. Beispiel: $\\log_2(8)=3$, weil $2^3=8$. Die Logarithmusfunktion $f(x)=\\log_a(x)$ ist nur für $x>0$ definiert, und es muss $a>0$ und $a\\neq 1$ gelten.",
        "formel": "\\log_a(x)=y \\iff a^{y}=x"
       },
       {
        "titel": "Umkehrfunktion",
        "text": "Normale Zuordnung $f$: Einem $x$-Wert wird ein $y$-Wert zugeordnet. Umkehrfunktion $f^{-1}$: Dem $y$-Wert wird wieder der $x$-Wert zugeordnet. Den Graphen von $f^{-1}$ bekommt man durch Spiegeln an der Geraden $y=x$ (Winkelhalbierende des I. Quadranten)."
       },
       {
        "titel": "Der natürliche Logarithmus",
        "text": "$y=\\log_a(x)$ ist die Umkehrfunktion von $y=a^x$. Die Umkehrfunktion der e-Funktion hat die Basis $e$ und heißt natürliche Logarithmusfunktion. Man schreibt statt $\\log_e(x)$ kurz $\\ln(x)$.",
        "formel": "e^{\\ln x}=x \\qquad \\ln\\left(e^{x}\\right)=x"
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Was ist $\\log_3(81)$?",
        "optionen": [
         "$3$",
         "$4$",
         "$9$",
         "$27$"
        ],
        "richtig": 1,
        "weg": "Gesucht ist der Exponent: $3^4=81$, also $\\log_3(81)=4$."
       },
       {
        "typ": "mc",
        "frage": "Wie entsteht der Graph von $y=\\ln(x)$ aus dem Graphen von $y=e^{x}$?",
        "optionen": [
         "Spiegeln an der $x$-Achse",
         "Spiegeln an der $y$-Achse",
         "Spiegeln an der Geraden $y=x$",
         "Verschieben um $1$ nach rechts"
        ],
        "richtig": 2,
        "weg": "$\\ln$ ist die Umkehrfunktion von $e^x$. Den Graphen einer Umkehrfunktion erhält man durch Spiegeln an der Winkelhalbierenden $y=x$."
       }
      ]
     },
     {
      "id": "fk-3",
      "titel": "Funktionen üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Löse $e^{x}=10$. Gib $x$ auf zwei Nachkommastellen an.",
        "loesung": 2.302585092994046,
        "toleranz": 0.01,
        "weg": "Auf beiden Seiten $\\ln$ anwenden: $x=\\ln 10\\approx 2{,}30$."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $\\log_2(32)$.",
        "loesung": 5,
        "toleranz": 0.001,
        "weg": "$2^5=32$, also $\\log_2(32)=5$."
       },
       {
        "typ": "mc",
        "frage": "Für welche $x$ ist $f(x)=\\ln(x)$ definiert?",
        "optionen": [
         "für alle $x\\in\\mathbb{R}$",
         "für $x\\geq 0$",
         "für $x>0$",
         "für $x\\neq 0$"
        ],
        "richtig": 2,
        "weg": "Der Logarithmus ist nur für positive Zahlen definiert, denn $e^{y}$ ist immer positiv. Also $x>0$."
       },
       {
        "typ": "mc",
        "frage": "Welche Funktion ist ganzrational?",
        "optionen": [
         "$f(x)=2^x+1$",
         "$f(x)=\\tfrac{1}{x}+x$",
         "$f(x)=3x^4-x+\\sqrt2$",
         "$f(x)=\\sqrt{x}+x^2$"
        ],
        "richtig": 2,
        "weg": "Ganzrational heißt: nur Potenzen von $x$ mit natürlichen Exponenten. $\\sqrt2$ ist nur eine Zahl (Koeffizient), das ist erlaubt. $2^x$, $\\tfrac1x$ und $\\sqrt x$ sind keine solchen Potenzen."
       },
       {
        "typ": "zahl",
        "frage": "Löse $\\ln(x)=2$. Gib $x$ auf zwei Nachkommastellen an.",
        "loesung": 7.38905609893065,
        "toleranz": 0.01,
        "weg": "Umkehrfunktion anwenden: $x=e^{2}\\approx 7{,}39$."
       },
       {
        "typ": "mc",
        "frage": "Die Funktion $f(x)=2x+4$ hat die Umkehrfunktion …",
        "optionen": [
         "$f^{-1}(x)=\\tfrac12x-2$",
         "$f^{-1}(x)=\\tfrac12x+4$",
         "$f^{-1}(x)=-2x-4$",
         "$f^{-1}(x)=2x-4$"
        ],
        "richtig": 0,
        "weg": "$y=2x+4$ nach $x$ auflösen: $x=\\tfrac{y-4}{2}=\\tfrac12y-2$. Variablen tauschen: $f^{-1}(x)=\\tfrac12x-2$."
       }
      ]
     },
     {
      "id": "fk-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Welchen Grad hat $f(x)=(x^2+1)\\cdot x$?",
        "optionen": [
         "$1$",
         "$2$",
         "$3$",
         "$4$"
        ],
        "richtig": 2,
        "weg": "Ausmultiplizieren: $f(x)=x^3+x$. Höchster Exponent $3$."
       },
       {
        "typ": "zahl",
        "frage": "Welchen $y$-Achsenabschnitt hat $f(x)=-x^4+3x^2-6$?",
        "loesung": -6,
        "toleranz": 0.001,
        "weg": "$f(0)=a_0=-6$."
       },
       {
        "typ": "zahl",
        "frage": "Löse $e^{2x}=5$. Gib $x$ auf zwei Nachkommastellen an.",
        "loesung": 0.8047189562170501,
        "toleranz": 0.01,
        "weg": "$2x=\\ln 5$, also $x=\\tfrac{\\ln 5}{2}\\approx 0{,}80$."
       },
       {
        "typ": "mc",
        "frage": "Was ist $\\ln(1)$?",
        "optionen": [
         "$0$",
         "$1$",
         "$e$",
         "nicht definiert"
        ],
        "richtig": 0,
        "weg": "$e^{0}=1$, also $\\ln(1)=0$."
       },
       {
        "typ": "mc",
        "frage": "Welche Aussage über $e$ stimmt?",
        "optionen": [
         "$e$ ist ein Bruch",
         "$e\\approx 2{,}718$ und irrational",
         "$e=2{,}7$ genau",
         "$e\\approx 3{,}14$"
        ],
        "richtig": 1,
        "weg": "$e$ ist wie $\\pi$ irrational, hat also unendlich viele Nachkommastellen ohne Periode. $e\\approx 2{,}718$."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $\\log_{10}(0{,}01)$.",
        "loesung": -2,
        "toleranz": 0.001,
        "weg": "$10^{-2}=0{,}01$, also $\\log_{10}(0{,}01)=-2$."
       },
       {
        "typ": "mc",
        "frage": "Welcher Punkt liegt sicher auf dem Graphen von $y=\\log_a(x)$ (für jede erlaubte Basis $a$)?",
        "optionen": [
         "$(0\\mid 1)$",
         "$(1\\mid 0)$",
         "$(1\\mid 1)$",
         "$(a\\mid 0)$"
        ],
        "richtig": 1,
        "weg": "$a^0=1$ für jede Basis, also $\\log_a(1)=0$. Der Punkt $(1\\mid 0)$ liegt immer auf dem Graphen. Er ist das Spiegelbild von $(0\\mid 1)$ auf $y=a^x$."
       }
      ]
     }
    ]
   },
   {
    "id": "kurvenscharen",
    "titel": "Parameter und Kurvenscharen",
    "thema": "kurvendiskussion",
    "ziel": "Du rechnest mit Funktionsscharen und bestimmst Fixpunkte und Ortskurven.",
    "quelle": "Merkteil S. 12–15",
    "lektionen": [
     {
      "id": "ks-1",
      "titel": "Funktionsscharen",
      "typ": "input",
      "karten": [
       {
        "titel": "Parameter in der Oberstufe",
        "text": "In schwierigeren Aufgaben steht für manche Werte keine Zahl, sondern ein Buchstabe. Man löst dann allgemein, und das Ergebnis hängt vom Parameter ab. Oft braucht man eine Fallunterscheidung."
       },
       {
        "titel": "Was ist eine Kurvenschar?",
        "text": "Eine Funktionsschar hängt von einem zusätzlichen Parameter ab. Man erkennt sie am tiefgestellten Buchstaben, z. B. $f_t(x)$. Der Parameter verschiebt oder streckt den Graphen. Das Argument bleibt $x$. Mit dem Parameter rechnet man wie mit einer Zahl.",
        "formel": "f_t(x)=x^2-t\\,x"
       },
       {
        "titel": "Fixpunkt",
        "text": "Ein Fixpunkt liegt auf allen Graphen der Schar, egal welchen Parameter man einsetzt. Rechnung: $f_{t_1}(x)=f_{t_2}(x)$ für $t_1\\neq t_2$ setzen, oder prüfen, für welches $x$ der Parameter herausfällt."
       },
       {
        "titel": "Ortskurve",
        "text": "Die Ortskurve ist die Kurve, auf der sich ein besonderer Punkt (z. B. der Scheitelpunkt) bewegt, wenn sich der Parameter ändert. Vorgehen: 1. Punkt in Abhängigkeit vom Parameter bestimmen. 2. $x=\\dots$ und $y=\\dots$ aufschreiben. 3. Eine Gleichung nach dem Parameter auflösen. 4. In die andere einsetzen."
       },
       {
        "titel": "Beispiel Ortskurve",
        "text": "$f_k(x)=(x-k)^2+2k$ hat den Scheitelpunkt $S(k\\mid 2k)$. Also $x=k$ und $y=2k$. Aus $x=k$ folgt $y=2x$. Alle Scheitelpunkte liegen auf der Geraden $y=2x$."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Berechne $f_t(2)$ für $f_t(x)=x^2-t\\,x$ und $t=3$.",
        "loesung": -2,
        "toleranz": 0.001,
        "weg": "$f_3(2)=2^2-3\\cdot 2=4-6=-2$."
       }
      ]
     },
     {
      "id": "ks-2",
      "titel": "Scharen üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Welcher Punkt liegt auf allen Graphen von $f_t(x)=t\\,x^2+1$?",
        "optionen": [
         "$(0\\mid 0)$",
         "$(0\\mid 1)$",
         "$(1\\mid 1)$",
         "$(1\\mid t)$"
        ],
        "richtig": 1,
        "weg": "Für $x=0$ ist $f_t(0)=t\\cdot 0+1=1$, unabhängig von $t$. Fixpunkt $(0\\mid 1)$."
       },
       {
        "typ": "mc",
        "frage": "Die Scheitelpunkte von $f_a(x)=(x-a)^2+a^2$ liegen auf der Ortskurve …",
        "optionen": [
         "$y=x$",
         "$y=x^2$",
         "$y=2x$",
         "$y=-x^2$"
        ],
        "richtig": 1,
        "weg": "Scheitel $S(a\\mid a^2)$. $x=a$ einsetzen in $y=a^2$: $y=x^2$."
       },
       {
        "typ": "zahl",
        "frage": "Für welchen Wert von $t$ geht der Graph von $f_t(x)=x^2+t\\,x$ durch den Punkt $P(2\\mid 10)$?",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "$f_t(2)=4+2t=10\\Rightarrow 2t=6\\Rightarrow t=3$."
       },
       {
        "typ": "mc",
        "frage": "Was ist bei $f_t(x)$ das Argument der Funktion?",
        "optionen": [
         "$t$",
         "$x$",
         "$f$",
         "$t$ und $x$"
        ],
        "richtig": 1,
        "weg": "Der Parameter $t$ wählt eine Funktion der Schar aus. Eingesetzt wird weiterhin $x$."
       },
       {
        "typ": "zahl",
        "frage": "$f_k(x)=-x^2+2kx$ hat seinen Hochpunkt bei $x=k$. Für welches $k$ liegt der Hochpunkt bei $y=9$ (mit $k>0$)?",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "$f_k(k)=-k^2+2k^2=k^2=9\\Rightarrow k=3$ (wegen $k>0$)."
       },
       {
        "typ": "mc",
        "frage": "Die Ortskurve der Tiefpunkte $T(t\\mid -t+1)$ lautet …",
        "optionen": [
         "$y=x+1$",
         "$y=-x+1$",
         "$y=-x-1$",
         "$y=1$"
        ],
        "richtig": 1,
        "weg": "$x=t$, also $y=-x+1$."
       }
      ]
     },
     {
      "id": "ks-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Berechne $f_a(1)$ für $f_a(x)=a\\,x^3-2x$ mit $a=5$.",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "$f_5(1)=5-2=3$."
       },
       {
        "typ": "mc",
        "frage": "Welcher Punkt ist Fixpunkt von $f_t(x)=t(x-2)+4$?",
        "optionen": [
         "$(0\\mid 4)$",
         "$(2\\mid 0)$",
         "$(2\\mid 4)$",
         "$(4\\mid 2)$"
        ],
        "richtig": 2,
        "weg": "Für $x=2$ fällt der Parameter weg: $f_t(2)=t\\cdot 0+4=4$. Fixpunkt $(2\\mid 4)$."
       },
       {
        "typ": "mc",
        "frage": "Scheitelpunkte $S(2k\\mid k)$. Ortskurve?",
        "optionen": [
         "$y=2x$",
         "$y=\\tfrac12x$",
         "$y=x+2$",
         "$y=x^2$"
        ],
        "richtig": 1,
        "weg": "$x=2k\\Rightarrow k=\\tfrac{x}{2}$. Einsetzen: $y=\\tfrac12x$."
       },
       {
        "typ": "zahl",
        "frage": "Für welches $t$ hat $f_t(x)=x^2-t$ die Nullstelle $x=4$?",
        "loesung": 16,
        "toleranz": 0.001,
        "weg": "$16-t=0\\Rightarrow t=16$."
       },
       {
        "typ": "mc",
        "frage": "Wie ändert sich der Graph von $f_t(x)=x^2+t$, wenn $t$ größer wird?",
        "optionen": [
         "Er wird gestreckt",
         "Er wird nach oben verschoben",
         "Er wird nach rechts verschoben",
         "Er wird gespiegelt"
        ],
        "richtig": 1,
        "weg": "$t$ wird zu jedem Funktionswert addiert, der Graph wandert um $t$ nach oben."
       },
       {
        "typ": "zahl",
        "frage": "$f_k(x)=x^2-2kx$ hat den Tiefpunkt $T(k\\mid -k^2)$. Welchen $y$-Wert hat der Tiefpunkt für $k=-3$?",
        "loesung": -9,
        "toleranz": 0.001,
        "weg": "$y=-k^2=-(-3)^2=-9$."
       }
      ]
     }
    ]
   },
   {
    "id": "grenzwerte",
    "titel": "Grenzwerte und Stetigkeit",
    "thema": "kurvendiskussion",
    "ziel": "Du bestimmst das Verhalten im Unendlichen, Grenzwerte an Stellen und prüfst Stetigkeit.",
    "quelle": "Merkteil S. 16–25, Formeldokument S. 6",
    "lektionen": [
     {
      "id": "gw-1",
      "titel": "Verhalten im Unendlichen",
      "typ": "input",
      "karten": [
       {
        "titel": "Die Frage",
        "text": "Was passiert mit den $y$-Werten, wenn man immer weiter nach rechts ($x\\to+\\infty$) oder links ($x\\to-\\infty$) geht? Drei Möglichkeiten: $y\\to\\infty$, $y\\to-\\infty$, oder der Graph nähert sich einem Wert an, ohne ihn zu erreichen."
       },
       {
        "titel": "Typische Funktionen",
        "text": "Für $x\\to\\infty$: $\\tfrac{1}{x^n}\\to 0$, $x^n\\to\\infty$, $-x^n\\to-\\infty$, $\\sin x$ hat keinen Grenzwert."
       },
       {
        "titel": "Der Boss bestimmt",
        "text": "Das $x$ mit dem meisten Einfluss bestimmt den Grenzwert. Rangfolge: 1. $x$ im Exponenten ($e^x$), 2. höchste Potenz ($x^3$ vor $x^2$), 3. $x$ ohne Exponent, 4. $x$ in der Wurzel."
       },
       {
        "titel": "Schreibweise mit Limes",
        "text": "„Der Grenzwert von $x^2$ ist unendlich, wenn $x$ gegen plus oder minus unendlich geht.“",
        "formel": "\\lim_{x\\to\\infty}x^2=\\infty \\qquad \\lim_{x\\to-\\infty}x^2=\\infty"
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Bestimme $\\lim\\limits_{x\\to-\\infty}\\left(-2x^3+x^2\\right)$.",
        "optionen": [
         "$-\\infty$",
         "$0$",
         "$+\\infty$",
         "$-2$"
        ],
        "richtig": 2,
        "weg": "Der Boss ist $-2x^3$. Für $x\\to-\\infty$ ist $x^3\\to-\\infty$, mal $-2$ ergibt $+\\infty$."
       }
      ]
     },
     {
      "id": "gw-2",
      "titel": "Verhalten im Unendlichen üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$\\lim\\limits_{x\\to\\infty}\\dfrac{3}{x^2}=\\;?$",
        "optionen": [
         "$0$",
         "$3$",
         "$\\infty$",
         "existiert nicht"
        ],
        "richtig": 0,
        "weg": "Der Nenner wird beliebig groß, der Bruch geht gegen $0$."
       },
       {
        "typ": "mc",
        "frage": "$\\lim\\limits_{x\\to\\infty}\\left(x^2-e^{x}\\right)=\\;?$",
        "optionen": [
         "$+\\infty$",
         "$-\\infty$",
         "$0$",
         "$1$"
        ],
        "richtig": 1,
        "weg": "$e^{x}$ ist der Boss (x im Exponenten) und wächst schneller als jede Potenz. Wegen des Minus: $-\\infty$."
       },
       {
        "typ": "mc",
        "frage": "Welches Verhalten hat $f(x)=\\sin(x)$ für $x\\to\\infty$?",
        "optionen": [
         "geht gegen $0$",
         "geht gegen $1$",
         "kein Grenzwert",
         "geht gegen $\\infty$"
        ],
        "richtig": 2,
        "weg": "$\\sin x$ schwankt immer zwischen $-1$ und $1$ und nähert sich keinem festen Wert an."
       },
       {
        "typ": "zahl",
        "frage": "Gegen welchen Wert geht $f(x)=4+\\dfrac{1}{x}$ für $x\\to\\infty$?",
        "loesung": 4,
        "toleranz": 0.001,
        "weg": "$\\tfrac1x\\to 0$, also $f(x)\\to 4$. Die Gerade $y=4$ ist waagerechte Asymptote."
       },
       {
        "typ": "mc",
        "frage": "$\\lim\\limits_{x\\to-\\infty}e^{x}=\\;?$",
        "optionen": [
         "$-\\infty$",
         "$0$",
         "$1$",
         "$\\infty$"
        ],
        "richtig": 1,
        "weg": "$e^{x}=\\tfrac{1}{e^{-x}}$, und $e^{-x}\\to\\infty$. Also $e^{x}\\to 0$."
       },
       {
        "typ": "mc",
        "frage": "$\\lim\\limits_{x\\to\\infty}\\left(-x^4+100x^3\\right)=\\;?$",
        "optionen": [
         "$+\\infty$",
         "$-\\infty$",
         "$100$",
         "$0$"
        ],
        "richtig": 1,
        "weg": "Höchste Potenz $-x^4$ ist der Boss, die $100$ vor $x^3$ ändert daran nichts. Ergebnis $-\\infty$."
       }
      ]
     },
     {
      "id": "gw-3",
      "titel": "Grenzwerte an Stellen",
      "typ": "input",
      "karten": [
       {
        "titel": "Grenzwert an einer Stelle",
        "text": "Ein Grenzwert $g$ existiert, wenn sich die Funktionswerte $f(x)$ dem Wert $g$ nähern, wenn $x$ sich $x_0$ nähert. Interessant ist das vor allem an Definitionslücken.",
        "formel": "\\lim_{x\\to x_0}f(x)=g"
       },
       {
        "titel": "Links- und rechtsseitig",
        "text": "Rechtsseitiger Grenzwert: $x$ kommt von größeren Zahlen ($x\\to x_0^{+}$). Linksseitiger: von kleineren Zahlen ($x\\to x_0^{-}$). Stimmen beide überein, gibt es einen beidseitigen Grenzwert."
       },
       {
        "titel": "Grenzwertsätze",
        "text": "Wenn $\\lim f(x)=a$ und $\\lim g(x)=b$, dann gilt: Summe $a+b$, Differenz $a-b$, Produkt $a\\cdot b$ und für $b\\neq 0$ Quotient $\\tfrac{a}{b}$."
       },
       {
        "titel": "Grenzwerte aus dem Formeldokument",
        "text": "Für ein Polynom $p$: $\\lim\\limits_{x\\to\\infty}\\tfrac{p(x)}{e^x}=0$. Für ein nicht konstantes Polynom: $\\lim\\limits_{x\\to\\infty}\\tfrac{\\ln x}{p(x)}=0$. Für ein Polynom ohne konstanten Summanden: $\\lim\\limits_{x\\to 0}\\big(p(x)\\cdot\\ln x\\big)=0$."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$\\lim\\limits_{x\\to\\infty}\\dfrac{x^{5}}{e^{x}}=\\;?$",
        "optionen": [
         "$0$",
         "$1$",
         "$\\infty$",
         "$5$"
        ],
        "richtig": 0,
        "weg": "Laut Formeldokument gilt für jedes Polynom $\\tfrac{p(x)}{e^x}\\to 0$. Die e-Funktion gewinnt immer."
       }
      ]
     },
     {
      "id": "gw-4",
      "titel": "Stetigkeit",
      "typ": "input",
      "karten": [
       {
        "titel": "Anschaulich",
        "text": "Eine Funktion ist an einer Stelle stetig, wenn man den Graphen dort zeichnen kann, ohne den Stift abzusetzen. Auf ganz $D_f$ stetig sind z. B. ganzrationale Funktionen, die e-Funktion und $\\sin$, $\\cos$. Gebrochen-rationale Funktionen wie $\\tfrac1x$ sind auf ihrem Definitionsbereich stetig."
       },
       {
        "titel": "Fachliche Definition",
        "text": "$f$ heißt stetig an der Stelle $x_0\\in D_f$, wenn der Grenzwert dort existiert (endlich) und mit dem Funktionswert übereinstimmt. Sonst ist $f$ an $x_0$ unstetig.",
        "formel": "\\lim_{x\\to x_0}f(x)=f(x_0)"
       },
       {
        "titel": "Stetigkeit prüfen",
        "text": "1. Funktionswert $f(x_0)$ bestimmen. 2. Grenzwert an $x_0$ bestimmen (ggf. links- und rechtsseitig). 3. Vergleichen: gleich, dann stetig. Ungleich, dann unstetig."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$f(x)=\\begin{cases}x+1 & x<2\\\\ 2x-1 & x\\geq 2\\end{cases}$. Ist $f$ bei $x_0=2$ stetig?",
        "optionen": [
         "Ja",
         "Nein, links kommt $3$, rechts $4$ heraus",
         "Nein, $f(2)$ existiert nicht",
         "Nein, rechts kommt $2$ heraus"
        ],
        "richtig": 0,
        "weg": "Links: $\\lim\\limits_{x\\to2^-}(x+1)=3$. Rechts und Funktionswert: $f(2)=2\\cdot 2-1=3$. Alles gleich, also stetig."
       }
      ]
     },
     {
      "id": "gw-5",
      "titel": "Grenzwerte und Stetigkeit üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Bestimme $\\lim\\limits_{x\\to 3}\\left(x^2-2x\\right)$.",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "Die Funktion ist stetig, also einsetzen: $9-6=3$."
       },
       {
        "typ": "zahl",
        "frage": "Bestimme $\\lim\\limits_{x\\to 2}\\dfrac{x^2-4}{x-2}$.",
        "loesung": 4,
        "toleranz": 0.001,
        "weg": "Bei $x=2$ steht $\\tfrac00$. Kürzen: $\\tfrac{(x-2)(x+2)}{x-2}=x+2\\to 4$."
       },
       {
        "typ": "mc",
        "frage": "$\\lim\\limits_{x\\to 0^{+}}\\dfrac1x$ ist …",
        "optionen": [
         "$0$",
         "$-\\infty$",
         "$+\\infty$",
         "$1$"
        ],
        "richtig": 2,
        "weg": "Für kleine positive $x$ wird $\\tfrac1x$ beliebig groß: $+\\infty$. Von links käme $-\\infty$, es gibt also keinen beidseitigen Grenzwert."
       },
       {
        "typ": "zahl",
        "frage": "Für welches $a$ ist $f(x)=\\begin{cases}x^2 & x\\leq 1\\\\ a\\,x+3 & x>1\\end{cases}$ bei $x_0=1$ stetig?",
        "loesung": -2,
        "toleranz": 0.001,
        "weg": "Links: $f(1)=1$. Rechts: $a+3$. Stetig, wenn $a+3=1$, also $a=-2$."
       },
       {
        "typ": "mc",
        "frage": "$\\lim\\limits_{x\\to\\infty}\\dfrac{\\ln x}{x^2}=\\;?$",
        "optionen": [
         "$0$",
         "$\\infty$",
         "$1$",
         "$\\tfrac12$"
        ],
        "richtig": 0,
        "weg": "Formeldokument: $\\tfrac{\\ln x}{p(x)}\\to 0$ für jedes nicht konstante Polynom."
       },
       {
        "typ": "mc",
        "frage": "Welche Aussage stimmt?",
        "optionen": [
         "Jede Funktion mit Knick ist unstetig",
         "Ein Sprung im Graphen bedeutet Unstetigkeit",
         "$\\tfrac1x$ ist bei $x=0$ stetig",
         "Stetig heißt, dass $f$ überall positiv ist"
        ],
        "richtig": 1,
        "weg": "Bei einem Sprung stimmen links- und rechtsseitiger Grenzwert nicht überein, also unstetig. Ein Knick ist stetig (aber nicht differenzierbar). $x=0$ gehört bei $\\tfrac1x$ gar nicht zu $D_f$."
       }
      ]
     },
     {
      "id": "gw-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$\\lim\\limits_{x\\to\\infty}\\left(2x^3-5x^4+1\\right)=\\;?$",
        "optionen": [
         "$+\\infty$",
         "$-\\infty$",
         "$1$",
         "$0$"
        ],
        "richtig": 1,
        "weg": "Boss: $-5x^4\\to-\\infty$."
       },
       {
        "typ": "zahl",
        "frage": "Bestimme $\\lim\\limits_{x\\to\\infty}\\dfrac{6x^2+1}{2x^2-x}$.",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "Gleicher Grad oben und unten: Verhältnis der höchsten Koeffizienten $\\tfrac62=3$."
       },
       {
        "typ": "mc",
        "frage": "$\\lim\\limits_{x\\to 0}\\left(x\\cdot\\ln x\\right)=\\;?$",
        "optionen": [
         "$-\\infty$",
         "$0$",
         "$1$",
         "existiert nicht"
        ],
        "richtig": 1,
        "weg": "Formeldokument: $p(x)\\cdot\\ln x\\to 0$ für $x\\to 0$, wenn $p$ keinen konstanten Summanden hat. Hier $p(x)=x$."
       },
       {
        "typ": "zahl",
        "frage": "Bestimme $\\lim\\limits_{x\\to -1}\\dfrac{x^2-1}{x+1}$.",
        "loesung": -2,
        "toleranz": 0.001,
        "weg": "Kürzen: $\\tfrac{(x+1)(x-1)}{x+1}=x-1\\to -2$."
       },
       {
        "typ": "mc",
        "frage": "Wann ist $f$ an $x_0$ stetig?",
        "optionen": [
         "wenn $f(x_0)=0$",
         "wenn $\\lim\\limits_{x\\to x_0}f(x)=f(x_0)$",
         "wenn $f'(x_0)=0$",
         "wenn $f$ dort einen Hochpunkt hat"
        ],
        "richtig": 1,
        "weg": "Das ist genau die fachliche Definition."
       },
       {
        "typ": "zahl",
        "frage": "Gegen welchen Wert geht $f(x)=2-3e^{-x}$ für $x\\to\\infty$?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$e^{-x}\\to 0$, also $f(x)\\to 2$."
       },
       {
        "typ": "mc",
        "frage": "Der linksseitige Grenzwert an $x_0$ ist $5$, der rechtsseitige $5$, und $f(x_0)=7$. Dann ist $f$ an $x_0$ …",
        "optionen": [
         "stetig",
         "unstetig",
         "differenzierbar",
         "nicht definiert"
        ],
        "richtig": 1,
        "weg": "Der Grenzwert $5$ existiert, stimmt aber nicht mit $f(x_0)=7$ überein: unstetig."
       }
      ]
     }
    ]
   },
   {
    "id": "ableitung",
    "titel": "Änderungsrate und Ableitung",
    "thema": "kurvendiskussion",
    "ziel": "Du berechnest Änderungsraten, verstehst die Ableitung als Grenzwert und leitest mit allen Regeln ab.",
    "quelle": "Merkteil S. 26–36, Formeldokument S. 5",
    "lektionen": [
     {
      "id": "ab-1",
      "titel": "Mittlere Änderungsrate",
      "typ": "input",
      "karten": [
       {
        "titel": "Mittlere Änderungsrate",
        "text": "Die durchschnittliche Änderung von $f$ auf dem Intervall $[a;b]$. Sie ist die Steigung der Sekante durch Anfangs- und Endpunkt. Berechnet wird sie mit dem Differenzenquotienten.",
        "formel": "m=\\frac{f(b)-f(a)}{b-a}"
       },
       {
        "titel": "Die h-Methode",
        "text": "$h$ ist der Abstand zwischen Anfangs- und Endstelle. Das Intervall heißt dann $[x;\\,x+h]$, und der Differenzenquotient wird zu:",
        "formel": "\\frac{f(x+h)-f(x)}{h}"
       },
       {
        "titel": "Beispiel",
        "text": "$f(x)=x^2-3$, $x=3$, $h=2$: $\\tfrac{f(5)-f(3)}{2}=\\tfrac{22-6}{2}=8$."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Berechne die mittlere Änderungsrate von $f(x)=x^2$ auf $[1;4]$.",
        "loesung": 5,
        "toleranz": 0.001,
        "weg": "$\\tfrac{f(4)-f(1)}{4-1}=\\tfrac{16-1}{3}=5$."
       }
      ]
     },
     {
      "id": "ab-2",
      "titel": "Lokale Änderungsrate und Ableitung",
      "typ": "input",
      "karten": [
       {
        "titel": "Lokale Änderungsrate",
        "text": "Nähert sich der Differenzenquotient für $x\\to x_0$ von beiden Seiten demselben Wert, heißt dieser Wert Ableitung von $f$ an der Stelle $x_0$, kurz $f'(x_0)$. Sie gibt die lokale (momentane) Änderungsrate an, also die Steigung der Tangente."
       },
       {
        "titel": "Differenzialquotient",
        "text": "Man lässt $h$ gegen $0$ gehen. Der Grenzwert heißt Differenzialquotient oder Ableitung.",
        "formel": "f'(x_0)=\\lim_{x\\to x_0}\\frac{f(x)-f(x_0)}{x-x_0}=\\lim_{h\\to 0}\\frac{f(x_0+h)-f(x_0)}{h}"
       },
       {
        "titel": "Differenzierbarkeit",
        "text": "$f$ heißt an $x_0$ differenzierbar, wenn der Differenzialquotient dort existiert. Hat der Graph einen Knick (z. B. $|x|$ bei $0$), ist $f$ dort nicht differenzierbar."
       },
       {
        "titel": "Lineare Approximation",
        "text": "In einer kleinen Umgebung von $x_0$ kann man den Graphen durch die Tangente ersetzen. Funktion und Gerade haben bei $x_0$ denselben Funktionswert und dieselbe Steigung.",
        "formel": "f(x)\\approx f(x_0)+f'(x_0)\\cdot(x-x_0)"
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Mit der h-Methode für $f(x)=x^2$ an der Stelle $x_0=3$ ergibt sich $\\tfrac{(3+h)^2-9}{h}=\\;?$",
        "optionen": [
         "$6+h$",
         "$6$",
         "$9+h$",
         "$h$"
        ],
        "richtig": 0,
        "weg": "$(3+h)^2-9=6h+h^2$. Durch $h$ teilen: $6+h$. Für $h\\to 0$ folgt $f'(3)=6$."
       }
      ]
     },
     {
      "id": "ab-3",
      "titel": "Änderungsraten üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Mittlere Änderungsrate von $f(x)=x^3$ auf $[0;2]$?",
        "loesung": 4,
        "toleranz": 0.001,
        "weg": "$\\tfrac{8-0}{2}=4$."
       },
       {
        "typ": "zahl",
        "frage": "Berechne mit der h-Methode $f'(1)$ für $f(x)=3x^2$.",
        "loesung": 6,
        "toleranz": 0.001,
        "weg": "$\\tfrac{3(1+h)^2-3}{h}=\\tfrac{6h+3h^2}{h}=6+3h\\to 6$."
       },
       {
        "typ": "mc",
        "frage": "Wo ist $f(x)=|x-2|$ nicht differenzierbar?",
        "optionen": [
         "bei $x=0$",
         "bei $x=2$",
         "bei $x=-2$",
         "überall differenzierbar"
        ],
        "richtig": 1,
        "weg": "Bei $x=2$ hat der Graph einen Knick: links Steigung $-1$, rechts $+1$."
       },
       {
        "typ": "zahl",
        "frage": "Ein Auto fährt nach $s(t)=2t^2$ (in m, $t$ in s). Wie groß ist die Durchschnittsgeschwindigkeit in m/s zwischen $t=1$ und $t=3$?",
        "loesung": 8,
        "toleranz": 0.001,
        "weg": "$\\tfrac{s(3)-s(1)}{3-1}=\\tfrac{18-2}{2}=8$."
       },
       {
        "typ": "zahl",
        "frage": "Nähere $\\sqrt{4{,}1}$ mit der Tangente von $f(x)=\\sqrt x$ an $x_0=4$ an (es gilt $f'(4)=\\tfrac14$). Auf drei Nachkommastellen.",
        "loesung": 2.025,
        "toleranz": 0.001,
        "weg": "$f(4{,}1)\\approx f(4)+f'(4)\\cdot 0{,}1=2+0{,}025=2{,}025$. (Exakt: $2{,}0248\\ldots$)"
       },
       {
        "typ": "mc",
        "frage": "Was gibt $f'(x_0)$ geometrisch an?",
        "optionen": [
         "den $y$-Achsenabschnitt",
         "die Steigung der Tangente in $x_0$",
         "die Fläche unter dem Graphen",
         "die Steigung der Sekante auf $[0;x_0]$"
        ],
        "richtig": 1,
        "weg": "Die Ableitung ist die lokale Änderungsrate, also die Tangentensteigung."
       }
      ]
     },
     {
      "id": "ab-4",
      "titel": "Ableitungsregeln",
      "typ": "input",
      "karten": [
       {
        "titel": "Grundfunktionen (Formeldokument)",
        "text": "$(x^r)'=r\\,x^{r-1}$, $(\\sin x)'=\\cos x$, $(\\cos x)'=-\\sin x$, $(e^x)'=e^x$, $(\\ln x)'=\\tfrac1x$."
       },
       {
        "titel": "Faktor- und Summenregel",
        "text": "Konstante Faktoren bleiben stehen, Summen leitet man summandenweise ab.",
        "formel": "(k\\cdot u)'=k\\cdot u' \\qquad (u+v)'=u'+v'"
       },
       {
        "titel": "Produktregel",
        "text": "Für ein Produkt zweier Funktionen:",
        "formel": "(u\\cdot v)'=u'\\cdot v+u\\cdot v'"
       },
       {
        "titel": "Kettenregel",
        "text": "Für verkettete Funktionen: äußere Ableitung mal innere Ableitung.",
        "formel": "\\big(u(v(x))\\big)'=u'(v(x))\\cdot v'(x)"
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Ableitung von $f(x)=5x^4$?",
        "optionen": [
         "$20x^3$",
         "$5x^3$",
         "$20x^4$",
         "$4x^3$"
        ],
        "richtig": 0,
        "weg": "$5\\cdot 4x^{3}=20x^3$."
       }
      ]
     },
     {
      "id": "ab-5",
      "titel": "Ableitungsregeln üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$f(x)=\\sqrt{x}=x^{1/2}$. $f'(x)=\\;?$",
        "optionen": [
         "$\\tfrac{1}{2\\sqrt x}$",
         "$2\\sqrt x$",
         "$\\tfrac{1}{\\sqrt x}$",
         "$\\tfrac12\\sqrt x$"
        ],
        "richtig": 0,
        "weg": "$\\tfrac12x^{-1/2}=\\tfrac{1}{2\\sqrt x}$."
       },
       {
        "typ": "mc",
        "frage": "$f(x)=x^2\\sin x$. $f'(x)=\\;?$",
        "optionen": [
         "$2x\\cos x$",
         "$2x\\sin x+x^2\\cos x$",
         "$2x\\sin x-x^2\\cos x$",
         "$x^2\\cos x$"
        ],
        "richtig": 1,
        "weg": "Produktregel: $u=x^2$, $v=\\sin x$. $u'v+uv'=2x\\sin x+x^2\\cos x$."
       },
       {
        "typ": "mc",
        "frage": "$f(x)=e^{3x-1}$. $f'(x)=\\;?$",
        "optionen": [
         "$e^{3x-1}$",
         "$3e^{3x-1}$",
         "$(3x-1)e^{3x-2}$",
         "$3e^{3x}$"
        ],
        "richtig": 1,
        "weg": "Kettenregel: innere Ableitung $3$."
       },
       {
        "typ": "mc",
        "frage": "$f(x)=\\ln(x^2+1)$. $f'(x)=\\;?$",
        "optionen": [
         "$\\tfrac{1}{x^2+1}$",
         "$\\tfrac{2x}{x^2+1}$",
         "$2x\\ln(x^2+1)$",
         "$\\tfrac{2}{x}$"
        ],
        "richtig": 1,
        "weg": "Äußere Ableitung $\\tfrac{1}{x^2+1}$, innere $2x$."
       },
       {
        "typ": "zahl",
        "frage": "$f(x)=\\dfrac{4}{x^2}$. Berechne $f'(2)$.",
        "loesung": -1,
        "toleranz": 0.001,
        "weg": "$f(x)=4x^{-2}$, $f'(x)=-8x^{-3}$, $f'(2)=-\\tfrac88=-1$."
       },
       {
        "typ": "mc",
        "frage": "$f(x)=\\cos(2x)$. $f'(x)=\\;?$",
        "optionen": [
         "$-\\sin(2x)$",
         "$2\\sin(2x)$",
         "$-2\\sin(2x)$",
         "$\\sin(2x)$"
        ],
        "richtig": 2,
        "weg": "$(\\cos)'=-\\sin$, innere Ableitung $2$: $-2\\sin(2x)$."
       },
       {
        "typ": "zahl",
        "frage": "$f(x)=x\\cdot e^{x}$. Berechne $f'(0)$.",
        "loesung": 1,
        "toleranz": 0.001,
        "weg": "$f'(x)=e^x+xe^x=(1+x)e^x$, $f'(0)=1$."
       }
      ]
     },
     {
      "id": "ab-6",
      "titel": "Graphisches Ableiten",
      "typ": "input",
      "karten": [
       {
        "titel": "Ableitungsfunktion",
        "text": "Die Ableitungsfunktion $f'$ ordnet jeder Stelle $x$ die Ableitung $f'(x)$ zu. Sie beschreibt das gesamte Steigungsverhalten von $f$."
       },
       {
        "titel": "Zusammenhänge",
        "text": "Graph von $f$ steigt: $f'$ liegt oberhalb der $x$-Achse. $f$ fällt: $f'$ liegt unterhalb. Hoch- oder Tiefpunkt von $f$: $f'$ hat eine Nullstelle. Wendepunkt von $f$: $f'$ hat einen Extrempunkt."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$f$ hat bei $x=2$ einen Tiefpunkt. Was gilt für $f'$?",
        "optionen": [
         "$f'(2)>0$",
         "$f'$ hat bei $2$ eine Nullstelle mit Vorzeichenwechsel von $-$ nach $+$",
         "$f'$ hat bei $2$ einen Hochpunkt",
         "$f'(2)<0$"
        ],
        "richtig": 1,
        "weg": "Vor dem Tiefpunkt fällt $f$ ($f'<0$), danach steigt $f$ ($f'>0$). Bei $2$ ist $f'(2)=0$."
       },
       {
        "typ": "mc",
        "frage": "$f'$ hat bei $x=1$ einen Hochpunkt. Was hat $f$ bei $x=1$?",
        "optionen": [
         "einen Hochpunkt",
         "einen Tiefpunkt",
         "einen Wendepunkt",
         "eine Nullstelle"
        ],
        "richtig": 2,
        "weg": "Extrempunkte von $f'$ sind Wendestellen von $f$, dort ist die Steigung von $f$ am größten."
       }
      ]
     },
     {
      "id": "ab-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Mittlere Änderungsrate von $f(x)=2^x$ auf $[0;3]$? (auf zwei Nachkommastellen)",
        "loesung": 2.3333333333333335,
        "toleranz": 0.01,
        "weg": "$\\tfrac{8-1}{3}=\\tfrac73\\approx 2{,}33$."
       },
       {
        "typ": "mc",
        "frage": "$f(x)=(2x+1)^3$. $f'(x)=\\;?$",
        "optionen": [
         "$3(2x+1)^2$",
         "$6(2x+1)^2$",
         "$(2x+1)^2$",
         "$6(2x+1)^3$"
        ],
        "richtig": 1,
        "weg": "Kettenregel: $3(2x+1)^2\\cdot 2$."
       },
       {
        "typ": "zahl",
        "frage": "$f(x)=x^3-4x$. Berechne $f'(2)$.",
        "loesung": 8,
        "toleranz": 0.001,
        "weg": "$f'(x)=3x^2-4$, $f'(2)=12-4=8$."
       },
       {
        "typ": "mc",
        "frage": "$f(x)=e^{x}\\sin x$. $f'(x)=\\;?$",
        "optionen": [
         "$e^x\\cos x$",
         "$e^x(\\sin x+\\cos x)$",
         "$e^x(\\sin x-\\cos x)$",
         "$e^x\\sin x$"
        ],
        "richtig": 1,
        "weg": "Produktregel: $e^x\\sin x+e^x\\cos x$."
       },
       {
        "typ": "zahl",
        "frage": "$f(x)=3\\ln x$. Berechne $f'(6)$.",
        "loesung": 0.5,
        "toleranz": 0.001,
        "weg": "$f'(x)=\\tfrac3x$, $f'(6)=0{,}5$."
       },
       {
        "typ": "mc",
        "frage": "Welche Aussage stimmt?",
        "optionen": [
         "Stetige Funktionen sind immer differenzierbar",
         "Differenzierbare Funktionen sind immer stetig",
         "Bei einem Knick ist $f$ unstetig",
         "$|x|$ ist bei $0$ differenzierbar"
        ],
        "richtig": 1,
        "weg": "Differenzierbar heißt auch stetig. Umgekehrt gilt das nicht: $|x|$ ist bei $0$ stetig, aber wegen des Knicks nicht differenzierbar."
       },
       {
        "typ": "mc",
        "frage": "Auf einem Intervall verläuft $f'$ unterhalb der $x$-Achse. Dann ist $f$ dort …",
        "optionen": [
         "steigend",
         "fallend",
         "linksgekrümmt",
         "konstant"
        ],
        "richtig": 1,
        "weg": "$f'<0$ bedeutet negative Steigung, also fällt $f$."
       },
       {
        "typ": "zahl",
        "frage": "$f(x)=\\sin(x)$. Berechne $f'(0)$.",
        "loesung": 1,
        "toleranz": 0.001,
        "weg": "$f'(x)=\\cos x$, $\\cos 0=1$."
       }
      ]
     }
    ]
   },
   {
    "id": "tangenten",
    "titel": "Tangente, Normale und Winkel",
    "thema": "kurvendiskussion",
    "ziel": "Du stellst Tangenten-, Normalen- und Sekantengleichungen auf und berechnest Steigungs- und Schnittwinkel.",
    "quelle": "Merkteil S. 37–45, Formeldokument S. 6",
    "lektionen": [
     {
      "id": "tn-1",
      "titel": "Tangente, Normale, Sekante",
      "typ": "input",
      "karten": [
       {
        "titel": "Begriffe",
        "text": "Gegeben ist $P(x_0\\mid f(x_0))$ auf dem Graphen. Tangente: berührt $G_f$ in $P$ mit derselben Steigung. Normale: steht in $P$ senkrecht auf der Tangente. Sekante: schneidet $G_f$ in zwei Punkten."
       },
       {
        "titel": "Steigungen",
        "text": "Tangente: $m_t=f'(x_0)$. Normale: $m_n=-\\tfrac{1}{m_t}$, denn senkrechte Geraden erfüllen $m_1\\cdot m_2=-1$. Sekante: $m_s=\\tfrac{y_2-y_1}{x_2-x_1}$."
       },
       {
        "titel": "Formeln",
        "text": "Tangente und Normale in $x_0$:",
        "formel": "t(x)=f'(x_0)(x-x_0)+f(x_0)\\qquad n(x)=-\\frac{1}{f'(x_0)}(x-x_0)+f(x_0)"
       },
       {
        "titel": "Ohne Formel",
        "text": "1. Steigung berechnen. 2. In $y=mx+n$ einsetzen und einen Punkt einsetzen. 3. $n$ berechnen. 4. Fertige Gleichung hinschreiben."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Tangente an $f(x)=x^2$ in $x_0=1$?",
        "optionen": [
         "$t(x)=2x-1$",
         "$t(x)=2x+1$",
         "$t(x)=x$",
         "$t(x)=2x$"
        ],
        "richtig": 0,
        "weg": "$f(1)=1$, $f'(1)=2$. $t(x)=2(x-1)+1=2x-1$."
       }
      ]
     },
     {
      "id": "tn-2",
      "titel": "Geraden aufstellen",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Tangente an $f(x)=x^3$ in $x_0=2$: $t(x)=mx+n$. Wie groß ist $n$?",
        "loesung": -16,
        "toleranz": 0.001,
        "weg": "$f(2)=8$, $f'(2)=12$. $t(x)=12(x-2)+8=12x-16$."
       },
       {
        "typ": "zahl",
        "frage": "Welche Steigung hat die Normale an $f(x)=x^2$ in $x_0=2$?",
        "loesung": -0.25,
        "toleranz": 0.001,
        "weg": "$m_t=f'(2)=4$, $m_n=-\\tfrac14=-0{,}25$."
       },
       {
        "typ": "zahl",
        "frage": "Steigung der Sekante durch $P(1\\mid f(1))$ und $Q(3\\mid f(3))$ für $f(x)=x^2+1$?",
        "loesung": 4,
        "toleranz": 0.001,
        "weg": "$\\tfrac{10-2}{3-1}=4$."
       },
       {
        "typ": "mc",
        "frage": "Normale an $f(x)=x^2$ in $x_0=1$?",
        "optionen": [
         "$n(x)=-\\tfrac12x+\\tfrac32$",
         "$n(x)=-2x+3$",
         "$n(x)=\\tfrac12x+\\tfrac12$",
         "$n(x)=-\\tfrac12x+1$"
        ],
        "richtig": 0,
        "weg": "$f(1)=1$, $m_n=-\\tfrac12$. $n(x)=-\\tfrac12(x-1)+1=-\\tfrac12x+\\tfrac32$."
       },
       {
        "typ": "mc",
        "frage": "Zwei Geraden haben die Steigungen $m_1=3$ und $m_2=-\\tfrac13$. Sie sind …",
        "optionen": [
         "parallel",
         "senkrecht zueinander",
         "identisch",
         "keins davon"
        ],
        "richtig": 1,
        "weg": "$3\\cdot(-\\tfrac13)=-1$, also senkrecht."
       },
       {
        "typ": "zahl",
        "frage": "An welcher Stelle $x_0$ hat $f(x)=x^2-4x$ eine waagerechte Tangente?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$f'(x)=2x-4=0\\Rightarrow x_0=2$."
       }
      ]
     },
     {
      "id": "tn-3",
      "titel": "Winkel, Schneiden und Berühren",
      "typ": "input",
      "karten": [
       {
        "titel": "Steigungswinkel",
        "text": "Der Steigungswinkel des Graphen an $x_0$ ist der Steigungswinkel der Tangente. Er übersetzt die Steigung in Grad.",
        "formel": "\\tan\\alpha=m \\quad\\Rightarrow\\quad \\alpha=\\tan^{-1}(m)"
       },
       {
        "titel": "Schnittwinkel",
        "text": "Schneiden sich zwei Graphen bei $x_0$, ist ihr Schnittwinkel der Winkel zwischen den beiden Tangenten dort. Man nimmt den Winkel unter $90^\\circ$: $\\gamma=|\\alpha_1-\\alpha_2|$, ggf. $180^\\circ-\\gamma$."
       },
       {
        "titel": "Schneiden und Berühren",
        "text": "Zwei Graphen schneiden sich in einem Punkt, wenn sie ihn gemeinsam haben: $f(x_0)=g(x_0)$. Sie berühren sich dort, wenn sie zusätzlich die gleiche Steigung haben: $f'(x_0)=g'(x_0)$."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Steigungswinkel einer Geraden mit $m=1$ in Grad?",
        "loesung": 45,
        "toleranz": 0.01,
        "weg": "$\\tan^{-1}(1)=45^\\circ$."
       }
      ]
     },
     {
      "id": "tn-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Steigungswinkel von $f(x)=x^2$ bei $x_0=1$ in Grad (eine Nachkommastelle)?",
        "loesung": 63.43494882292201,
        "toleranz": 0.1,
        "weg": "$f'(1)=2$, $\\tan^{-1}(2)\\approx 63{,}4^\\circ$."
       },
       {
        "typ": "zahl",
        "frage": "$f(x)=x$ und $g(x)=-x$ schneiden sich in $0$. Schnittwinkel in Grad?",
        "loesung": 90,
        "toleranz": 0.01,
        "weg": "$45^\\circ$ und $-45^\\circ$, Differenz $90^\\circ$."
       },
       {
        "typ": "mc",
        "frage": "Berühren sich $f(x)=x^2$ und $g(x)=2x-1$ bei $x_0=1$?",
        "optionen": [
         "Ja",
         "Nein, kein gemeinsamer Punkt",
         "Nein, verschiedene Steigungen",
         "Nein, sie schneiden sich nur"
        ],
        "richtig": 0,
        "weg": "$f(1)=1=g(1)$ und $f'(1)=2=g'(1)$. Gemeinsamer Punkt und gleiche Steigung: Berührung."
       },
       {
        "typ": "zahl",
        "frage": "Tangente an $f(x)=e^{x}$ in $x_0=0$: $t(x)=mx+n$. Wie groß ist $m+n$?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$f(0)=1$, $f'(0)=1$. $t(x)=x+1$, also $m+n=2$."
       },
       {
        "typ": "zahl",
        "frage": "Wie groß ist die Steigung einer Geraden, die senkrecht zu $y=-\\tfrac25x+1$ ist?",
        "loesung": 2.5,
        "toleranz": 0.001,
        "weg": "$m_2=-\\tfrac{1}{m_1}=\\tfrac52=2{,}5$."
       },
       {
        "typ": "zahl",
        "frage": "An welcher Stelle hat $f(x)=x^2$ die Steigung $6$?",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "$2x=6\\Rightarrow x=3$."
       },
       {
        "typ": "mc",
        "frage": "Die Tangente in $P$ hat die Steigung $0$. Die Normale in $P$ ist dann …",
        "optionen": [
         "waagerecht",
         "senkrecht (parallel zur $y$-Achse)",
         "identisch mit der Tangente",
         "nicht definiert, weil es keinen Punkt gibt"
        ],
        "richtig": 1,
        "weg": "Die Normale steht senkrecht auf der waagerechten Tangente, ist also eine senkrechte Gerade $x=x_0$. Die Formel $-\\tfrac{1}{m_t}$ funktioniert hier nicht."
       }
      ]
     }
    ]
   },
   {
    "id": "kurvendiskussion",
    "titel": "Kurvendiskussion",
    "thema": "kurvendiskussion",
    "ziel": "Du findest Extrem-, Sattel- und Wendepunkte, bestimmst Monotonie, Krümmung und Symmetrie.",
    "quelle": "Merkteil S. 46–66",
    "lektionen": [
     {
      "id": "kd-1",
      "titel": "Extrempunkte",
      "typ": "input",
      "karten": [
       {
        "titel": "Arten",
        "text": "Lokale Hochpunkte und lokale Tiefpunkte. Ein lokaler Hochpunkt hat in seiner engen Nachbarschaft nur tiefere Punkte. Bei der Berechnung prüft man immer zuerst das notwendige, dann das hinreichende Kriterium."
       },
       {
        "titel": "Notwendiges Kriterium",
        "text": "Liegt an $x_E$ ein Extrempunkt, dann ist dort die erste Ableitung null. Ohne diese Bedingung kein Extrempunkt.",
        "formel": "f'(x_E)=0"
       },
       {
        "titel": "Hinreichendes Kriterium",
        "text": "$f'(x_E)=0$ und $f''(x_E)<0$: Hochpunkt. $f'(x_E)=0$ und $f''(x_E)>0$: Tiefpunkt."
       },
       {
        "titel": "Vorgehen",
        "text": "1. $f'$ und $f''$ bestimmen. 2. $f'(x)=0$ lösen. 3. Lösungen in $f''$ einsetzen und Art bestimmen. 4. $y$-Wert mit $f$ ausrechnen."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$f(x)=x^2-6x+5$ hat einen Tiefpunkt. Welchen $y$-Wert hat er?",
        "loesung": -4,
        "toleranz": 0.001,
        "weg": "$f'(x)=2x-6=0\\Rightarrow x=3$. $f''=2>0$. $f(3)=9-18+5=-4$."
       }
      ]
     },
     {
      "id": "kd-2",
      "titel": "Extrempunkte üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$f(x)=x^3-3x^2$. Wo liegen die Extremstellen?",
        "optionen": [
         "$x=0$ und $x=2$",
         "$x=0$ und $x=3$",
         "nur $x=2$",
         "$x=1$ und $x=-1$"
        ],
        "richtig": 0,
        "weg": "$f'(x)=3x^2-6x=3x(x-2)=0\\Rightarrow x=0,\\,x=2$. $f''(x)=6x-6$: $f''(0)=-6$, $f''(2)=6$, beides Extremstellen."
       },
       {
        "typ": "mc",
        "frage": "Welche Art hat der Extrempunkt von $f(x)=x^3-3x^2$ bei $x=0$?",
        "optionen": [
         "Hochpunkt",
         "Tiefpunkt",
         "Sattelpunkt",
         "Wendepunkt"
        ],
        "richtig": 0,
        "weg": "$f''(0)=-6<0$: Hochpunkt."
       },
       {
        "typ": "zahl",
        "frage": "$f(x)=-x^2+4x+1$. Welchen $y$-Wert hat der Hochpunkt?",
        "loesung": 5,
        "toleranz": 0.001,
        "weg": "$f'(x)=-2x+4=0\\Rightarrow x=2$, $f(2)=-4+8+1=5$."
       },
       {
        "typ": "zahl",
        "frage": "$f(x)=x\\,e^{-x}$ hat einen Hochpunkt. An welcher Stelle $x$?",
        "loesung": 1,
        "toleranz": 0.001,
        "weg": "$f'(x)=e^{-x}-xe^{-x}=(1-x)e^{-x}=0\\Rightarrow x=1$, da $e^{-x}\\neq 0$."
       },
       {
        "typ": "zahl",
        "frage": "$f(x)=\\tfrac13x^3-4x$. An welcher positiven Stelle liegt ein Extrempunkt?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$f'(x)=x^2-4=0\\Rightarrow x=\\pm2$. Positiv: $x=2$ (Tiefpunkt, $f''(2)=4>0$)."
       },
       {
        "typ": "mc",
        "frage": "$f'(x_0)=0$ und $f''(x_0)=0$. Was kann man sicher sagen?",
        "optionen": [
         "Es ist ein Hochpunkt",
         "Es ist ein Tiefpunkt",
         "Das hinreichende Kriterium entscheidet nicht",
         "Es ist kein besonderer Punkt"
        ],
        "richtig": 2,
        "weg": "Mit $f''=0$ greift das hinreichende Kriterium nicht. Es könnte ein Sattelpunkt sein (z. B. $x^3$) oder doch ein Extrempunkt (z. B. $x^4$)."
       }
      ]
     },
     {
      "id": "kd-3",
      "titel": "Sattelpunkte und Monotonie",
      "typ": "input",
      "karten": [
       {
        "titel": "Sattelpunkt",
        "text": "Im Sattelpunkt ist das notwendige Kriterium für Extrempunkte erfüllt, das hinreichende nicht. Es ist ein Wendepunkt mit waagerechter Tangente.",
        "formel": "f'(x)=0\\quad\\text{und}\\quad f''(x)=0\\quad (\\text{und } f'''(x)\\neq 0)"
       },
       {
        "titel": "Monotonie",
        "text": "Streng monoton steigend: Für $x_1<x_2$ gilt $f(x_1)<f(x_2)$. Streng monoton fallend: Für $x_1<x_2$ gilt $f(x_1)>f(x_2)$."
       },
       {
        "titel": "Monotoniekriterium",
        "text": "Ist $f'(x)>0$ für alle $x$ aus $I$, ist $f$ dort streng monoton steigend. Ist $f'(x)<0$, ist $f$ streng monoton fallend."
       },
       {
        "titel": "Vorgehen",
        "text": "Erst die Extremstellen berechnen. Dazwischen ändert sich die Monotonie nicht. Für jedes Intervall einen „schönen“ $x$-Wert in $f'$ einsetzen und das Vorzeichen prüfen."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Hat $f(x)=x^3$ bei $x=0$ einen Sattelpunkt?",
        "optionen": [
         "Ja",
         "Nein, einen Tiefpunkt",
         "Nein, einen Hochpunkt",
         "Nein, gar nichts"
        ],
        "richtig": 0,
        "weg": "$f'(0)=0$, $f''(0)=0$ und $f'''(0)=6\\neq0$: Sattelpunkt."
       }
      ]
     },
     {
      "id": "kd-4",
      "titel": "Wendepunkte und Krümmung",
      "typ": "input",
      "karten": [
       {
        "titel": "Wendepunkte",
        "text": "In Wendepunkten ändert sich die Krümmung. Stell dir vor, du fährst den Graphen entlang: Wo du das Lenkrad umdrehen musst, liegt ein Wendepunkt. Links-Rechts-Wendepunkt: von Links- zu Rechtskurve. Rechts-Links-Wendepunkt: umgekehrt."
       },
       {
        "titel": "Kriterien",
        "text": "Notwendig: $f''(x_W)=0$. Hinreichend: $f''(x_W)=0$ und $f'''(x_W)<0$: LR-Wendepunkt. $f'''(x_W)>0$: RL-Wendepunkt."
       },
       {
        "titel": "Vorgehen",
        "text": "1. $f'$, $f''$, $f'''$ bestimmen. 2. $f''(x)=0$ lösen. 3. In $f'''$ einsetzen. 4. $y$-Wert ausrechnen."
       },
       {
        "titel": "Krümmungsverhalten",
        "text": "$f''(x)<0$ auf $I$: rechtsgekrümmt. $f''(x)>0$ auf $I$: linksgekrümmt."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "An welcher Stelle hat $f(x)=x^3-6x^2+1$ einen Wendepunkt?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$f''(x)=6x-12=0\\Rightarrow x=2$. $f'''=6\\neq0$."
       }
      ]
     },
     {
      "id": "kd-5",
      "titel": "Monotonie, Wendepunkte, Krümmung üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Auf welchem Intervall ist $f(x)=x^2-4x$ streng monoton fallend?",
        "optionen": [
         "$x<2$",
         "$x>2$",
         "$x<0$",
         "$x>4$"
        ],
        "richtig": 0,
        "weg": "$f'(x)=2x-4<0\\iff x<2$."
       },
       {
        "typ": "mc",
        "frage": "Welche Art hat der Wendepunkt von $f(x)=-x^3+3x^2$?",
        "optionen": [
         "Links-Rechts",
         "Rechts-Links",
         "Sattelpunkt",
         "es gibt keinen"
        ],
        "richtig": 0,
        "weg": "$f''(x)=-6x+6=0\\Rightarrow x=1$. $f'''(x)=-6<0$: LR-Wendepunkt."
       },
       {
        "typ": "zahl",
        "frage": "$y$-Wert des Wendepunkts von $f(x)=x^3-3x^2+2$?",
        "loesung": 0,
        "toleranz": 0.001,
        "weg": "$f''(x)=6x-6=0\\Rightarrow x=1$. $f(1)=1-3+2=0$."
       },
       {
        "typ": "mc",
        "frage": "$f(x)=x^4$. Wie ist $f$ gekrümmt?",
        "optionen": [
         "überall linksgekrümmt",
         "überall rechtsgekrümmt",
         "Wendepunkt bei $0$",
         "links von $0$ rechtsgekrümmt"
        ],
        "richtig": 0,
        "weg": "$f''(x)=12x^2\\geq 0$, und nur bei $0$ gleich null. Kein Krümmungswechsel, also kein Wendepunkt, überall linksgekrümmt."
       },
       {
        "typ": "mc",
        "frage": "$f(x)=e^{x}$ ist …",
        "optionen": [
         "streng monoton steigend und linksgekrümmt",
         "streng monoton fallend",
         "rechtsgekrümmt",
         "hat einen Wendepunkt"
        ],
        "richtig": 0,
        "weg": "$f'(x)=f''(x)=e^x>0$."
       },
       {
        "typ": "zahl",
        "frage": "Wie viele Wendestellen hat $f(x)=x^4-6x^2$?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$f''(x)=12x^2-12=0\\Rightarrow x=\\pm1$. $f'''(x)=24x\\neq0$ an beiden Stellen. Also $2$."
       }
      ]
     },
     {
      "id": "kd-6",
      "titel": "Symmetrie",
      "typ": "input",
      "karten": [
       {
        "titel": "Achsensymmetrie",
        "text": "Der Graph ist achsensymmetrisch zur $y$-Achse, wenn gilt:",
        "formel": "f(-x)=f(x)"
       },
       {
        "titel": "Punktsymmetrie",
        "text": "Der Graph ist punktsymmetrisch zum Koordinatenursprung, wenn gilt:",
        "formel": "f(-x)=-f(x)"
       },
       {
        "titel": "Vorgehen",
        "text": "1. $f(-x)$ allgemein berechnen (keine Zahlen einsetzen). 2. Gleich $f(x)$? Dann achsensymmetrisch. 3. Sonst $-f(x)$ berechnen und mit $f(-x)$ vergleichen. Gleich? Punktsymmetrisch. Sonst keine der beiden Symmetrien. Faustregel bei ganzrationalen Funktionen: nur gerade Exponenten heißt achsensymmetrisch, nur ungerade heißt punktsymmetrisch."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$f(x)=x^4-3x^2+1$ ist …",
        "optionen": [
         "achsensymmetrisch zur $y$-Achse",
         "punktsymmetrisch zum Ursprung",
         "beides",
         "keins von beiden"
        ],
        "richtig": 0,
        "weg": "Nur gerade Exponenten (auch $1=x^0$): $f(-x)=f(x)$."
       },
       {
        "typ": "mc",
        "frage": "$f(x)=x^3+x+1$ ist …",
        "optionen": [
         "achsensymmetrisch",
         "punktsymmetrisch zum Ursprung",
         "keins von beiden",
         "beides"
        ],
        "richtig": 2,
        "weg": "$f(-x)=-x^3-x+1$. Das ist weder $f(x)$ noch $-f(x)=-x^3-x-1$. Die $+1$ stört."
       }
      ]
     },
     {
      "id": "kd-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$f(x)=2x^3-6x$. Welchen $y$-Wert hat der Hochpunkt?",
        "loesung": 4,
        "toleranz": 0.001,
        "weg": "$f'(x)=6x^2-6=0\\Rightarrow x=\\pm1$. $f''(x)=12x$, $f''(-1)<0$: Hochpunkt bei $x=-1$. $f(-1)=-2+6=4$."
       },
       {
        "typ": "mc",
        "frage": "$f(x)=x\\sin x$ ist …",
        "optionen": [
         "achsensymmetrisch",
         "punktsymmetrisch",
         "keins von beiden",
         "beides"
        ],
        "richtig": 0,
        "weg": "$f(-x)=(-x)\\sin(-x)=(-x)(-\\sin x)=x\\sin x=f(x)$."
       },
       {
        "typ": "zahl",
        "frage": "An welcher Stelle hat $f(x)=x^3+3x^2-9x$ einen Wendepunkt?",
        "loesung": -1,
        "toleranz": 0.001,
        "weg": "$f''(x)=6x+6=0\\Rightarrow x=-1$."
       },
       {
        "typ": "mc",
        "frage": "Wo ist $f(x)=x^3-12x$ streng monoton steigend?",
        "optionen": [
         "$x<-2$ und $x>2$",
         "$-2<x<2$",
         "nur $x>0$",
         "überall"
        ],
        "richtig": 0,
        "weg": "$f'(x)=3x^2-12>0\\iff x^2>4\\iff x<-2$ oder $x>2$."
       },
       {
        "typ": "mc",
        "frage": "$f(x)=(x-1)^3$ hat bei $x=1$ …",
        "optionen": [
         "einen Tiefpunkt",
         "einen Hochpunkt",
         "einen Sattelpunkt",
         "keinen besonderen Punkt"
        ],
        "richtig": 2,
        "weg": "$f'(1)=3(0)^2=0$, $f''(1)=6\\cdot0=0$, $f'''=6\\neq0$: Sattelpunkt."
       },
       {
        "typ": "zahl",
        "frage": "$f(x)=e^{x}-x$. Welchen $y$-Wert hat der Tiefpunkt?",
        "loesung": 1,
        "toleranz": 0.001,
        "weg": "$f'(x)=e^x-1=0\\Rightarrow x=0$. $f''(0)=1>0$. $f(0)=1$."
       },
       {
        "typ": "mc",
        "frage": "$f''(x)<0$ auf einem Intervall bedeutet …",
        "optionen": [
         "$f$ ist dort rechtsgekrümmt",
         "$f$ ist dort linksgekrümmt",
         "$f$ fällt dort",
         "$f$ ist dort negativ"
        ],
        "richtig": 0,
        "weg": "Negative zweite Ableitung: Rechtskurve."
       },
       {
        "typ": "zahl",
        "frage": "Wie viele Extremstellen hat $f(x)=x^3+3x$?",
        "loesung": 0,
        "toleranz": 0.001,
        "weg": "$f'(x)=3x^2+3>0$ für alle $x$. Keine Nullstelle von $f'$, also keine Extremstellen."
       }
      ]
     }
    ]
   },
   {
    "id": "rekonstruktion",
    "titel": "Rekonstruktion und Optimierung",
    "thema": "kurvendiskussion",
    "ziel": "Du stellst Funktionen aus Eigenschaften auf, verbindest Trassen glatt und löst Extremwertprobleme.",
    "quelle": "Merkteil S. 67–72",
    "lektionen": [
     {
      "id": "rk-1",
      "titel": "Funktionen rekonstruieren",
      "typ": "input",
      "karten": [
       {
        "titel": "Vorgehen",
        "text": "1. Allgemeine Form aufschreiben, z. B. $f(x)=ax^3+bx^2+cx+d$. 2. Nötige Ableitungen bilden. 3. Bekannte Punkte und Eigenschaften notieren. 4. Gleichungen aufstellen: so viele wie Unbekannte. 5. Gleichungssystem lösen. 6. Funktion hinschreiben."
       },
       {
        "titel": "Übersetzungshilfen",
        "text": "Punkt $(x_0\\mid y_0)$: $f(x_0)=y_0$. Nullstelle: $f(x_0)=0$. Extrempunkt: $f'(x_0)=0$. Wendepunkt: $f''(x_0)=0$. Sattelpunkt: $f'(x_0)=0$ und $f''(x_0)=0$. Berührt die $x$-Achse: $f(x_0)=0$ und $f'(x_0)=0$. Tangentensteigung $m$: $f'(x_0)=m$."
       },
       {
        "titel": "Symmetrie nutzen",
        "text": "Achsensymmetrisch: nur gerade Exponenten ansetzen. Punktsymmetrisch zum Ursprung: nur ungerade. Das spart Unbekannte."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "„Der Graph hat bei $x=2$ einen Wendepunkt.“ Welche Gleichung folgt?",
        "optionen": [
         "$f(2)=0$",
         "$f'(2)=0$",
         "$f''(2)=0$",
         "$f'''(2)=0$"
        ],
        "richtig": 2,
        "weg": "Notwendige Bedingung für Wendepunkte."
       }
      ]
     },
     {
      "id": "rk-2",
      "titel": "Rekonstruktion üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Eine Parabel $f(x)=ax^2+bx+c$ hat den Scheitel $S(0\\mid 3)$. Was folgt?",
        "optionen": [
         "$b=0$ und $c=3$",
         "$a=0$ und $c=3$",
         "$b=3$",
         "$c=0$"
        ],
        "richtig": 0,
        "weg": "$f'(0)=b=0$ und $f(0)=c=3$."
       },
       {
        "typ": "zahl",
        "frage": "$f(x)=ax^2+3$ geht durch $P(2\\mid 11)$. Wie groß ist $a$?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$4a+3=11\\Rightarrow a=2$."
       },
       {
        "typ": "zahl",
        "frage": "Wie viele Bedingungen braucht man für eine ganzrationale Funktion 3. Grades ohne Symmetrie?",
        "loesung": 4,
        "toleranz": 0.001,
        "weg": "Vier Unbekannte $a,b,c,d$, also vier Gleichungen."
       },
       {
        "typ": "mc",
        "frage": "Eine Funktion 3. Grades ist punktsymmetrisch zum Ursprung. Welcher Ansatz passt?",
        "optionen": [
         "$f(x)=ax^3+bx$",
         "$f(x)=ax^3+bx^2$",
         "$f(x)=ax^3+c$",
         "$f(x)=ax^2+bx$"
        ],
        "richtig": 0,
        "weg": "Nur ungerade Exponenten."
       },
       {
        "typ": "zahl",
        "frage": "$f(x)=ax^3+bx$ hat bei $x=1$ einen Extrempunkt mit $f(1)=-2$. Wie groß ist $a$?",
        "loesung": 1,
        "toleranz": 0.001,
        "weg": "$f(1)=a+b=-2$, $f'(1)=3a+b=0$. Subtrahieren: $2a=2\\Rightarrow a=1$, $b=-3$."
       },
       {
        "typ": "mc",
        "frage": "„Der Graph berührt die $x$-Achse bei $x=4$.“ Welche zwei Gleichungen folgen?",
        "optionen": [
         "$f(4)=0$ und $f'(4)=0$",
         "$f(4)=0$ und $f''(4)=0$",
         "$f'(4)=0$ und $f''(4)=0$",
         "nur $f(4)=0$"
        ],
        "richtig": 0,
        "weg": "Gemeinsamer Punkt ($f(4)=0$) und waagerechte Steigung wie die $x$-Achse ($f'(4)=0$)."
       }
      ]
     },
     {
      "id": "rk-3",
      "titel": "Trassierung",
      "typ": "input",
      "karten": [
       {
        "titel": "Begriffe",
        "text": "Randkurve: eine Funktion, die den Rand eines Objekts bildet. Trasse: Verlauf einer Straße oder eines Gleises, stückweise aus Funktionsgraphen zusammengesetzt."
       },
       {
        "titel": "Übergang an der Stelle a",
        "text": "Sprungfrei (stetig): $f(a)=g(a)$. Knickfrei (differenzierbar): zusätzlich $f'(a)=g'(a)$. Krümmungsruckfrei: zusätzlich $f''(a)=g''(a)$."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Eine Straße $g(x)=0$ für $x\\leq 0$ geht in $f(x)=x^2$ über. Der Übergang bei $0$ ist …",
        "optionen": [
         "nur sprungfrei",
         "sprung- und knickfrei, aber nicht krümmungsruckfrei",
         "krümmungsruckfrei",
         "nicht sprungfrei"
        ],
        "richtig": 1,
        "weg": "$f(0)=0=g(0)$, $f'(0)=0=g'(0)$, aber $f''(0)=2\\neq 0=g''(0)$."
       }
      ]
     },
     {
      "id": "rk-4",
      "titel": "Extremwertprobleme",
      "typ": "input",
      "karten": [
       {
        "titel": "Worum geht es?",
        "text": "Eine Größe soll möglichst groß oder klein werden, z. B. Fläche, Volumen oder Kosten."
       },
       {
        "titel": "Vorgehen",
        "text": "1. Skizze, Bezeichnungen. 2. Hauptbedingung: Formel für die zu optimierende Größe. 3. Nebenbedingung: Zusammenhang der Variablen. 4. Zielfunktion: Nebenbedingung auflösen und einsetzen, sodass nur eine Variable bleibt. 5. Zweimal ableiten. 6. $Z'(x)=0$ lösen. 7. Mit $Z''$ Max oder Min nachweisen. 8. Randwerte prüfen. 9. Restliche Größen berechnen."
       },
       {
        "titel": "Beispiel",
        "text": "Rechteck mit Umfang $20$, Fläche maximal. HB: $A=a\\cdot b$. NB: $2a+2b=20\\Rightarrow b=10-a$. ZF: $A(a)=10a-a^2$. $A'(a)=10-2a=0\\Rightarrow a=5$, $A''=-2<0$. Also Quadrat mit $a=b=5$, $A=25$."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Was ist die Hauptbedingung?",
        "optionen": [
         "die Formel der Größe, die optimiert werden soll",
         "der Zusammenhang zwischen den Variablen",
         "die zweite Ableitung",
         "der Definitionsbereich"
        ],
        "richtig": 0,
        "weg": "Die Hauptbedingung beschreibt die Zielgröße, die Nebenbedingung den Zusammenhang."
       }
      ]
     },
     {
      "id": "rk-5",
      "titel": "Optimieren üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Zwei positive Zahlen haben die Summe $12$. Wie groß ist ihr Produkt höchstens?",
        "loesung": 36,
        "toleranz": 0.001,
        "weg": "$P(x)=x(12-x)$, $P'(x)=12-2x=0\\Rightarrow x=6$. $P=36$."
       },
       {
        "typ": "zahl",
        "frage": "Ein Rechteck liegt mit einer Seite an einer Mauer, die anderen drei Seiten bilden einen Zaun von $40$ m. Wie groß ist die maximale Fläche in m²?",
        "loesung": 200,
        "toleranz": 0.01,
        "weg": "NB: $2a+b=40\\Rightarrow b=40-2a$. $A(a)=40a-2a^2$, $A'(a)=40-4a=0\\Rightarrow a=10$, $b=20$. $A=200$."
       },
       {
        "typ": "zahl",
        "frage": "Aus einem quadratischen Blech mit $12$ cm Seitenlänge schneidet man an den Ecken Quadrate der Seite $x$ aus und faltet eine offene Schachtel. Für welches $x$ (in cm) wird das Volumen maximal?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$V(x)=x(12-2x)^2$. $V'(x)=(12-2x)^2-4x(12-2x)=(12-2x)(12-6x)=0\\Rightarrow x=2$ (da $x=6$ kein Volumen gibt). $V(2)=128$."
       },
       {
        "typ": "mc",
        "frage": "Warum prüft man am Ende die Randwerte?",
        "optionen": [
         "Das Maximum kann auch am Rand des Definitionsbereichs liegen",
         "weil $Z''$ sonst falsch ist",
         "damit die Nebenbedingung stimmt",
         "Randwerte sind immer Minima"
        ],
        "richtig": 0,
        "weg": "$Z'(x)=0$ findet nur lokale Extrema im Inneren. Am Rand kann die Zielfunktion noch größer oder kleiner sein."
       },
       {
        "typ": "zahl",
        "frage": "Der Punkt $P(u\\mid 9-u^2)$ mit $0<u<3$ und der Ursprung bilden ein Rechteck unter der Parabel. Für welches $u$ ist die Fläche $A(u)=u(9-u^2)$ maximal? (zwei Nachkommastellen)",
        "loesung": 1.7320508075688772,
        "toleranz": 0.01,
        "weg": "$A'(u)=9-3u^2=0\\Rightarrow u=\\sqrt3\\approx 1{,}73$. $A''(u)=-6u<0$."
       }
      ]
     },
     {
      "id": "rk-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$f(x)=ax^2+bx$ hat den Scheitel bei $x=2$ und geht durch $(1\\mid 3)$. Wie groß ist $a$?",
        "loesung": -1,
        "toleranz": 0.001,
        "weg": "$f'(2)=4a+b=0$, $f(1)=a+b=3$. Subtrahieren: $3a=-3\\Rightarrow a=-1$, $b=4$."
       },
       {
        "typ": "mc",
        "frage": "„Bei $x=1$ hat der Graph die Tangente $y=3x-2$.“ Welche Gleichungen folgen?",
        "optionen": [
         "$f(1)=1$ und $f'(1)=3$",
         "$f(1)=3$ und $f'(1)=1$",
         "$f(1)=-2$ und $f'(1)=3$",
         "$f'(1)=0$"
        ],
        "richtig": 0,
        "weg": "Tangentenpunkt: $y=3\\cdot1-2=1$, also $f(1)=1$. Steigung $f'(1)=3$."
       },
       {
        "typ": "mc",
        "frage": "Krümmungsruckfrei heißt bei $x=a$ …",
        "optionen": [
         "$f(a)=g(a)$",
         "$f(a)=g(a)$ und $f'(a)=g'(a)$",
         "$f(a)=g(a)$, $f'(a)=g'(a)$ und $f''(a)=g''(a)$",
         "$f''(a)=0$"
        ],
        "richtig": 2,
        "weg": "Alle drei Bedingungen müssen gelten."
       },
       {
        "typ": "zahl",
        "frage": "Ein Rechteck hat den Flächeninhalt $64$. Wie groß ist der kleinstmögliche Umfang?",
        "loesung": 32,
        "toleranz": 0.001,
        "weg": "$U(a)=2a+\\tfrac{128}{a}$, $U'(a)=2-\\tfrac{128}{a^2}=0\\Rightarrow a=8$. Quadrat, $U=32$."
       },
       {
        "typ": "zahl",
        "frage": "Wie viele Unbekannte hat der Ansatz für eine achsensymmetrische Funktion 4. Grades?",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "$f(x)=ax^4+bx^2+c$: drei Unbekannte."
       },
       {
        "typ": "mc",
        "frage": "Welcher Schritt kommt bei Extremwertproblemen direkt nach der Nebenbedingung?",
        "optionen": [
         "Zielfunktion aufstellen",
         "Randwerte prüfen",
         "zweite Ableitung bilden",
         "Skizze zeichnen"
        ],
        "richtig": 0,
        "weg": "Nebenbedingung auflösen und in die Hauptbedingung einsetzen ergibt die Zielfunktion."
       }
      ]
     }
    ]
   },
   {
    "id": "e-funktion",
    "titel": "e-Funktion: Ableiten, ln, Gleichungen",
    "thema": "efunktion",
    "ziel": "Du leitest e- und ln-Funktionen ab, löst Exponentialgleichungen und untersuchst Funktionen und Scharen mit e.",
    "quelle": "Merkteil 13 S. 7–26 und 36–49",
    "lektionen": [
     {
      "id": "ef-1",
      "titel": "Die Eulersche Zahl e",
      "typ": "input",
      "karten": [
       {
        "titel": "Zinsen immer öfter",
        "text": "$1$ Mio. € werden $10$ Jahre angelegt, insgesamt $100\\,\\%$ Zinsen. Jährlich verzinst ($10\\,\\%$ pro Jahr): $1\\cdot\\left(1+\\tfrac{1}{10}\\right)^{10}\\approx 2{,}594$ Mio. €. Halbjährlich: $\\left(1+\\tfrac{1}{20}\\right)^{20}\\approx 2{,}653$. Je kürzer die Zeiträume, desto mehr, aber nie mehr als etwa $2{,}718$ Mio. €."
       },
       {
        "titel": "Die Eulersche Zahl",
        "text": "Der Grenzwert ist eine irrationale Zahl. Er heißt Eulersche Zahl $e\\approx 2{,}718281828$. Die Funktion $f(x)=e^x$ heißt natürliche Exponentialfunktion oder e-Funktion. Mit ihr modelliert man natürliches Wachstum.",
        "formel": "e=\\lim_{n\\to\\infty}\\left(1+\\frac{1}{n}\\right)^{n}"
       },
       {
        "titel": "Eigenschaften von e hoch x",
        "text": "Definitionsbereich $\\mathbb{R}$, Wertebereich $y>0$. Keine Nullstelle. Schnittpunkt mit der $y$-Achse $(0\\mid 1)$. Streng monoton steigend. Für $x\\to-\\infty$ geht $e^x\\to 0$, die $x$-Achse ist waagerechte Asymptote. Für $x\\to\\infty$ geht $e^x\\to\\infty$."
       },
       {
        "titel": "Verschieben, spiegeln, strecken",
        "text": "$e^x+1$: um $1$ nach oben. $e^{x-2}$: um $2$ nach rechts. $-e^x$: an der $x$-Achse gespiegelt. $e^{-x}$: an der $y$-Achse gespiegelt. $2e^x$: mit Faktor $2$ in $y$-Richtung gestreckt."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Berechne $\\left(1+\\tfrac{1}{100}\\right)^{100}$ auf drei Nachkommastellen.",
        "loesung": 2.7048138294215285,
        "toleranz": 0.001,
        "weg": "$1{,}01^{100}\\approx 2{,}705$. Schon nah an $e\\approx 2{,}718$, aber noch darunter."
       },
       {
        "typ": "mc",
        "frage": "Wie entsteht der Graph von $g(x)=e^{x-2}$ aus dem von $e^x$?",
        "optionen": [
         "Verschiebung um $2$ nach rechts",
         "Verschiebung um $2$ nach links",
         "Verschiebung um $2$ nach unten",
         "Streckung mit Faktor $2$"
        ],
        "richtig": 0,
        "weg": "Ein Minus im Exponenten zusammen mit $x$ verschiebt nach rechts: Der Wert $e^0=1$ wird jetzt erst bei $x=2$ erreicht."
       }
      ]
     },
     {
      "id": "ef-2",
      "titel": "e-Funktionen ableiten",
      "typ": "input",
      "karten": [
       {
        "titel": "Die e-Funktion bleibt",
        "text": "Die Ableitung der e-Funktion ist die e-Funktion selbst. Steigung und Funktionswert sind an jeder Stelle gleich.",
        "formel": "(e^{x})'=e^{x}"
       },
       {
        "titel": "Andere Basen",
        "text": "Für $f(x)=a^x$ gilt $f'(x)=f'(0)\\cdot a^x$. Der Faktor $f'(0)$ ist genau $\\ln(a)$. Nur bei $a=e$ ist er $1$.",
        "formel": "(a^{x})'=\\ln(a)\\cdot a^{x}"
       },
       {
        "titel": "Kettenregel im Exponenten",
        "text": "Bei $e^{g(x)}$ steckt die innere Funktion im Exponenten. Äußere Ableitung mal innere Ableitung. Beispiel: $f(x)=5e^{-2x+7}$, innere Ableitung $-2$, also $f'(x)=5e^{-2x+7}\\cdot(-2)=-10e^{-2x+7}$.",
        "formel": "\\left(e^{g(x)}\\right)'=g'(x)\\cdot e^{g(x)}"
       },
       {
        "titel": "Produktregel mit e",
        "text": "$f(x)=x\\cdot e^{x}$: $u=x$, $v=e^x$. $f'(x)=1\\cdot e^x+x\\cdot e^x=(1+x)\\,e^x$. Tipp: $e^x$ ausklammern, dann sieht man Nullstellen der Ableitung sofort."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$f(x)=e^{3x}$. $f'(x)=\\;?$",
        "optionen": [
         "$3e^{3x}$",
         "$e^{3x}$",
         "$3xe^{3x-1}$",
         "$e^{3}$"
        ],
        "richtig": 0,
        "weg": "Innere Funktion $3x$, innere Ableitung $3$."
       }
      ]
     },
     {
      "id": "ef-3",
      "titel": "e-Funktionen ableiten üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$f(x)=4e^{-x}$. $f'(x)=\\;?$",
        "optionen": [
         "$-4e^{-x}$",
         "$4e^{-x}$",
         "$-4e^{x}$",
         "$4xe^{-x-1}$"
        ],
        "richtig": 0,
        "weg": "Innere Ableitung $-1$: $4e^{-x}\\cdot(-1)=-4e^{-x}$."
       },
       {
        "typ": "mc",
        "frage": "$f(x)=e^{x^2}$. $f'(x)=\\;?$",
        "optionen": [
         "$2x\\,e^{x^2}$",
         "$e^{2x}$",
         "$x^2e^{x^2-1}$",
         "$2e^{x^2}$"
        ],
        "richtig": 0,
        "weg": "Innere Funktion $x^2$, innere Ableitung $2x$."
       },
       {
        "typ": "zahl",
        "frage": "$f(x)=x^2\\cdot e^{x}$. Berechne $f'(1)$ auf zwei Nachkommastellen.",
        "loesung": 8.154845485377136,
        "toleranz": 0.01,
        "weg": "Produktregel: $f'(x)=2xe^x+x^2e^x=(x^2+2x)e^x$. $f'(1)=3e\\approx 8{,}15$."
       },
       {
        "typ": "zahl",
        "frage": "$f(x)=2^x$. Berechne $f'(0)$ auf drei Nachkommastellen.",
        "loesung": 0.6931471805599453,
        "toleranz": 0.001,
        "weg": "$f'(x)=\\ln(2)\\cdot 2^x$, also $f'(0)=\\ln 2\\approx 0{,}693$."
       },
       {
        "typ": "mc",
        "frage": "$f(x)=(2x+1)\\,e^{-x}$. $f'(x)=\\;?$",
        "optionen": [
         "$(1-2x)\\,e^{-x}$",
         "$(2x+3)\\,e^{-x}$",
         "$-2e^{-x}$",
         "$(2x-1)\\,e^{-x}$"
        ],
        "richtig": 0,
        "weg": "$u'v+uv'=2e^{-x}+(2x+1)(-e^{-x})=(2-2x-1)e^{-x}=(1-2x)e^{-x}$."
       },
       {
        "typ": "zahl",
        "frage": "$f(x)=e^{2x}$. Welche Steigung hat der Graph an der Stelle $x=0$?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$f'(x)=2e^{2x}$, $f'(0)=2\\cdot 1=2$."
       },
       {
        "typ": "mc",
        "frage": "$f(x)=e^{x}$. Wie sieht $f''(x)$ aus?",
        "optionen": [
         "$e^x$",
         "$0$",
         "$2e^x$",
         "$xe^{x}$"
        ],
        "richtig": 0,
        "weg": "Jede Ableitung der e-Funktion ist wieder $e^x$."
       }
      ]
     },
     {
      "id": "ef-4",
      "titel": "Die ln-Funktion",
      "typ": "input",
      "karten": [
       {
        "titel": "Umkehrfunktion von e hoch x",
        "text": "Spiegelt man $y=e^x$ an der Winkelhalbierenden $y=x$, erhält man die natürliche Logarithmusfunktion $y=\\ln(x)$. Die beiden heben sich gegenseitig auf.",
        "formel": "\\ln\\left(e^{x}\\right)=x \\qquad e^{\\ln(x)}=x"
       },
       {
        "titel": "Ableitung",
        "text": "Die Ableitung von $\\ln(x)$ ist $\\tfrac1x$. Verkettungen leitest du mit der Kettenregel ab, zum Beispiel $\\big(\\ln(3x)\\big)'=\\tfrac{1}{3x}\\cdot 3=\\tfrac1x$.",
        "formel": "\\big(\\ln(x)\\big)'=\\frac{1}{x}"
       },
       {
        "titel": "Eigenschaften von ln",
        "text": "Definitionsbereich $x>0$, Wertebereich $\\mathbb{R}$. Nullstelle $(1\\mid 0)$. Streng monoton steigend. Für $x\\to 0^+$ geht $\\ln(x)\\to-\\infty$ (die $y$-Achse ist senkrechte Asymptote), für $x\\to\\infty$ geht $\\ln(x)\\to\\infty$, aber sehr langsam. Keine Symmetrie."
       },
       {
        "titel": "Rechenregeln",
        "text": "$\\ln(a\\cdot b)=\\ln a+\\ln b$, $\\ln\\left(\\tfrac ab\\right)=\\ln a-\\ln b$, $\\ln\\left(a^r\\right)=r\\cdot\\ln a$. Jede Potenz lässt sich mit $e$ schreiben: $a^x=e^{x\\ln a}$."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Berechne $\\ln\\left(e^{5}\\right)-e^{\\ln 2}$.",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "$\\ln(e^5)=5$ und $e^{\\ln 2}=2$. Also $5-2=3$."
       }
      ]
     },
     {
      "id": "ef-5",
      "titel": "Exponentialgleichungen",
      "typ": "input",
      "karten": [
       {
        "titel": "Was ist das?",
        "text": "Eine Exponentialgleichung hat die Unbekannte im Exponenten. Du brauchst Äquivalenzumformungen, Potenzgesetze und vor allem $\\ln(e^x)=x$. Wofür: Nullstellen und Schnittstellen von e-Funktionen."
       },
       {
        "titel": "Isolieren und ln anwenden",
        "text": "$0=2e^{\\frac12x}-1$. Erst die Potenz allein stellen: $e^{\\frac12x}=\\tfrac12$. Dann $\\ln$ auf beiden Seiten: $\\tfrac12x=\\ln\\left(\\tfrac12\\right)$, also $x=2\\ln\\left(\\tfrac12\\right)=-2\\ln 2\\approx-1{,}386$."
       },
       {
        "titel": "Ausklammern",
        "text": "$e^{2x}-a\\cdot e^{x}=0$. $e^x$ ausklammern: $e^x\\left(e^x-a\\right)=0$. Satz vom Nullprodukt: $e^x=0$ hat keine Lösung, denn $e^x>0$. Bleibt $e^x=a$, also $x=\\ln a$ (für $a>0$)."
       },
       {
        "titel": "Substitution",
        "text": "$e^{2x}-3e^x+2=0$. Setze $z=e^x$, dann ist $e^{2x}=z^2$: $z^2-3z+2=0$, also $z=1$ oder $z=2$. Zurück: $e^x=1\\Rightarrow x=0$ und $e^x=2\\Rightarrow x=\\ln 2$. Negative $z$ fallen weg."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Löse $3e^{x}=12$. Gib $x$ auf drei Nachkommastellen an.",
        "loesung": 1.3862943611198906,
        "toleranz": 0.001,
        "weg": "$e^x=4$, also $x=\\ln 4\\approx 1{,}386$."
       }
      ]
     },
     {
      "id": "ef-6",
      "titel": "Exponentialgleichungen lösen",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Löse $e^{2x-1}=7$. Gib $x$ auf zwei Nachkommastellen an.",
        "loesung": 1.4729550745276567,
        "toleranz": 0.01,
        "weg": "$2x-1=\\ln 7$, also $x=\\tfrac{\\ln 7+1}{2}\\approx 1{,}47$."
       },
       {
        "typ": "zahl",
        "frage": "Nullstelle von $f(x)=4-2e^{0{,}5x}$? (zwei Nachkommastellen)",
        "loesung": 1.3862943611198906,
        "toleranz": 0.01,
        "weg": "$2e^{0{,}5x}=4\\Rightarrow e^{0{,}5x}=2\\Rightarrow 0{,}5x=\\ln 2\\Rightarrow x=2\\ln 2\\approx 1{,}39$."
       },
       {
        "typ": "mc",
        "frage": "Wie viele Lösungen hat $e^{x}=-3$?",
        "optionen": [
         "keine",
         "eine",
         "zwei",
         "unendlich viele"
        ],
        "richtig": 0,
        "weg": "$e^x$ ist immer positiv, kann also nie $-3$ sein."
       },
       {
        "typ": "mc",
        "frage": "Lösungen von $x\\cdot e^{x}-2e^{x}=0$?",
        "optionen": [
         "nur $x=2$",
         "$x=0$ und $x=2$",
         "nur $x=0$",
         "keine"
        ],
        "richtig": 0,
        "weg": "Ausklammern: $e^x(x-2)=0$. $e^x\\neq 0$, also nur $x=2$."
       },
       {
        "typ": "zahl",
        "frage": "Löse $e^{2x}-5e^{x}+6=0$. Gib die größere Lösung auf drei Nachkommastellen an.",
        "loesung": 1.0986122886681096,
        "toleranz": 0.001,
        "weg": "$z=e^x$: $z^2-5z+6=0$, $z=2$ oder $z=3$. Also $x=\\ln 2$ oder $x=\\ln 3\\approx 1{,}099$."
       },
       {
        "typ": "zahl",
        "frage": "Schnittstelle von $f(x)=e^{x}$ und $g(x)=4e^{-x}$? (drei Nachkommastellen)",
        "loesung": 0.6931471805599453,
        "toleranz": 0.001,
        "weg": "$e^x=4e^{-x}\\;\\big|\\cdot e^x$: $e^{2x}=4\\Rightarrow 2x=\\ln 4\\Rightarrow x=\\ln 2\\approx 0{,}693$."
       },
       {
        "typ": "zahl",
        "frage": "Löse $\\ln(x+1)=2$. (zwei Nachkommastellen)",
        "loesung": 6.38905609893065,
        "toleranz": 0.01,
        "weg": "$x+1=e^2\\Rightarrow x=e^2-1\\approx 6{,}39$."
       }
      ]
     },
     {
      "id": "ef-7",
      "titel": "Kurvendiskussion und Scharen mit e",
      "typ": "input",
      "karten": [
       {
        "titel": "Ablauf wie immer",
        "text": "Ableitungen bilden, $f(x)=0$ für Nullstellen, $f'(x)=0$ und $f''$ für Extrempunkte, $f''(x)=0$ und $f'''$ für Wendepunkte, $y$-Werte ausrechnen. Neu bei e: $e^{\\dots}$ ausklammern und nutzen, dass $e^{\\dots}$ nie null ist."
       },
       {
        "titel": "Beispiel x mal e hoch minus x",
        "text": "$f(x)=x\\,e^{-x}$. $f'(x)=(1-x)e^{-x}$, $f''(x)=(x-2)e^{-x}$. Extremstelle bei $x=1$, $f''(1)<0$: Hochpunkt $\\left(1\\mid \\tfrac1e\\right)$. Wendepunkt bei $x=2$. Für $x\\to\\infty$ gewinnt $e^{-x}$ gegen $x$, also $f(x)\\to 0$."
       },
       {
        "titel": "e gewinnt immer",
        "text": "Für jedes Polynom $p$ gilt $\\lim\\limits_{x\\to\\infty}\\tfrac{p(x)}{e^x}=0$ und $\\lim\\limits_{x\\to-\\infty}p(x)\\,e^x=0$. Die e-Funktion bestimmt das Verhalten im Unendlichen."
       },
       {
        "titel": "Schar mit e",
        "text": "$f_a(x)=e^{2x}-a\\,e^x$ mit $a>0$. Nullstelle: $e^x(e^x-a)=0\\Rightarrow x=\\ln a$. $f_a'(x)=2e^{2x}-a\\,e^x=e^x(2e^x-a)=0\\Rightarrow x=\\ln\\left(\\tfrac a2\\right)$. Einsetzen: Tiefpunkt $\\left(\\ln\\tfrac a2\\mid -\\tfrac{a^2}{4}\\right)$. Für $x\\to-\\infty$ geht $f_a(x)\\to 0$, für $x\\to\\infty$ geht $f_a(x)\\to\\infty$."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$f(x)=x\\,e^{-x}$. $y$-Wert des Hochpunkts? (drei Nachkommastellen)",
        "loesung": 0.36787944117144233,
        "toleranz": 0.001,
        "weg": "$f(1)=1\\cdot e^{-1}=\\tfrac1e\\approx 0{,}368$."
       }
      ]
     },
     {
      "id": "ef-8",
      "titel": "e-Funktionen untersuchen",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$f(x)=(x-1)\\,e^{x}$. An welcher Stelle hat $f$ ein Extremum?",
        "loesung": 0,
        "toleranz": 0.001,
        "weg": "$f'(x)=e^x+(x-1)e^x=x\\,e^x=0\\Rightarrow x=0$."
       },
       {
        "typ": "mc",
        "frage": "$f(x)=(x-1)\\,e^{x}$. Was ist der Punkt $(0\\mid -1)$?",
        "optionen": [
         "Tiefpunkt",
         "Hochpunkt",
         "Wendepunkt",
         "Sattelpunkt"
        ],
        "richtig": 0,
        "weg": "$f''(x)=(x+1)e^x$, $f''(0)=1>0$, also Tiefpunkt. $f(0)=-1$."
       },
       {
        "typ": "mc",
        "frage": "$\\lim\\limits_{x\\to-\\infty}x^3e^{x}=\\;?$",
        "optionen": [
         "$0$",
         "$-\\infty$",
         "$\\infty$",
         "$1$"
        ],
        "richtig": 0,
        "weg": "Die e-Funktion gewinnt: $e^x\\to 0$ schneller, als $x^3$ wächst."
       },
       {
        "typ": "zahl",
        "frage": "$f_a(x)=e^{2x}-a\\,e^{x}$. Für welches $a$ liegt die Nullstelle bei $x=\\ln 5$?",
        "loesung": 5,
        "toleranz": 0.001,
        "weg": "Nullstelle $x=\\ln a$, also $a=5$."
       },
       {
        "typ": "zahl",
        "frage": "$f_4(x)=e^{2x}-4e^{x}$. $y$-Wert des Tiefpunkts?",
        "loesung": -4,
        "toleranz": 0.001,
        "weg": "$-\\tfrac{a^2}{4}=-\\tfrac{16}{4}=-4$. Probe: $x=\\ln 2$, $f_4(\\ln 2)=4-8=-4$."
       },
       {
        "typ": "mc",
        "frage": "Welche Kurve beschreibt die Tiefpunkte $\\left(\\ln\\tfrac a2\\mid -\\tfrac{a^2}{4}\\right)$ der Schar (Ortskurve)?",
        "optionen": [
         "$y=-e^{2x}$",
         "$y=-\\tfrac14e^{x}$",
         "$y=-e^{x}$",
         "$y=-x^2$"
        ],
        "richtig": 0,
        "weg": "$x=\\ln\\tfrac a2\\Rightarrow a=2e^x$. In $y=-\\tfrac{a^2}{4}$ einsetzen: $y=-\\tfrac{4e^{2x}}{4}=-e^{2x}$."
       },
       {
        "typ": "zahl",
        "frage": "$f(x)=x\\,e^{-x}$. An welcher Stelle liegt der Wendepunkt?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$f''(x)=(x-2)e^{-x}=0\\Rightarrow x=2$, und $f'''(2)\\neq 0$."
       }
      ]
     },
     {
      "id": "ef-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$f(x)=3e^{-2x}$. $f'(x)=\\;?$",
        "optionen": [
         "$-6e^{-2x}$",
         "$3e^{-2x}$",
         "$6e^{-2x}$",
         "$-6xe^{-2x}$"
        ],
        "richtig": 0,
        "weg": "$3\\cdot(-2)\\cdot e^{-2x}$."
       },
       {
        "typ": "zahl",
        "frage": "Löse $5e^{x}-10=0$. (drei Nachkommastellen)",
        "loesung": 0.6931471805599453,
        "toleranz": 0.001,
        "weg": "$e^x=2\\Rightarrow x=\\ln 2\\approx 0{,}693$."
       },
       {
        "typ": "mc",
        "frage": "$\\big(\\ln(x^2)\\big)'=\\;?$",
        "optionen": [
         "$\\tfrac2x$",
         "$\\tfrac{1}{x^2}$",
         "$2\\ln x$",
         "$\\tfrac{2}{x^2}$"
        ],
        "richtig": 0,
        "weg": "$\\tfrac{1}{x^2}\\cdot 2x=\\tfrac2x$. Oder: $\\ln(x^2)=2\\ln x$."
       },
       {
        "typ": "mc",
        "frage": "Welche Aussage über $\\ln(x)$ ist falsch?",
        "optionen": [
         "Sie ist für alle $x$ definiert",
         "Sie hat die Nullstelle $x=1$",
         "Sie ist streng monoton steigend",
         "Sie ist die Umkehrfunktion von $e^x$"
        ],
        "richtig": 0,
        "weg": "$\\ln$ ist nur für $x>0$ definiert."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $\\lim\\limits_{n\\to\\infty}\\left(1+\\tfrac1n\\right)^{n}$ auf drei Nachkommastellen.",
        "loesung": 2.718281828459045,
        "toleranz": 0.001,
        "weg": "Das ist die Definition von $e\\approx 2{,}718$."
       },
       {
        "typ": "zahl",
        "frage": "$f(x)=(2-x)\\,e^{x}$. An welcher Stelle liegt der Hochpunkt?",
        "loesung": 1,
        "toleranz": 0.001,
        "weg": "$f'(x)=-e^x+(2-x)e^x=(1-x)e^x=0\\Rightarrow x=1$. $f''(1)=-e<0$."
       },
       {
        "typ": "zahl",
        "frage": "Löse $e^{2x}-e^{x}=0$.",
        "loesung": 0,
        "toleranz": 0.001,
        "weg": "$e^x(e^x-1)=0\\Rightarrow e^x=1\\Rightarrow x=0$."
       },
       {
        "typ": "mc",
        "frage": "Der Graph von $h(x)=-e^{x}$ entsteht aus $e^x$ durch …",
        "optionen": [
         "Spiegeln an der $x$-Achse",
         "Spiegeln an der $y$-Achse",
         "Verschieben nach unten",
         "Spiegeln an $y=x$"
        ],
        "richtig": 0,
        "weg": "Das Minus vor der Funktion dreht alle $y$-Werte um."
       }
      ]
     }
    ]
   },
   {
    "id": "wachstum",
    "titel": "Wachstum und Zerfall",
    "thema": "efunktion",
    "ziel": "Du modellierst Wachstums- und Zerfallsprozesse mit der e-Funktion und berechnest Verdopplungs- und Halbwertszeiten.",
    "quelle": "Lehrplan 4.1 (Exponentialfunktionen zur Modellierung), Merkteil 13 S. 8–10",
    "lektionen": [
     {
      "id": "wz-1",
      "titel": "Exponentielles Wachstum",
      "typ": "input",
      "karten": [
       {
        "titel": "Das Modell",
        "text": "Ein Bestand $f(t)$ wächst exponentiell, wenn er in gleichen Zeitspannen um den gleichen Faktor wächst. Mit $e$ geschrieben: $f(0)$ ist der Anfangsbestand, $k$ die Wachstumskonstante. $k>0$: Wachstum. $k<0$: Zerfall.",
        "formel": "f(t)=f(0)\\cdot e^{k\\cdot t}"
       },
       {
        "titel": "Von a hoch t zu e hoch kt",
        "text": "Wächst etwas um $5\\,\\%$ pro Jahr, ist der Faktor $a=1{,}05$: $f(t)=f(0)\\cdot 1{,}05^t$. Wegen $a^t=e^{t\\ln a}$ ist $k=\\ln(1{,}05)\\approx 0{,}0488$."
       },
       {
        "titel": "Verdopplung und Halbierung",
        "text": "Verdopplungszeit: $e^{kT}=2\\Rightarrow T_D=\\tfrac{\\ln 2}{k}$. Halbwertszeit bei Zerfall: $e^{kT}=\\tfrac12\\Rightarrow T_H=\\tfrac{\\ln 2}{|k|}$. Beides hängt nicht vom Anfangsbestand ab.",
        "formel": "T_D=\\frac{\\ln 2}{k}\\qquad T_H=\\frac{\\ln 2}{|k|}"
       },
       {
        "titel": "Änderungsrate",
        "text": "$f'(t)=k\\cdot f(t)$: Die Wachstumsgeschwindigkeit ist proportional zum Bestand. Je mehr da ist, desto schneller wächst es."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Eine Bakterienkultur wächst nach $f(t)=200\\cdot e^{0{,}3t}$ ($t$ in Stunden). Wie viele Bakterien sind es nach $5$ Stunden? (ganze Zahl)",
        "loesung": 896.337814067613,
        "toleranz": 1,
        "weg": "$200\\cdot e^{1{,}5}\\approx 896$."
       }
      ]
     },
     {
      "id": "wz-2",
      "titel": "Wachstum und Zerfall üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$f(t)=50\\cdot e^{0{,}2t}$. Verdopplungszeit? (zwei Nachkommastellen)",
        "loesung": 3.465735902799726,
        "toleranz": 0.01,
        "weg": "$T_D=\\tfrac{\\ln 2}{0{,}2}\\approx 3{,}47$."
       },
       {
        "typ": "zahl",
        "frage": "Ein Medikament wird mit $k=-0{,}1$ pro Stunde abgebaut. Halbwertszeit in Stunden? (zwei Nachkommastellen)",
        "loesung": 6.931471805599452,
        "toleranz": 0.01,
        "weg": "$T_H=\\tfrac{\\ln 2}{0{,}1}\\approx 6{,}93$ Stunden."
       },
       {
        "typ": "zahl",
        "frage": "Ein Kapital wächst um $3\\,\\%$ pro Jahr. Bestimme $k$ in $f(t)=f(0)\\cdot e^{kt}$. (vier Nachkommastellen)",
        "loesung": 0.02955880224154443,
        "toleranz": 0.0001,
        "weg": "$k=\\ln(1{,}03)\\approx 0{,}0296$."
       },
       {
        "typ": "zahl",
        "frage": "Ein Bestand wächst von $100$ (bei $t=0$) auf $150$ (bei $t=4$). Bestimme $k$. (drei Nachkommastellen)",
        "loesung": 0.1013662770270411,
        "toleranz": 0.001,
        "weg": "$100e^{4k}=150\\Rightarrow e^{4k}=1{,}5\\Rightarrow k=\\tfrac{\\ln 1{,}5}{4}\\approx 0{,}101$."
       },
       {
        "typ": "mc",
        "frage": "Welche Funktion beschreibt Zerfall?",
        "optionen": [
         "$f(t)=80\\,e^{-0{,}05t}$",
         "$f(t)=80\\,e^{0{,}05t}$",
         "$f(t)=80\\cdot 1{,}05^t$",
         "$f(t)=0{,}5\\,e^{t}$"
        ],
        "richtig": 0,
        "weg": "Zerfall heißt $k<0$ (oder Faktor $a<1$)."
       },
       {
        "typ": "zahl",
        "frage": "$f(t)=200\\,e^{-0{,}4t}$. Wann ist nur noch $50$ übrig? (zwei Nachkommastellen)",
        "loesung": 3.465735902799726,
        "toleranz": 0.01,
        "weg": "$e^{-0{,}4t}=\\tfrac14\\Rightarrow -0{,}4t=\\ln\\tfrac14\\Rightarrow t=\\tfrac{\\ln 4}{0{,}4}\\approx 3{,}47$. Das sind genau zwei Halbwertszeiten."
       },
       {
        "typ": "zahl",
        "frage": "$f(t)=200\\,e^{0{,}3t}$. Wie schnell wächst der Bestand bei $t=0$ (Bakterien pro Stunde)?",
        "loesung": 60,
        "toleranz": 0.01,
        "weg": "$f'(t)=0{,}3\\cdot f(t)$, $f'(0)=0{,}3\\cdot 200=60$."
       }
      ]
     },
     {
      "id": "wz-3",
      "titel": "Begrenztes Wachstum",
      "typ": "input",
      "karten": [
       {
        "titel": "Mit Grenze",
        "text": "Viele Prozesse laufen auf eine Schranke $S$ zu, etwa ein Tee, der auf Zimmertemperatur abkühlt. Der Abstand zur Schranke nimmt exponentiell ab.",
        "formel": "f(t)=S-\\big(S-f(0)\\big)\\cdot e^{-k\\cdot t}\\qquad k>0"
       },
       {
        "titel": "Änderungsrate",
        "text": "$f'(t)=k\\cdot\\big(S-f(t)\\big)$: Je näher der Bestand an der Schranke ist, desto langsamer ändert er sich. Für $t\\to\\infty$ geht $f(t)\\to S$."
       },
       {
        "titel": "Beispiel Tee",
        "text": "Tee mit $90\\,{}^\\circ$C, Zimmer $20\\,{}^\\circ$C, $k=0{,}05$ pro Minute. Abkühlung: $f(t)=20+70\\,e^{-0{,}05t}$. Hier ist $S=20$ und $S-f(0)=-70$, darum steht ein Plus da."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Tee: $f(t)=20+70\\,e^{-0{,}05t}$. Temperatur nach $10$ Minuten? (eine Nachkommastelle)",
        "loesung": 62.45714617988434,
        "toleranz": 0.1,
        "weg": "$20+70e^{-0{,}5}\\approx 62{,}5\\,{}^\\circ$C."
       }
      ]
     },
     {
      "id": "wz-4",
      "titel": "Begrenztes Wachstum üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$f(t)=500-400\\,e^{-0{,}2t}$. Gegen welchen Wert strebt $f$?",
        "optionen": [
         "$500$",
         "$400$",
         "$100$",
         "$0$"
        ],
        "richtig": 0,
        "weg": "$e^{-0{,}2t}\\to 0$, also $f(t)\\to 500$."
       },
       {
        "typ": "zahl",
        "frage": "$f(t)=500-400\\,e^{-0{,}2t}$. Anfangsbestand $f(0)$?",
        "loesung": 100,
        "toleranz": 0.001,
        "weg": "$500-400=100$."
       },
       {
        "typ": "zahl",
        "frage": "$f(t)=500-400\\,e^{-0{,}2t}$. Wann ist $f(t)=400$? (zwei Nachkommastellen)",
        "loesung": 6.931471805599452,
        "toleranz": 0.01,
        "weg": "$400e^{-0{,}2t}=100\\Rightarrow e^{-0{,}2t}=\\tfrac14\\Rightarrow t=\\tfrac{\\ln 4}{0{,}2}\\approx 6{,}93$."
       },
       {
        "typ": "zahl",
        "frage": "$f(t)=500-400\\,e^{-0{,}2t}$. Wachstumsgeschwindigkeit bei $t=0$?",
        "loesung": 80,
        "toleranz": 0.01,
        "weg": "$f'(t)=80e^{-0{,}2t}$, $f'(0)=80$. Oder $k(S-f(0))=0{,}2\\cdot 400$."
       },
       {
        "typ": "mc",
        "frage": "Tee kühlt nach $f(t)=20+70\\,e^{-0{,}05t}$ ab. Wann kühlt er am schnellsten ab?",
        "optionen": [
         "direkt am Anfang",
         "nach $20$ Minuten",
         "wenn er $20,{}^circ$C hat",
         "die Geschwindigkeit ist immer gleich"
        ],
        "richtig": 0,
        "weg": "$|f'(t)|=3{,}5\\,e^{-0{,}05t}$ ist bei $t=0$ am größten. Der Abstand zur Zimmertemperatur ist dort am größten."
       }
      ]
     },
     {
      "id": "wz-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$f(t)=1000\\,e^{0{,}04t}$. Verdopplungszeit? (eine Nachkommastelle)",
        "loesung": 17.328679513998633,
        "toleranz": 0.1,
        "weg": "$\\tfrac{\\ln 2}{0{,}04}\\approx 17{,}3$."
       },
       {
        "typ": "zahl",
        "frage": "Ein Stoff hat die Halbwertszeit $10$ Jahre. Wie groß ist $k$ in $f(t)=f(0)e^{kt}$? (vier Nachkommastellen)",
        "loesung": -0.06931471805599453,
        "toleranz": 0.0001,
        "weg": "$e^{10k}=\\tfrac12\\Rightarrow k=\\tfrac{\\ln 0{,}5}{10}\\approx-0{,}0693$."
       },
       {
        "typ": "mc",
        "frage": "$f(t)=80\\cdot 0{,}9^t$ in e-Schreibweise?",
        "optionen": [
         "$80\\,e^{\\ln(0{,}9)\\,t}$",
         "$80\\,e^{0{,}9t}$",
         "$80\\,e^{-0{,}9t}$",
         "$e^{80\\cdot 0{,}9t}$"
        ],
        "richtig": 0,
        "weg": "$a^t=e^{t\\ln a}$ mit $\\ln 0{,}9\\approx-0{,}105$."
       },
       {
        "typ": "zahl",
        "frage": "$f(t)=40-30\\,e^{-0{,}1t}$. Wert nach $5$ Zeiteinheiten? (zwei Nachkommastellen)",
        "loesung": 21.804080208621,
        "toleranz": 0.01,
        "weg": "$40-30e^{-0{,}5}\\approx 21{,}80$."
       },
       {
        "typ": "mc",
        "frage": "Was gilt beim exponentiellen Wachstum $f(t)=f(0)e^{kt}$?",
        "optionen": [
         "$f'(t)=k\\cdot f(t)$",
         "$f'(t)=k$",
         "$f'(t)=e^{t}$",
         "$f'(t)=k\\cdot(S-f(t))$"
        ],
        "richtig": 0,
        "weg": "Kettenregel: $f'(t)=f(0)\\cdot k\\cdot e^{kt}=k\\cdot f(t)$. Die letzte Option gehört zum begrenzten Wachstum."
       },
       {
        "typ": "zahl",
        "frage": "Eine Population wächst nach $f(t)=300\\,e^{0{,}1t}$. Nach wie vielen Jahren sind es $900$? (zwei Nachkommastellen)",
        "loesung": 10.986122886681095,
        "toleranz": 0.01,
        "weg": "$e^{0{,}1t}=3\\Rightarrow t=10\\ln 3\\approx 10{,}99$."
       }
      ]
     }
    ]
   },
   {
    "id": "trigonometrie",
    "titel": "Sinus und Kosinus",
    "thema": "kurvendiskussion",
    "ziel": "Du liest Amplitude, Periode und Verschiebung aus Sinusfunktionen ab, leitest sie ab und bildest Stammfunktionen.",
    "quelle": "Lehrplan 4.1 (erhöhtes Niveau), Merkteil 13 S. 15",
    "lektionen": [
     {
      "id": "tg-1",
      "titel": "Sinus und Kosinus im Bogenmaß",
      "typ": "input",
      "karten": [
       {
        "titel": "Bogenmaß",
        "text": "In der Analysis rechnet man Winkel im Bogenmaß: $360^\\circ$ entsprechen $2\\pi$. Taschenrechner auf RAD stellen.",
        "formel": "x=\\frac{\\alpha}{180^\\circ}\\cdot\\pi"
       },
       {
        "titel": "Die Graphen",
        "text": "$\\sin$ und $\\cos$ sind für alle $x$ definiert, Wertebereich $[-1;1]$, Periode $2\\pi$. $\\sin$ ist punktsymmetrisch zum Ursprung, $\\cos$ achsensymmetrisch zur $y$-Achse. $\\cos(x)=\\sin\\left(x+\\tfrac\\pi2\\right)$."
       },
       {
        "titel": "Wichtige Werte",
        "text": "$\\sin 0=0$, $\\sin\\tfrac\\pi2=1$, $\\sin\\pi=0$, $\\sin\\tfrac{3\\pi}{2}=-1$. $\\cos 0=1$, $\\cos\\tfrac\\pi2=0$, $\\cos\\pi=-1$. Nullstellen: $\\sin$ bei $k\\pi$, $\\cos$ bei $\\tfrac\\pi2+k\\pi$ ($k\\in\\mathbb{Z}$)."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Wie viel Grad sind $\\tfrac{\\pi}{3}$?",
        "loesung": 60,
        "toleranz": 0.001,
        "weg": "$\\tfrac{\\pi}{3}\\cdot\\tfrac{180^\\circ}{\\pi}=60^\\circ$."
       }
      ]
     },
     {
      "id": "tg-2",
      "titel": "Parameter in Sinusfunktionen",
      "typ": "input",
      "karten": [
       {
        "titel": "Die allgemeine Form",
        "text": "Jeder Parameter hat eine Aufgabe. Gehe in dieser Reihenfolge vor: Skizze von $\\sin$, Spiegeln, Strecken, Periode, Verschieben, ablesen.",
        "formel": "f(x)=a\\cdot\\sin\\big(b\\,(x-d)\\big)+c"
       },
       {
        "titel": "a und c",
        "text": "$|a|$ ist die Amplitude: Der Graph schwingt zwischen $c-|a|$ und $c+|a|$. Ein negatives $a$ spiegelt an der Mittellinie. $c$ verschiebt in $y$-Richtung, die Mittellinie ist $y=c$."
       },
       {
        "titel": "b und d",
        "text": "$b$ ändert die Periode: $p=\\tfrac{2\\pi}{b}$. Großes $b$ heißt schnelle Schwingung. $d$ verschiebt in $x$-Richtung (bei $x-d$ nach rechts).",
        "formel": "p=\\frac{2\\pi}{b}"
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Welche Periode hat $f(x)=3\\sin(4x)$? (drei Nachkommastellen)",
        "loesung": 1.5707963267948966,
        "toleranz": 0.001,
        "weg": "$p=\\tfrac{2\\pi}{4}=\\tfrac\\pi2\\approx 1{,}571$."
       }
      ]
     },
     {
      "id": "tg-3",
      "titel": "Sinusfunktionen ablesen",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Amplitude von $f(x)=-2\\sin(3x)+1$?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$|a|=|-2|=2$. Das Minus spiegelt nur."
       },
       {
        "typ": "zahl",
        "frage": "Größter Funktionswert von $f(x)=-2\\sin(3x)+1$?",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "Mittellinie $y=1$, Amplitude $2$: Maximum $1+2=3$."
       },
       {
        "typ": "zahl",
        "frage": "Periode von $f(x)=\\cos\\left(\\tfrac{\\pi}{2}x\\right)$?",
        "loesung": 4,
        "toleranz": 0.001,
        "weg": "$p=\\tfrac{2\\pi}{\\pi/2}=4$."
       },
       {
        "typ": "mc",
        "frage": "Ein Sinus schwingt zwischen $-1$ und $5$ mit Periode $\\pi$. Welche Funktion passt?",
        "optionen": [
         "$3\\sin(2x)+2$",
         "$5\\sin(2x)-1$",
         "$3\\sin\\left(\\tfrac12x\\right)+2$",
         "$6\\sin(\\pi x)+2$"
        ],
        "richtig": 0,
        "weg": "Mittellinie $\\tfrac{-1+5}{2}=2$, Amplitude $3$, $b=\\tfrac{2\\pi}{\\pi}=2$."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $f\\left(\\tfrac{\\pi}{4}\\right)$ für $f(x)=-2\\sin(2x)$.",
        "loesung": -2,
        "toleranz": 0.001,
        "weg": "$-2\\sin\\left(\\tfrac\\pi2\\right)=-2\\cdot 1=-2$."
       },
       {
        "typ": "mc",
        "frage": "Wie entsteht $g(x)=\\sin\\left(x-\\tfrac{\\pi}{2}\\right)$ aus $\\sin x$?",
        "optionen": [
         "um $\\tfrac\\pi2$ nach rechts verschoben",
         "um $\\tfrac\\pi2$ nach links verschoben",
         "um $\\tfrac\\pi2$ nach oben verschoben",
         "Periode halbiert"
        ],
        "richtig": 0,
        "weg": "$x-d$ mit $d=\\tfrac\\pi2$: Verschiebung nach rechts. Übrigens ist $g(x)=-\\cos x$."
       }
      ]
     },
     {
      "id": "tg-4",
      "titel": "Ableiten und Integrieren",
      "typ": "input",
      "karten": [
       {
        "titel": "Ableitungen",
        "text": "Ableiten geht im Kreis: $\\sin\\to\\cos\\to-\\sin\\to-\\cos\\to\\sin$. Bei $\\sin(bx)$ kommt mit der Kettenregel der Faktor $b$ dazu.",
        "formel": "(\\sin x)'=\\cos x\\qquad(\\cos x)'=-\\sin x"
       },
       {
        "titel": "Beispiel",
        "text": "$f(x)=-2\\sin(2x)$. Äußere Ableitung $-2\\cos(2x)$, innere Ableitung $2$: $f'(x)=-4\\cos(2x)$."
       },
       {
        "titel": "Stammfunktionen",
        "text": "Rückwärts im Kreis. Bei innerer linearer Funktion $ax+b$ durch $a$ teilen.",
        "formel": "\\int\\sin x\\,dx=-\\cos x+C\\qquad\\int\\cos x\\,dx=\\sin x+C"
       },
       {
        "titel": "Lineare Verkettung",
        "text": "$\\int\\sin(ax+b)\\,dx=-\\tfrac1a\\cos(ax+b)+C$ und $\\int\\cos(ax+b)\\,dx=\\tfrac1a\\sin(ax+b)+C$. Probe durch Ableiten."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$f(x)=\\cos(3x)$. $f'(x)=\\;?$",
        "optionen": [
         "$-3\\sin(3x)$",
         "$3\\sin(3x)$",
         "$-\\sin(3x)$",
         "$\\sin(3x)$"
        ],
        "richtig": 0,
        "weg": "$(\\cos)'=-\\sin$, innere Ableitung $3$."
       }
      ]
     },
     {
      "id": "tg-5",
      "titel": "Sinus und Kosinus ableiten und integrieren",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$f(x)=\\sin(2x)$. Berechne $f'(0)$.",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$f'(x)=2\\cos(2x)$, $f'(0)=2$."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $\\displaystyle\\int_0^{\\pi}\\sin x\\,dx$.",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$[-\\cos x]_0^\\pi=-\\cos\\pi+\\cos 0=1+1=2$."
       },
       {
        "typ": "mc",
        "frage": "Stammfunktion von $f(x)=\\cos(2x)$?",
        "optionen": [
         "$\\tfrac12\\sin(2x)$",
         "$2\\sin(2x)$",
         "$-\\tfrac12\\sin(2x)$",
         "$\\sin(2x)$"
        ],
        "richtig": 0,
        "weg": "Durch die innere Ableitung $2$ teilen: $\\tfrac12\\sin(2x)$."
       },
       {
        "typ": "zahl",
        "frage": "$f(x)=\\sin x$. Wo liegt das erste Maximum für $x>0$? (drei Nachkommastellen)",
        "loesung": 1.5707963267948966,
        "toleranz": 0.001,
        "weg": "$f'(x)=\\cos x=0$ bei $x=\\tfrac\\pi2$, $f''(\\tfrac\\pi2)=-1<0$."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $\\displaystyle\\int_0^{\\pi/2}\\cos x\\,dx$.",
        "loesung": 1,
        "toleranz": 0.001,
        "weg": "$[\\sin x]_0^{\\pi/2}=1-0=1$."
       },
       {
        "typ": "mc",
        "frage": "$f(x)=x\\cdot\\sin x$. $f'(x)=\\;?$",
        "optionen": [
         "$\\sin x+x\\cos x$",
         "$\\cos x$",
         "$\\sin x-x\\cos x$",
         "$x\\cos x$"
        ],
        "richtig": 0,
        "weg": "Produktregel: $1\\cdot\\sin x+x\\cdot\\cos x$."
       }
      ]
     },
     {
      "id": "tg-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Periode von $f(x)=5\\sin(\\pi x)$?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$p=\\tfrac{2\\pi}{\\pi}=2$."
       },
       {
        "typ": "zahl",
        "frage": "Kleinster Funktionswert von $f(x)=3\\cos(x)-1$?",
        "loesung": -4,
        "toleranz": 0.001,
        "weg": "$-1-3=-4$."
       },
       {
        "typ": "mc",
        "frage": "$f(x)=-2\\sin(2x)$. $f'(x)=\\;?$",
        "optionen": [
         "$-4\\cos(2x)$",
         "$4\\cos(2x)$",
         "$-2\\cos(2x)$",
         "$4\\sin(2x)$"
        ],
        "richtig": 0,
        "weg": "$-2\\cdot\\cos(2x)\\cdot 2$."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $\\displaystyle\\int_0^{\\pi/4}\\cos(2x)\\,dx$.",
        "loesung": 0.5,
        "toleranz": 0.001,
        "weg": "$\\left[\\tfrac12\\sin(2x)\\right]_0^{\\pi/4}=\\tfrac12\\sin\\tfrac\\pi2=\\tfrac12$."
       },
       {
        "typ": "zahl",
        "frage": "Wie viel ist $135^\\circ$ im Bogenmaß? (drei Nachkommastellen)",
        "loesung": 2.356194490192345,
        "toleranz": 0.001,
        "weg": "$\\tfrac{135}{180}\\pi=\\tfrac{3\\pi}{4}\\approx 2{,}356$."
       },
       {
        "typ": "mc",
        "frage": "Welche Symmetrie hat $f(x)=\\cos x$?",
        "optionen": [
         "achsensymmetrisch zur $y$-Achse",
         "punktsymmetrisch zum Ursprung",
         "keine",
         "beides"
        ],
        "richtig": 0,
        "weg": "$\\cos(-x)=\\cos x$."
       },
       {
        "typ": "zahl",
        "frage": "Wie groß ist die Fläche zwischen dem Graphen von $f(x)=2\\sin x$ und der $x$-Achse auf $[0;\\pi]$?",
        "loesung": 4,
        "toleranz": 0.001,
        "weg": "$2\\cdot\\int_0^\\pi\\sin x\\,dx=2\\cdot 2=4$."
       }
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "integralrechnung",
  "titel": "Integralrechnung",
  "einheiten": [
   {
    "id": "integral",
    "titel": "Integral und Hauptsatz",
    "thema": "efunktion",
    "ziel": "Du bildest Stammfunktionen, berechnest bestimmte Integrale mit dem Hauptsatz und kennst die Rechenregeln.",
    "quelle": "Merkteil S. 73–87, Formeldokument S. 5",
    "lektionen": [
     {
      "id": "ig-1",
      "titel": "Das bestimmte Integral",
      "typ": "input",
      "karten": [
       {
        "titel": "Ober- und Untersumme",
        "text": "Man nähert die Fläche unter dem Graphen mit $n$ Rechtecken an: einmal knapp darüber (Obersumme), einmal knapp darunter (Untersumme). Für $n\\to\\infty$ gehen beide gegen denselben Wert."
       },
       {
        "titel": "Definition",
        "text": "Eine stetige Funktion $f$ heißt auf $[a;b]$ integrierbar, wenn Ober- und Untersumme einen gemeinsamen Grenzwert haben. Dieser heißt bestimmtes Integral von $f$ von $a$ bis $b$.",
        "formel": "\\int_a^b f(x)\\,dx"
       },
       {
        "titel": "Flächenbilanz",
        "text": "Das bestimmte Integral gibt die Flächenbilanz zwischen Graph und $x$-Achse an. Flächen oberhalb der $x$-Achse zählen positiv, Flächen unterhalb negativ."
       },
       {
        "titel": "Integrieren und Differenzieren",
        "text": "Integrieren ist die Umkehrung des Differenzierens. Differenzieren: aus dem Bestand die momentane Änderungsrate. Integrieren: aus den Änderungsraten den Bestand."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Eine Funktion verläuft auf $[0;4]$ ganz unterhalb der $x$-Achse. Dann ist $\\int_0^4 f(x)\\,dx$ …",
        "optionen": [
         "positiv",
         "negativ",
         "null",
         "nicht definiert"
        ],
        "richtig": 1,
        "weg": "Flächen unterhalb der $x$-Achse gehen negativ in die Bilanz ein."
       }
      ]
     },
     {
      "id": "ig-2",
      "titel": "Stammfunktionen",
      "typ": "input",
      "karten": [
       {
        "titel": "Stammfunktion",
        "text": "$F$ heißt Stammfunktion von $f$, wenn $F'(x)=f(x)$ für jede Stelle $x$ gilt. Mit $F$ ist auch $F(x)+c$ eine Stammfunktion, denn die Konstante fällt beim Ableiten weg. Die Menge aller Stammfunktionen ist das unbestimmte Integral $\\int f(x)\\,dx$."
       },
       {
        "titel": "Potenzregel",
        "text": "Exponent um eins erhöhen, durch den neuen Exponenten teilen (für $n\\neq -1$).",
        "formel": "\\int x^n\\,dx=\\frac{x^{n+1}}{n+1}+c"
       },
       {
        "titel": "Faktor- und Summenregel",
        "text": "Konstante Faktoren bleiben stehen, Summen integriert man stückweise.",
        "formel": "\\int a\\cdot f(x)\\,dx=a\\int f(x)\\,dx\\qquad \\int\\big(f+g\\big)\\,dx=\\int f\\,dx+\\int g\\,dx"
       },
       {
        "titel": "Weitere Stammfunktionen",
        "text": "$\\int\\sin x\\,dx=-\\cos x+c$, $\\int\\cos x\\,dx=\\sin x+c$, $\\int e^x\\,dx=e^x+c$, $\\int\\tfrac1x\\,dx=\\ln|x|+c$. Bei linearer Verkettung durch die innere Ableitung teilen:",
        "formel": "\\int (10x+7)^3\\,dx=\\frac{1}{10}\\cdot\\frac{(10x+7)^4}{4}+c"
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Eine Stammfunktion von $f(x)=6x^2$ ist …",
        "optionen": [
         "$12x$",
         "$2x^3$",
         "$6x^3$",
         "$3x^2$"
        ],
        "richtig": 1,
        "weg": "$\\tfrac{6x^3}{3}=2x^3$. Probe: $(2x^3)'=6x^2$."
       }
      ]
     },
     {
      "id": "ig-3",
      "titel": "Stammfunktionen üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$\\int\\left(x^3+4x\\right)dx=\\;?$",
        "optionen": [
         "$\\tfrac14x^4+2x^2+c$",
         "$3x^2+4+c$",
         "$x^4+4x^2+c$",
         "$\\tfrac14x^4+4x^2+c$"
        ],
        "richtig": 0,
        "weg": "$\\tfrac{x^4}{4}+4\\cdot\\tfrac{x^2}{2}+c$."
       },
       {
        "typ": "mc",
        "frage": "$\\int\\cos x\\,dx=\\;?$",
        "optionen": [
         "$-\\sin x+c$",
         "$\\sin x+c$",
         "$\\cos x+c$",
         "$-\\cos x+c$"
        ],
        "richtig": 1,
        "weg": "$(\\sin x)'=\\cos x$."
       },
       {
        "typ": "mc",
        "frage": "$\\int e^{2x}\\,dx=\\;?$",
        "optionen": [
         "$2e^{2x}+c$",
         "$e^{2x}+c$",
         "$\\tfrac12e^{2x}+c$",
         "$\\tfrac{e^{2x+1}}{2x+1}+c$"
        ],
        "richtig": 2,
        "weg": "Lineare Verkettung: durch die innere Ableitung $2$ teilen."
       },
       {
        "typ": "mc",
        "frage": "$\\int\\dfrac{1}{x^2}\\,dx=\\;?$",
        "optionen": [
         "$-\\tfrac1x+c$",
         "$\\tfrac1x+c$",
         "$\\ln(x^2)+c$",
         "$-\\tfrac{2}{x^3}+c$"
        ],
        "richtig": 0,
        "weg": "$x^{-2}\\to\\tfrac{x^{-1}}{-1}=-\\tfrac1x$."
       },
       {
        "typ": "zahl",
        "frage": "$F$ ist die Stammfunktion von $f(x)=2x$ mit $F(0)=5$. Berechne $F(3)$.",
        "loesung": 14,
        "toleranz": 0.001,
        "weg": "$F(x)=x^2+c$, $F(0)=c=5$. $F(3)=9+5=14$."
       },
       {
        "typ": "mc",
        "frage": "Warum sind Stammfunktionen nicht eindeutig?",
        "optionen": [
         "Weil man beliebige Konstanten addieren kann, die beim Ableiten wegfallen",
         "Weil jede Funktion zwei Ableitungen hat",
         "Weil Integrale immer negativ sein können",
         "Sie sind eindeutig"
        ],
        "richtig": 0,
        "weg": "$(F+c)'=F'=f$ für jedes $c\\in\\mathbb R$."
       }
      ]
     },
     {
      "id": "ig-4",
      "titel": "Integralfunktion und Hauptsatz",
      "typ": "input",
      "karten": [
       {
        "titel": "Integralfunktion",
        "text": "Die Integralfunktion gibt die Flächenbilanz von einer festen unteren Grenze $a$ bis zu einer variablen Stelle $x$ an. Die untere Grenze ist immer eine Nullstelle: $I_a(a)=0$. Ist $f$ stetig, ist $I_a$ eine Stammfunktion von $f$.",
        "formel": "I_a(x)=\\int_a^x f(t)\\,dt \\qquad I_a'(x)=f(x)"
       },
       {
        "titel": "Hauptsatz (HDI)",
        "text": "Ist $F$ eine Stammfunktion der stetigen Funktion $f$, dann gilt:",
        "formel": "\\int_a^b f(x)\\,dx=\\Big[F(x)\\Big]_a^b=F(b)-F(a)"
       },
       {
        "titel": "Warum ist er so wichtig?",
        "text": "Er verbindet das bestimmte Integral (Fläche) mit dem unbestimmten Integral (Stammfunktion). Er zeigt, dass Integrieren die Umkehrung des Differenzierens ist, und macht das Rechnen viel einfacher als Ober- und Untersummen."
       },
       {
        "titel": "Vorgehen",
        "text": "1. Stammfunktion $F$ bestimmen. 2. $F(b)$: obere Grenze einsetzen. 3. $F(a)$: untere Grenze einsetzen. 4. Differenz $F(b)-F(a)$ bilden."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Berechne $\\displaystyle\\int_1^3(2x+1)\\,dx$.",
        "loesung": 10,
        "toleranz": 0.001,
        "weg": "$F(x)=x^2+x$. $F(3)-F(1)=12-2=10$."
       }
      ]
     },
     {
      "id": "ig-5",
      "titel": "Rechenregeln für Integrale",
      "typ": "input",
      "karten": [
       {
        "titel": "Grenzen vertauschen und gleiche Grenzen",
        "text": "Vertauscht man die Grenzen, ändert sich das Vorzeichen. Sind beide Grenzen gleich, ist das Integral null.",
        "formel": "\\int_a^b f\\,dx=-\\int_b^a f\\,dx \\qquad \\int_a^a f\\,dx=0"
       },
       {
        "titel": "Intervalle zusammensetzen",
        "text": "Man kann ein Integral an einer Zwischenstelle $c$ aufteilen.",
        "formel": "\\int_a^b f\\,dx+\\int_b^c f\\,dx=\\int_a^c f\\,dx"
       },
       {
        "titel": "Faktor und Summe",
        "text": "Konstante Faktoren darf man vor das Integral ziehen, Summen auseinanderziehen.",
        "formel": "\\int_a^b k\\,f\\,dx=k\\int_a^b f\\,dx \\qquad \\int_a^b(f+g)\\,dx=\\int_a^b f\\,dx+\\int_a^b g\\,dx"
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Es gilt $\\int_0^2 f(x)\\,dx=3$ und $\\int_2^5 f(x)\\,dx=-1$. Berechne $\\int_0^5 f(x)\\,dx$.",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "Intervalle zusammensetzen: $3+(-1)=2$."
       }
      ]
     },
     {
      "id": "ig-6",
      "titel": "Integrale berechnen",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Berechne $\\displaystyle\\int_0^2 x^2\\,dx$ (zwei Nachkommastellen).",
        "loesung": 2.6666666666666665,
        "toleranz": 0.01,
        "weg": "$\\left[\\tfrac{x^3}{3}\\right]_0^2=\\tfrac83\\approx 2{,}67$."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $\\displaystyle\\int_0^{\\pi}\\sin x\\,dx$.",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$[-\\cos x]_0^{\\pi}=-(-1)-(-1)=2$."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $\\displaystyle\\int_{-1}^{1}x^3\\,dx$.",
        "loesung": 0,
        "toleranz": 0.001,
        "weg": "$\\left[\\tfrac{x^4}{4}\\right]_{-1}^{1}=\\tfrac14-\\tfrac14=0$. Punktsymmetrie: Die Teilflächen heben sich auf."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $\\displaystyle\\int_1^{e}\\frac1x\\,dx$.",
        "loesung": 1,
        "toleranz": 0.001,
        "weg": "$[\\ln x]_1^e=1-0=1$."
       },
       {
        "typ": "zahl",
        "frage": "Es gilt $\\int_1^4 f(x)\\,dx=6$. Berechne $\\int_4^1 3f(x)\\,dx$.",
        "loesung": -18,
        "toleranz": 0.001,
        "weg": "Faktor herausziehen: $3\\cdot 6=18$. Grenzen vertauscht: $-18$."
       },
       {
        "typ": "zahl",
        "frage": "$I_1(x)=\\int_1^x 2t\\,dt$. Berechne $I_1(3)$.",
        "loesung": 8,
        "toleranz": 0.001,
        "weg": "$I_1(x)=x^2-1$, also $I_1(3)=8$."
       },
       {
        "typ": "mc",
        "frage": "$I(x)=\\int_0^x e^{-t^2}\\,dt$. Was ist $I'(x)$?",
        "optionen": [
         "$e^{-x^2}$",
         "$-2xe^{-x^2}$",
         "$e^{-t^2}$",
         "$0$"
        ],
        "richtig": 0,
        "weg": "Formeldokument: Die Ableitung der Integralfunktion ist die Integrandenfunktion an der Stelle $x$."
       }
      ]
     },
     {
      "id": "ig-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Berechne $\\displaystyle\\int_0^1 3x^2\\,dx$.",
        "loesung": 1,
        "toleranz": 0.001,
        "weg": "$[x^3]_0^1=1$."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $\\displaystyle\\int_0^{\\ln 2}e^{x}\\,dx$.",
        "loesung": 1,
        "toleranz": 0.001,
        "weg": "$e^{\\ln 2}-e^0=2-1=1$."
       },
       {
        "typ": "mc",
        "frage": "Eine Stammfunktion von $f(x)=(3x-1)^4$ ist …",
        "optionen": [
         "$\\tfrac{(3x-1)^5}{15}$",
         "$\\tfrac{(3x-1)^5}{5}$",
         "$12(3x-1)^3$",
         "$(3x-1)^5$"
        ],
        "richtig": 0,
        "weg": "$\\tfrac15(3x-1)^5$ und durch die innere Ableitung $3$ teilen."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $\\displaystyle\\int_1^2\\left(4x^3-2\\right)dx$.",
        "loesung": 13,
        "toleranz": 0.001,
        "weg": "$[x^4-2x]_1^2=(16-4)-(1-2)=12+1=13$."
       },
       {
        "typ": "mc",
        "frage": "Welche Nullstelle hat die Integralfunktion $I_3(x)=\\int_3^x f(t)\\,dt$ sicher?",
        "optionen": [
         "$x=0$",
         "$x=3$",
         "$x=f(3)$",
         "keine"
        ],
        "richtig": 1,
        "weg": "$I_3(3)=\\int_3^3 f\\,dt=0$."
       },
       {
        "typ": "zahl",
        "frage": "$\\int_0^3 f(x)\\,dx=4$, $\\int_0^3 g(x)\\,dx=-2$. Berechne $\\int_0^3\\big(2f(x)+g(x)\\big)\\,dx$.",
        "loesung": 6,
        "toleranz": 0.001,
        "weg": "$2\\cdot4+(-2)=6$."
       },
       {
        "typ": "mc",
        "frage": "Was sagt der Hauptsatz?",
        "optionen": [
         "$\\int_a^b f\\,dx=F(b)-F(a)$",
         "$\\int_a^b f\\,dx=F(a)-F(b)$",
         "$\\int_a^b f\\,dx=f(b)-f(a)$",
         "$F'(x)=F(x)$"
        ],
        "richtig": 0,
        "weg": "Stammfunktion oben minus Stammfunktion unten."
       }
      ]
     }
    ]
   },
   {
    "id": "flaechen",
    "titel": "Flächen berechnen",
    "thema": "efunktion",
    "ziel": "Du berechnest Flächen zwischen Graph und x-Achse und zwischen zwei Graphen.",
    "quelle": "Merkteil S. 88–97",
    "lektionen": [
     {
      "id": "fl-1",
      "titel": "Flächen und die x-Achse",
      "typ": "input",
      "karten": [
       {
        "titel": "Oberhalb der x-Achse",
        "text": "Verläuft $f$ auf $[a;b]$ oberhalb der $x$-Achse, ist der Flächeninhalt einfach das bestimmte Integral."
       },
       {
        "titel": "Unterhalb der x-Achse",
        "text": "Verläuft $f$ unterhalb, ist das Integral negativ. Flächeninhalte sind positiv, also nimmt man den Betrag.",
        "formel": "A=\\left|\\int_a^b f(x)\\,dx\\right|"
       },
       {
        "titel": "Ober- und unterhalb",
        "text": "Das Integral liefert dann nur die Bilanz. Für die Gesamtfläche: 1. Nullstellen im Intervall bestimmen, sie werden zu neuen inneren Grenzen. 2. Einzelne Integrale berechnen. 3. Beträge addieren.",
        "formel": "A=\\left|\\int_a^{x_1} f\\,dx\\right|+\\left|\\int_{x_1}^{b} f\\,dx\\right|"
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Flächeninhalt zwischen $f(x)=x^2-4$ und der $x$-Achse auf $[-2;2]$? (zwei Nachkommastellen)",
        "loesung": 10.666666666666666,
        "toleranz": 0.01,
        "weg": "$\\left[\\tfrac{x^3}{3}-4x\\right]_{-2}^{2}=\\left(\\tfrac83-8\\right)-\\left(-\\tfrac83+8\\right)=-\\tfrac{32}{3}$. Betrag: $\\tfrac{32}{3}\\approx 10{,}67$."
       }
      ]
     },
     {
      "id": "fl-2",
      "titel": "Flächen mit der x-Achse üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Flächeninhalt zwischen $f(x)=-x^2+4x$ und der $x$-Achse (zwischen den Nullstellen)? (zwei Nachkommastellen)",
        "loesung": 10.666666666666666,
        "toleranz": 0.01,
        "weg": "Nullstellen $0$ und $4$. $\\left[-\\tfrac{x^3}{3}+2x^2\\right]_0^4=-\\tfrac{64}{3}+32=\\tfrac{32}{3}\\approx 10{,}67$."
       },
       {
        "typ": "zahl",
        "frage": "Fläche zwischen $f(x)=x^2-3x$ und der $x$-Achse?",
        "loesung": 4.5,
        "toleranz": 0.01,
        "weg": "Nullstellen $0$ und $3$. $\\left[\\tfrac{x^3}{3}-\\tfrac32x^2\\right]_0^3=9-13{,}5=-4{,}5$. Fläche $4{,}5$."
       },
       {
        "typ": "zahl",
        "frage": "Gesamtfläche zwischen $f(x)=x^3$ und der $x$-Achse auf $[-1;2]$?",
        "loesung": 4.25,
        "toleranz": 0.01,
        "weg": "Nullstelle $0$. $\\left|\\int_{-1}^0x^3dx\\right|=\\tfrac14$, $\\int_0^2x^3dx=4$. Summe $4{,}25$."
       },
       {
        "typ": "zahl",
        "frage": "Und die Flächenbilanz $\\int_{-1}^{2}x^3\\,dx$?",
        "loesung": 3.75,
        "toleranz": 0.01,
        "weg": "$4-\\tfrac14=3{,}75$. Die Fläche unter der Achse wird abgezogen."
       },
       {
        "typ": "zahl",
        "frage": "Gesamtfläche zwischen $f(x)=\\sin x$ und der $x$-Achse auf $[0;2\\pi]$?",
        "loesung": 4,
        "toleranz": 0.01,
        "weg": "Zwei Bögen mit je Fläche $2$. Das Integral allein wäre $0$."
       },
       {
        "typ": "mc",
        "frage": "Was ist der erste Schritt, wenn $f$ im Intervall die $x$-Achse schneidet?",
        "optionen": [
         "Nullstellen im Intervall bestimmen",
         "Integral über das ganze Intervall bilden",
         "Ableitung bilden",
         "den Betrag der Funktion bilden"
        ],
        "richtig": 0,
        "weg": "Die Nullstellen sind die neuen inneren Grenzen."
       }
      ]
     },
     {
      "id": "fl-3",
      "titel": "Fläche zwischen zwei Graphen",
      "typ": "input",
      "karten": [
       {
        "titel": "Vorgehen",
        "text": "1. Schnittstellen berechnen: $f(x)=g(x)$. 2. Sie sind die Grenzen. 3. Integral der Differenz bilden, Betrag nehmen. 4. Bei mehr als zwei Schnittstellen: Teilflächen einzeln berechnen und Beträge addieren.",
        "formel": "A=\\left|\\int_{x_1}^{x_2}\\big(f(x)-g(x)\\big)\\,dx\\right|"
       },
       {
        "titel": "Die x-Achse ist egal",
        "text": "Liegt einer der Graphen oder beide teilweise unterhalb der $x$-Achse, muss man nichts extra berechnen. Es zählt nur die Differenz $f-g$."
       },
       {
        "titel": "Negatives Ergebnis?",
        "text": "Kommt ein negatives Ergebnis heraus, hat man „untere minus obere“ Funktion gerechnet. Der Betrag liefert die Fläche."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Fläche zwischen $f(x)=x$ und $g(x)=x^2$? (zwei Nachkommastellen)",
        "loesung": 0.16666666666666666,
        "toleranz": 0.01,
        "weg": "Schnittstellen $0$ und $1$. $\\int_0^1(x-x^2)dx=\\tfrac12-\\tfrac13=\\tfrac16\\approx 0{,}17$."
       }
      ]
     },
     {
      "id": "fl-4",
      "titel": "Flächen zwischen Graphen üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Fläche zwischen $f(x)=4-x^2$ und $g(x)=x+2$?",
        "loesung": 4.5,
        "toleranz": 0.01,
        "weg": "$4-x^2=x+2\\Rightarrow x^2+x-2=0\\Rightarrow x=-2,\\,x=1$. $\\int_{-2}^{1}(2-x-x^2)dx=\\left[2x-\\tfrac{x^2}{2}-\\tfrac{x^3}{3}\\right]_{-2}^{1}=\\tfrac76+\\tfrac{10}{3}=4{,}5$."
       },
       {
        "typ": "zahl",
        "frage": "Fläche zwischen $f(x)=x^3$ und $g(x)=x$?",
        "loesung": 0.5,
        "toleranz": 0.01,
        "weg": "Schnittstellen $-1, 0, 1$. Zwei gleich große Teilflächen: $2\\int_0^1(x-x^3)dx=2\\left(\\tfrac12-\\tfrac14\\right)=0{,}5$."
       },
       {
        "typ": "zahl",
        "frage": "Fläche zwischen $f(x)=x^2+1$ und $g(x)=2x+1$? (zwei Nachkommastellen)",
        "loesung": 1.3333333333333333,
        "toleranz": 0.01,
        "weg": "$x^2=2x\\Rightarrow x=0,\\,x=2$. $\\int_0^2(2x-x^2)dx=4-\\tfrac83=\\tfrac43\\approx 1{,}33$."
       },
       {
        "typ": "mc",
        "frage": "Jemand rechnet $\\int_0^1(x^2-x)\\,dx$ und bekommt $-\\tfrac16$. Was ist passiert?",
        "optionen": [
         "Untere minus obere Funktion gerechnet, Fläche ist $\\tfrac16$",
         "Falsche Grenzen",
         "Die Fläche ist wirklich negativ",
         "Die Graphen schneiden sich nicht"
        ],
        "richtig": 0,
        "weg": "Auf $[0;1]$ liegt $x$ über $x^2$. Der Betrag liefert die Fläche $\\tfrac16$."
       },
       {
        "typ": "mc",
        "frage": "$f$ und $g$ liegen beide auf $[a;b]$ unterhalb der $x$-Achse. Was ändert das an der Rechnung?",
        "optionen": [
         "Nichts",
         "Man muss beide Integrale einzeln mit Betrag nehmen",
         "Man muss die Nullstellen von $f$ und $g$ dazunehmen",
         "Man rechnet $f+g$"
        ],
        "richtig": 0,
        "weg": "Bei Flächen zwischen zwei Graphen zählt nur $f-g$, die $x$-Achse spielt keine Rolle."
       }
      ]
     },
     {
      "id": "fl-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Fläche zwischen $f(x)=x^2-2x$ und der $x$-Achse? (zwei Nachkommastellen)",
        "loesung": 1.3333333333333333,
        "toleranz": 0.01,
        "weg": "Nullstellen $0, 2$. $\\left[\\tfrac{x^3}{3}-x^2\\right]_0^2=\\tfrac83-4=-\\tfrac43$. Fläche $\\tfrac43\\approx 1{,}33$."
       },
       {
        "typ": "zahl",
        "frage": "Fläche unter $f(x)=e^{x}$ auf $[0;1]$? (zwei Nachkommastellen)",
        "loesung": 1.718281828459045,
        "toleranz": 0.01,
        "weg": "$e-1\\approx 1{,}72$."
       },
       {
        "typ": "zahl",
        "frage": "Gesamtfläche zwischen $f(x)=2x-2$ und der $x$-Achse auf $[0;3]$?",
        "loesung": 5,
        "toleranz": 0.01,
        "weg": "Nullstelle $1$. $\\left|[x^2-2x]_0^1\\right|=1$, $[x^2-2x]_1^3=3-(-1)=4$. Summe $5$."
       },
       {
        "typ": "zahl",
        "frage": "Fläche zwischen $f(x)=x^2$ und $g(x)=4$?",
        "loesung": 10.666666666666666,
        "toleranz": 0.01,
        "weg": "Schnittstellen $\\pm2$. $\\int_{-2}^{2}(4-x^2)dx=16-\\tfrac{16}{3}=\\tfrac{32}{3}\\approx 10{,}67$."
       },
       {
        "typ": "mc",
        "frage": "Wann reicht ein einziges Integral für die Fläche zwischen Graph und $x$-Achse?",
        "optionen": [
         "wenn $f$ im Intervall keinen Vorzeichenwechsel hat",
         "immer",
         "nur wenn $f$ eine Gerade ist",
         "wenn $f(a)=f(b)$"
        ],
        "richtig": 0,
        "weg": "Ohne Nullstelle mit Vorzeichenwechsel liegt alles auf einer Seite, dann genügt der Betrag eines Integrals."
       },
       {
        "typ": "zahl",
        "frage": "Fläche zwischen $f(x)=\\sqrt{x}$ und $g(x)=x$? (zwei Nachkommastellen)",
        "loesung": 0.16666666666666666,
        "toleranz": 0.01,
        "weg": "Schnittstellen $0, 1$. $\\int_0^1(\\sqrt x-x)dx=\\tfrac23-\\tfrac12=\\tfrac16\\approx 0{,}17$."
       }
      ]
     }
    ]
   },
   {
    "id": "bestaende",
    "titel": "Bestände rekonstruieren",
    "thema": "efunktion",
    "ziel": "Du berechnest aus einer Änderungsrate die Bestandsänderung und die Bestandsfunktion.",
    "quelle": "Merkteil S. 98–106",
    "lektionen": [
     {
      "id": "bs-1",
      "titel": "Änderungsrate und Bestand",
      "typ": "input",
      "karten": [
       {
        "titel": "Idee",
        "text": "Aus der Zuflussgeschwindigkeit des Wassers kann man auf die Wassermenge im Becken schließen. Die Geschwindigkeit ist die Ableitung $V'(t)$, also die momentane Änderungsrate der Menge."
       },
       {
        "titel": "Begriffe",
        "text": "Bestand: Wie viel ist in einem Moment da? Bestandsänderung: Wie hat sich der Bestand in einem Zeitraum geändert, das ist das Integral der Änderungsrate. Bestandsfunktion: eine Stammfunktion der Änderungsrate.",
        "formel": "B(t)=B(0)+\\int_0^t f(s)\\,ds"
       },
       {
        "titel": "Typische Paare",
        "text": "Geschwindigkeit und zurückgelegter Weg. Wachstumsrate und Bevölkerung oder Preis. Zufluss- oder Abflussrate und Menge."
       },
       {
        "titel": "Beispiel Pflanze",
        "text": "$f(t)=0{,}03t^2-0{,}6t+3$ (cm pro Tag). Wachstum in den ersten drei Tagen: $\\int_0^3 f(t)\\,dt=\\left[0{,}01t^3-0{,}3t^2+3t\\right]_0^3=6{,}57$ cm."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Ein Fahrrad fährt mit $v(t)=2t$ (m/s). Welcher Weg in m wird in den ersten $5$ s zurückgelegt?",
        "loesung": 25,
        "toleranz": 0.01,
        "weg": "$\\int_0^5 2t\\,dt=[t^2]_0^5=25$."
       }
      ]
     },
     {
      "id": "bs-2",
      "titel": "Bestände üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Zufluss $f(t)=3t^2-2$ (m³/h). Um wie viel m³ ändert sich der Bestand zwischen $t=3$ und $t=10$?",
        "loesung": 959,
        "toleranz": 0.01,
        "weg": "$[t^3-2t]_3^{10}=(1000-20)-(27-6)=959$."
       },
       {
        "typ": "zahl",
        "frage": "Änderungsrate $f(t)=1-t$ (pro Tag). Um wie viel ändert sich der Bestand zwischen Tag $6$ und Tag $12$?",
        "loesung": -48,
        "toleranz": 0.01,
        "weg": "$\\left[t-\\tfrac{t^2}{2}\\right]_6^{12}=(12-72)-(6-18)=-48$. Der Bestand nimmt um $48$ ab."
       },
       {
        "typ": "mc",
        "frage": "Ein Tank enthält anfangs $7$ l, die Änderungsrate ist $f(t)=-0{,}02t$ (l/s). Bestandsfunktion?",
        "optionen": [
         "$B(t)=7-0{,}01t^2$",
         "$B(t)=-0{,}01t^2$",
         "$B(t)=7-0{,}02t$",
         "$B(t)=7-0{,}04t^2$"
        ],
        "richtig": 0,
        "weg": "Stammfunktion $-0{,}01t^2$ plus Anfangsbestand $7$."
       },
       {
        "typ": "zahl",
        "frage": "Nach wie vielen Sekunden ist dieser Tank mit $B(t)=7-0{,}01t^2$ leer? (eine Nachkommastelle)",
        "loesung": 26.457513110645905,
        "toleranz": 0.1,
        "weg": "$0{,}01t^2=7\\Rightarrow t=\\sqrt{700}\\approx 26{,}5$."
       },
       {
        "typ": "zahl",
        "frage": "Temperaturänderung $f(t)=-\\tfrac18t^2+t$ (°C/h), Anfangstemperatur $32$ °C. Welche Temperatur herrscht nach $6$ h?",
        "loesung": 41,
        "toleranz": 0.01,
        "weg": "$T(t)=32-\\tfrac{t^3}{24}+\\tfrac{t^2}{2}$. $T(6)=32-9+18=41$."
       },
       {
        "typ": "mc",
        "frage": "Was beschreibt $\\int_2^5 v(t)\\,dt$, wenn $v$ eine Geschwindigkeit ist?",
        "optionen": [
         "den Weg zwischen den Zeitpunkten $2$ und $5$",
         "die Beschleunigung",
         "die Geschwindigkeit bei $t=5$",
         "die Durchschnittsgeschwindigkeit"
        ],
        "richtig": 0,
        "weg": "Integral der Änderungsrate über den Zeitraum gibt die Bestandsänderung, hier den Weg."
       }
      ]
     },
     {
      "id": "bs-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Die Pflanze ($f(t)=0{,}03t^2-0{,}6t+3$ in cm/Tag) ist anfangs $10$ cm hoch. Wie hoch ist sie nach $7$ Tagen? (zwei Nachkommastellen)",
        "loesung": 19.73,
        "toleranz": 0.01,
        "weg": "$H(t)=10+0{,}01t^3-0{,}3t^2+3t$. $H(7)=10+3{,}43-14{,}7+21=19{,}73$."
       },
       {
        "typ": "zahl",
        "frage": "Abfluss mit $f(t)=-4$ (l/min), Anfangsbestand $100$ l. Wie viel l sind nach $15$ min noch da?",
        "loesung": 40,
        "toleranz": 0.01,
        "weg": "$100+\\int_0^{15}(-4)\\,dt=100-60=40$."
       },
       {
        "typ": "mc",
        "frage": "Die Bestandsfunktion ist …",
        "optionen": [
         "eine Stammfunktion der Änderungsrate",
         "die Ableitung der Änderungsrate",
         "immer eine Gerade",
         "der Anfangsbestand"
        ],
        "richtig": 0,
        "weg": "Ableiten des Bestands ergibt die Änderungsrate, also ist der Bestand eine Stammfunktion."
       },
       {
        "typ": "zahl",
        "frage": "Wachstumsrate $f(t)=0{,}5e^{0{,}1t}$ (Tausend pro Jahr). Zunahme in den ersten $10$ Jahren in Tausend? (zwei Nachkommastellen)",
        "loesung": 8.591409142295225,
        "toleranz": 0.01,
        "weg": "$\\int_0^{10}0{,}5e^{0{,}1t}dt=\\left[5e^{0{,}1t}\\right]_0^{10}=5e-5\\approx 8{,}59$."
       },
       {
        "typ": "mc",
        "frage": "Ist $f(t)<0$ auf einem Zeitraum, dann …",
        "optionen": [
         "nimmt der Bestand dort ab",
         "ist der Bestand negativ",
         "nimmt der Bestand zu",
         "bleibt der Bestand gleich"
        ],
        "richtig": 0,
        "weg": "Negative Änderungsrate heißt Abnahme. Der Bestand selbst kann trotzdem positiv sein."
       }
      ]
     }
    ]
   },
   {
    "id": "e-integral",
    "titel": "e-Funktion und 1/x integrieren",
    "thema": "efunktion",
    "ziel": "Du bildest Stammfunktionen von e-Funktionen und von 1/x und rekonstruierst Bestände aus Änderungsraten mit e.",
    "quelle": "Merkteil 13 S. 22–23 und 27–35",
    "lektionen": [
     {
      "id": "ei-1",
      "titel": "Stammfunktionen mit e",
      "typ": "input",
      "karten": [
       {
        "titel": "Dieselben Regeln",
        "text": "Für die e-Funktion gelten dieselben Integrationsregeln wie bei ganzrationalen Funktionen: Faktor bleibt stehen, Summen summandenweise. Neu sind drei Grundformeln ($C\\in\\mathbb{R}$)."
       },
       {
        "titel": "Die drei Formeln",
        "text": "Bei $e^{ax+b}$ teilt man durch die innere Ableitung $a$. Das ist die lineare Kettenregel rückwärts.",
        "formel": "\\int e^{x}\\,dx=e^{x}+C\\qquad\\int e^{-x}\\,dx=-e^{-x}+C\\qquad\\int e^{ax+b}\\,dx=\\frac1a\\,e^{ax+b}+C"
       },
       {
        "titel": "Probe",
        "text": "Stammfunktionen immer durch Ableiten prüfen: $\\left(\\tfrac13e^{3x-1}\\right)'=\\tfrac13\\cdot 3\\cdot e^{3x-1}=e^{3x-1}$. Passt."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Stammfunktion von $f(x)=e^{4x}$?",
        "optionen": [
         "$\\tfrac14e^{4x}$",
         "$4e^{4x}$",
         "$e^{4x}$",
         "$\\tfrac{1}{4x}e^{4x}$"
        ],
        "richtig": 0,
        "weg": "Durch die innere Ableitung $4$ teilen."
       }
      ]
     },
     {
      "id": "ei-2",
      "titel": "Integration von 1 durch x",
      "typ": "input",
      "karten": [
       {
        "titel": "Die Lücke in der Potenzregel",
        "text": "$\\int x^n\\,dx=\\tfrac{x^{n+1}}{n+1}$ klappt für $n=-1$ nicht, man würde durch $0$ teilen. Die Stammfunktion von $\\tfrac1x$ ist der Logarithmus.",
        "formel": "\\int\\frac{1}{x}\\,dx=\\ln|x|+C\\qquad(x\\neq 0)"
       },
       {
        "titel": "Warum Betragsstriche?",
        "text": "Für $x>0$ kann man sie weglassen. Für $x<0$ braucht man sie, weil $\\ln$ nur für positive Zahlen definiert ist. Probe mit Kettenregel: $\\big(\\ln(-x)\\big)'=\\tfrac{1}{-x}\\cdot(-1)=\\tfrac1x$."
       },
       {
        "titel": "Brüche zerlegen",
        "text": "Stammfunktionen von Brüchen findet man oft, indem man $\\tfrac1x$ ausklammert oder aufteilt: $\\tfrac{x^2+3}{x}=x+\\tfrac3x$, also $\\int\\tfrac{x^2+3}{x}\\,dx=\\tfrac12x^2+3\\ln|x|+C$."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Berechne $\\displaystyle\\int_1^{e}\\frac1x\\,dx$.",
        "loesung": 1,
        "toleranz": 0.001,
        "weg": "$[\\ln x]_1^e=\\ln e-\\ln 1=1-0=1$."
       }
      ]
     },
     {
      "id": "ei-3",
      "titel": "Integrale mit e und ln üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Berechne $\\displaystyle\\int_0^{1}e^{x}\\,dx$. (drei Nachkommastellen)",
        "loesung": 1.718281828459045,
        "toleranz": 0.001,
        "weg": "$[e^x]_0^1=e-1\\approx 1{,}718$."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $\\displaystyle\\int_0^{2}e^{-x}\\,dx$. (drei Nachkommastellen)",
        "loesung": 0.8646647167633873,
        "toleranz": 0.001,
        "weg": "$[-e^{-x}]_0^2=-e^{-2}+1\\approx 0{,}865$."
       },
       {
        "typ": "mc",
        "frage": "Stammfunktion von $f(x)=6e^{2x}$?",
        "optionen": [
         "$3e^{2x}$",
         "$12e^{2x}$",
         "$6e^{2x}$",
         "$\\tfrac{6}{2x}e^{2x}$"
        ],
        "richtig": 0,
        "weg": "$6\\cdot\\tfrac12e^{2x}=3e^{2x}$."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $\\displaystyle\\int_1^{4}\\frac2x\\,dx$. (drei Nachkommastellen)",
        "loesung": 2.772588722239781,
        "toleranz": 0.001,
        "weg": "$[2\\ln x]_1^4=2\\ln 4\\approx 2{,}773$."
       },
       {
        "typ": "mc",
        "frage": "Stammfunktion von $f(x)=\\dfrac{1}{x}+e^{x}$ für $x>0$?",
        "optionen": [
         "$\\ln x+e^{x}$",
         "$-\\tfrac{1}{x^2}+e^{x}$",
         "$\\ln x+xe^{x}$",
         "$\\tfrac1{x^2}+e^x$"
        ],
        "richtig": 0,
        "weg": "Summandenweise: $\\ln x$ und $e^x$."
       },
       {
        "typ": "zahl",
        "frage": "Fläche zwischen $f(x)=e^{\\frac12x}$ und der $x$-Achse auf $[0;2]$? (drei Nachkommastellen)",
        "loesung": 3.43656365691809,
        "toleranz": 0.001,
        "weg": "$F(x)=2e^{\\frac12x}$. $F(2)-F(0)=2e-2\\approx 3{,}437$."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $\\displaystyle\\int_0^{1}e^{2x-1}\\,dx$. (drei Nachkommastellen)",
        "loesung": 1.1752011936438014,
        "toleranz": 0.001,
        "weg": "$\\left[\\tfrac12e^{2x-1}\\right]_0^1=\\tfrac12(e-e^{-1})\\approx 1{,}175$."
       }
      ]
     },
     {
      "id": "ei-4",
      "titel": "Bestände mit e rekonstruieren",
      "typ": "input",
      "karten": [
       {
        "titel": "Rate und Bestand",
        "text": "Ist $r(t)$ eine Änderungsrate (zum Beispiel Zufluss in $\\tfrac{\\text{m}^3}{\\text{h}}$), dann ist der Bestand Anfangswert plus Integral der Rate.",
        "formel": "B(t)=B(0)+\\int_0^{t}r(s)\\,ds"
       },
       {
        "titel": "Vier typische Fragen",
        "text": "Freizeitbad mit $300\\,\\text{m}^3$ um 8 Uhr. Bestand nimmt zu, wo $r(t)>0$. Nimmt ab, wo $r(t)<0$. Maximum des Bestands, wo $r$ von $+$ nach $-$ wechselt. Minimum, wo $r$ von $-$ nach $+$ wechselt, oder an den Rändern."
       },
       {
        "titel": "Rate mit e",
        "text": "Eine Pflanze wächst mit der Rate $r(t)=2e^{-0{,}5t}$ (cm pro Woche). Zuwachs in den ersten $4$ Wochen: $\\int_0^4 2e^{-0{,}5t}\\,dt=\\left[-4e^{-0{,}5t}\\right]_0^4=4-4e^{-2}\\approx 3{,}46$ cm."
       },
       {
        "titel": "Wann wird ein Wert erreicht?",
        "text": "Gesucht ist $t$ mit $B(0)+\\int_0^t r(s)\\,ds=\\text{Zielwert}$. Das Integral als Term in $t$ aufschreiben und die Gleichung lösen, oft mit $\\ln$ oder dem Taschenrechner."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Pflanze: $r(t)=2e^{-0{,}5t}$ cm pro Woche, Starthöhe $10$ cm. Höhe nach $4$ Wochen? (zwei Nachkommastellen)",
        "loesung": 13.458658867053549,
        "toleranz": 0.01,
        "weg": "$10+4-4e^{-2}\\approx 13{,}46$ cm."
       }
      ]
     },
     {
      "id": "ei-5",
      "titel": "Bestände üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Zufluss $r(t)=50e^{-0{,}1t}$ Liter pro Minute. Wie viel fließt in den ersten $10$ Minuten zu? (ganze Liter)",
        "loesung": 316.06027941427885,
        "toleranz": 1,
        "weg": "$\\left[-500e^{-0{,}1t}\\right]_0^{10}=500-500e^{-1}\\approx 316$ Liter."
       },
       {
        "typ": "mc",
        "frage": "Die Zuflussrate ist zwischen $t=2$ und $t=5$ negativ. Was passiert dort mit dem Bestand?",
        "optionen": [
         "er nimmt ab",
         "er nimmt zu",
         "er bleibt gleich",
         "er ist negativ"
        ],
        "richtig": 0,
        "weg": "Negative Rate heißt Abfluss: Der Bestand sinkt, kann aber trotzdem positiv sein."
       },
       {
        "typ": "mc",
        "frage": "Die Rate wechselt bei $t=3$ von positiv zu negativ. Was gilt bei $t=3$?",
        "optionen": [
         "Der Bestand ist maximal",
         "Der Bestand ist minimal",
         "Der Bestand ist null",
         "Die Rate ist maximal"
        ],
        "richtig": 0,
        "weg": "Bis $t=3$ kommt etwas dazu, danach fließt etwas ab. Also ist der Bestand bei $t=3$ am größten (lokal)."
       },
       {
        "typ": "zahl",
        "frage": "Pflanze: $r(t)=2e^{-0{,}5t}$, Starthöhe $10$ cm. Welche Höhe nähert sie sich langfristig an?",
        "loesung": 14,
        "toleranz": 0.01,
        "weg": "$\\int_0^t 2e^{-0{,}5s}\\,ds=4-4e^{-0{,}5t}\\to 4$. Also $10+4=14$ cm."
       },
       {
        "typ": "zahl",
        "frage": "Pflanze: $r(t)=2e^{-0{,}5t}$, Starthöhe $10$ cm. Wann ist sie $13$ cm hoch? (zwei Nachkommastellen)",
        "loesung": 2.772588722239781,
        "toleranz": 0.01,
        "weg": "$10+4-4e^{-0{,}5t}=13\\Rightarrow e^{-0{,}5t}=\\tfrac14\\Rightarrow t=2\\ln 4\\approx 2{,}77$ Wochen."
       }
      ]
     },
     {
      "id": "ei-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$\\displaystyle\\int e^{-3x}\\,dx=\\;?$",
        "optionen": [
         "$-\\tfrac13e^{-3x}+C$",
         "$-3e^{-3x}+C$",
         "$\\tfrac13e^{-3x}+C$",
         "$e^{-3x}+C$"
        ],
        "richtig": 0,
        "weg": "Durch $-3$ teilen."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $\\displaystyle\\int_1^{e^2}\\frac1x\\,dx$.",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$\\ln(e^2)-\\ln 1=2$."
       },
       {
        "typ": "mc",
        "frage": "Warum steht in $\\ln|x|$ ein Betrag?",
        "optionen": [
         "damit die Stammfunktion auch für $x<0$ definiert ist",
         "weil Flächen positiv sind",
         "weil $\\tfrac1x$ immer positiv ist",
         "aus Gewohnheit"
        ],
        "richtig": 0,
        "weg": "$\\ln$ ist nur für positive Zahlen definiert, $\\tfrac1x$ aber auch für $x<0$."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $\\displaystyle\\int_0^{\\ln 3}e^{x}\\,dx$.",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$e^{\\ln 3}-e^0=3-1=2$."
       },
       {
        "typ": "mc",
        "frage": "Stammfunktion von $f(x)=\\dfrac{x+1}{x}$ für $x>0$?",
        "optionen": [
         "$x+\\ln x$",
         "$\\tfrac12x^2+\\ln x$",
         "$1+\\ln x$",
         "$\\ln(x+1)$"
        ],
        "richtig": 0,
        "weg": "$\\tfrac{x+1}{x}=1+\\tfrac1x$, Stammfunktion $x+\\ln x$."
       },
       {
        "typ": "zahl",
        "frage": "Wasser fließt mit $r(t)=20e^{-0{,}2t}$ $\\tfrac{\\text{m}^3}{\\text{h}}$ zu, anfangs $100\\,\\text{m}^3$. Bestand nach $5$ Stunden? (eine Nachkommastelle)",
        "loesung": 163.21205588285576,
        "toleranz": 0.1,
        "weg": "$\\int_0^5 20e^{-0{,}2t}\\,dt=\\left[-100e^{-0{,}2t}\\right]_0^5=100-100e^{-1}\\approx 63{,}2$. Bestand $\\approx 163{,}2\\,\\text{m}^3$."
       }
      ]
     }
    ]
   },
   {
    "id": "rotation",
    "titel": "Rotationskörper und Bogenlänge",
    "thema": "efunktion",
    "ziel": "Du berechnest Volumen von Rotationskörpern und Längen von Kurven.",
    "quelle": "Merkteil S. 107–115, Formeldokument S. 6",
    "lektionen": [
     {
      "id": "rt-1",
      "titel": "Rotationskörper",
      "typ": "input",
      "karten": [
       {
        "titel": "Idee",
        "text": "Gläser, Flaschen oder Vasen sind Rotationskörper. Der Graph von $f$ ist die Randkurve, die $x$-Achse die Rotationsachse. Man nähert den Körper durch viele dünne Zylinderscheiben an."
       },
       {
        "titel": "Volumenformel",
        "text": "Rotiert $f$ auf $[a;b]$ um die $x$-Achse, entsteht ein Körper mit dem Volumen:",
        "formel": "V=\\pi\\int_a^b\\big(f(x)\\big)^2\\,dx"
       },
       {
        "titel": "Achtung",
        "text": "Erst quadrieren, dann integrieren. $\\big(f(x)\\big)^2$ ist nicht dasselbe wie $f(x^2)$."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$f(x)=r$ rotiert auf $[0;h]$ um die $x$-Achse. Welches Volumen entsteht?",
        "optionen": [
         "$\\pi r^2h$",
         "$2\\pi rh$",
         "$\\tfrac13\\pi r^2h$",
         "$\\pi rh$"
        ],
        "richtig": 0,
        "weg": "$\\pi\\int_0^h r^2dx=\\pi r^2h$. Das ist der Zylinder."
       }
      ]
     },
     {
      "id": "rt-2",
      "titel": "Bogenlänge",
      "typ": "input",
      "karten": [
       {
        "titel": "Länge einer Kurve",
        "text": "Mit dieser Formel berechnet man die Länge des Graphen von $f$ zwischen $a$ und $b$:",
        "formel": "L=\\int_a^b\\sqrt{1+\\big(f'(x)\\big)^2}\\,dx"
       },
       {
        "titel": "Probe mit einer Geraden",
        "text": "$f(x)=2x+1$ auf $[0;3]$: $f'=2$, also $L=\\int_0^3\\sqrt5\\,dx=3\\sqrt5\\approx 6{,}71$. Das passt zu Pythagoras: $\\sqrt{3^2+6^2}=\\sqrt{45}=3\\sqrt5$."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Bogenlänge von $f(x)=\\tfrac34x$ auf $[0;4]$?",
        "loesung": 5,
        "toleranz": 0.01,
        "weg": "$\\int_0^4\\sqrt{1+\\tfrac{9}{16}}dx=4\\cdot\\tfrac54=5$."
       }
      ]
     },
     {
      "id": "rt-3",
      "titel": "Volumen und Längen üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Volumen bei Rotation von $f(x)=x^2+1$ auf $[1;2]$? (zwei Nachkommastellen)",
        "loesung": 37.28023282259888,
        "toleranz": 0.01,
        "weg": "$\\pi\\int_1^2(x^4+2x^2+1)dx=\\pi\\left[\\tfrac{x^5}{5}+\\tfrac{2x^3}{3}+x\\right]_1^2=\\pi\\cdot\\tfrac{178}{15}\\approx 37{,}28$."
       },
       {
        "typ": "zahl",
        "frage": "Volumen bei Rotation von $f(x)=\\sqrt{x}$ auf $[0;4]$? (zwei Nachkommastellen)",
        "loesung": 25.132741228718345,
        "toleranz": 0.01,
        "weg": "$\\pi\\int_0^4x\\,dx=8\\pi\\approx 25{,}13$."
       },
       {
        "typ": "mc",
        "frage": "$f(x)=\\tfrac{r}{h}x$ rotiert auf $[0;h]$. Welcher Körper entsteht?",
        "optionen": [
         "Kegel mit $V=\\tfrac13\\pi r^2h$",
         "Zylinder mit $V=\\pi r^2h$",
         "Kugel",
         "Kegel mit $V=\\pi r^2h$"
        ],
        "richtig": 0,
        "weg": "$\\pi\\tfrac{r^2}{h^2}\\int_0^hx^2dx=\\pi\\tfrac{r^2}{h^2}\\cdot\\tfrac{h^3}{3}=\\tfrac13\\pi r^2h$."
       },
       {
        "typ": "zahl",
        "frage": "Bogenlänge von $f(x)=\\tfrac23x^{3/2}$ auf $[0;3]$? (zwei Nachkommastellen)",
        "loesung": 4.666666666666667,
        "toleranz": 0.01,
        "weg": "$f'(x)=\\sqrt x$. $\\int_0^3\\sqrt{1+x}\\,dx=\\left[\\tfrac23(1+x)^{3/2}\\right]_0^3=\\tfrac23(8-1)=\\tfrac{14}{3}\\approx 4{,}67$."
       },
       {
        "typ": "zahl",
        "frage": "Volumen bei Rotation von $f(x)=\\tfrac1x$ auf $[1;2]$? (zwei Nachkommastellen)",
        "loesung": 1.5707963267948966,
        "toleranz": 0.01,
        "weg": "$\\pi\\int_1^2x^{-2}dx=\\pi\\left[-\\tfrac1x\\right]_1^2=\\pi\\cdot\\tfrac12\\approx 1{,}57$."
       }
      ]
     },
     {
      "id": "rt-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Volumen bei Rotation von $f(x)=x$ auf $[0;3]$? (zwei Nachkommastellen)",
        "loesung": 28.274333882308138,
        "toleranz": 0.01,
        "weg": "$\\pi\\int_0^3x^2dx=9\\pi\\approx 28{,}27$."
       },
       {
        "typ": "zahl",
        "frage": "Volumen bei Rotation von $f(x)=e^{x}$ auf $[0;1]$? (zwei Nachkommastellen)",
        "loesung": 10.035905851886797,
        "toleranz": 0.01,
        "weg": "$\\pi\\int_0^1e^{2x}dx=\\pi\\cdot\\tfrac{e^2-1}{2}\\approx 10{,}04$."
       },
       {
        "typ": "mc",
        "frage": "Welche Randkurve erzeugt eine Kugel mit Radius $r$?",
        "optionen": [
         "$f(x)=\\sqrt{r^2-x^2}$ auf $[-r;r]$",
         "$f(x)=r$ auf $[0;r]$",
         "$f(x)=r-x$ auf $[0;r]$",
         "$f(x)=x^2$ auf $[-r;r]$"
        ],
        "richtig": 0,
        "weg": "Der Halbkreis $\\sqrt{r^2-x^2}$ ergibt bei Rotation die Kugel mit $V=\\tfrac43\\pi r^3$."
       },
       {
        "typ": "zahl",
        "frage": "Bogenlänge von $f(x)=5$ auf $[2;9]$?",
        "loesung": 7,
        "toleranz": 0.01,
        "weg": "$f'=0$, also $L=\\int_2^9 1\\,dx=7$."
       },
       {
        "typ": "mc",
        "frage": "Was rechnet man im Rotationsvolumen unter dem Integral?",
        "optionen": [
         "$\\big(f(x)\\big)^2$",
         "$f(x)$",
         "$f'(x)$",
         "$\\sqrt{1+f'(x)^2}$"
        ],
        "richtig": 0,
        "weg": "$V=\\pi\\int_a^b(f(x))^2dx$. Der Wurzelausdruck gehört zur Bogenlänge."
       }
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "geometrie",
  "titel": "Analytische Geometrie",
  "einheiten": [
   {
    "id": "raum-vektoren",
    "titel": "Raum und Vektoren",
    "thema": "geometrie",
    "ziel": "Du arbeitest im 3D-Koordinatensystem, rechnest mit Vektoren und nutzt Skalar- und Kreuzprodukt.",
    "quelle": "Merkteil S. 116–133, 180–189, Formeldokument S. 3–6",
    "lektionen": [
     {
      "id": "rv-1",
      "titel": "Das räumliche Koordinatensystem",
      "typ": "input",
      "karten": [
       {
        "titel": "Drei Achsen",
        "text": "Das kartesische Koordinatensystem im Raum hat drei Achsen, die paarweise senkrecht aufeinander stehen: $x$-Achse (nach vorn und hinten), $y$-Achse (rechts und links) und $z$-Achse (oben und unten). Ein Punkt hat drei Koordinaten: $P(x\\mid y\\mid z)$."
       },
       {
        "titel": "Zeichnen",
        "text": "1. $y$- und $z$-Achse senkrecht zeichnen, $1$ cm pro Einheit. 2. Die $x$-Achse im $45^\\circ$-Winkel durch den Ursprung zeichnen. Eine Einheit auf der $x$-Achse ist eine Kästchendiagonale (verkürzt)."
       },
       {
        "titel": "Koordinatenebenen",
        "text": "Je zwei Achsen spannen eine Ebene auf. $xy$-Ebene: $z=0$. $xz$-Ebene: $y=0$. $yz$-Ebene: $x=0$. Ein Punkt liegt auf einer Achse, wenn die beiden anderen Koordinaten null sind, z. B. $(0\\mid 0\\mid 5)$ auf der $z$-Achse."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Wo liegt der Punkt $P(3\\mid 0\\mid -2)$?",
        "optionen": [
         "in der $xz$-Ebene",
         "in der $xy$-Ebene",
         "in der $yz$-Ebene",
         "auf der $x$-Achse"
        ],
        "richtig": 0,
        "weg": "$y=0$, also in der $xz$-Ebene."
       }
      ]
     },
     {
      "id": "rv-2",
      "titel": "Abstände und Mittelpunkte",
      "typ": "input",
      "karten": [
       {
        "titel": "Abstand zweier Punkte",
        "text": "Mit dem Satz des Pythagoras (in der Ebene einmal, im Raum zweimal) bekommt man den Abstand. In der Ebene: $d(A;B)=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$. Im Raum:",
        "formel": "d(A;B)=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2+(z_2-z_1)^2}"
       },
       {
        "titel": "Mittelpunkt einer Strecke",
        "text": "Die Koordinaten des Mittelpunkts sind die Mittelwerte der Koordinaten:",
        "formel": "M_{AB}\\left(\\tfrac{x_1+x_2}{2}\\;\\middle|\\;\\tfrac{y_1+y_2}{2}\\;\\middle|\\;\\tfrac{z_1+z_2}{2}\\right)"
       },
       {
        "titel": "Anwendung",
        "text": "Mit der Abstandsformel kann man Seitenlängen von Figuren berechnen, z. B. um zu zeigen, dass ein Dreieck gleichschenklig ist."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Abstand von $A(1\\mid 2\\mid 3)$ und $B(3\\mid 5\\mid 9)$?",
        "loesung": 7,
        "toleranz": 0.001,
        "weg": "$\\sqrt{2^2+3^2+6^2}=\\sqrt{49}=7$."
       }
      ]
     },
     {
      "id": "rv-3",
      "titel": "Koordinaten und Abstände üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Auf welcher Achse liegt $P(0\\mid 4\\mid 0)$?",
        "optionen": [
         "$x$-Achse",
         "$y$-Achse",
         "$z$-Achse",
         "auf keiner"
        ],
        "richtig": 1,
        "weg": "$x=0$ und $z=0$: $y$-Achse."
       },
       {
        "typ": "zahl",
        "frage": "Abstand von $A(1\\mid 1)$ und $B(4\\mid 5)$ in der Ebene?",
        "loesung": 5,
        "toleranz": 0.001,
        "weg": "$\\sqrt{3^2+4^2}=5$."
       },
       {
        "typ": "mc",
        "frage": "Mittelpunkt von $A(2\\mid 0\\mid 4)$ und $B(6\\mid 2\\mid -2)$?",
        "optionen": [
         "$(4\\mid 1\\mid 1)$",
         "$(4\\mid 2\\mid 2)$",
         "$(8\\mid 2\\mid 2)$",
         "$(2\\mid 1\\mid 3)$"
        ],
        "richtig": 0,
        "weg": "$\\left(\\tfrac{8}{2}\\mid\\tfrac22\\mid\\tfrac22\\right)=(4\\mid 1\\mid 1)$."
       },
       {
        "typ": "zahl",
        "frage": "Abstand des Punktes $P(2\\mid -1\\mid 2)$ vom Ursprung?",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "$\\sqrt{4+1+4}=3$."
       },
       {
        "typ": "mc",
        "frage": "Die Gleichung der $yz$-Ebene lautet …",
        "optionen": [
         "$x=0$",
         "$y=0$",
         "$z=0$",
         "$y=z$"
        ],
        "richtig": 0,
        "weg": "In der $yz$-Ebene ist die $x$-Koordinate immer null."
       },
       {
        "typ": "zahl",
        "frage": "Ein Würfel hat die Ecken $O(0\\mid0\\mid0)$ und $G(2\\mid2\\mid2)$ gegenüber. Wie lang ist die Raumdiagonale? (zwei Nachkommastellen)",
        "loesung": 3.4641016151377544,
        "toleranz": 0.01,
        "weg": "$\\sqrt{4+4+4}=\\sqrt{12}\\approx 3{,}46$."
       }
      ]
     },
     {
      "id": "rv-4",
      "titel": "Was ist ein Vektor?",
      "typ": "input",
      "karten": [
       {
        "titel": "Vektor und Skalar",
        "text": "Vektoren kann man als Pfeile darstellen. Sie haben eine Länge, eine Richtung und eine Orientierung (Richtungssinn), z. B. Kräfte oder Geschwindigkeiten. Alle Pfeile mit gleicher Länge, Richtung und Orientierung beschreiben denselben Vektor. Ein Skalar ist dagegen nur eine Zahl."
       },
       {
        "titel": "Arten von Vektoren",
        "text": "Spaltenvektor: Verschiebung nach Koordinaten. Verbindungsvektor $\\overrightarrow{AB}$: von $A$ nach $B$. Ortsvektor $\\overrightarrow{OA}$: vom Ursprung zu $A$. Nullvektor $\\vec 0$. Gegenvektor $-\\vec a$: gleiche Länge, entgegengesetzte Orientierung. Einheitsvektor: Länge $1$."
       },
       {
        "titel": "Verbindungsvektor berechnen",
        "text": "„Spitze minus Fuß“: Endpunkt minus Anfangspunkt.",
        "formel": "\\overrightarrow{AB}=\\begin{pmatrix}b_1-a_1\\\\b_2-a_2\\\\b_3-a_3\\end{pmatrix}"
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$A(2\\mid 1\\mid 3)$, $B(4\\mid 1\\mid 8)$. $\\overrightarrow{AB}=\\;?$",
        "optionen": [
         "$\\begin{pmatrix}2\\\\0\\\\5\\end{pmatrix}$",
         "$\\begin{pmatrix}6\\\\2\\\\11\\end{pmatrix}$",
         "$\\begin{pmatrix}-2\\\\0\\\\-5\\end{pmatrix}$",
         "$\\begin{pmatrix}2\\\\1\\\\5\\end{pmatrix}$"
        ],
        "richtig": 0,
        "weg": "$B-A=(4-2\\mid 1-1\\mid 8-3)$."
       }
      ]
     },
     {
      "id": "rv-5",
      "titel": "Rechnen mit Vektoren",
      "typ": "input",
      "karten": [
       {
        "titel": "Addition und Subtraktion",
        "text": "Koordinatenweise rechnen. Geometrisch: Pfeile aneinanderhängen.",
        "formel": "\\begin{pmatrix}a_1\\\\a_2\\\\a_3\\end{pmatrix}+\\begin{pmatrix}b_1\\\\b_2\\\\b_3\\end{pmatrix}=\\begin{pmatrix}a_1+b_1\\\\a_2+b_2\\\\a_3+b_3\\end{pmatrix}"
       },
       {
        "titel": "Skalarmultiplikation",
        "text": "Jede Koordinate wird mit der Zahl $k$ multipliziert. Der Pfeil wird $|k|$-mal so lang; bei $k<0$ dreht sich die Orientierung um.",
        "formel": "k\\cdot\\vec a=\\begin{pmatrix}k\\,a_1\\\\k\\,a_2\\\\k\\,a_3\\end{pmatrix}"
       },
       {
        "titel": "Betrag",
        "text": "Die Länge eines Vektors:",
        "formel": "|\\vec a|=\\sqrt{a_1^2+a_2^2+a_3^2}"
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$\\begin{pmatrix}1\\\\2\\\\3\\end{pmatrix}+2\\cdot\\begin{pmatrix}0\\\\1\\\\-1\\end{pmatrix}=\\;?$",
        "optionen": [
         "$\\begin{pmatrix}1\\\\4\\\\1\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\3\\\\2\\end{pmatrix}$",
         "$\\begin{pmatrix}2\\\\6\\\\4\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\4\\\\5\\end{pmatrix}$"
        ],
        "richtig": 0,
        "weg": "$2\\cdot(0\\mid1\\mid-1)=(0\\mid2\\mid-2)$, dazu $(1\\mid2\\mid3)$: $(1\\mid4\\mid1)$."
       }
      ]
     },
     {
      "id": "rv-6",
      "titel": "Skalarprodukt, Winkel, Kreuzprodukt",
      "typ": "input",
      "karten": [
       {
        "titel": "Skalarprodukt (Formeldokument)",
        "text": "Das Ergebnis ist eine Zahl. Außerdem gilt $\\vec a\\cdot\\vec a=|\\vec a|^2$.",
        "formel": "\\vec a\\cdot\\vec b=a_1b_1+a_2b_2+a_3b_3=|\\vec a|\\cdot|\\vec b|\\cdot\\cos\\varphi"
       },
       {
        "titel": "Orthogonal",
        "text": "Zwei Vektoren (ungleich $\\vec 0$) stehen genau dann senkrecht aufeinander, wenn ihr Skalarprodukt null ist.",
        "formel": "\\vec a\\perp\\vec b\\iff\\vec a\\cdot\\vec b=0"
       },
       {
        "titel": "Winkel zwischen Vektoren",
        "text": "Aus dem Skalarprodukt folgt:",
        "formel": "\\cos\\varphi=\\frac{\\vec a\\cdot\\vec b}{|\\vec a|\\cdot|\\vec b|}"
       },
       {
        "titel": "Kreuzprodukt",
        "text": "Das Vektorprodukt $\\vec a\\times\\vec b$ ist ein Vektor, der auf $\\vec a$ und $\\vec b$ senkrecht steht. Sein Betrag ist der Flächeninhalt des aufgespannten Parallelogramms.",
        "formel": "\\vec a\\times\\vec b=\\begin{pmatrix}a_2b_3-a_3b_2\\\\a_3b_1-a_1b_3\\\\a_1b_2-a_2b_1\\end{pmatrix}"
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Berechne $\\begin{pmatrix}1\\\\2\\\\3\\end{pmatrix}\\cdot\\begin{pmatrix}4\\\\-1\\\\2\\end{pmatrix}$.",
        "loesung": 8,
        "toleranz": 0.001,
        "weg": "$4-2+6=8$."
       }
      ]
     },
     {
      "id": "rv-7",
      "titel": "Vektoren üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Betrag von $\\vec a=\\begin{pmatrix}2\\\\3\\\\6\\end{pmatrix}$?",
        "loesung": 7,
        "toleranz": 0.001,
        "weg": "$\\sqrt{4+9+36}=7$."
       },
       {
        "typ": "zahl",
        "frage": "Für welches $t$ sind $\\begin{pmatrix}1\\\\2\\\\t\\end{pmatrix}$ und $\\begin{pmatrix}3\\\\-1\\\\1\\end{pmatrix}$ orthogonal?",
        "loesung": -1,
        "toleranz": 0.001,
        "weg": "$3-2+t=0\\Rightarrow t=-1$."
       },
       {
        "typ": "zahl",
        "frage": "Winkel zwischen $\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}$ und $\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$ in Grad?",
        "loesung": 45,
        "toleranz": 0.01,
        "weg": "$\\cos\\varphi=\\tfrac{1}{1\\cdot\\sqrt2}\\Rightarrow\\varphi=45^\\circ$."
       },
       {
        "typ": "mc",
        "frage": "$\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}\\times\\begin{pmatrix}0\\\\1\\\\0\\end{pmatrix}=\\;?$",
        "optionen": [
         "$\\begin{pmatrix}0\\\\0\\\\1\\end{pmatrix}$",
         "$\\begin{pmatrix}0\\\\0\\\\-1\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$",
         "$0$"
        ],
        "richtig": 0,
        "weg": "Mit der Formel: $(0\\cdot0-0\\cdot1\\mid 0\\cdot0-1\\cdot0\\mid 1\\cdot1-0\\cdot0)=(0\\mid0\\mid1)$."
       },
       {
        "typ": "mc",
        "frage": "Gegenvektor von $\\begin{pmatrix}3\\\\-2\\\\1\\end{pmatrix}$?",
        "optionen": [
         "$\\begin{pmatrix}-3\\\\2\\\\-1\\end{pmatrix}$",
         "$\\begin{pmatrix}3\\\\2\\\\1\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\-2\\\\3\\end{pmatrix}$",
         "$\\begin{pmatrix}-3\\\\-2\\\\-1\\end{pmatrix}$"
        ],
        "richtig": 0,
        "weg": "Alle Koordinaten mit $-1$ multiplizieren."
       },
       {
        "typ": "zahl",
        "frage": "Flächeninhalt des Parallelogramms, das $\\begin{pmatrix}2\\\\0\\\\0\\end{pmatrix}$ und $\\begin{pmatrix}0\\\\3\\\\0\\end{pmatrix}$ aufspannen?",
        "loesung": 6,
        "toleranz": 0.001,
        "weg": "$\\vec a\\times\\vec b=(0\\mid0\\mid6)$, Betrag $6$. (Rechteck $2\\cdot3$.)"
       },
       {
        "typ": "mc",
        "frage": "Welcher Vektor ist ein Einheitsvektor?",
        "optionen": [
         "$\\begin{pmatrix}0{,}6\\\\0{,}8\\\\0\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\1\\\\1\\end{pmatrix}$",
         "$\\begin{pmatrix}0\\\\0\\\\2\\end{pmatrix}$"
        ],
        "richtig": 0,
        "weg": "$\\sqrt{0{,}36+0{,}64}=1$."
       }
      ]
     },
     {
      "id": "rv-8",
      "titel": "Grundwissen Figuren und Körper",
      "typ": "input",
      "karten": [
       {
        "titel": "Besondere Vierecke",
        "text": "Quadrat: alle Seiten gleich, alle Winkel $90^\\circ$. Rechteck: gegenüberliegende Seiten gleich und parallel, alle Winkel $90^\\circ$. Parallelogramm: gegenüberliegende Seiten parallel und gleich lang. Raute: alle Seiten gleich lang. Trapez: ein Paar paralleler Seiten. Drachen: je zwei benachbarte Seiten gleich lang."
       },
       {
        "titel": "Flächen (Formeldokument)",
        "text": "Dreieck $A=\\tfrac12gh$, Parallelogramm $A=gh$, Trapez $A=\\tfrac12(a+c)h$, Drachen $A=\\tfrac12ef$, Kreis $A=\\pi r^2$ und $U=2\\pi r$."
       },
       {
        "titel": "Körper (Formeldokument)",
        "text": "Prisma und Zylinder $V=G\\cdot h$. Pyramide und Kegel $V=\\tfrac13G\\cdot h$. Kugel $V=\\tfrac43\\pi r^3$, $O=4\\pi r^2$."
       },
       {
        "titel": "Dreiecke",
        "text": "Pythagoras: $u^2+v^2=w^2$ (Katheten $u,v$, Hypotenuse $w$). Rechtwinklig: $\\sin\\varphi=\\tfrac uw$, $\\cos\\varphi=\\tfrac vw$, $\\tan\\varphi=\\tfrac uv$. Ähnliche Dreiecke haben gleiche Winkel und gleiche Seitenverhältnisse. Binomische Formeln: $(a\\pm b)^2=a^2\\pm2ab+b^2$, $(a+b)(a-b)=a^2-b^2$."
       },
       {
        "titel": "Mit Vektoren nachweisen",
        "text": "Parallelogramm $ABCD$: $\\overrightarrow{AB}=\\overrightarrow{DC}$. Rechter Winkel bei $B$: $\\overrightarrow{BA}\\cdot\\overrightarrow{BC}=0$. Raute: zusätzlich alle Seiten gleich lang."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Welches Viereck hat genau ein Paar paralleler Seiten?",
        "optionen": [
         "Trapez",
         "Raute",
         "Parallelogramm",
         "Drachen"
        ],
        "richtig": 0,
        "weg": "Das ist die Definition des Trapezes."
       }
      ]
     },
     {
      "id": "rv-9",
      "titel": "Figuren und Körper üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Trapez mit $a=8$, $c=4$, $h=3$. Flächeninhalt?",
        "loesung": 18,
        "toleranz": 0.001,
        "weg": "$\\tfrac12(8+4)\\cdot3=18$."
       },
       {
        "typ": "zahl",
        "frage": "Drachen mit Diagonalen $e=6$ und $f=10$. Flächeninhalt?",
        "loesung": 30,
        "toleranz": 0.001,
        "weg": "$\\tfrac12\\cdot6\\cdot10=30$."
       },
       {
        "typ": "zahl",
        "frage": "Pyramide mit Grundfläche $36$ und Höhe $5$. Volumen?",
        "loesung": 60,
        "toleranz": 0.001,
        "weg": "$\\tfrac13\\cdot36\\cdot5=60$."
       },
       {
        "typ": "zahl",
        "frage": "Rechtwinkliges Dreieck mit Katheten $5$ und $12$. Hypotenuse?",
        "loesung": 13,
        "toleranz": 0.001,
        "weg": "$\\sqrt{25+144}=13$."
       },
       {
        "typ": "mc",
        "frage": "$A(0\\mid0\\mid0)$, $B(4\\mid0\\mid0)$, $C(4\\mid4\\mid0)$. Welcher Punkt $D$ macht $ABCD$ zum Quadrat?",
        "optionen": [
         "$(0\\mid4\\mid0)$",
         "$(4\\mid0\\mid4)$",
         "$(0\\mid0\\mid4)$",
         "$(8\\mid4\\mid0)$"
        ],
        "richtig": 0,
        "weg": "$\\overrightarrow{AB}=\\overrightarrow{DC}=(4\\mid0\\mid0)$ liefert $D=C-\\overrightarrow{AB}=(0\\mid4\\mid0)$."
       },
       {
        "typ": "zahl",
        "frage": "Volumen einer Kugel mit $r=3$? (zwei Nachkommastellen)",
        "loesung": 113.09733552923255,
        "toleranz": 0.01,
        "weg": "$\\tfrac43\\pi\\cdot27=36\\pi\\approx 113{,}10$."
       }
      ]
     },
     {
      "id": "rv-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Abstand von $A(-1\\mid 2\\mid 0)$ und $B(1\\mid 6\\mid 4)$?",
        "loesung": 6,
        "toleranz": 0.001,
        "weg": "$\\sqrt{4+16+16}=6$."
       },
       {
        "typ": "mc",
        "frage": "$\\overrightarrow{OA}$ ist …",
        "optionen": [
         "der Ortsvektor von $A$",
         "der Gegenvektor von $A$",
         "ein Einheitsvektor",
         "der Nullvektor"
        ],
        "richtig": 0,
        "weg": "Ortsvektor: vom Ursprung $O$ zum Punkt $A$."
       },
       {
        "typ": "zahl",
        "frage": "$\\vec a\\cdot\\vec b$ für $\\vec a=\\begin{pmatrix}2\\\\-1\\\\3\\end{pmatrix}$, $\\vec b=\\begin{pmatrix}1\\\\4\\\\2\\end{pmatrix}$?",
        "loesung": 4,
        "toleranz": 0.001,
        "weg": "$2-4+6=4$."
       },
       {
        "typ": "zahl",
        "frage": "Winkel zwischen $\\begin{pmatrix}1\\\\2\\\\2\\end{pmatrix}$ und $\\begin{pmatrix}2\\\\-2\\\\1\\end{pmatrix}$ in Grad?",
        "loesung": 90,
        "toleranz": 0.01,
        "weg": "Skalarprodukt $2-4+2=0$, also $90^\\circ$."
       },
       {
        "typ": "mc",
        "frage": "Was ist das Ergebnis eines Skalarprodukts?",
        "optionen": [
         "eine Zahl",
         "ein Vektor",
         "ein Punkt",
         "eine Gerade"
        ],
        "richtig": 0,
        "weg": "Daher der Name: ein Skalar, also eine Zahl."
       },
       {
        "typ": "zahl",
        "frage": "Betrag von $\\begin{pmatrix}4\\\\0\\\\-3\\end{pmatrix}$?",
        "loesung": 5,
        "toleranz": 0.001,
        "weg": "$\\sqrt{16+9}=5$."
       },
       {
        "typ": "mc",
        "frage": "Steht $\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}\\times\\begin{pmatrix}0\\\\1\\\\1\\end{pmatrix}$ senkrecht auf beiden Vektoren?",
        "optionen": [
         "Ja, immer",
         "Nur wenn die Vektoren orthogonal sind",
         "Nein",
         "Nur in der Ebene"
        ],
        "richtig": 0,
        "weg": "Das Kreuzprodukt steht immer senkrecht auf beiden Ausgangsvektoren. Hier: $(1\\mid-1\\mid1)$."
       },
       {
        "typ": "zahl",
        "frage": "Kegel mit $r=3$ und $h=4$. Volumen? (zwei Nachkommastellen)",
        "loesung": 37.69911184307752,
        "toleranz": 0.01,
        "weg": "$\\tfrac13\\pi\\cdot9\\cdot4=12\\pi\\approx 37{,}70$."
       }
      ]
     }
    ]
   },
   {
    "id": "geraden",
    "titel": "Geraden und Lagebeziehungen",
    "thema": "geometrie",
    "ziel": "Du stellst Geraden auf, prüfst Punkte, findest Spurpunkte, Lagebeziehungen, Winkel und Abstände.",
    "quelle": "Merkteil S. 134–171",
    "lektionen": [
     {
      "id": "gr-1",
      "titel": "Geradengleichungen",
      "typ": "input",
      "karten": [
       {
        "titel": "Parametergleichung",
        "text": "Ist $A$ ein Punkt der Geraden und $\\vec u$ ein Vektor in ihrer Richtung, dann gilt die Gleichung unten. $\\overrightarrow{OA}$ heißt Stützvektor, $\\vec u$ Richtungsvektor, $r$ Parameter. Jedes $r$ liefert einen Punkt der Geraden. $r\\in\\mathbb R$ immer angeben!",
        "formel": "g:\\ \\vec x=\\overrightarrow{OA}+r\\cdot\\vec u,\\quad r\\in\\mathbb R"
       },
       {
        "titel": "Zwei-Punkte-Gleichung",
        "text": "Durch $A$ und $B$: Stützvektor $\\overrightarrow{OA}$, Richtungsvektor $\\overrightarrow{AB}$.",
        "formel": "g:\\ \\vec x=\\begin{pmatrix}a_1\\\\a_2\\\\a_3\\end{pmatrix}+r\\cdot\\begin{pmatrix}b_1-a_1\\\\b_2-a_2\\\\b_3-a_3\\end{pmatrix}"
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Gerade durch $A(1\\mid 2\\mid 3)$ und $B(3\\mid 2\\mid 7)$. Ein Richtungsvektor ist …",
        "optionen": [
         "$\\begin{pmatrix}2\\\\0\\\\4\\end{pmatrix}$",
         "$\\begin{pmatrix}4\\\\4\\\\10\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\2\\\\3\\end{pmatrix}$",
         "$\\begin{pmatrix}3\\\\2\\\\7\\end{pmatrix}$"
        ],
        "richtig": 0,
        "weg": "$\\overrightarrow{AB}=B-A=(2\\mid0\\mid4)$."
       }
      ]
     },
     {
      "id": "gr-2",
      "titel": "Strecke, Strahl und Punktprobe",
      "typ": "input",
      "karten": [
       {
        "titel": "Gerade, Strahl, Strecke",
        "text": "Gerade: ohne Anfang und Ende, $r\\in\\mathbb R$. Strahl: hat einen Anfangspunkt, $r\\geq0$. Strecke $\\overline{AB}$: Anfangs- und Endpunkt, mit $\\vec x=\\overrightarrow{OA}+r\\cdot\\overrightarrow{AB}$ und $r\\in[0;1]$."
       },
       {
        "titel": "Teilungsverhältnis",
        "text": "$r=\\tfrac12$ liefert den Mittelpunkt der Strecke. $r=\\tfrac13$ den Punkt, der $\\overline{AB}$ im Verhältnis $1:2$ teilt."
       },
       {
        "titel": "Punktprobe",
        "text": "Liegt $P$ auf $g$? Ortsvektor von $P$ mit der Geradengleichung gleichsetzen. Liefern alle drei Zeilen dasselbe $r$, liegt $P$ auf $g$. Sonst nicht.",
        "formel": "\\overrightarrow{OP}=\\overrightarrow{OA}+r\\cdot\\vec u"
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$g:\\ \\vec x=\\begin{pmatrix}1\\\\0\\\\2\\end{pmatrix}+r\\cdot\\begin{pmatrix}2\\\\1\\\\-1\\end{pmatrix}$. Für welches $r$ erhält man $P(5\\mid 2\\mid 0)$?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$1+2r=5\\Rightarrow r=2$. Probe: $0+2=2$ und $2-2=0$. Passt, $P$ liegt auf $g$."
       }
      ]
     },
     {
      "id": "gr-3",
      "titel": "Geraden üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Welcher Punkt liegt auf $g:\\ \\vec x=\\begin{pmatrix}1\\\\0\\\\2\\end{pmatrix}+r\\cdot\\begin{pmatrix}2\\\\1\\\\-1\\end{pmatrix}$?",
        "optionen": [
         "$(7\\mid 3\\mid -1)$",
         "$(7\\mid 3\\mid 1)$",
         "$(3\\mid 2\\mid 1)$",
         "$(2\\mid 1\\mid -1)$"
        ],
        "richtig": 0,
        "weg": "$r=3$: $(1+6\\mid 0+3\\mid 2-3)=(7\\mid3\\mid-1)$."
       },
       {
        "typ": "mc",
        "frage": "Liegt $Q(3\\mid 1\\mid 2)$ auf derselben Geraden?",
        "optionen": [
         "Ja, mit $r=1$",
         "Nein, die Zeilen liefern verschiedene $r$",
         "Ja, mit $r=2$",
         "Ja, mit $r=0$"
        ],
        "richtig": 1,
        "weg": "$1+2r=3\\Rightarrow r=1$, aber dritte Zeile $2-r=2\\Rightarrow r=0$. Widerspruch."
       },
       {
        "typ": "mc",
        "frage": "Für welche $r$ beschreibt $\\vec x=\\overrightarrow{OA}+r\\cdot\\overrightarrow{AB}$ die Strecke $\\overline{AB}$?",
        "optionen": [
         "$r\\in[0;1]$",
         "$r\\geq0$",
         "$r\\in\\mathbb R$",
         "$r\\in[-1;1]$"
        ],
        "richtig": 0,
        "weg": "$r=0$ ist $A$, $r=1$ ist $B$."
       },
       {
        "typ": "mc",
        "frage": "$A(0\\mid0\\mid0)$, $B(6\\mid3\\mid9)$. Welcher Punkt teilt $\\overline{AB}$ im Verhältnis $1:2$ (von $A$ aus)?",
        "optionen": [
         "$(2\\mid1\\mid3)$",
         "$(3\\mid1{,}5\\mid4{,}5)$",
         "$(4\\mid2\\mid6)$",
         "$(1\\mid0{,}5\\mid1{,}5)$"
        ],
        "richtig": 0,
        "weg": "$r=\\tfrac13$: $\\tfrac13\\cdot(6\\mid3\\mid9)=(2\\mid1\\mid3)$."
       },
       {
        "typ": "mc",
        "frage": "Was ist an $g:\\ \\vec x=\\begin{pmatrix}1\\\\1\\\\1\\end{pmatrix}+r\\cdot\\begin{pmatrix}2\\\\0\\\\1\\end{pmatrix}$ falsch notiert, wenn „$r\\in\\mathbb R$“ fehlt?",
        "optionen": [
         "Man weiß nicht, ob Gerade, Strahl oder Strecke gemeint ist",
         "Nichts",
         "Der Richtungsvektor fehlt",
         "Der Stützvektor fehlt"
        ],
        "richtig": 0,
        "weg": "Erst der Bereich von $r$ legt fest, ob es eine Gerade, ein Strahl oder eine Strecke ist."
       },
       {
        "typ": "zahl",
        "frage": "Die Strecke $\\overline{AB}$ mit $A(1\\mid2\\mid3)$ und $B(5\\mid2\\mid6)$ hat welche Länge?",
        "loesung": 5,
        "toleranz": 0.001,
        "weg": "$|\\overrightarrow{AB}|=|(4\\mid0\\mid3)|=5$."
       }
      ]
     },
     {
      "id": "gr-4",
      "titel": "Spurpunkte und Koordinatenebenen",
      "typ": "input",
      "karten": [
       {
        "titel": "Spurpunkte",
        "text": "Spurpunkte sind die Schnittpunkte einer Geraden mit den Koordinatenebenen. Für $S_{xy}$ die $z$-Zeile null setzen, $r$ ausrechnen und einsetzen. Entsprechend $S_{xz}$ ($y=0$) und $S_{yz}$ ($x=0$)."
       },
       {
        "titel": "Lage zu Koordinatenebenen",
        "text": "Eine Gerade kann zu einer Koordinatenebene parallel sein, ganz in ihr liegen oder sie in einem Spurpunkt schneiden."
       },
       {
        "titel": "Schnell erkennen",
        "text": "Eine $0$ im Richtungsvektor: parallel zur Koordinatenebene, in der diese Koordinate $0$ ist (z. B. $u_3=0$: parallel zur $xy$-Ebene). Zwei Nullen: parallel zur Achse, wo keine $0$ steht. Ist dieselbe Koordinate auch im Stützvektor $0$, liegt die Gerade sogar in der Ebene."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Spurpunkt $S_{xy}$ von $g:\\ \\vec x=\\begin{pmatrix}1\\\\2\\\\3\\end{pmatrix}+r\\cdot\\begin{pmatrix}1\\\\1\\\\-1\\end{pmatrix}$?",
        "optionen": [
         "$(4\\mid 5\\mid 0)$",
         "$(1\\mid 2\\mid 0)$",
         "$(0\\mid 1\\mid 4)$",
         "$(-2\\mid -1\\mid 0)$"
        ],
        "richtig": 0,
        "weg": "$3-r=0\\Rightarrow r=3$. $(1+3\\mid 2+3\\mid 0)$."
       }
      ]
     },
     {
      "id": "gr-5",
      "titel": "Lagebeziehungen von Geraden",
      "typ": "input",
      "karten": [
       {
        "titel": "Vier Möglichkeiten",
        "text": "Identisch: liegen genau aufeinander. Parallel: überall gleicher Abstand, kein gemeinsamer Punkt. Schneidend: genau ein Schnittpunkt. Windschief: weder parallel noch schneidend (nur im Raum möglich)."
       },
       {
        "titel": "Vorgehen",
        "text": "1. Sind die Richtungsvektoren kollinear (Vielfache voneinander)? Ja: Punktprobe mit dem Stützpunkt der einen Geraden in der anderen. Liegt er drauf: identisch, sonst parallel. 2. Nicht kollinear: Gleichungen gleichsetzen und LGS lösen. Lösbar: Schnittpunkt. Nicht lösbar: windschief."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Die Richtungsvektoren zweier Geraden sind nicht kollinear, das LGS hat keine Lösung. Die Geraden sind …",
        "optionen": [
         "windschief",
         "parallel",
         "identisch",
         "schneidend"
        ],
        "richtig": 0,
        "weg": "Nicht parallel und kein gemeinsamer Punkt: windschief."
       }
      ]
     },
     {
      "id": "gr-6",
      "titel": "Spurpunkte und Lagebeziehungen üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$g:\\ \\vec x=\\begin{pmatrix}2\\\\1\\\\0\\end{pmatrix}+r\\cdot\\begin{pmatrix}1\\\\3\\\\0\\end{pmatrix}$. Wie liegt $g$ zur $xy$-Ebene?",
        "optionen": [
         "$g$ liegt in der $xy$-Ebene",
         "$g$ ist parallel zur $xy$-Ebene, liegt aber nicht darin",
         "$g$ schneidet die $xy$-Ebene",
         "$g$ ist parallel zur $z$-Achse"
        ],
        "richtig": 0,
        "weg": "$u_3=0$ und auch die $z$-Koordinate des Stützvektors ist $0$: $g$ liegt in der $xy$-Ebene."
       },
       {
        "typ": "mc",
        "frage": "Eine Gerade hat den Richtungsvektor $\\begin{pmatrix}0\\\\0\\\\1\\end{pmatrix}$. Sie ist …",
        "optionen": [
         "parallel zur $z$-Achse",
         "parallel zur $xy$-Ebene",
         "parallel zur $x$-Achse",
         "windschief zur $z$-Achse"
        ],
        "richtig": 0,
        "weg": "Zwei Nullen: parallel zur Achse, wo keine $0$ steht."
       },
       {
        "typ": "mc",
        "frage": "$g:\\ \\vec x=\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}+r\\cdot\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$, $h:\\ \\vec x=\\begin{pmatrix}0\\\\1\\\\0\\end{pmatrix}+s\\cdot\\begin{pmatrix}2\\\\2\\\\0\\end{pmatrix}$. Lage?",
        "optionen": [
         "parallel",
         "identisch",
         "schneidend",
         "windschief"
        ],
        "richtig": 0,
        "weg": "Richtungsvektoren kollinear ($2\\cdot$). Punktprobe $(0\\mid1\\mid0)$ in $g$: $1+r=0\\Rightarrow r=-1$, aber $r=1$ aus der zweiten Zeile. Widerspruch, also parallel."
       },
       {
        "typ": "zahl",
        "frage": "$g:\\ \\vec x=r\\cdot\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$, $h:\\ \\vec x=\\begin{pmatrix}2\\\\0\\\\0\\end{pmatrix}+s\\cdot\\begin{pmatrix}0\\\\1\\\\0\\end{pmatrix}$. Welche $y$-Koordinate hat der Schnittpunkt?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$r=2$, $r=s$, $0=0$. Also $s=2$ und $S(2\\mid2\\mid0)$."
       },
       {
        "typ": "mc",
        "frage": "$g:\\ \\vec x=r\\cdot\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}$, $h:\\ \\vec x=\\begin{pmatrix}0\\\\1\\\\1\\end{pmatrix}+s\\cdot\\begin{pmatrix}0\\\\1\\\\0\\end{pmatrix}$. Lage?",
        "optionen": [
         "windschief",
         "schneidend",
         "parallel",
         "identisch"
        ],
        "richtig": 0,
        "weg": "Nicht kollinear. Dritte Zeile: $0=1$, keine Lösung. Windschief."
       },
       {
        "typ": "zahl",
        "frage": "Spurpunkt $S_{yz}$ von $g:\\ \\vec x=\\begin{pmatrix}4\\\\0\\\\2\\end{pmatrix}+r\\cdot\\begin{pmatrix}-2\\\\1\\\\1\\end{pmatrix}$. Welche $z$-Koordinate hat er?",
        "loesung": 4,
        "toleranz": 0.001,
        "weg": "$4-2r=0\\Rightarrow r=2$. $S_{yz}(0\\mid2\\mid4)$."
       }
      ]
     },
     {
      "id": "gr-7",
      "titel": "Schnittwinkel und Abstände",
      "typ": "input",
      "karten": [
       {
        "titel": "Schnittwinkel",
        "text": "Man nimmt die Richtungsvektoren $\\vec a$ und $\\vec b$. Der Betrag im Zähler sorgt dafür, dass der Winkel höchstens $90^\\circ$ ist.",
        "formel": "\\cos\\gamma=\\frac{|\\vec a\\cdot\\vec b|}{|\\vec a|\\cdot|\\vec b|}"
       },
       {
        "titel": "Abstand Punkt und Gerade",
        "text": "Lotfußpunktverfahren für $A$ und $g:\\ \\vec x=\\overrightarrow{OP}+t\\,\\vec v$: 1. Allgemeinen Geradenpunkt $X_t$ nehmen und $\\vec v\\cdot\\overrightarrow{AX_t}=0$ nach $t$ lösen. 2. $t$ einsetzen: Lotfußpunkt $F$. 3. $d(A,g)=|\\overrightarrow{AF}|$."
       },
       {
        "titel": "Abstand paralleler Geraden",
        "text": "Erst Parallelität zeigen. Dann einen Punkt $P$ auf $g$ nehmen und seinen Abstand zu $h$ mit dem Lotfußpunktverfahren berechnen. Den Abstand windschiefer Geraden brauchst du nicht."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Schnittwinkel zweier Geraden mit den Richtungsvektoren $\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}$ und $\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$ in Grad?",
        "loesung": 45,
        "toleranz": 0.01,
        "weg": "$\\cos\\gamma=\\tfrac{1}{\\sqrt2}$, $\\gamma=45^\\circ$."
       }
      ]
     },
     {
      "id": "gr-8",
      "titel": "Winkel und Abstände üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Abstand von $A(4\\mid 2\\mid 4)$ zu $g:\\ \\vec x=\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}+t\\cdot\\begin{pmatrix}0\\\\1\\\\0\\end{pmatrix}$?",
        "loesung": 5,
        "toleranz": 0.001,
        "weg": "$X_t=(1\\mid t\\mid 0)$, $\\overrightarrow{AX_t}=(-3\\mid t-2\\mid -4)$. Mal $(0\\mid1\\mid0)$: $t-2=0\\Rightarrow t=2$. $F(1\\mid2\\mid0)$, $d=\\sqrt{9+0+16}=5$."
       },
       {
        "typ": "zahl",
        "frage": "Abstand von $A(3\\mid 4\\mid 5)$ zu $g:\\ \\vec x=t\\cdot\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$? (zwei Nachkommastellen)",
        "loesung": 5.049752469181039,
        "toleranz": 0.01,
        "weg": "$\\overrightarrow{AX_t}=(t-3\\mid t-4\\mid -5)$. Mal $(1\\mid1\\mid0)$: $2t-7=0\\Rightarrow t=3{,}5$. $\\overrightarrow{AF}=(0{,}5\\mid-0{,}5\\mid-5)$, $d=\\sqrt{25{,}5}\\approx 5{,}05$."
       },
       {
        "typ": "zahl",
        "frage": "Abstand der parallelen Geraden $g:\\ \\vec x=t\\cdot\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}$ und $h:\\ \\vec x=\\begin{pmatrix}0\\\\3\\\\4\\end{pmatrix}+s\\cdot\\begin{pmatrix}2\\\\0\\\\0\\end{pmatrix}$?",
        "loesung": 5,
        "toleranz": 0.001,
        "weg": "Punkt $(0\\mid3\\mid4)$ von $h$. Lotfußpunkt auf $g$ ist $(0\\mid0\\mid0)$, Abstand $\\sqrt{9+16}=5$."
       },
       {
        "typ": "zahl",
        "frage": "Schnittwinkel bei den Richtungsvektoren $\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$ und $\\begin{pmatrix}-1\\\\0\\\\0\\end{pmatrix}$ in Grad?",
        "loesung": 45,
        "toleranz": 0.01,
        "weg": "$|\\vec a\\cdot\\vec b|=|-1|=1$. $\\cos\\gamma=\\tfrac{1}{\\sqrt2}$, also $45^\\circ$ (nicht $135^\\circ$, dafür sorgt der Betrag)."
       },
       {
        "typ": "mc",
        "frage": "Wozu dient der Lotfußpunkt?",
        "optionen": [
         "Er ist der Punkt auf $g$, der $A$ am nächsten liegt",
         "Er ist der Schnittpunkt mit der $xy$-Ebene",
         "Er ist der Stützpunkt",
         "Er halbiert die Gerade"
        ],
        "richtig": 0,
        "weg": "Die Verbindung $\\overrightarrow{AF}$ steht senkrecht auf $g$, also ist $|\\overrightarrow{AF}|$ der kürzeste Abstand."
       }
      ]
     },
     {
      "id": "gr-9",
      "titel": "Geradenscharen",
      "typ": "input",
      "karten": [
       {
        "titel": "Parallele Geraden",
        "text": "Steht der zusätzliche Parameter im Stützvektor, haben alle Geraden der Schar denselben Richtungsvektor. Sie sind alle parallel.",
        "formel": "g_a:\\ \\vec x=\\begin{pmatrix}1\\\\a\\\\0\\end{pmatrix}+r\\cdot\\begin{pmatrix}1\\\\0\\\\1\\end{pmatrix}"
       },
       {
        "titel": "Geradenbüschel",
        "text": "Steht der Parameter im Richtungsvektor, haben alle Geraden denselben Stützpunkt (Trägerpunkt). Sie gehen alle durch diesen Punkt und liegen in einer Ebene (Trägerebene).",
        "formel": "g_k:\\ \\vec x=\\begin{pmatrix}1\\\\1\\\\1\\end{pmatrix}+r\\cdot\\begin{pmatrix}1\\\\k\\\\0\\end{pmatrix}"
       },
       {
        "titel": "Typische Fragen",
        "text": "Liegt ein Punkt auf einer Geraden der Schar? Welche Gerade der Schar schneidet $h$ oder ist parallel zu $h$? Welche Gerade hat eine besondere Eigenschaft? Wie verläuft die Schar im Raum?"
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Für welches $a$ liegt $P(3\\mid 2\\mid 2)$ auf $g_a:\\ \\vec x=\\begin{pmatrix}1\\\\a\\\\0\\end{pmatrix}+r\\cdot\\begin{pmatrix}1\\\\0\\\\1\\end{pmatrix}$?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$1+r=3\\Rightarrow r=2$, $0+r=2$ passt. Zweite Zeile: $a=2$."
       }
      ]
     },
     {
      "id": "gr-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Durch welchen Punkt gehen alle Geraden $g_k:\\ \\vec x=\\begin{pmatrix}1\\\\1\\\\1\\end{pmatrix}+r\\cdot\\begin{pmatrix}1\\\\k\\\\0\\end{pmatrix}$?",
        "optionen": [
         "$(1\\mid1\\mid1)$",
         "$(0\\mid0\\mid0)$",
         "$(1\\mid k\\mid 0)$",
         "durch keinen gemeinsamen"
        ],
        "richtig": 0,
        "weg": "Gemeinsamer Stützpunkt, Geradenbüschel."
       },
       {
        "typ": "zahl",
        "frage": "Für welches $k$ ist $g_k$ (Richtung $\\begin{pmatrix}1\\\\k\\\\0\\end{pmatrix}$) parallel zu einer Geraden mit Richtung $\\begin{pmatrix}2\\\\4\\\\0\\end{pmatrix}$?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$(2\\mid4\\mid0)=2\\cdot(1\\mid2\\mid0)$, also $k=2$."
       },
       {
        "typ": "mc",
        "frage": "Zwei Geraden haben kollineare Richtungsvektoren und einen gemeinsamen Punkt. Sie sind …",
        "optionen": [
         "identisch",
         "parallel",
         "windschief",
         "schneidend"
        ],
        "richtig": 0,
        "weg": "Gleiche Richtung und ein gemeinsamer Punkt: Sie liegen aufeinander."
       },
       {
        "typ": "zahl",
        "frage": "Spurpunkt $S_{xz}$ von $g:\\ \\vec x=\\begin{pmatrix}0\\\\4\\\\1\\end{pmatrix}+r\\cdot\\begin{pmatrix}1\\\\-2\\\\3\\end{pmatrix}$. Welche $z$-Koordinate hat er?",
        "loesung": 7,
        "toleranz": 0.001,
        "weg": "$4-2r=0\\Rightarrow r=2$. $S_{xz}(2\\mid0\\mid7)$."
       },
       {
        "typ": "zahl",
        "frage": "Schnittwinkel bei den Richtungsvektoren $\\begin{pmatrix}1\\\\2\\\\2\\end{pmatrix}$ und $\\begin{pmatrix}0\\\\0\\\\1\\end{pmatrix}$ in Grad? (eine Nachkommastelle)",
        "loesung": 48.189685104221404,
        "toleranz": 0.1,
        "weg": "$\\cos\\gamma=\\tfrac{2}{3\\cdot1}$, $\\gamma\\approx 48{,}2^\\circ$."
       },
       {
        "typ": "zahl",
        "frage": "Abstand von $A(0\\mid 0\\mid 3)$ zu $g:\\ \\vec x=\\begin{pmatrix}4\\\\0\\\\0\\end{pmatrix}+t\\cdot\\begin{pmatrix}0\\\\1\\\\0\\end{pmatrix}$?",
        "loesung": 5,
        "toleranz": 0.001,
        "weg": "Lotfußpunkt $F(4\\mid0\\mid0)$, $\\overrightarrow{AF}=(4\\mid0\\mid-3)$, $d=5$."
       },
       {
        "typ": "mc",
        "frage": "Welche Lagebeziehung gibt es in der Ebene nicht, im Raum aber schon?",
        "optionen": [
         "windschief",
         "parallel",
         "schneidend",
         "identisch"
        ],
        "richtig": 0,
        "weg": "Zwei Geraden in einer Ebene sind nie windschief."
       },
       {
        "typ": "mc",
        "frage": "Bei $g_a:\\ \\vec x=\\begin{pmatrix}a\\\\0\\\\1\\end{pmatrix}+r\\cdot\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$ steht der Parameter im Stützvektor. Die Schar besteht aus …",
        "optionen": [
         "parallelen Geraden",
         "einem Geradenbüschel",
         "windschiefen Geraden zu jeder anderen",
         "einer einzigen Geraden"
        ],
        "richtig": 0,
        "weg": "Gleicher Richtungsvektor für alle $a$: parallel."
       }
      ]
     }
    ]
   },
   {
    "id": "lineare-abhaengigkeit",
    "titel": "Lineare Abhängigkeit",
    "thema": "geometrie",
    "ziel": "Du erkennst kollineare und komplanare Vektoren und prüfst lineare Unabhängigkeit mit einem Gleichungssystem.",
    "quelle": "Merkteil S. 172–180, Formeldokument S. 6",
    "lektionen": [
     {
      "id": "la-1",
      "titel": "Linearkombination und Kollinearität",
      "typ": "input",
      "karten": [
       {
        "titel": "Linearkombination",
        "text": "Addiert man Vektoren und multipliziert sie mit Zahlen, entsteht ein neuer Vektor. Das nennt man Linearkombination.",
        "formel": "r\\cdot\\vec a+s\\cdot\\vec b+t\\cdot\\vec c"
       },
       {
        "titel": "Kollineare Vektoren",
        "text": "Zwei Vektoren sind kollinear, wenn sie parallel sind: gleiche Richtung, aber nicht unbedingt gleiche Länge oder Orientierung. Prüfen: Gibt es ein $r$ mit $\\vec a=r\\cdot\\vec b$? Kollineare Vektoren sind linear abhängig."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Sind $\\begin{pmatrix}2\\\\4\\\\6\\end{pmatrix}$ und $\\begin{pmatrix}1\\\\2\\\\3\\end{pmatrix}$ kollinear?",
        "optionen": [
         "Ja",
         "Nein"
        ],
        "richtig": 0,
        "weg": "$(2\\mid4\\mid6)=2\\cdot(1\\mid2\\mid3)$."
       }
      ]
     },
     {
      "id": "la-2",
      "titel": "Komplanar und linear unabhängig",
      "typ": "input",
      "karten": [
       {
        "titel": "Komplanare Vektoren",
        "text": "Drei Vektoren sind komplanar, wenn ihre Pfeile in einer Ebene liegen. Dann lässt sich mindestens einer als Linearkombination der beiden anderen schreiben."
       },
       {
        "titel": "Definition",
        "text": "$\\vec a$, $\\vec b$, $\\vec c$ sind linear abhängig, wenn es Zahlen $r$, $s$, $t$ gibt, die nicht alle null sind, mit $r\\vec a+s\\vec b+t\\vec c=\\vec 0$. Linear unabhängig sind sie, wenn nur $r=s=t=0$ diese Gleichung erfüllt (triviale Lösung).",
        "formel": "r\\cdot\\vec a+s\\cdot\\vec b+t\\cdot\\vec c=\\vec 0"
       },
       {
        "titel": "Rechenweg",
        "text": "Immer ein lineares Gleichungssystem aufstellen und lösen. Nur die triviale Lösung: linear unabhängig. Weitere Lösungen: linear abhängig. Im Raum sind höchstens drei Vektoren linear unabhängig."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$\\vec a=\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}$, $\\vec b=\\begin{pmatrix}0\\\\1\\\\0\\end{pmatrix}$, $\\vec c=\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$ sind …",
        "optionen": [
         "linear abhängig (komplanar)",
         "linear unabhängig",
         "kollinear",
         "orthogonal"
        ],
        "richtig": 0,
        "weg": "$\\vec c=\\vec a+\\vec b$, alle drei liegen in der $xy$-Ebene."
       }
      ]
     },
     {
      "id": "la-3",
      "titel": "Lineare Abhängigkeit üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Sind $\\begin{pmatrix}1\\\\2\\\\3\\end{pmatrix}$ und $\\begin{pmatrix}2\\\\4\\\\5\\end{pmatrix}$ kollinear?",
        "optionen": [
         "Ja",
         "Nein"
        ],
        "richtig": 1,
        "weg": "Aus den ersten Zeilen wäre $r=2$, aber $2\\cdot3=6\\neq5$."
       },
       {
        "typ": "zahl",
        "frage": "Für welches $t$ sind $\\begin{pmatrix}2\\\\t\\\\6\\end{pmatrix}$ und $\\begin{pmatrix}1\\\\3\\\\3\\end{pmatrix}$ kollinear?",
        "loesung": 6,
        "toleranz": 0.001,
        "weg": "Faktor $2$ aus erster und dritter Zeile: $t=2\\cdot3=6$."
       },
       {
        "typ": "mc",
        "frage": "Sind $\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}$, $\\begin{pmatrix}0\\\\1\\\\0\\end{pmatrix}$, $\\begin{pmatrix}0\\\\0\\\\1\\end{pmatrix}$ linear unabhängig?",
        "optionen": [
         "Ja",
         "Nein"
        ],
        "richtig": 0,
        "weg": "$r(1\\mid0\\mid0)+s(0\\mid1\\mid0)+t(0\\mid0\\mid1)=(r\\mid s\\mid t)=\\vec0$ nur für $r=s=t=0$."
       },
       {
        "typ": "zahl",
        "frage": "$\\vec a=\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$, $\\vec b=\\begin{pmatrix}3\\\\1\\\\2\\end{pmatrix}$. Welche dritte Koordinate hat $2\\vec a+\\vec b$?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$2\\cdot(1\\mid1\\mid0)+(3\\mid1\\mid2)=(5\\mid3\\mid2)$."
       },
       {
        "typ": "zahl",
        "frage": "Wie viele Vektoren im Raum können höchstens linear unabhängig sein?",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "Der Raum ist dreidimensional. Vier Vektoren im Raum sind immer linear abhängig."
       },
       {
        "typ": "mc",
        "frage": "Das LGS $r\\vec a+s\\vec b+t\\vec c=\\vec0$ hat die Lösung $r=1$, $s=-2$, $t=1$. Dann sind die Vektoren …",
        "optionen": [
         "linear abhängig",
         "linear unabhängig",
         "orthogonal",
         "Einheitsvektoren"
        ],
        "richtig": 0,
        "weg": "Es gibt eine nicht triviale Lösung, also linear abhängig. Zum Beispiel $\\vec b=\\tfrac12(\\vec a+\\vec c)$."
       }
      ]
     },
     {
      "id": "la-4",
      "titel": "Ausblick: Ebenen",
      "typ": "input",
      "karten": [
       {
        "titel": "Ebenen im Formeldokument",
        "text": "Parameterform: $\\vec x=\\vec a+\\lambda\\vec u+\\mu\\vec v$, mit zwei nicht kollinearen Spannvektoren $\\vec u$, $\\vec v$. Koordinatenform: $n_1x_1+n_2x_2+n_3x_3+k=0$. Normalenform: $\\vec n\\cdot(\\vec x-\\vec a)=0$, dabei steht $\\vec n$ senkrecht auf der Ebene."
       },
       {
        "titel": "Verbindung zu dieser Einheit",
        "text": "Ein Geradenbüschel liegt in einer Ebene. Drei komplanare Vektoren liegen in einer Ebene. Das Kreuzprodukt der Spannvektoren liefert einen Normalenvektor: $\\vec n=\\vec u\\times\\vec v$."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Welche Spannvektoren sind für eine Ebene ungeeignet?",
        "optionen": [
         "$\\begin{pmatrix}1\\\\2\\\\3\\end{pmatrix}$ und $\\begin{pmatrix}2\\\\4\\\\6\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}$ und $\\begin{pmatrix}0\\\\1\\\\0\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$ und $\\begin{pmatrix}0\\\\1\\\\1\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\0\\\\1\\end{pmatrix}$ und $\\begin{pmatrix}0\\\\0\\\\1\\end{pmatrix}$"
        ],
        "richtig": 0,
        "weg": "Kollineare Vektoren spannen nur eine Gerade auf, keine Ebene."
       }
      ]
     },
     {
      "id": "la-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Sind $\\begin{pmatrix}-3\\\\6\\\\9\\end{pmatrix}$ und $\\begin{pmatrix}1\\\\-2\\\\-3\\end{pmatrix}$ kollinear?",
        "optionen": [
         "Ja",
         "Nein"
        ],
        "richtig": 0,
        "weg": "$(-3\\mid6\\mid9)=-3\\cdot(1\\mid-2\\mid-3)$. Die Orientierung ist umgekehrt, das ändert nichts."
       },
       {
        "typ": "mc",
        "frage": "Drei Vektoren sind komplanar. Dann sind sie …",
        "optionen": [
         "linear abhängig",
         "linear unabhängig",
         "immer kollinear",
         "orthogonal"
        ],
        "richtig": 0,
        "weg": "Einer lässt sich aus den anderen beiden kombinieren."
       },
       {
        "typ": "zahl",
        "frage": "Für welches $s$ gilt $\\begin{pmatrix}4\\\\2\\\\0\\end{pmatrix}=2\\cdot\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}+s\\cdot\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}$?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "Erste Zeile: $4=2+s\\Rightarrow s=2$. Zweite: $2=2$. Passt."
       },
       {
        "typ": "mc",
        "frage": "Wann sind drei Vektoren linear unabhängig?",
        "optionen": [
         "wenn $r\\vec a+s\\vec b+t\\vec c=\\vec 0$ nur für $r=s=t=0$ gilt",
         "wenn sie gleich lang sind",
         "wenn einer der Nullvektor ist",
         "wenn zwei kollinear sind"
        ],
        "richtig": 0,
        "weg": "Nur die triviale Lösung."
       },
       {
        "typ": "mc",
        "frage": "Enthält eine Menge von Vektoren den Nullvektor, ist sie …",
        "optionen": [
         "immer linear abhängig",
         "immer linear unabhängig",
         "kollinear zu allen",
         "nicht definiert"
        ],
        "richtig": 0,
        "weg": "$1\\cdot\\vec0+0\\cdot\\vec b+\\dots=\\vec0$ ist eine nicht triviale Lösung."
       },
       {
        "typ": "zahl",
        "frage": "Für welches $a$ liegen $\\begin{pmatrix}1\\\\0\\\\1\\end{pmatrix}$, $\\begin{pmatrix}0\\\\1\\\\1\\end{pmatrix}$ und $\\begin{pmatrix}1\\\\1\\\\a\\end{pmatrix}$ in einer Ebene?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$\\vec c=\\vec a+\\vec b=(1\\mid1\\mid2)$, also $a=2$."
       }
      ]
     }
    ]
   },
   {
    "id": "ebenen",
    "titel": "Ebenengleichungen",
    "thema": "geometrie",
    "ziel": "Du beschreibst Ebenen in Parameter-, Normalen- und Koordinatenform, rechnest um und bestimmst Spurpunkte.",
    "quelle": "Lehrplan 4.2 (erhöhtes Niveau), noch nicht im Merkteil",
    "lektionen": [
     {
      "id": "eb-1",
      "titel": "Parameterform",
      "typ": "input",
      "karten": [
       {
        "titel": "Aufbau",
        "text": "Eine Ebene braucht einen Stützvektor $\\vec a$ (Ortsvektor eines Punktes) und zwei Spannvektoren $\\vec u$, $\\vec v$, die nicht kollinear sind. Jeder Punkt der Ebene entsteht für passende Zahlen $r$ und $s$.",
        "formel": "E:\\ \\vec x=\\vec a+r\\cdot\\vec u+s\\cdot\\vec v"
       },
       {
        "titel": "Aus drei Punkten",
        "text": "Drei Punkte $A$, $B$, $C$, die nicht auf einer Geraden liegen, legen genau eine Ebene fest. Stützvektor $\\overrightarrow{OA}$, Spannvektoren $\\overrightarrow{AB}$ und $\\overrightarrow{AC}$."
       },
       {
        "titel": "Beispiel",
        "text": "$A(1\\mid0\\mid2)$, $B(3\\mid1\\mid2)$, $C(1\\mid2\\mid5)$:",
        "formel": "E:\\ \\vec x=\\begin{pmatrix}1\\\\0\\\\2\\end{pmatrix}+r\\cdot\\begin{pmatrix}2\\\\1\\\\0\\end{pmatrix}+s\\cdot\\begin{pmatrix}0\\\\2\\\\3\\end{pmatrix}"
       },
       {
        "titel": "Punktprobe",
        "text": "Liegt $P$ in $E$? Setze $\\overrightarrow{OP}$ für $\\vec x$ ein. Das gibt drei Gleichungen mit zwei Unbekannten $r$, $s$. Aus zwei Zeilen $r$ und $s$ bestimmen, in der dritten prüfen. Passt sie, liegt $P$ in $E$."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Liegt $P(3\\mid3\\mid5)$ in der Ebene aus dem Beispiel?",
        "optionen": [
         "Ja, mit $r=1$ und $s=1$",
         "Nein",
         "Ja, mit $r=2$ und $s=0$",
         "Das kann man nicht prüfen"
        ],
        "richtig": 0,
        "weg": "$(1\\mid0\\mid2)+1\\cdot(2\\mid1\\mid0)+1\\cdot(0\\mid2\\mid3)=(3\\mid3\\mid5)$."
       }
      ]
     },
     {
      "id": "eb-2",
      "titel": "Normalen- und Koordinatenform",
      "typ": "input",
      "karten": [
       {
        "titel": "Normalenvektor",
        "text": "Ein Normalenvektor $\\vec n$ steht senkrecht auf der Ebene, also auf beiden Spannvektoren: $\\vec n\\cdot\\vec u=0$ und $\\vec n\\cdot\\vec v=0$. Am schnellsten mit dem Kreuzprodukt $\\vec n=\\vec u\\times\\vec v$."
       },
       {
        "titel": "Normalenform",
        "text": "Ein Punkt $X$ liegt genau dann in $E$, wenn $\\overrightarrow{AX}$ senkrecht auf $\\vec n$ steht.",
        "formel": "E:\\ \\vec n\\cdot\\left(\\vec x-\\vec a\\right)=0"
       },
       {
        "titel": "Koordinatenform",
        "text": "Normalenform ausmultiplizieren. Die Koeffizienten vor $x_1$, $x_2$, $x_3$ sind genau die Koordinaten von $\\vec n$, und $d=\\vec n\\cdot\\vec a$.",
        "formel": "E:\\ n_1x_1+n_2x_2+n_3x_3=d"
       },
       {
        "titel": "Beispiel",
        "text": "$\\vec u=(2\\mid1\\mid0)$, $\\vec v=(0\\mid2\\mid3)$: $\\vec n=\\vec u\\times\\vec v=(3\\mid-6\\mid4)$. Mit $A(1\\mid0\\mid2)$: $d=3\\cdot1-6\\cdot0+4\\cdot2=11$. Also $E:\\ 3x_1-6x_2+4x_3=11$. Punktprobe hier: einfach einsetzen."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$E:\\ 3x_1-6x_2+4x_3=11$. Für welches $a$ liegt $P(1\\mid a\\mid 2)$ in $E$?",
        "loesung": 0,
        "toleranz": 0.001,
        "weg": "$3-6a+8=11\\Rightarrow a=0$."
       }
      ]
     },
     {
      "id": "eb-3",
      "titel": "Ebenengleichungen aufstellen",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Welcher Vektor ist ein Normalenvektor von $E:\\ 2x_1-x_2+3x_3=4$?",
        "optionen": [
         "$\\begin{pmatrix}2\\\\-1\\\\3\\end{pmatrix}$",
         "$\\begin{pmatrix}2\\\\1\\\\3\\end{pmatrix}$",
         "$\\begin{pmatrix}4\\\\2\\\\3\\end{pmatrix}$",
         "$\\begin{pmatrix}-1\\\\3\\\\4\\end{pmatrix}$"
        ],
        "richtig": 0,
        "weg": "Die Koeffizienten vor $x_1$, $x_2$, $x_3$."
       },
       {
        "typ": "mc",
        "frage": "Liegt $P(1\\mid1\\mid1)$ in $E:\\ 2x_1-x_2+3x_3=4$?",
        "optionen": [
         "Ja",
         "Nein"
        ],
        "richtig": 0,
        "weg": "$2-1+3=4$. Passt."
       },
       {
        "typ": "zahl",
        "frage": "Ebene durch $A(1\\mid2\\mid3)$ mit $\\vec n=\\begin{pmatrix}2\\\\0\\\\1\\end{pmatrix}$ in Koordinatenform $2x_1+x_3=d$. Wie groß ist $d$?",
        "loesung": 5,
        "toleranz": 0.001,
        "weg": "$d=\\vec n\\cdot\\vec a=2\\cdot1+0\\cdot2+1\\cdot3=5$."
       },
       {
        "typ": "mc",
        "frage": "Spannvektoren $\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}$ und $\\begin{pmatrix}0\\\\1\\\\0\\end{pmatrix}$. Welcher Normalenvektor passt?",
        "optionen": [
         "$\\begin{pmatrix}0\\\\0\\\\1\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\1\\\\1\\end{pmatrix}$"
        ],
        "richtig": 0,
        "weg": "$\\vec u\\times\\vec v=(0\\mid0\\mid1)$. Die Ebene ist parallel zur $x_1x_2$-Ebene."
       },
       {
        "typ": "zahl",
        "frage": "$A(0\\mid0\\mid1)$, $B(1\\mid0\\mid1)$, $C(0\\mid1\\mid1)$ liegen in einer Ebene. Welchen Wert hat $x_3$ für jeden Punkt dieser Ebene?",
        "loesung": 1,
        "toleranz": 0.001,
        "weg": "Alle drei Punkte haben $x_3=1$, die Spannvektoren haben $x_3$-Koordinate $0$. Also $E:\\ x_3=1$."
       },
       {
        "typ": "mc",
        "frage": "Was bedeutet $\\vec n\\cdot(\\vec x-\\vec a)=0$?",
        "optionen": [
         "$\\overrightarrow{AX}$ steht senkrecht auf $\\vec n$",
         "$\\vec x$ ist parallel zu $\\vec n$",
         "$\\vec x$ und $\\vec a$ sind gleich lang",
         "$\\vec n$ ist der Nullvektor"
        ],
        "richtig": 0,
        "weg": "Skalarprodukt null heißt senkrecht. Genau die Punkte der Ebene erfüllen das."
       }
      ]
     },
     {
      "id": "eb-4",
      "titel": "Spurpunkte und besondere Lagen",
      "typ": "input",
      "karten": [
       {
        "titel": "Spurpunkte",
        "text": "Die Schnittpunkte mit den Koordinatenachsen. Zwei Koordinaten null setzen. $E:\\ 2x_1+3x_2+6x_3=6$: $S_1(3\\mid0\\mid0)$, $S_2(0\\mid2\\mid0)$, $S_3(0\\mid0\\mid1)$. Mit den Spurpunkten kann man die Ebene als Dreieck skizzieren."
       },
       {
        "titel": "Achsenabschnittsform",
        "text": "Teilt man durch $d$, stehen die Achsenabschnitte direkt im Nenner. Für das Beispiel: $\\tfrac{x_1}{3}+\\tfrac{x_2}{2}+\\tfrac{x_3}{1}=1$."
       },
       {
        "titel": "Fehlende Variable",
        "text": "Fehlt eine Variable, ist die Ebene parallel zu dieser Achse: $x_1+x_2=2$ ist parallel zur $x_3$-Achse. Fehlen zwei, ist sie parallel zu einer Koordinatenebene: $x_3=4$ ist parallel zur $x_1x_2$-Ebene. Ist $d=0$, geht die Ebene durch den Ursprung."
       },
       {
        "titel": "Koordinatenform zu Parameterform",
        "text": "Drei Punkte der Ebene suchen, etwa die Spurpunkte, und daraus die Parameterform bauen: $\\vec x=\\overrightarrow{OS_1}+r\\cdot\\overrightarrow{S_1S_2}+s\\cdot\\overrightarrow{S_1S_3}$."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$E:\\ 4x_1-2x_2+x_3=8$. An welcher Stelle schneidet $E$ die $x_1$-Achse?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$x_2=x_3=0$: $4x_1=8\\Rightarrow x_1=2$."
       }
      ]
     },
     {
      "id": "eb-5",
      "titel": "Spurpunkte und Umrechnen üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$E:\\ 4x_1-2x_2+x_3=8$. An welcher Stelle schneidet $E$ die $x_3$-Achse?",
        "loesung": 8,
        "toleranz": 0.001,
        "weg": "$x_1=x_2=0$: $x_3=8$."
       },
       {
        "typ": "zahl",
        "frage": "$E:\\ 4x_1-2x_2+x_3=8$. An welcher Stelle schneidet $E$ die $x_2$-Achse?",
        "loesung": -4,
        "toleranz": 0.001,
        "weg": "$-2x_2=8\\Rightarrow x_2=-4$."
       },
       {
        "typ": "mc",
        "frage": "Wie liegt $E:\\ 3x_2=6$?",
        "optionen": [
         "parallel zur $x_1x_3$-Ebene",
         "parallel zur $x_1x_2$-Ebene",
         "durch den Ursprung",
         "parallel zur $x_2$-Achse"
        ],
        "richtig": 0,
        "weg": "$E:\\ x_2=2$. Nur $x_2$ ist festgelegt, $x_1$ und $x_3$ sind frei."
       },
       {
        "typ": "mc",
        "frage": "Zu welcher Achse ist $E:\\ x_1+x_3=4$ parallel?",
        "optionen": [
         "$x_2$-Achse",
         "$x_1$-Achse",
         "$x_3$-Achse",
         "zu keiner"
        ],
        "richtig": 0,
        "weg": "$x_2$ fehlt, also parallel zur $x_2$-Achse."
       },
       {
        "typ": "zahl",
        "frage": "$E:\\ \\vec x=\\begin{pmatrix}1\\\\1\\\\1\\end{pmatrix}+r\\cdot\\begin{pmatrix}1\\\\0\\\\1\\end{pmatrix}+s\\cdot\\begin{pmatrix}0\\\\1\\\\1\\end{pmatrix}$. In Koordinatenform $x_1+x_2-x_3=d$. Wie groß ist $d$?",
        "loesung": 1,
        "toleranz": 0.001,
        "weg": "$\\vec n=(1\\mid0\\mid1)\\times(0\\mid1\\mid1)=(-1\\mid-1\\mid1)$, also auch $(1\\mid1\\mid-1)$. $d=1+1-1=1$."
       },
       {
        "typ": "mc",
        "frage": "Welche Ebene geht durch den Ursprung?",
        "optionen": [
         "$x_1-3x_2+x_3=0$",
         "$x_1+x_2=1$",
         "$x_3=2$",
         "$2x_1+x_2+x_3=4$"
        ],
        "richtig": 0,
        "weg": "$(0\\mid0\\mid0)$ einsetzen: nur bei $d=0$ passt es."
       }
      ]
     },
     {
      "id": "eb-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Normalenvektor von $E:\\ x_1-4x_2+2x_3=7$?",
        "optionen": [
         "$\\begin{pmatrix}1\\\\-4\\\\2\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\4\\\\2\\end{pmatrix}$",
         "$\\begin{pmatrix}7\\\\-4\\\\2\\end{pmatrix}$",
         "$\\begin{pmatrix}-4\\\\2\\\\7\\end{pmatrix}$"
        ],
        "richtig": 0,
        "weg": "Koeffizienten ablesen."
       },
       {
        "typ": "zahl",
        "frage": "Ebene durch $A(2\\mid1\\mid0)$ mit $\\vec n=\\begin{pmatrix}1\\\\1\\\\1\\end{pmatrix}$: $x_1+x_2+x_3=d$. $d=\\;?$",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "$2+1+0=3$."
       },
       {
        "typ": "zahl",
        "frage": "$E:\\ 3x_1+4x_2+6x_3=12$. Spurpunkt auf der $x_2$-Achse: $x_2=\\;?$",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "$4x_2=12\\Rightarrow x_2=3$."
       },
       {
        "typ": "mc",
        "frage": "$\\vec u=\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$, $\\vec v=\\begin{pmatrix}0\\\\0\\\\1\\end{pmatrix}$. $\\vec u\\times\\vec v=\\;?$",
        "optionen": [
         "$\\begin{pmatrix}1\\\\-1\\\\0\\end{pmatrix}$",
         "$\\begin{pmatrix}0\\\\0\\\\1\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\1\\\\1\\end{pmatrix}$",
         "$\\begin{pmatrix}-1\\\\-1\\\\0\\end{pmatrix}$"
        ],
        "richtig": 0,
        "weg": "$(1\\cdot1-0\\cdot0\\mid 0\\cdot0-1\\cdot1\\mid 1\\cdot0-1\\cdot0)=(1\\mid-1\\mid0)$."
       },
       {
        "typ": "mc",
        "frage": "Liegt $P(2\\mid2\\mid2)$ in $E:\\ 3x_1-6x_2+4x_3=11$?",
        "optionen": [
         "Nein",
         "Ja"
        ],
        "richtig": 0,
        "weg": "$6-12+8=2\\neq 11$."
       },
       {
        "typ": "mc",
        "frage": "Wie viele Punkte legen eine Ebene eindeutig fest?",
        "optionen": [
         "drei, die nicht auf einer Geraden liegen",
         "zwei",
         "drei beliebige",
         "vier"
        ],
        "richtig": 0,
        "weg": "Liegen sie auf einer Geraden, gibt es unendlich viele Ebenen durch sie."
       },
       {
        "typ": "zahl",
        "frage": "$E:\\ \\tfrac{x_1}{2}+\\tfrac{x_2}{4}+\\tfrac{x_3}{5}=1$. Spurpunkt auf der $x_3$-Achse: $x_3=\\;?$",
        "loesung": 5,
        "toleranz": 0.001,
        "weg": "Achsenabschnittsform: Der Nenner ist der Achsenabschnitt."
       }
      ]
     }
    ]
   },
   {
    "id": "ebenen-lage",
    "titel": "Lage und Winkel mit Ebenen",
    "thema": "geometrie",
    "ziel": "Du untersuchst Gerade und Ebene sowie zwei Ebenen auf ihre Lage, bestimmst Schnittpunkte, Schnittgeraden und Schnittwinkel.",
    "quelle": "Lehrplan 4.2 (erhöhtes Niveau), noch nicht im Merkteil",
    "lektionen": [
     {
      "id": "el-1",
      "titel": "Gerade und Ebene",
      "typ": "input",
      "karten": [
       {
        "titel": "Einsetzen",
        "text": "Gerade in Parameterform, Ebene in Koordinatenform. Die Koordinaten der Geraden in die Ebenengleichung einsetzen. Es bleibt eine Gleichung für $t$."
       },
       {
        "titel": "Drei Fälle",
        "text": "Genau eine Lösung für $t$: Die Gerade schneidet $E$, $t$ in $g$ einsetzen gibt den Schnittpunkt. Falsche Aussage wie $1=9$: $g$ ist parallel zu $E$. Wahre Aussage wie $9=9$: $g$ liegt in $E$."
       },
       {
        "titel": "Beispiel",
        "text": "$E:\\ x_1+2x_2+2x_3=9$, $g:\\ \\vec x=(1\\mid0\\mid0)+t\\,(0\\mid1\\mid1)$. Einsetzen: $1+2t+2t=9\\Rightarrow t=2$. Schnittpunkt $S(1\\mid2\\mid2)$."
       },
       {
        "titel": "Schnelltest",
        "text": "Ist $\\vec n\\cdot\\vec u=0$, steht der Richtungsvektor senkrecht auf $\\vec n$. Dann ist $g$ parallel zu $E$ oder liegt in $E$. Punktprobe mit dem Stützpunkt entscheidet."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$g:\\ \\vec x=t\\cdot\\begin{pmatrix}1\\\\1\\\\1\\end{pmatrix}$, $E:\\ x_1+x_2+x_3=6$. $x_1$-Koordinate des Schnittpunkts?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$3t=6\\Rightarrow t=2$, $S(2\\mid2\\mid2)$."
       }
      ]
     },
     {
      "id": "el-2",
      "titel": "Zwei Ebenen",
      "typ": "input",
      "karten": [
       {
        "titel": "Parallel oder identisch",
        "text": "Sind die Normalenvektoren kollinear, sind die Ebenen parallel oder identisch. $x_1+2x_2-x_3=3$ und $2x_1+4x_2-2x_3=6$ sind identisch (zweite durch $2$ teilen). Mit $=5$ statt $=6$ wären sie echt parallel."
       },
       {
        "titel": "Schnittgerade",
        "text": "Sonst schneiden sich die Ebenen in einer Geraden. Eine Variable als Parameter $t$ setzen und die anderen durch $t$ ausdrücken. Der Richtungsvektor ist auch $\\vec n_1\\times\\vec n_2$."
       },
       {
        "titel": "Beispiel",
        "text": "$E_1:\\ x_1+x_2+x_3=3$, $E_2:\\ x_1-x_2=1$. Setze $x_2=t$: $x_1=1+t$, $x_3=3-(1+t)-t=2-2t$.",
        "formel": "g:\\ \\vec x=\\begin{pmatrix}1\\\\0\\\\2\\end{pmatrix}+t\\cdot\\begin{pmatrix}1\\\\1\\\\-2\\end{pmatrix}"
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$E_1:\\ x_3=2$ und $E_2:\\ x_1=1$ schneiden sich. Welcher Richtungsvektor hat die Schnittgerade?",
        "optionen": [
         "$\\begin{pmatrix}0\\\\1\\\\0\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}$",
         "$\\begin{pmatrix}0\\\\0\\\\1\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\0\\\\1\\end{pmatrix}$"
        ],
        "richtig": 0,
        "weg": "$x_1=1$ und $x_3=2$ sind fest, nur $x_2$ ist frei: $g:\\ \\vec x=(1\\mid0\\mid2)+t\\,(0\\mid1\\mid0)$."
       }
      ]
     },
     {
      "id": "el-3",
      "titel": "Lagebeziehungen üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$g:\\ \\vec x=\\begin{pmatrix}2\\\\0\\\\1\\end{pmatrix}+t\\cdot\\begin{pmatrix}1\\\\-1\\\\2\\end{pmatrix}$, $E:\\ 2x_1+x_2-x_3=1$. $x_3$-Koordinate des Schnittpunkts?",
        "loesung": 5,
        "toleranz": 0.001,
        "weg": "$2(2+t)+(-t)-(1+2t)=3-t=1\\Rightarrow t=2$. $S(4\\mid-2\\mid5)$."
       },
       {
        "typ": "mc",
        "frage": "$\\vec n\\cdot\\vec u=0$ und der Stützpunkt von $g$ liegt nicht in $E$. Dann …",
        "optionen": [
         "ist $g$ parallel zu $E$",
         "liegt $g$ in $E$",
         "schneidet $g$ die Ebene",
         "steht $g$ senkrecht auf $E$"
        ],
        "richtig": 0,
        "weg": "Richtung parallel zur Ebene, aber kein gemeinsamer Punkt."
       },
       {
        "typ": "mc",
        "frage": "$g:\\ \\vec x=\\begin{pmatrix}1\\\\2\\\\0\\end{pmatrix}+t\\cdot\\begin{pmatrix}1\\\\0\\\\-1\\end{pmatrix}$ und $E:\\ x_1+x_3=1$. Wie liegen sie?",
        "optionen": [
         "$g$ liegt in $E$",
         "$g$ ist parallel zu $E$",
         "$g$ schneidet $E$",
         "$g$ steht senkrecht auf $E$"
        ],
        "richtig": 0,
        "weg": "Einsetzen: $(1+t)+(-t)=1$, also $1=1$. Wahr für alle $t$."
       },
       {
        "typ": "mc",
        "frage": "$E_1:\\ x_1+2x_2-x_3=3$, $E_2:\\ -2x_1-4x_2+2x_3=1$. Wie liegen sie?",
        "optionen": [
         "parallel",
         "identisch",
         "sie schneiden sich",
         "orthogonal"
        ],
        "richtig": 0,
        "weg": "$\\vec n_2=-2\\vec n_1$. $E_2$ geteilt durch $-2$: $x_1+2x_2-x_3=-\\tfrac12\\neq 3$. Also echt parallel."
       },
       {
        "typ": "mc",
        "frage": "Richtungsvektor der Schnittgeraden von $E_1:\\ x_1+x_2+x_3=3$ und $E_2:\\ x_1-x_2=1$?",
        "optionen": [
         "$\\begin{pmatrix}1\\\\1\\\\-2\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\1\\\\1\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\-1\\\\0\\end{pmatrix}$",
         "$\\begin{pmatrix}0\\\\0\\\\1\\end{pmatrix}$"
        ],
        "richtig": 0,
        "weg": "$\\vec n_1\\times\\vec n_2=(1\\mid1\\mid1)\\times(1\\mid-1\\mid0)=(1\\mid1\\mid-2)$."
       },
       {
        "typ": "zahl",
        "frage": "$g:\\ \\vec x=\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}+t\\cdot\\begin{pmatrix}0\\\\1\\\\1\\end{pmatrix}$, $E:\\ x_1+2x_2+2x_3=9$. Für welches $t$ schneiden sie sich?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$1+4t=9\\Rightarrow t=2$."
       }
      ]
     },
     {
      "id": "el-4",
      "titel": "Schnittwinkel",
      "typ": "input",
      "karten": [
       {
        "titel": "Gerade und Ebene",
        "text": "Der Normalenvektor steht senkrecht auf der Ebene. Der Winkel zwischen $\\vec u$ und $\\vec n$ ist $90^\\circ-\\alpha$. Darum steht hier der Sinus.",
        "formel": "\\sin\\alpha=\\frac{|\\vec u\\cdot\\vec n|}{|\\vec u|\\cdot|\\vec n|}"
       },
       {
        "titel": "Ebene und Ebene",
        "text": "Der Winkel zwischen zwei Ebenen ist der Winkel zwischen ihren Normalenvektoren. Der Betrag sorgt für höchstens $90^\\circ$.",
        "formel": "\\cos\\alpha=\\frac{|\\vec n_1\\cdot\\vec n_2|}{|\\vec n_1|\\cdot|\\vec n_2|}"
       },
       {
        "titel": "Orthogonal",
        "text": "$g$ steht senkrecht auf $E$, wenn $\\vec u$ und $\\vec n$ kollinear sind. Zwei Ebenen sind orthogonal, wenn $\\vec n_1\\cdot\\vec n_2=0$."
       },
       {
        "titel": "Beispiel",
        "text": "$\\vec u=(0\\mid1\\mid1)$, $\\vec n=(1\\mid2\\mid2)$: $\\sin\\alpha=\\tfrac{4}{\\sqrt2\\cdot 3}\\approx 0{,}943$, also $\\alpha\\approx 70{,}5^\\circ$."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Winkel zwischen $g$ mit $\\vec u=\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}$ und $E$ mit $\\vec n=\\begin{pmatrix}1\\\\0\\\\1\\end{pmatrix}$ in Grad?",
        "loesung": 45,
        "toleranz": 0.05,
        "weg": "$\\sin\\alpha=\\tfrac{1}{1\\cdot\\sqrt2}$, also $\\alpha=45^\\circ$."
       }
      ]
     },
     {
      "id": "el-5",
      "titel": "Schnittwinkel üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Winkel zwischen $g$ mit $\\vec u=\\begin{pmatrix}0\\\\0\\\\1\\end{pmatrix}$ und der $x_1x_2$-Ebene in Grad?",
        "loesung": 90,
        "toleranz": 0.05,
        "weg": "$\\vec n=(0\\mid0\\mid1)$ ist kollinear zu $\\vec u$: $\\sin\\alpha=1$, $\\alpha=90^\\circ$."
       },
       {
        "typ": "zahl",
        "frage": "Winkel zwischen $E_1$ mit $\\vec n_1=\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}$ und $E_2$ mit $\\vec n_2=\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$ in Grad?",
        "loesung": 45,
        "toleranz": 0.05,
        "weg": "$\\cos\\alpha=\\tfrac{1}{\\sqrt2}$, $\\alpha=45^\\circ$."
       },
       {
        "typ": "mc",
        "frage": "Warum steht beim Winkel zwischen Gerade und Ebene der Sinus?",
        "optionen": [
         "Weil $\\vec n$ senkrecht zur Ebene steht und der Winkel zu $\\vec n$ gerade $90^\\circ-\\alpha$ ist",
         "Weil Ebenen gekrümmt sind",
         "Weil der Kosinus negativ werden kann",
         "Das ist nur eine Konvention ohne Grund"
        ],
        "richtig": 0,
        "weg": "$\\cos(90^\\circ-\\alpha)=\\sin\\alpha$."
       },
       {
        "typ": "mc",
        "frage": "$E_1:\\ 2x_1-x_2+x_3=1$ und $E_2:\\ x_1+x_2-x_3=4$. Wie stehen sie zueinander?",
        "optionen": [
         "orthogonal",
         "parallel",
         "identisch",
         "Winkel $45^circ$"
        ],
        "richtig": 0,
        "weg": "$\\vec n_1\\cdot\\vec n_2=2-1-1=0$."
       },
       {
        "typ": "zahl",
        "frage": "Winkel zwischen $g$ mit $\\vec u=\\begin{pmatrix}1\\\\2\\\\2\\end{pmatrix}$ und der $x_1x_2$-Ebene in Grad? (eine Nachkommastelle)",
        "loesung": 41.810314895778596,
        "toleranz": 0.1,
        "weg": "$\\sin\\alpha=\\tfrac{|2|}{3\\cdot1}=\\tfrac23$, $\\alpha\\approx 41{,}8^\\circ$."
       },
       {
        "typ": "zahl",
        "frage": "Winkel zwischen $E_1:\\ x_1+x_3=0$ und $E_2:\\ x_2+x_3=0$ in Grad?",
        "loesung": 60,
        "toleranz": 0.05,
        "weg": "$\\cos\\alpha=\\tfrac{1}{\\sqrt2\\cdot\\sqrt2}=\\tfrac12$, $\\alpha=60^\\circ$."
       }
      ]
     },
     {
      "id": "el-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$g:\\ \\vec x=\\begin{pmatrix}1\\\\1\\\\1\\end{pmatrix}+t\\cdot\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}$, $E:\\ x_1=4$. Für welches $t$ schneiden sie sich?",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "$1+t=4\\Rightarrow t=3$, $S(4\\mid1\\mid1)$."
       },
       {
        "typ": "mc",
        "frage": "$\\vec n\\cdot\\vec u\\neq 0$. Dann …",
        "optionen": [
         "schneidet $g$ die Ebene in genau einem Punkt",
         "ist $g$ parallel zu $E$",
         "liegt $g$ in $E$",
         "ist $g$ windschief zu $E$"
        ],
        "richtig": 0,
        "weg": "Die Richtung ist nicht parallel zur Ebene, es gibt genau einen Schnittpunkt."
       },
       {
        "typ": "mc",
        "frage": "$E_1:\\ x_1+x_2=2$ und $E_2:\\ x_1+x_2=5$. Wie liegen sie?",
        "optionen": [
         "parallel",
         "identisch",
         "orthogonal",
         "sie schneiden sich"
        ],
        "richtig": 0,
        "weg": "Gleicher Normalenvektor, verschiedenes $d$."
       },
       {
        "typ": "zahl",
        "frage": "Winkel zwischen $g$ mit $\\vec u=\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$ und $E:\\ x_3=7$ in Grad?",
        "loesung": 0,
        "toleranz": 0.05,
        "weg": "$\\vec u\\cdot\\vec n=0$, also $\\sin\\alpha=0$: $g$ ist parallel zu $E$."
       },
       {
        "typ": "zahl",
        "frage": "Winkel zwischen den Ebenen mit $\\vec n_1=\\begin{pmatrix}1\\\\0\\\\1\\end{pmatrix}$ und $\\vec n_2=\\begin{pmatrix}0\\\\1\\\\1\\end{pmatrix}$ in Grad?",
        "loesung": 60,
        "toleranz": 0.05,
        "weg": "$\\cos\\alpha=\\tfrac12$."
       },
       {
        "typ": "mc",
        "frage": "$g:\\ \\vec x=\\begin{pmatrix}0\\\\0\\\\3\\end{pmatrix}+t\\cdot\\begin{pmatrix}1\\\\-1\\\\0\\end{pmatrix}$ und $E:\\ x_1+x_2+x_3=3$?",
        "optionen": [
         "$g$ liegt in $E$",
         "$g$ ist parallel zu $E$",
         "$g$ schneidet $E$ in $(0\\mid0\\mid3)$",
         "$g$ steht senkrecht auf $E$"
        ],
        "richtig": 0,
        "weg": "$t-t+3=3$ ist immer wahr."
       },
       {
        "typ": "mc",
        "frage": "Richtungsvektor der Schnittgeraden von $E_1:\\ x_1=0$ und $E_2:\\ x_2=0$?",
        "optionen": [
         "$\\begin{pmatrix}0\\\\0\\\\1\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$",
         "$\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}$",
         "$\\begin{pmatrix}0\\\\1\\\\0\\end{pmatrix}$"
        ],
        "richtig": 0,
        "weg": "Das ist die $x_3$-Achse. $\\vec n_1\\times\\vec n_2=(1\\mid0\\mid0)\\times(0\\mid1\\mid0)=(0\\mid0\\mid1)$."
       }
      ]
     }
    ]
   },
   {
    "id": "abstaende",
    "titel": "Abstände und Ebenenscharen",
    "thema": "geometrie",
    "ziel": "Du berechnest Abstände mit der Hesseschen Normalform und untersuchst Ebenenscharen.",
    "quelle": "Lehrplan 4.2 (erhöhtes Niveau), noch nicht im Merkteil",
    "lektionen": [
     {
      "id": "ad-1",
      "titel": "Hessesche Normalform",
      "typ": "input",
      "karten": [
       {
        "titel": "Idee",
        "text": "Teilt man die Koordinatenform durch die Länge des Normalenvektors, wird $\\vec n$ zum Einheitsvektor $\\vec n_0$. Dann liefert Einsetzen eines Punktes direkt seinen Abstand.",
        "formel": "\\frac{n_1x_1+n_2x_2+n_3x_3-d}{|\\vec n|}=0"
       },
       {
        "titel": "Abstand Punkt und Ebene",
        "text": "Koordinaten von $P$ einsetzen, Betrag nehmen. Das Vorzeichen ohne Betrag verrät, auf welcher Seite $P$ liegt.",
        "formel": "d(P,E)=\\frac{|n_1p_1+n_2p_2+n_3p_3-d|}{|\\vec n|}"
       },
       {
        "titel": "Beispiel",
        "text": "$E:\\ 2x_1-x_2+2x_3=5$, $|\\vec n|=\\sqrt{4+1+4}=3$. $P(4\\mid1\\mid3)$: $\\tfrac{|8-1+6-5|}{3}=\\tfrac83$. Der Ursprung hat den Abstand $\\tfrac53$."
       },
       {
        "titel": "Lotfußpunkt und Spiegeln",
        "text": "Lotgerade $\\vec x=\\overrightarrow{OP}+t\\,\\vec n$ mit $E$ schneiden: Lotfußpunkt $F$. Den Spiegelpunkt $P'$ erhält man mit dem doppelten $t$."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Abstand von $P(1\\mid2\\mid3)$ zur $x_1x_2$-Ebene $x_3=0$?",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "$\\vec n=(0\\mid0\\mid1)$, $|\\vec n|=1$: $d=|3|=3$."
       }
      ]
     },
     {
      "id": "ad-2",
      "titel": "Abstände zu Ebenen üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Abstand des Ursprungs zu $E:\\ x_1+2x_2+2x_3=9$?",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "$\\tfrac{|0-9|}{\\sqrt{1+4+4}}=\\tfrac93=3$."
       },
       {
        "typ": "zahl",
        "frage": "Abstand von $P(3\\mid0\\mid4)$ zu $E:\\ 2x_1-x_2+2x_3=5$?",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "$\\tfrac{|6-0+8-5|}{3}=\\tfrac93=3$."
       },
       {
        "typ": "mc",
        "frage": "Hessesche Normalform von $E:\\ x_1+2x_2+2x_3=9$?",
        "optionen": [
         "$\\tfrac{x_1+2x_2+2x_3-9}{3}=0$",
         "$\\tfrac{x_1+2x_2+2x_3-9}{9}=0$",
         "$\\tfrac{x_1+2x_2+2x_3-9}{5}=0$",
         "$x_1+2x_2+2x_3-9=0$"
        ],
        "richtig": 0,
        "weg": "$|\\vec n|=\\sqrt{9}=3$."
       },
       {
        "typ": "zahl",
        "frage": "Abstand von $P(1\\mid1\\mid1)$ zu $E:\\ 4x_1+3x_3=2$?",
        "loesung": 1,
        "toleranz": 0.001,
        "weg": "$|\\vec n|=5$. $\\tfrac{|4+3-2|}{5}=1$."
       },
       {
        "typ": "zahl",
        "frage": "$P(2\\mid4\\mid4)$, $E:\\ x_1+2x_2+2x_3=9$. $x_2$-Koordinate des Lotfußpunkts?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "Lotgerade $(2+t\\mid4+2t\\mid4+2t)$ einsetzen: $18+9t=9\\Rightarrow t=-1$. $F(1\\mid2\\mid2)$."
       },
       {
        "typ": "mc",
        "frage": "$P(2\\mid4\\mid4)$ an $E:\\ x_1+2x_2+2x_3=9$ gespiegelt ergibt …",
        "optionen": [
         "$(0\\mid0\\mid0)$",
         "$(1\\mid2\\mid2)$",
         "$(3\\mid6\\mid6)$",
         "$(-2\\mid-4\\mid-4)$"
        ],
        "richtig": 0,
        "weg": "Doppeltes $t=-2$: $(2-2\\mid4-4\\mid4-4)=(0\\mid0\\mid0)$."
       }
      ]
     },
     {
      "id": "ad-3",
      "titel": "Weitere Abstände",
      "typ": "input",
      "karten": [
       {
        "titel": "Gerade oder Ebene parallel zu einer Ebene",
        "text": "Erst Parallelität zeigen ($\\vec n\\cdot\\vec u=0$ bzw. kollineare Normalenvektoren). Dann den Abstand eines beliebigen Punktes der Geraden oder der zweiten Ebene zur Ebene berechnen. Schneiden sie sich, ist der Abstand $0$."
       },
       {
        "titel": "Punkt und Gerade",
        "text": "Wie bisher mit dem Lotfußpunktverfahren: $\\vec u\\cdot\\overrightarrow{PX_t}=0$ nach $t$ lösen, Lotfußpunkt $F$, dann $|\\overrightarrow{PF}|$."
       },
       {
        "titel": "Windschiefe Geraden",
        "text": "$g:\\ \\vec x=\\vec p+t\\vec u$, $h:\\ \\vec x=\\vec q+s\\vec v$. Normalenvektor $\\vec n=\\vec u\\times\\vec v$ steht auf beiden. Der Abstand ist die Länge der Projektion von $\\vec q-\\vec p$ auf $\\vec n$.",
        "formel": "d(g,h)=\\frac{\\left|(\\vec q-\\vec p)\\cdot\\vec n\\right|}{|\\vec n|}"
       },
       {
        "titel": "Beispiel",
        "text": "$g:\\ \\vec x=t\\,(1\\mid0\\mid0)$, $h:\\ \\vec x=(0\\mid1\\mid2)+s\\,(0\\mid1\\mid0)$. $\\vec n=(0\\mid0\\mid1)$, $\\vec q-\\vec p=(0\\mid1\\mid2)$. $d=\\tfrac{|2|}{1}=2$."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Abstand der parallelen Ebenen $x_1+2x_2+2x_3=3$ und $x_1+2x_2+2x_3=12$?",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "Punkt $(3\\mid0\\mid0)$ der ersten Ebene in die HNF der zweiten: $\\tfrac{|3-12|}{3}=3$."
       }
      ]
     },
     {
      "id": "ad-4",
      "titel": "Ebenenscharen",
      "typ": "input",
      "karten": [
       {
        "titel": "Parameter in d",
        "text": "$E_a:\\ x_1+x_2+x_3=a$. Der Normalenvektor hängt nicht von $a$ ab. Alle Ebenen sind parallel. Abstand zum Ursprung: $\\tfrac{|a|}{\\sqrt3}$."
       },
       {
        "titel": "Parameter im Normalenvektor",
        "text": "$E_a:\\ a\\,x_1+x_2+x_3=2$. Alle Punkte mit $x_1=0$ und $x_2+x_3=2$ liegen in jeder Ebene der Schar. Die Ebenen drehen sich um diese Trägergerade $\\vec x=(0\\mid2\\mid0)+t\\,(0\\mid-1\\mid1)$."
       },
       {
        "titel": "Typische Fragen",
        "text": "Welche Ebene enthält $P$? Punkt einsetzen, nach dem Parameter auflösen. Welche Ebene ist orthogonal zu $F$? $\\vec n_a\\cdot\\vec n_F=0$. Welche ist parallel zu $g$? $\\vec n_a\\cdot\\vec u=0$. Welche hat einen bestimmten Abstand? HNF mit Parameter."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$E_a:\\ a\\,x_1+x_2+x_3=2$. Für welches $a$ liegt $P(1\\mid0\\mid0)$ in $E_a$?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$a\\cdot1+0+0=2\\Rightarrow a=2$."
       }
      ]
     },
     {
      "id": "ad-5",
      "titel": "Abstände und Scharen üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Abstand von $g:\\ \\vec x=\\begin{pmatrix}0\\\\0\\\\5\\end{pmatrix}+t\\cdot\\begin{pmatrix}1\\\\1\\\\0\\end{pmatrix}$ zu $E:\\ x_3=1$?",
        "loesung": 4,
        "toleranz": 0.001,
        "weg": "$\\vec n\\cdot\\vec u=0$: parallel. Stützpunkt hat Abstand $|5-1|=4$."
       },
       {
        "typ": "zahl",
        "frage": "Abstand der windschiefen Geraden $g:\\ \\vec x=t\\cdot\\begin{pmatrix}1\\\\0\\\\0\\end{pmatrix}$ und $h:\\ \\vec x=\\begin{pmatrix}0\\\\0\\\\3\\end{pmatrix}+s\\cdot\\begin{pmatrix}0\\\\1\\\\0\\end{pmatrix}$?",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "$\\vec n=(1\\mid0\\mid0)\\times(0\\mid1\\mid0)=(0\\mid0\\mid1)$, $(\\vec q-\\vec p)\\cdot\\vec n=3$."
       },
       {
        "typ": "zahl",
        "frage": "$E_a:\\ x_1+x_2+x_3=a$ mit $a>0$. Für welches $a$ hat $E_a$ vom Ursprung den Abstand $\\sqrt3$?",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "$\\tfrac{a}{\\sqrt3}=\\sqrt3\\Rightarrow a=3$."
       },
       {
        "typ": "zahl",
        "frage": "$E_a:\\ a\\,x_1+x_2+x_3=2$. Für welches $a$ ist $E_a$ orthogonal zu $F:\\ x_1+x_2=0$?",
        "loesung": -1,
        "toleranz": 0.001,
        "weg": "$(a\\mid1\\mid1)\\cdot(1\\mid1\\mid0)=a+1=0\\Rightarrow a=-1$."
       },
       {
        "typ": "mc",
        "frage": "Alle Ebenen $E_a:\\ 2x_1-x_2+x_3=a$ sind …",
        "optionen": [
         "zueinander parallel",
         "durch den Ursprung",
         "orthogonal zueinander",
         "um eine Gerade gedreht"
        ],
        "richtig": 0,
        "weg": "Der Parameter steht nur in $d$, der Normalenvektor ist immer $(2\\mid-1\\mid1)$."
       },
       {
        "typ": "zahl",
        "frage": "Abstand von $P(5\\mid0\\mid0)$ zur Geraden $g:\\ \\vec x=t\\cdot\\begin{pmatrix}0\\\\1\\\\0\\end{pmatrix}$?",
        "loesung": 5,
        "toleranz": 0.001,
        "weg": "Lotfußpunkt $F(0\\mid0\\mid0)$, $|\\overrightarrow{PF}|=5$."
       }
      ]
     },
     {
      "id": "ad-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Abstand des Ursprungs zu $E:\\ 2x_1+2x_2+x_3=6$?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$|\\vec n|=3$, $\\tfrac{6}{3}=2$."
       },
       {
        "typ": "zahl",
        "frage": "Abstand von $P(1\\mid2\\mid0)$ zu $E:\\ x_3=5$?",
        "loesung": 5,
        "toleranz": 0.001,
        "weg": "$|0-5|=5$."
       },
       {
        "typ": "mc",
        "frage": "Was macht die Hessesche Normalform aus?",
        "optionen": [
         "Der Normalenvektor hat die Länge $1$",
         "Die Ebene geht durch den Ursprung",
         "Es gibt keinen Normalenvektor",
         "$d$ ist immer positiv und gleich $1$"
        ],
        "richtig": 0,
        "weg": "Man teilt durch $|\\vec n|$."
       },
       {
        "typ": "zahl",
        "frage": "Abstand der Ebenen $2x_1-x_2+2x_3=1$ und $2x_1-x_2+2x_3=10$?",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "$\\tfrac{|10-1|}{3}=3$."
       },
       {
        "typ": "zahl",
        "frage": "Abstand von $g:\\ \\vec x=t\\cdot\\begin{pmatrix}0\\\\1\\\\0\\end{pmatrix}$ und $h:\\ \\vec x=\\begin{pmatrix}2\\\\0\\\\0\\end{pmatrix}+s\\cdot\\begin{pmatrix}0\\\\0\\\\1\\end{pmatrix}$?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$\\vec n=(0\\mid1\\mid0)\\times(0\\mid0\\mid1)=(1\\mid0\\mid0)$. $(2\\mid0\\mid0)\\cdot\\vec n=2$."
       },
       {
        "typ": "zahl",
        "frage": "$E_a:\\ x_1+a\\,x_2+x_3=4$. Für welches $a$ liegt $P(2\\mid1\\mid0)$ in $E_a$?",
        "loesung": 2,
        "toleranz": 0.001,
        "weg": "$2+a=4\\Rightarrow a=2$."
       },
       {
        "typ": "mc",
        "frage": "Eine Gerade schneidet eine Ebene. Wie groß ist ihr Abstand?",
        "optionen": [
         "$0$",
         "der Abstand des Stützpunkts",
         "nicht definiert",
         "$|\\vec n|$"
        ],
        "richtig": 0,
        "weg": "Sie haben einen gemeinsamen Punkt."
       }
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "stochastik",
  "titel": "Stochastik",
  "einheiten": [
   {
    "id": "zufallsgroessen",
    "titel": "Zufallsgrößen",
    "thema": "stochastik",
    "ziel": "Du stellst Wahrscheinlichkeitsverteilungen auf und berechnest Erwartungswert, Varianz und Standardabweichung.",
    "quelle": "Merkteil S. 190–197, Formeldokument S. 7",
    "lektionen": [
     {
      "id": "zg-1",
      "titel": "Wiederholung: Wahrscheinlichkeiten",
      "typ": "input",
      "karten": [
       {
        "titel": "Pfadregeln",
        "text": "Im Baumdiagramm: Entlang eines Pfades werden die Wahrscheinlichkeiten multipliziert (1. Pfadregel). Gehören mehrere Pfade zu einem Ereignis, werden ihre Wahrscheinlichkeiten addiert (2. Pfadregel). Die Wahrscheinlichkeiten an einer Verzweigung ergeben zusammen $1$."
       },
       {
        "titel": "Gegenereignis",
        "text": "Bei „mindestens einmal“ hilft fast immer das Gegenereignis „keinmal“.",
        "formel": "P(\\overline{A})=1-P(A)"
       },
       {
        "titel": "Vierfeldertafel",
        "text": "Zwei Merkmale $A$ und $B$ mit je zwei Ausprägungen. In den vier Feldern stehen $P(A\\cap B)$, $P(A\\cap\\overline B)$, $P(\\overline A\\cap B)$, $P(\\overline A\\cap\\overline B)$. Zeilen- und Spaltensummen ergeben $P(A)$, $P(B)$ usw., alles zusammen $1$."
       },
       {
        "titel": "Bedingte Wahrscheinlichkeit (Formeldokument)",
        "text": "$P_A(B)$ ist die Wahrscheinlichkeit von $B$, wenn man schon weiß, dass $A$ eingetreten ist. $A$ und $B$ sind stochastisch unabhängig, wenn $P_A(B)=P(B)$ gilt, gleichwertig $P(A\\cap B)=P(A)\\cdot P(B)$.",
        "formel": "P_A(B)=\\frac{P(A\\cap B)}{P(A)}"
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Eine Urne enthält $3$ rote und $2$ blaue Kugeln. Man zieht zweimal ohne Zurücklegen. Wie groß ist $P(\\text{beide rot})$?",
        "loesung": 0.3,
        "toleranz": 0.001,
        "weg": "$\\tfrac35\\cdot\\tfrac24=\\tfrac{6}{20}=0{,}3$."
       }
      ]
     },
     {
      "id": "zg-2",
      "titel": "Wahrscheinlichkeiten üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Wie groß ist die Wahrscheinlichkeit, bei zwei Würfen mit einem Würfel mindestens eine $6$ zu werfen? (drei Nachkommastellen)",
        "loesung": 0.3055555555555556,
        "toleranz": 0.001,
        "weg": "Gegenereignis „keine 6“: $\\left(\\tfrac56\\right)^2=\\tfrac{25}{36}$. Also $1-\\tfrac{25}{36}=\\tfrac{11}{36}\\approx 0{,}306$."
       },
       {
        "typ": "zahl",
        "frage": "$P(A)=0{,}4$ und $P(A\\cap B)=0{,}1$. Berechne $P_A(B)$.",
        "loesung": 0.25,
        "toleranz": 0.001,
        "weg": "$\\tfrac{0{,}1}{0{,}4}=0{,}25$."
       },
       {
        "typ": "mc",
        "frage": "$P(A)=0{,}5$, $P(B)=0{,}4$, $P(A\\cap B)=0{,}2$. Sind $A$ und $B$ unabhängig?",
        "optionen": [
         "Ja",
         "Nein"
        ],
        "richtig": 0,
        "weg": "$P(A)\\cdot P(B)=0{,}2=P(A\\cap B)$."
       },
       {
        "typ": "zahl",
        "frage": "$P(A)=0{,}6$, $P(B)=0{,}5$, $P(A\\cap B)=0{,}35$. Berechne $P(\\overline A\\cap\\overline B)$.",
        "loesung": 0.25,
        "toleranz": 0.001,
        "weg": "$P(A\\cup B)=0{,}6+0{,}5-0{,}35=0{,}75$. Also $P(\\overline A\\cap\\overline B)=1-0{,}75=0{,}25$. In der Vierfeldertafel: $P(\\overline A)=0{,}4$, davon $P(\\overline A\\cap B)=0{,}15$ abziehen."
       },
       {
        "typ": "zahl",
        "frage": "Eine Münze wird dreimal geworfen. Wie groß ist $P(\\text{genau zweimal Kopf})$?",
        "loesung": 0.375,
        "toleranz": 0.001,
        "weg": "Drei Pfade (KKZ, KZK, ZKK) mit je $\\tfrac18$. Zusammen $\\tfrac38=0{,}375$."
       }
      ]
     },
     {
      "id": "zg-3",
      "titel": "Zufallsgröße und Verteilung",
      "typ": "input",
      "karten": [
       {
        "titel": "Zufallsgröße",
        "text": "Eine Zufallsgröße (Zufallsvariable) $X$ ordnet jedem Ergebnis eines Zufallsexperiments eine reelle Zahl zu, z. B. die Augensumme zweier Würfel oder den Gewinn in Euro."
       },
       {
        "titel": "Wahrscheinlichkeitsverteilung",
        "text": "Eine Tabelle: In der ersten Zeile stehen alle möglichen Werte $x_i$, in der zweiten die Wahrscheinlichkeiten $P(X=x_i)$. Alle Wahrscheinlichkeiten zusammen müssen $1$ ergeben.",
        "formel": "\\begin{array}{c|c|c|c} x_i & 1 & 3 & 5\\\\\\hline P(X=x_i) & \\tfrac{6}{12} & \\tfrac{4}{12} & \\tfrac{2}{12}\\end{array}"
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$P(X=0)=0{,}2$ und $P(X=1)=0{,}5$. $X$ kann nur noch den Wert $2$ annehmen. Wie groß ist $P(X=2)$?",
        "loesung": 0.3,
        "toleranz": 0.001,
        "weg": "Summe muss $1$ sein: $1-0{,}2-0{,}5=0{,}3$."
       }
      ]
     },
     {
      "id": "zg-4",
      "titel": "Erwartungswert und faires Spiel",
      "typ": "input",
      "karten": [
       {
        "titel": "Erwartungswert",
        "text": "$E(X)$ ist der Durchschnitt, der sich auf lange Sicht ergibt, wenn man das Experiment sehr oft wiederholt. Jeder Wert wird mit seiner Wahrscheinlichkeit multipliziert, dann wird alles addiert.",
        "formel": "E(X)=\\sum_{i=1}^{n}x_i\\cdot P(X=x_i)"
       },
       {
        "titel": "Faires Spiel",
        "text": "Ein Spiel ist fair, wenn man auf lange Sicht weder gewinnt noch verliert. Ist $X$ der Reingewinn (Auszahlung minus Einsatz), muss gelten: $E(X)=0$."
       },
       {
        "titel": "Beispiel Glücksrad",
        "text": "$12$ Felder: sechsmal „1“, viermal „3“, zweimal „5“. $E(X)=1\\cdot\\tfrac{6}{12}+3\\cdot\\tfrac{4}{12}+5\\cdot\\tfrac{2}{12}=\\tfrac{28}{12}\\approx 2{,}33$."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$X$ hat die Werte $0$, $1$, $2$ mit den Wahrscheinlichkeiten $0{,}2$, $0{,}5$, $0{,}3$. Berechne $E(X)$.",
        "loesung": 1.1,
        "toleranz": 0.001,
        "weg": "$0\\cdot0{,}2+1\\cdot0{,}5+2\\cdot0{,}3=1{,}1$."
       }
      ]
     },
     {
      "id": "zg-5",
      "titel": "Varianz und Standardabweichung",
      "typ": "input",
      "karten": [
       {
        "titel": "Streuung",
        "text": "Die Standardabweichung gibt an, wie eng die Werte um den Erwartungswert streuen. Klein: fast alle Werte liegen nahe am Mittelwert. Groß: viele Werte liegen weit weg. Die Varianz ist die Standardabweichung zum Quadrat."
       },
       {
        "titel": "Formeln (Formeldokument)",
        "text": "Varianz und Standardabweichung:",
        "formel": "V(X)=\\sum_{i=1}^{n}\\big(x_i-E(X)\\big)^2\\cdot P(X=x_i)\\qquad \\sigma=\\sqrt{V(X)}"
       },
       {
        "titel": "Beispiel Noten",
        "text": "Sechs Schüler: Noten $1, 2, 2, 3, 3, 4$. Mittelwert $\\mu=2{,}5$. $V=\\tfrac{1{,}5^2+0{,}5^2+0{,}5^2+0{,}5^2+0{,}5^2+1{,}5^2}{6}\\approx 0{,}917$, also $\\sigma\\approx 0{,}96$."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$X$: Werte $0$, $1$, $2$ mit $0{,}2$, $0{,}5$, $0{,}3$ und $E(X)=1{,}1$. Berechne $V(X)$.",
        "loesung": 0.49,
        "toleranz": 0.001,
        "weg": "$1{,}1^2\\cdot0{,}2+0{,}1^2\\cdot0{,}5+0{,}9^2\\cdot0{,}3=0{,}242+0{,}005+0{,}243=0{,}49$."
       }
      ]
     },
     {
      "id": "zg-6",
      "titel": "Zufallsgrößen üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Eine Münze wird $5$-mal geworfen, $X$ zählt „Kopf“. Welche Werte kann $X$ annehmen?",
        "optionen": [
         "$\\{0;1;2;3;4;5\\}$",
         "$\\{1;2;3;4;5\\}$",
         "$\\{0;1\\}$",
         "$\\{0;5\\}$"
        ],
        "richtig": 0,
        "weg": "Von keinmal bis fünfmal Kopf."
       },
       {
        "typ": "zahl",
        "frage": "Mit $V(X)=0{,}49$: Wie groß ist $\\sigma$?",
        "loesung": 0.7,
        "toleranz": 0.001,
        "weg": "$\\sqrt{0{,}49}=0{,}7$."
       },
       {
        "typ": "zahl",
        "frage": "Bei einem Spiel gewinnt man mit Wahrscheinlichkeit $\\tfrac16$ eine Auszahlung von $10$ €. Wie hoch muss der Einsatz in € sein, damit das Spiel fair ist? (zwei Nachkommastellen)",
        "loesung": 1.6666666666666667,
        "toleranz": 0.01,
        "weg": "$E(\\text{Auszahlung})=\\tfrac{10}{6}\\approx 1{,}67$ €. Fair, wenn der Einsatz genauso groß ist."
       },
       {
        "typ": "zahl",
        "frage": "Tombola mit $1000$ Losen: $2$ Lose zahlen $50$ €, $40$ Lose $10$ €, $100$ Lose $1$ €. Erwartete Auszahlung pro Los in €?",
        "loesung": 0.6,
        "toleranz": 0.001,
        "weg": "$50\\cdot0{,}002+10\\cdot0{,}04+1\\cdot0{,}1=0{,}1+0{,}4+0{,}1=0{,}6$."
       },
       {
        "typ": "zahl",
        "frage": "Wie groß ist bei dieser Tombola die Wahrscheinlichkeit, irgendeinen Preis zu gewinnen?",
        "loesung": 0.142,
        "toleranz": 0.001,
        "weg": "$\\tfrac{2+40+100}{1000}=0{,}142$."
       },
       {
        "typ": "mc",
        "frage": "Ein Spiel hat $E(X)=-0{,}5$ € für den Spieler. Was heißt das?",
        "optionen": [
         "Auf lange Sicht verliert der Spieler im Schnitt $0{,}50$ € pro Spiel",
         "Jedes Spiel kostet genau $0{,}50$ €",
         "Das Spiel ist fair",
         "Der Spieler gewinnt im Schnitt $0{,}50$ €"
        ],
        "richtig": 0,
        "weg": "Der Erwartungswert ist ein langfristiger Durchschnitt, kein sicheres Einzelergebnis."
       }
      ]
     },
     {
      "id": "zg-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Glücksrad: $P(X=2)=0{,}5$, $P(X=4)=0{,}25$, $P(X=8)=0{,}25$. Berechne $E(X)$.",
        "loesung": 4,
        "toleranz": 0.001,
        "weg": "$1+1+2=4$."
       },
       {
        "typ": "zahl",
        "frage": "Berechne für dieses Glücksrad $V(X)$.",
        "loesung": 6,
        "toleranz": 0.001,
        "weg": "$(2-4)^2\\cdot0{,}5+(4-4)^2\\cdot0{,}25+(8-4)^2\\cdot0{,}25=2+0+4=6$."
       },
       {
        "typ": "mc",
        "frage": "Welche Tabelle ist eine Wahrscheinlichkeitsverteilung?",
        "optionen": [
         "$0{,}3;\\ 0{,}3;\\ 0{,}4$",
         "$0{,}5;\\ 0{,}6$",
         "$0{,}2;\\ 0{,}2;\\ 0{,}2$",
         "$-0{,}1;\\ 0{,}6;\\ 0{,}5$"
        ],
        "richtig": 0,
        "weg": "Alle Werte zwischen $0$ und $1$ und Summe genau $1$."
       },
       {
        "typ": "zahl",
        "frage": "$P(A)=0{,}3$, $P(B)=0{,}5$, $A$ und $B$ unabhängig. Berechne $P(A\\cap B)$.",
        "loesung": 0.15,
        "toleranz": 0.001,
        "weg": "Bei Unabhängigkeit: $0{,}3\\cdot0{,}5=0{,}15$."
       },
       {
        "typ": "zahl",
        "frage": "Wie groß ist die Wahrscheinlichkeit, bei vier Würfen mindestens eine $6$ zu werfen? (drei Nachkommastellen)",
        "loesung": 0.5177469135802468,
        "toleranz": 0.001,
        "weg": "$1-\\left(\\tfrac56\\right)^4\\approx 0{,}518$."
       },
       {
        "typ": "mc",
        "frage": "Was misst die Standardabweichung?",
        "optionen": [
         "wie stark die Werte um den Erwartungswert streuen",
         "den häufigsten Wert",
         "die Summe aller Wahrscheinlichkeiten",
         "den größten Wert"
        ],
        "richtig": 0,
        "weg": "Sie ist ein Maß für die Streuung."
       },
       {
        "typ": "zahl",
        "frage": "Einsatz $2$ €. Mit Wahrscheinlichkeit $0{,}1$ zahlt das Spiel $15$ € aus, sonst nichts. Erwarteter Reingewinn des Spielers in €?",
        "loesung": -0.5,
        "toleranz": 0.001,
        "weg": "$0{,}1\\cdot15-2=-0{,}5$. Das Spiel ist nicht fair."
       }
      ]
     }
    ]
   },
   {
    "id": "bernoulli",
    "titel": "Kombinatorik und Bernoulli",
    "thema": "stochastik",
    "ziel": "Du rechnest mit Fakultät und Binomialkoeffizient und berechnest Wahrscheinlichkeiten in Bernoulli-Ketten.",
    "quelle": "Merkteil S. 198–212, Formeldokument S. 7",
    "lektionen": [
     {
      "id": "be-1",
      "titel": "Fakultät und Binomialkoeffizient",
      "typ": "input",
      "karten": [
       {
        "titel": "Fakultät",
        "text": "$n!$ heißt „$n$ Fakultät“: Man multipliziert alle natürlichen Zahlen von $1$ bis $n$. Es gilt $0!=1$. CAS: n!",
        "formel": "4!=4\\cdot3\\cdot2\\cdot1=24"
       },
       {
        "titel": "Binomialkoeffizient",
        "text": "Wie viele Möglichkeiten gibt es, $k$ Elemente aus $n$ verschiedenen auszuwählen, wenn die Reihenfolge egal ist (ohne Zurücklegen)? Sprich „$n$ über $k$“. CAS: nCr(n,k).",
        "formel": "\\binom{n}{k}=\\frac{n!}{k!\\cdot(n-k)!}"
       },
       {
        "titel": "Merken",
        "text": "$\\binom{n}{0}=1$ und $\\binom{n}{n}=1$. Beispiel: Von sechs freien Parkplätzen werden drei belegt. Welche drei Plätze belegt sind, geht auf $\\binom63=20$ Arten."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Berechne $\\binom{5}{2}$.",
        "loesung": 10,
        "toleranz": 0.001,
        "weg": "$\\tfrac{5!}{2!\\cdot3!}=\\tfrac{120}{2\\cdot6}=10$."
       }
      ]
     },
     {
      "id": "be-2",
      "titel": "Kombinatorik üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Berechne $\\dfrac{6!}{4!}$.",
        "loesung": 30,
        "toleranz": 0.001,
        "weg": "$\\tfrac{6\\cdot5\\cdot4!}{4!}=30$."
       },
       {
        "typ": "zahl",
        "frage": "Wie viele Möglichkeiten gibt es, aus $10$ Personen ein Team von $2$ zu wählen?",
        "loesung": 45,
        "toleranz": 0.001,
        "weg": "$\\binom{10}{2}=\\tfrac{10\\cdot9}{2}=45$."
       },
       {
        "typ": "zahl",
        "frage": "Lotto „6 aus 49“: Wie viele mögliche Tipps gibt es?",
        "loesung": 13983816,
        "toleranz": 0.5,
        "weg": "$\\binom{49}{6}=13\\,983\\,816$."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $\\binom{7}{7}$.",
        "loesung": 1,
        "toleranz": 0.001,
        "weg": "Es gibt genau eine Art, alle auszuwählen."
       },
       {
        "typ": "mc",
        "frage": "Wofür steht $\\binom{n}{k}$?",
        "optionen": [
         "Anzahl der Möglichkeiten, $k$ aus $n$ ohne Beachtung der Reihenfolge auszuwählen",
         "$n\\cdot k$",
         "$\\tfrac nk$",
         "die Wahrscheinlichkeit für $k$ Treffer"
        ],
        "richtig": 0,
        "weg": "Ziehen ohne Zurücklegen, Reihenfolge egal."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $\\binom{8}{3}$.",
        "loesung": 56,
        "toleranz": 0.001,
        "weg": "$\\tfrac{8\\cdot7\\cdot6}{3\\cdot2\\cdot1}=56$."
       }
      ]
     },
     {
      "id": "be-3",
      "titel": "Bernoulli-Experiment",
      "typ": "input",
      "karten": [
       {
        "titel": "Zwei Ausgänge",
        "text": "Ein Bernoulli-Experiment hat genau zwei Ausgänge: Treffer (was du willst) und Niete. Es wird einmal durchgeführt. Beispiele: Münzwurf (Kopf oder Zahl), Würfeln mit der Frage „4 oder keine 4“."
       },
       {
        "titel": "Fachsprache",
        "text": "Die Trefferwahrscheinlichkeit heißt $p$, die Nietenwahrscheinlichkeit $q=1-p$. Es gilt immer $p+q=1$. Erkennungszeichen: Das Ergebnis lässt sich als Ja/Nein-Frage formulieren („Hast du eine 4 gewürfelt?“)."
       },
       {
        "titel": "Erwartungswert und Streuung",
        "text": "Für ein einzelnes Bernoulli-Experiment ($X=1$ bei Treffer, $X=0$ bei Niete):",
        "formel": "E(X)=p\\qquad V(X)=p\\cdot(1-p)\\qquad \\sigma=\\sqrt{p\\cdot(1-p)}"
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Treffer = „eine 4 würfeln“. Wie groß ist $q$? (drei Nachkommastellen)",
        "loesung": 0.8333333333333334,
        "toleranz": 0.001,
        "weg": "$p=\\tfrac16$, $q=1-\\tfrac16=\\tfrac56\\approx 0{,}833$."
       }
      ]
     },
     {
      "id": "be-4",
      "titel": "Bernoulli-Kette",
      "typ": "input",
      "karten": [
       {
        "titel": "Kette",
        "text": "Wird dasselbe Bernoulli-Experiment $n$-mal unabhängig wiederholt, entsteht eine Bernoulli-Kette der Länge $n$. $X$ zählt die Treffer."
       },
       {
        "titel": "Bernoulli-Formel",
        "text": "Der Binomialkoeffizient zählt die Pfade mit genau $k$ Treffern, der Rest ist die Wahrscheinlichkeit eines solchen Pfades.",
        "formel": "P(X=k)=\\binom{n}{k}\\cdot p^{k}\\cdot(1-p)^{n-k}"
       },
       {
        "titel": "Beispiel",
        "text": "Viermal würfeln, genau zweimal eine 4: $\\binom42\\cdot\\left(\\tfrac16\\right)^2\\cdot\\left(\\tfrac56\\right)^2=6\\cdot\\tfrac{25}{1296}\\approx 0{,}116$. Mit dem Baumdiagramm wären das sechs Pfade."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Eine Münze wird $5$-mal geworfen. Wie groß ist $P(\\text{genau 3-mal Kopf})$? (vier Nachkommastellen)",
        "loesung": 0.3125,
        "toleranz": 0.0001,
        "weg": "$\\binom53\\cdot0{,}5^3\\cdot0{,}5^2=\\tfrac{10}{32}=0{,}3125$."
       }
      ]
     },
     {
      "id": "be-5",
      "titel": "Bernoulli-Ketten üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$n=10$, $p=0{,}3$. Berechne $P(X=2)$. (drei Nachkommastellen)",
        "loesung": 0.23347444049999988,
        "toleranz": 0.001,
        "weg": "$\\binom{10}{2}\\cdot0{,}3^2\\cdot0{,}7^8=45\\cdot0{,}09\\cdot0{,}0576\\approx 0{,}233$."
       },
       {
        "typ": "zahl",
        "frage": "Ein Bogenschütze trifft mit $p=0{,}9$. Wie groß ist die Wahrscheinlichkeit, dass er bei $3$ Schüssen immer trifft?",
        "loesung": 0.729,
        "toleranz": 0.001,
        "weg": "$0{,}9^3=0{,}729$."
       },
       {
        "typ": "zahl",
        "frage": "$n=5$, $p=0{,}1$. Wie groß ist $P(X=0)$? (drei Nachkommastellen)",
        "loesung": 0.5904900000000001,
        "toleranz": 0.001,
        "weg": "$0{,}9^5\\approx 0{,}590$."
       },
       {
        "typ": "zahl",
        "frage": "Standardabweichung eines Bernoulli-Experiments mit $p=0{,}2$?",
        "loesung": 0.4,
        "toleranz": 0.001,
        "weg": "$\\sqrt{0{,}2\\cdot0{,}8}=\\sqrt{0{,}16}=0{,}4$."
       },
       {
        "typ": "mc",
        "frage": "Welches Experiment ist keine Bernoulli-Kette?",
        "optionen": [
         "Ziehen ohne Zurücklegen aus einer kleinen Urne",
         "$10$-mal Münze werfen",
         "$20$-mal würfeln und Sechsen zählen",
         "$50$ zufällige Personen nach Linkshändigkeit fragen (große Bevölkerung)"
        ],
        "richtig": 0,
        "weg": "Ohne Zurücklegen ändert sich $p$ von Zug zu Zug. Bei einer großen Bevölkerung ist die Änderung so klein, dass man trotzdem mit Bernoulli rechnet."
       },
       {
        "typ": "zahl",
        "frage": "$n=4$, $p=0{,}5$. Wie viele Pfade gehören im Baumdiagramm zu genau $2$ Treffern?",
        "loesung": 6,
        "toleranz": 0.001,
        "weg": "$\\binom42=6$."
       }
      ]
     },
     {
      "id": "be-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Berechne $\\binom{6}{3}$.",
        "loesung": 20,
        "toleranz": 0.001,
        "weg": "$\\tfrac{6\\cdot5\\cdot4}{6}=20$."
       },
       {
        "typ": "zahl",
        "frage": "Berechne $5!$.",
        "loesung": 120,
        "toleranz": 0.001,
        "weg": "$5\\cdot4\\cdot3\\cdot2\\cdot1=120$."
       },
       {
        "typ": "zahl",
        "frage": "Viermal würfeln. Wie groß ist $P(\\text{genau zweimal eine 4})$? (drei Nachkommastellen)",
        "loesung": 0.11574074074074074,
        "toleranz": 0.001,
        "weg": "$6\\cdot\\tfrac{1}{36}\\cdot\\tfrac{25}{36}\\approx 0{,}116$."
       },
       {
        "typ": "mc",
        "frage": "Was gilt immer für $p$ und $q$?",
        "optionen": [
         "$p+q=1$",
         "$p=q$",
         "$p\\cdot q=1$",
         "$p-q=0{,}5$"
        ],
        "richtig": 0,
        "weg": "Treffer und Niete sind Gegenereignisse."
       },
       {
        "typ": "zahl",
        "frage": "$n=6$, $p=0{,}5$. Berechne $P(X=6)$. (vier Nachkommastellen)",
        "loesung": 0.015625,
        "toleranz": 0.0001,
        "weg": "$0{,}5^6=\\tfrac{1}{64}\\approx 0{,}0156$."
       },
       {
        "typ": "mc",
        "frage": "Welcher Faktor in der Bernoulli-Formel zählt die Pfade?",
        "optionen": [
         "$\\binom nk$",
         "$p^k$",
         "$(1-p)^{n-k}$",
         "$n$"
        ],
        "richtig": 0,
        "weg": "Der Binomialkoeffizient zählt, wie viele Pfade genau $k$ Treffer haben."
       }
      ]
     }
    ]
   },
   {
    "id": "binomial",
    "titel": "Binomialverteilung",
    "thema": "stochastik",
    "ziel": "Du berechnest kumulierte Wahrscheinlichkeiten, Erwartungswert und Streuung und suchst n, p oder k.",
    "quelle": "Merkteil S. 211–229, Formeldokument S. 7",
    "lektionen": [
     {
      "id": "bi-1",
      "titel": "Kumulierte Wahrscheinlichkeiten",
      "typ": "input",
      "karten": [
       {
        "titel": "Höchstens k Treffer",
        "text": "Alle Wahrscheinlichkeiten von $0$ bis $k$ addieren. Das Summenzeichen spart Schreibarbeit. CAS: binomCdf(n, p, a, e).",
        "formel": "P(X\\leq k)=\\sum_{i=0}^{k}\\binom{n}{i}p^{i}(1-p)^{n-i}"
       },
       {
        "titel": "Mindestens k Treffer",
        "text": "Über das Gegenereignis „weniger als $k$“:",
        "formel": "P(X\\geq k)=1-P(X\\leq k-1)"
       },
       {
        "titel": "Übersetzen",
        "text": "„höchstens $k$“: $P(X\\leq k)$. „weniger als $k$“: $P(X\\leq k-1)$. „mehr als $k$“: $1-P(X\\leq k)$. „mindestens $k$“: $1-P(X\\leq k-1)$. „zwischen $a$ und $b$“: $P(X\\leq b)-P(X\\leq a-1)$."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "„Weniger als $5$ Treffer“ bedeutet …",
        "optionen": [
         "$P(X\\leq 4)$",
         "$P(X\\leq 5)$",
         "$P(X\\geq 5)$",
         "$1-P(X\\leq 5)$"
        ],
        "richtig": 0,
        "weg": "Weniger als $5$ heißt $0$ bis $4$."
       }
      ]
     },
     {
      "id": "bi-2",
      "titel": "Kumuliert rechnen",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$n=10$, $p=0{,}5$. Berechne $P(X\\leq 2)$. (vier Nachkommastellen)",
        "loesung": 0.0546875,
        "toleranz": 0.0001,
        "weg": "$\\tfrac{1+10+45}{1024}=\\tfrac{56}{1024}\\approx 0{,}0547$."
       },
       {
        "typ": "zahl",
        "frage": "$n=20$, $p=0{,}25$. Berechne $P(X\\leq 5)$. (drei Nachkommastellen)",
        "loesung": 0.6171726543871046,
        "toleranz": 0.001,
        "weg": "CAS: binomCdf(20, 0.25, 0, 5) $\\approx 0{,}617$."
       },
       {
        "typ": "zahl",
        "frage": "$n=20$, $p=0{,}25$. Berechne $P(X\\geq 8)$. (drei Nachkommastellen)",
        "loesung": 0.10181185692272265,
        "toleranz": 0.001,
        "weg": "$1-P(X\\leq 7)\\approx 1-0{,}898=0{,}102$."
       },
       {
        "typ": "zahl",
        "frage": "$n=20$, $p=0{,}25$. Berechne $P(3\\leq X\\leq 6)$. (drei Nachkommastellen)",
        "loesung": 0.69452151513633,
        "toleranz": 0.001,
        "weg": "$P(X\\leq 6)-P(X\\leq 2)\\approx 0{,}786-0{,}091=0{,}695$."
       },
       {
        "typ": "mc",
        "frage": "„Mehr als $3$ Treffer“ bei $n=10$ berechnet man als …",
        "optionen": [
         "$1-P(X\\leq 3)$",
         "$1-P(X\\leq 2)$",
         "$P(X\\leq 3)$",
         "$P(X\\geq 3)$"
        ],
        "richtig": 0,
        "weg": "Mehr als $3$ heißt $4$ bis $10$, das Gegenereignis ist $X\\leq 3$."
       },
       {
        "typ": "zahl",
        "frage": "$n=50$, $p=0{,}1$. Berechne $P(X\\leq 3)$. (drei Nachkommastellen)",
        "loesung": 0.250293905953308,
        "toleranz": 0.001,
        "weg": "CAS: binomCdf(50, 0.1, 0, 3) $\\approx 0{,}250$."
       }
      ]
     },
     {
      "id": "bi-3",
      "titel": "Eigenschaften und Histogramme",
      "typ": "input",
      "karten": [
       {
        "titel": "Wann binomialverteilt?",
        "text": "Zwei Ausgänge (Treffer, Niete), feste Anzahl $n$, die Versuche sind unabhängig, und $p$ bleibt konstant."
       },
       {
        "titel": "Erwartungswert und Standardabweichung (Formeldokument)",
        "text": "Für eine binomialverteilte Zufallsgröße mit $n$ und $p$:",
        "formel": "\\mu=n\\cdot p\\qquad \\sigma=\\sqrt{n\\cdot p\\cdot(1-p)}"
       },
       {
        "titel": "Histogramme",
        "text": "Jeder ganzzahlige Wert $k$ bekommt eine Säule der Breite $1$, die Höhe ist $P(X=k)$. Die höchste Säule liegt beim oder neben dem Erwartungswert. Ist $p=0{,}5$, ist das Histogramm symmetrisch. Mit deutlich mehr als $50\\,\\%$ liegt die Trefferzahl im Intervall $[\\mu-\\sigma;\\,\\mu+\\sigma]$."
       },
       {
        "titel": "Im Abi (hilfsmittelfreier Teil)",
        "text": "Bernoulli-Formel für einen Sachverhalt angeben oder erklären. Histogramme lesen, zuordnen, ausschließen. Erwartungswert, Varianz, Standardabweichung rechnen."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$n=200$, $p=0{,}7$. Berechne $\\mu$.",
        "loesung": 140,
        "toleranz": 0.001,
        "weg": "$200\\cdot0{,}7=140$."
       }
      ]
     },
     {
      "id": "bi-4",
      "titel": "Erwartungswert und Histogramme üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$n=200$, $p=0{,}7$. Berechne $\\sigma$. (zwei Nachkommastellen)",
        "loesung": 6.48074069840786,
        "toleranz": 0.01,
        "weg": "$\\sqrt{200\\cdot0{,}7\\cdot0{,}3}=\\sqrt{42}\\approx 6{,}48$."
       },
       {
        "typ": "zahl",
        "frage": "$n=100$, $p=0{,}5$. Berechne $\\sigma$.",
        "loesung": 5,
        "toleranz": 0.001,
        "weg": "$\\sqrt{100\\cdot0{,}25}=5$."
       },
       {
        "typ": "mc",
        "frage": "Ein Histogramm einer Binomialverteilung ist symmetrisch. Was gilt?",
        "optionen": [
         "$p=0{,}5$",
         "$n=10$",
         "$p=0{,}1$",
         "$\\mu=0$"
        ],
        "richtig": 0,
        "weg": "Nur bei $p=0{,}5$ sind Treffer und Nieten gleichwertig, dann ist $P(X=k)=P(X=n-k)$."
       },
       {
        "typ": "mc",
        "frage": "Bei $n=20$ und $p=0{,}2$ liegt die höchste Säule bei …",
        "optionen": [
         "$k=4$",
         "$k=10$",
         "$k=2$",
         "$k=20$"
        ],
        "richtig": 0,
        "weg": "$\\mu=20\\cdot0{,}2=4$."
       },
       {
        "typ": "zahl",
        "frage": "Bei welcher Anzahl $n$ ist bei $p=0{,}25$ der Erwartungswert $\\mu=15$?",
        "loesung": 60,
        "toleranz": 0.001,
        "weg": "$n\\cdot0{,}25=15\\Rightarrow n=60$."
       },
       {
        "typ": "mc",
        "frage": "Welche Aussage über $X$ binomialverteilt mit $n=10$ stimmt?",
        "optionen": [
         "$X$ kann nur ganze Zahlen von $0$ bis $10$ annehmen",
         "$X$ kann $10{,}5$ sein",
         "$X$ ist immer $5$",
         "$X$ kann negativ sein"
        ],
        "richtig": 0,
        "weg": "$X$ zählt Treffer."
       }
      ]
     },
     {
      "id": "bi-5",
      "titel": "Suche nach n, p und k",
      "typ": "input",
      "karten": [
       {
        "titel": "Parameter gesucht",
        "text": "Oft ist nicht die Wahrscheinlichkeit gesucht, sondern ein Parameter, sodass eine Wahrscheinlichkeit gilt: $n$ (Gesamtzahl), $p$ (Trefferwahrscheinlichkeit) oder $k$ (Grenze). Lösen durch systematisches Probieren mit dem CAS oder mit solve."
       },
       {
        "titel": "Mindestens einer",
        "text": "„Mit mindestens $95\\,\\%$ mindestens ein Treffer“: $1-(1-p)^n\\geq 0{,}95$. Das kann man mit Logarithmus lösen. Beispiel $p=0{,}7$: $0{,}3^n\\leq 0{,}05\\Rightarrow n\\geq\\tfrac{\\ln 0{,}05}{\\ln 0{,}3}\\approx 2{,}49$, also $n=3$.",
        "formel": "n\\geq\\frac{\\ln(1-0{,}95)}{\\ln(1-p)}"
       },
       {
        "titel": "Suche nach k",
        "text": "$200$ Mitarbeiter, je $70\\,\\%$ mit dem Auto. Wie viele Parkplätze reichen mit mindestens $90\\,\\%$? Gesucht kleinstes $k$ mit $P(X\\leq k)\\geq 0{,}9$. Probieren: $P(X\\leq 147)\\approx 0{,}877$, $P(X\\leq 148)\\approx 0{,}907$. Also $k=148$."
       },
       {
        "titel": "Achtung beim Ungleichheitszeichen",
        "text": "Teilt man durch $\\ln(1-p)$, dreht sich das Ungleichheitszeichen um, weil $\\ln(1-p)<0$ ist."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$200$ Mitarbeiter, $p=0{,}7$. Mit welcher Wahrscheinlichkeit reichen $145$ Parkplätze? (drei Nachkommastellen)",
        "loesung": 0.8011503836607425,
        "toleranz": 0.001,
        "weg": "$P(X\\leq 145)\\approx 0{,}801$."
       }
      ]
     },
     {
      "id": "bi-6",
      "titel": "Parameter suchen üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Wie oft muss man mindestens würfeln, um mit mindestens $90\\,\\%$ Wahrscheinlichkeit mindestens eine $6$ zu werfen?",
        "loesung": 13,
        "toleranz": 0.001,
        "weg": "$1-\\left(\\tfrac56\\right)^n\\geq0{,}9\\Rightarrow n\\geq\\tfrac{\\ln0{,}1}{\\ln\\frac56}\\approx 12{,}6$. Also $n=13$."
       },
       {
        "typ": "zahl",
        "frage": "$20$ Personen werden befragt. Wie groß muss $p$ mindestens sein, damit mit mindestens $80\\,\\%$ mindestens eine Person „ja“ sagt? (drei Nachkommastellen)",
        "loesung": 0.07731916540941164,
        "toleranz": 0.001,
        "weg": "$1-(1-p)^{20}\\geq0{,}8\\Rightarrow(1-p)^{20}\\leq0{,}2\\Rightarrow 1-p\\leq0{,}2^{1/20}\\approx0{,}9227$. Also $p\\geq0{,}077$."
       },
       {
        "typ": "zahl",
        "frage": "$70\\,\\%$ kommen mit dem Auto. Wie viele Personen muss man mindestens befragen, damit mit mindestens $95\\,\\%$ mindestens eine mit dem Auto kommt?",
        "loesung": 3,
        "toleranz": 0.001,
        "weg": "$0{,}3^n\\leq0{,}05\\Rightarrow n\\geq2{,}49$, also $3$."
       },
       {
        "typ": "zahl",
        "frage": "$n=200$, $p=0{,}7$. Kleinstes $k$ mit $P(X\\leq k)\\geq 0{,}95$?",
        "loesung": 151,
        "toleranz": 0.001,
        "weg": "Probieren: $P(X\\leq150)\\approx0{,}949$, $P(X\\leq151)\\approx0{,}964$. Also $k=151$."
       },
       {
        "typ": "mc",
        "frage": "Warum dreht sich bei $0{,}3^n\\leq0{,}05\\Rightarrow n\\geq\\tfrac{\\ln0{,}05}{\\ln0{,}3}$ das Zeichen um?",
        "optionen": [
         "weil $\\ln0{,}3<0$ ist",
         "weil $n$ eine natürliche Zahl ist",
         "weil $0{,}05<0{,}3$",
         "es dreht sich nicht um"
        ],
        "richtig": 0,
        "weg": "Teilen durch eine negative Zahl dreht das Ungleichheitszeichen."
       }
      ]
     },
     {
      "id": "bi-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$n=10$, $p=0{,}5$. Berechne $P(X\\geq 8)$. (vier Nachkommastellen)",
        "loesung": 0.0546875,
        "toleranz": 0.0001,
        "weg": "$\\tfrac{45+10+1}{1024}\\approx0{,}0547$. Wegen Symmetrie gleich $P(X\\leq2)$."
       },
       {
        "typ": "zahl",
        "frage": "$n=50$, $p=0{,}4$. Berechne $\\mu$.",
        "loesung": 20,
        "toleranz": 0.001,
        "weg": "$50\\cdot0{,}4=20$."
       },
       {
        "typ": "zahl",
        "frage": "$n=50$, $p=0{,}4$. Berechne $\\sigma$. (zwei Nachkommastellen)",
        "loesung": 3.4641016151377544,
        "toleranz": 0.01,
        "weg": "$\\sqrt{50\\cdot0{,}4\\cdot0{,}6}=\\sqrt{12}\\approx3{,}46$."
       },
       {
        "typ": "mc",
        "frage": "„Mindestens $3$ Treffer“ rechnet man als …",
        "optionen": [
         "$1-P(X\\leq 2)$",
         "$1-P(X\\leq 3)$",
         "$P(X\\leq 3)$",
         "$P(X\\leq 2)$"
        ],
        "richtig": 0,
        "weg": "Gegenereignis: höchstens $2$ Treffer."
       },
       {
        "typ": "zahl",
        "frage": "Wie viele Lose muss man mindestens kaufen, um bei $p=0{,}1$ mit mindestens $50\\,\\%$ mindestens einen Gewinn zu haben?",
        "loesung": 7,
        "toleranz": 0.001,
        "weg": "$0{,}9^n\\leq0{,}5\\Rightarrow n\\geq\\tfrac{\\ln0{,}5}{\\ln0{,}9}\\approx6{,}58$. Also $7$."
       },
       {
        "typ": "mc",
        "frage": "Welche Bedingung gehört nicht zur Binomialverteilung?",
        "optionen": [
         "$p$ ändert sich von Versuch zu Versuch",
         "genau zwei Ausgänge",
         "feste Anzahl $n$",
         "unabhängige Versuche"
        ],
        "richtig": 0,
        "weg": "$p$ muss konstant bleiben."
       },
       {
        "typ": "zahl",
        "frage": "$n=100$, $p=0{,}5$. Wie groß ist $P(45\\leq X\\leq 55)$? (drei Nachkommastellen)",
        "loesung": 0.7287469759261653,
        "toleranz": 0.001,
        "weg": "$P(X\\leq55)-P(X\\leq44)\\approx0{,}729$. Das ist ungefähr $\\mu\\pm\\sigma=50\\pm5$, und wie erwartet deutlich mehr als $50\\,\\%$."
       }
      ]
     }
    ]
   },
   {
    "id": "normal-dichte",
    "titel": "Normalverteilung",
    "thema": "stochastik",
    "ziel": "Du unterscheidest diskrete und stetige Zufallsgrößen, kennst die Gaußsche Glockenkurve und berechnest Wahrscheinlichkeiten und Grenzen.",
    "quelle": "Merkteil 13 S. 56–92",
    "lektionen": [
     {
      "id": "nd-1",
      "titel": "Von der Säule zur Glocke",
      "typ": "input",
      "karten": [
       {
        "titel": "Viele Würfe",
        "text": "Würfelt man $n$-mal und zählt die Sechsen, ist das binomialverteilt. Bei $n=60$ sieht man noch einzelne Säulen. Bei $n=200$ und mehr wird das Histogramm immer glatter und gleicht einer Glocke."
       },
       {
        "titel": "Diskret oder stetig",
        "text": "Diskrete Zufallsgrößen nehmen einzelne Werte an, „dazwischen nichts“, zum Beispiel die Anzahl der Sechsen (Binomialverteilung). Stetige Zufallsgrößen nehmen beliebige reelle Werte an, zum Beispiel die Körpergröße (Normalverteilung)."
       },
       {
        "titel": "Dichtefunktion",
        "text": "Bei stetigen Zufallsgrößen beschreibt eine Dichtefunktion $f$, wo die Werte liegen. Regeln: $f(x)\\geq 0$, die Fläche unter $f$ ist $1$, und $P(X=a)=0$. Wahrscheinlichkeiten gibt es nur für Intervalle.",
        "formel": "P(a\\leq X\\leq b)=\\int_a^b f(x)\\,dx"
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Die Körpergröße $X$ ist normalverteilt. Wie groß ist $P(X=180)$?",
        "optionen": [
         "$0$",
         "etwa $0{,}04$",
         "$\\tfrac{1}{180}$",
         "$0{,}5$"
        ],
        "richtig": 0,
        "weg": "Bei stetigen Zufallsgrößen hat ein einzelner Wert die Wahrscheinlichkeit $0$. Nur Intervalle wie $P(179{,}5\\leq X\\leq 180{,}5)$ sind sinnvoll."
       }
      ]
     },
     {
      "id": "nd-2",
      "titel": "Die Gaußsche Glockenkurve",
      "typ": "input",
      "karten": [
       {
        "titel": "Beispiele",
        "text": "Normalverteilt sind etwa Körpergröße, Intelligenzquotient, Geburtsgewicht, Messfehler und Längen von Bauteilen wie Schrauben."
       },
       {
        "titel": "Die Funktion",
        "text": "$X$ ist normalverteilt mit Erwartungswert $\\mu$ und Standardabweichung $\\sigma$, wenn ihre Dichte die Gaußsche Glockenfunktion ist. Ihre Stammfunktion $\\Phi_{\\mu;\\sigma}$ heißt Verteilungsfunktion (Gaußsche Integralfunktion).",
        "formel": "\\varphi_{\\mu;\\sigma}(x)=\\frac{1}{\\sigma\\sqrt{2\\pi}}\\cdot e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}"
       },
       {
        "titel": "Eigenschaften",
        "text": "Maximum bei $x=\\mu$. Wendestellen bei $\\mu-\\sigma$ und $\\mu+\\sigma$. Achsensymmetrisch zur Geraden $x=\\mu$. Für $x\\to\\pm\\infty$ geht $\\varphi\\to 0$. Bei $\\mu$ gilt: Mittelwert = Median = Modus."
       },
       {
        "titel": "Die Rolle von sigma",
        "text": "$\\sigma$ gibt an, wie stark die Werte um $\\mu$ streuen. Kleines $\\sigma$: Glocke schmal und steil. Großes $\\sigma$: breit und flach. $\\sigma$ hat dieselbe Einheit wie die Daten. Faustregel 68-95-99,7: so viel Prozent liegen in $\\mu\\pm1\\sigma$, $\\mu\\pm2\\sigma$, $\\mu\\pm3\\sigma$."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Körpergröße mit $\\mu=180$ cm und $\\sigma=10$ cm. An welcher Stelle liegt die rechte Wendestelle der Glockenkurve?",
        "loesung": 190,
        "toleranz": 0.001,
        "weg": "Wendestellen bei $\\mu\\pm\\sigma$, also $170$ und $190$."
       }
      ]
     },
     {
      "id": "nd-3",
      "titel": "Glockenkurve üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$\\mu=180$, $\\sigma=10$. Wie hoch ist das Maximum der Dichte? (vier Nachkommastellen)",
        "loesung": 0.039894228040143274,
        "toleranz": 0.0005,
        "weg": "$\\varphi(\\mu)=\\tfrac{1}{10\\sqrt{2\\pi}}\\approx 0{,}0399$."
       },
       {
        "typ": "mc",
        "frage": "Was passiert mit der Glocke, wenn $\\sigma$ größer wird?",
        "optionen": [
         "Sie wird breiter und flacher",
         "Sie wird schmaler und höher",
         "Sie verschiebt sich nach rechts",
         "Die Fläche darunter wird größer"
        ],
        "richtig": 0,
        "weg": "Die Fläche bleibt $1$. Mehr Streuung heißt breiter, also muss sie flacher werden."
       },
       {
        "typ": "mc",
        "frage": "Welche Zufallsgröße ist stetig?",
        "optionen": [
         "die Zeit bis zum nächsten Bus",
         "die Anzahl der Sechsen bei 20 Würfen",
         "die Zahl der Kinder in einer Familie",
         "die Augensumme zweier Würfel"
        ],
        "richtig": 0,
        "weg": "Zeit kann jeden reellen Wert annehmen. Die anderen sind Anzahlen."
       },
       {
        "typ": "mc",
        "frage": "Wie groß ist die gesamte Fläche unter einer Dichtefunktion?",
        "optionen": [
         "$1$",
         "$\\mu$",
         "$\\sigma$",
         "unendlich"
        ],
        "richtig": 0,
        "weg": "Alle Werte zusammen haben die Wahrscheinlichkeit $1$."
       },
       {
        "typ": "zahl",
        "frage": "IQ mit $\\mu=100$ und $\\sigma=15$. Wie viel Prozent haben einen IQ zwischen $85$ und $115$? (eine Nachkommastelle)",
        "loesung": 68.26894921370858,
        "toleranz": 0.2,
        "weg": "Das ist $\\mu\\pm\\sigma$: etwa $68{,}3\\,\\%$."
       },
       {
        "typ": "mc",
        "frage": "Wo hat die Glockenkurve mit $\\mu=50$ und $\\sigma=4$ ihre Wendestellen?",
        "optionen": [
         "bei $46$ und $54$",
         "bei $42$ und $58$",
         "nur bei $50$",
         "bei $48$ und $52$"
        ],
        "richtig": 0,
        "weg": "$\\mu\\pm\\sigma=50\\pm4$."
       }
      ]
     },
     {
      "id": "nd-4",
      "titel": "Wahrscheinlichkeiten und Grenzen",
      "typ": "input",
      "karten": [
       {
        "titel": "Intervalle",
        "text": "$P(a\\leq X\\leq b)$ ist die Fläche unter der Glocke von $a$ bis $b$. Im Rechner: normCdf(a,b,μ,σ). Für $P(X\\leq b)$ ist die untere Grenze $-\\infty$. Ob $<$ oder $\\leq$, ist bei stetigen Größen egal."
       },
       {
        "titel": "Gegenwahrscheinlichkeit",
        "text": "$P(X>a)=1-P(X\\leq a)$. Oder direkt normCdf(a,∞,μ,σ)."
       },
       {
        "titel": "Grenzen rückwärts",
        "text": "Gesucht ist $a$ mit $P(X\\leq a)=0{,}4$? invNorm(0.4,μ,σ). invNorm rechnet die Fläche immer von links ($-\\infty$) bis $a$. Bei $P(X>a)=0{,}2$ also invNorm(0.8,μ,σ). Alternativ: normCdf mit solve."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Kaffeepackungen: $\\mu=500$ g, $\\sigma=5$ g. Berechne $P(X\\leq 510)$. (vier Nachkommastellen)",
        "loesung": 0.9772498680518201,
        "toleranz": 0.0005,
        "weg": "$\\tfrac{510-500}{5}=2$ Standardabweichungen: $P\\approx 0{,}9772$."
       }
      ]
     },
     {
      "id": "nd-5",
      "titel": "Normalverteilung berechnen",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$\\mu=25$, $\\sigma=3$. Bestimme $a$ mit $P(X<a)=0{,}4$. (zwei Nachkommastellen)",
        "loesung": 24.2399586905926,
        "toleranz": 0.02,
        "weg": "invNorm(0.4,25,3) $\\approx 24{,}24$. Etwas links von $\\mu$, weil $0{,}4<0{,}5$."
       },
       {
        "typ": "zahl",
        "frage": "$\\mu=25$, $\\sigma=3$. Bestimme $a$ mit $P(X>a)=0{,}2$. (zwei Nachkommastellen)",
        "loesung": 27.524863700718736,
        "toleranz": 0.02,
        "weg": "$P(X\\leq a)=0{,}8$, invNorm(0.8,25,3) $\\approx 27{,}52$."
       },
       {
        "typ": "zahl",
        "frage": "Greifhöhe: $\\mu=178$ cm, $\\sigma=9$ cm. In welcher Höhe muss ein Produkt höchstens liegen, damit $90\\,\\%$ der Kunden es erreichen? (eine Nachkommastelle)",
        "loesung": 166.46603591009864,
        "toleranz": 0.1,
        "weg": "Gesucht $a$ mit $P(X\\geq a)=0{,}9$, also $P(X<a)=0{,}1$: invNorm(0.1,178,9) $\\approx 166{,}5$ cm."
       },
       {
        "typ": "zahl",
        "frage": "Greifhöhe: $\\mu=178$ cm, $\\sigma=9$ cm. Wie hoch liegt ein Produkt, das für genau $5\\,\\%$ der Kunden zu hoch ist? (eine Nachkommastelle)",
        "loesung": 163.19631735743673,
        "toleranz": 0.1,
        "weg": "Zu hoch für Kunden mit Greifhöhe unter $a$: $P(X<a)=0{,}05$, $a\\approx 163{,}2$ cm."
       },
       {
        "typ": "zahl",
        "frage": "Kaffee: $\\mu=500$ g, $\\sigma=5$ g. $P(495\\leq X\\leq 505)$? (drei Nachkommastellen)",
        "loesung": 0.6826894921370859,
        "toleranz": 0.001,
        "weg": "$\\mu\\pm\\sigma$: $\\approx 0{,}683$."
       },
       {
        "typ": "zahl",
        "frage": "Kaffee: $\\mu=500$ g, $\\sigma=5$ g. $P(X>510)$? (vier Nachkommastellen)",
        "loesung": 0.022750131948179875,
        "toleranz": 0.0005,
        "weg": "$1-P(X\\leq 510)\\approx 1-0{,}9772=0{,}0228$."
       },
       {
        "typ": "mc",
        "frage": "$\\mu=25$, $\\sigma=3$. Welcher Befehl liefert $a$ mit $P(X>a)=0{,}2$?",
        "optionen": [
         "invNorm(0.8,25,3)",
         "invNorm(0.2,25,3)",
         "normCdf(0.2,25,3)",
         "normPdf(0.8,25,3)"
        ],
        "richtig": 0,
        "weg": "invNorm misst von links. Rechts $0{,}2$ heißt links $0{,}8$."
       }
      ]
     },
     {
      "id": "nd-6",
      "titel": "Satz von Moivre-Laplace",
      "typ": "input",
      "karten": [
       {
        "titel": "Binomial wird normal",
        "text": "Für große $n$ nähert sich die Binomialverteilung der Normalverteilung an. Man darf dann mit der Normalverteilung rechnen, mit denselben Kennwerten:",
        "formel": "\\mu=n\\cdot p\\qquad\\sigma=\\sqrt{n\\cdot p\\cdot(1-p)}"
       },
       {
        "titel": "Laplace-Bedingung",
        "text": "Die Näherung ist gut, wenn $\\sigma>3$ gilt. Das heißt Laplace-Bedingung. Dann gelten auch die Sigma-Regeln für die Binomialverteilung."
       },
       {
        "titel": "Beispiel",
        "text": "$200$ Würfe, $X$ = Anzahl Sechsen: $\\mu=\\tfrac{200}{6}\\approx 33{,}3$, $\\sigma=\\sqrt{200\\cdot\\tfrac16\\cdot\\tfrac56}\\approx 5{,}27>3$. Die Bedingung ist erfüllt."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$n=100$, $p=0{,}5$. Ist die Laplace-Bedingung erfüllt?",
        "optionen": [
         "Ja, $\\sigma=5>3$",
         "Nein, $\\sigma=2{,}5$",
         "Nein, $\\sigma=25$",
         "Das hängt von $k$ ab"
        ],
        "richtig": 0,
        "weg": "$\\sigma=\\sqrt{100\\cdot0{,}5\\cdot0{,}5}=\\sqrt{25}=5$."
       }
      ]
     },
     {
      "id": "nd-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Wo liegen die Wendestellen der Glockenkurve?",
        "optionen": [
         "bei $\\mu-\\sigma$ und $\\mu+\\sigma$",
         "bei $\\mu$",
         "bei $\\mu\\pm2\\sigma$",
         "es gibt keine"
        ],
        "richtig": 0,
        "weg": "Genau eine Standardabweichung links und rechts von $\\mu$."
       },
       {
        "typ": "zahl",
        "frage": "$X$ ist normalverteilt mit $\\mu=40$. Wie groß ist $P(X\\leq 40)$?",
        "loesung": 0.5,
        "toleranz": 0.001,
        "weg": "Die Glocke ist symmetrisch zu $\\mu$, links davon liegt die halbe Fläche."
       },
       {
        "typ": "zahl",
        "frage": "$\\mu=180$, $\\sigma=10$. $P(170\\leq X\\leq 190)$? (drei Nachkommastellen)",
        "loesung": 0.6826894921370859,
        "toleranz": 0.001,
        "weg": "$\\mu\\pm\\sigma$: $\\approx 0{,}683$."
       },
       {
        "typ": "zahl",
        "frage": "$\\mu=180$, $\\sigma=10$. $P(X\\geq 200)$? (vier Nachkommastellen)",
        "loesung": 0.022750131948179875,
        "toleranz": 0.0005,
        "weg": "$200=\\mu+2\\sigma$. $1-0{,}9772=0{,}0228$."
       },
       {
        "typ": "zahl",
        "frage": "IQ: $\\mu=100$, $\\sigma=15$. Ab welchem IQ gehört man zu den besten $2\\,\\%$? (eine Nachkommastelle)",
        "loesung": 130.8062336594772,
        "toleranz": 0.1,
        "weg": "invNorm(0.98,100,15) $\\approx 130{,}8$."
       },
       {
        "typ": "mc",
        "frage": "Welche Verteilung ist diskret?",
        "optionen": [
         "Binomialverteilung",
         "Normalverteilung",
         "Gaußsche Glockenkurve",
         "jede Dichtefunktion"
        ],
        "richtig": 0,
        "weg": "Die Binomialverteilung zählt Treffer, nimmt also nur ganze Zahlen an."
       },
       {
        "typ": "mc",
        "frage": "$n=50$, $p=0{,}1$. Laplace-Bedingung?",
        "optionen": [
         "nicht erfüllt, $\\sigma\\approx 2{,}12$",
         "erfüllt, $\\sigma=5$",
         "erfüllt, $\\sigma=4{,}5$",
         "nicht prüfbar"
        ],
        "richtig": 0,
        "weg": "$\\sigma=\\sqrt{50\\cdot0{,}1\\cdot0{,}9}=\\sqrt{4{,}5}\\approx 2{,}12<3$."
       }
      ]
     }
    ]
   },
   {
    "id": "prognose",
    "titel": "Sigma-Regeln und Prognoseintervalle",
    "thema": "stochastik",
    "ziel": "Du wendest die Sigma-Regeln an, bestimmst Prognoseintervalle für absolute und relative Häufigkeiten und prüfst, ob ein p zu einer Stichprobe passt.",
    "quelle": "Merkteil 13 S. 93–136",
    "lektionen": [
     {
      "id": "pi-1",
      "titel": "Beurteilende Statistik",
      "typ": "input",
      "karten": [
       {
        "titel": "Beschreiben oder beurteilen",
        "text": "Deskriptive (beschreibende) Statistik stellt vorhandene Daten übersichtlich dar. Beurteilende Statistik schließt von einer Stichprobe auf die Grundgesamtheit, zum Beispiel von einer Wahlumfrage auf alle Wahlberechtigten."
       },
       {
        "titel": "Grundgesamtheit und Stichprobe",
        "text": "Grundgesamtheit: alle Objekte oder Personen, um die es geht. Stichprobe: der ausgewählte Teil, der wirklich befragt oder untersucht wird."
       },
       {
        "titel": "Punktschätzung",
        "text": "Relative Häufigkeiten $h$ schwanken zufällig um die Wahrscheinlichkeit $p$. Bei großem $n$ nimmt man $h$ als Schätzwert für $p$. Je größer $n$, desto zuverlässiger, aber $p$ ist damit nie sicher bekannt."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Bei $200$ Würfen fallen $38$ Sechsen. Welche Punktschätzung ergibt sich für $p$?",
        "loesung": 0.19,
        "toleranz": 0.001,
        "weg": "$h=\\tfrac{38}{200}=0{,}19$."
       }
      ]
     },
     {
      "id": "pi-2",
      "titel": "Sigma-Regeln",
      "typ": "input",
      "karten": [
       {
        "titel": "Die Tabelle",
        "text": "Für normalverteilte Größen und für binomialverteilte mit $\\sigma>3$ (Laplace-Bedingung) gilt näherungsweise: $P(\\mu-c\\sigma\\leq X\\leq\\mu+c\\sigma)$ ist bei $c=1$ etwa $68{,}3\\,\\%$, bei $c=2$ etwa $95{,}4\\,\\%$, bei $c=3$ etwa $99{,}7\\,\\%$. Umgekehrt: $90\\,\\%$ bei $c=1{,}64$, $95\\,\\%$ bei $c=1{,}96$, $99\\,\\%$ bei $c=2{,}58$."
       },
       {
        "titel": "Richtung 1: Schrittweite zu Wahrscheinlichkeit",
        "text": "IQ mit $\\mu=100$, $\\sigma=15$: Rund $68{,}3\\,\\%$ haben einen IQ von $85$ bis $115$, rund $95{,}4\\,\\%$ von $70$ bis $130$, rund $99{,}7\\,\\%$ von $55$ bis $145$."
       },
       {
        "titel": "Richtung 2: Wahrscheinlichkeit zu Schrittweite",
        "text": "Kaffee $500$ g, $\\sigma=5$ g. $99\\,\\%$-Bereich: $[\\mu-2{,}58\\sigma;\\,\\mu+2{,}58\\sigma]=[487{,}1;\\,512{,}9]$. $99\\,\\%$ der Packungen wiegen zwischen $487{,}1$ g und $512{,}9$ g. Die Wahrscheinlichkeiten heißen Sicherheitswahrscheinlichkeiten."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "IQ: $\\mu=100$, $\\sigma=15$. Obere Grenze des $2\\sigma$-Bereichs?",
        "loesung": 130,
        "toleranz": 0.001,
        "weg": "$100+2\\cdot15=130$."
       }
      ]
     },
     {
      "id": "pi-3",
      "titel": "Sigma-Regeln üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Kaffee: $\\mu=500$ g, $\\sigma=5$ g. Untere Grenze des $99\\,\\%$-Bereichs? (eine Nachkommastelle)",
        "loesung": 487.1,
        "toleranz": 0.05,
        "weg": "$500-2{,}58\\cdot5=487{,}1$."
       },
       {
        "typ": "zahl",
        "frage": "$200$-mal würfeln, $X$ = Anzahl Einsen. Berechne $\\sigma$. (zwei Nachkommastellen)",
        "loesung": 5.2704627669473,
        "toleranz": 0.01,
        "weg": "$\\sigma=\\sqrt{200\\cdot\\tfrac16\\cdot\\tfrac56}\\approx 5{,}27$. Größer als $3$, die Sigma-Regeln gelten."
       },
       {
        "typ": "zahl",
        "frage": "$20$ rote und $15$ grüne Kugeln, $100$-mal mit Zurücklegen ziehen, $X$ = Anzahl grün. Erwartungswert? (zwei Nachkommastellen)",
        "loesung": 42.857142857142854,
        "toleranz": 0.01,
        "weg": "$p=\\tfrac{15}{35}=\\tfrac37$, $\\mu=100\\cdot\\tfrac37\\approx 42{,}86$."
       },
       {
        "typ": "zahl",
        "frage": "$2\\,\\%$ aller Surfbretter sind fehlerhaft. Wie viele fehlerhafte sind bei $1000$ Brettern zu erwarten?",
        "loesung": 20,
        "toleranz": 0.001,
        "weg": "$\\mu=1000\\cdot0{,}02=20$."
       },
       {
        "typ": "zahl",
        "frage": "Ein Händler will im Mittel mindestens $1500$ fehlerfreie Surfbretter ($98\\,\\%$ sind fehlerfrei). Wie viele muss er mindestens bestellen?",
        "loesung": 1531,
        "toleranz": 0.5,
        "weg": "$n\\cdot0{,}98\\geq1500\\Rightarrow n\\geq1530{,}6$. Also $1531$."
       },
       {
        "typ": "mc",
        "frage": "Wann darf man die Sigma-Regeln bei einer Binomialverteilung anwenden?",
        "optionen": [
         "wenn $\\sigma>3$ gilt",
         "wenn $p=0{,}5$ ist",
         "wenn $n>30$ ist",
         "immer"
        ],
        "richtig": 0,
        "weg": "Das ist die Laplace-Bedingung."
       }
      ]
     },
     {
      "id": "pi-4",
      "titel": "Prognoseintervalle für Anzahlen",
      "typ": "input",
      "karten": [
       {
        "titel": "Was ist ein Prognoseintervall?",
        "text": "Statt nur den Erwartungswert vorherzusagen, nimmt man ein symmetrisches Intervall um $\\mu$. Mit der Sicherheitswahrscheinlichkeit aus der Sigma-Regel liegt die Trefferanzahl darin. Man schließt von der Grundgesamtheit ($p$ bekannt) auf die Stichprobe.",
        "formel": "\\left[\\mu-c\\cdot\\sigma;\\ \\mu+c\\cdot\\sigma\\right]"
       },
       {
        "titel": "Vorgehen",
        "text": "1. $\\mu$ und $\\sigma$ berechnen, Laplace-Bedingung prüfen. 2. Sigma-Regel wählen. 3. Grenzen berechnen. 4. Auf ganze Zahlen runden, nach innen, und mit dem Rechner prüfen. 5. Im Sachzusammenhang deuten."
       },
       {
        "titel": "Beispiel",
        "text": "$n=150$, $p=0{,}12$: $\\mu=18$, $\\sigma\\approx 3{,}98$. $95\\,\\%$: $[18-1{,}96\\cdot3{,}98;\\,18+1{,}96\\cdot3{,}98]=[10{,}2;\\,25{,}8]$, also $[11;\\,25]$."
       },
       {
        "titel": "Abweichungen und Verträglichkeit",
        "text": "Ein Ergebnis außerhalb des $95\\,\\%$-Prognoseintervalls heißt signifikante Abweichung, außerhalb des $99\\,\\%$-Intervalls hochsignifikant. Ein vermutetes $p$ ist mit einer Stichprobe verträglich, wenn die beobachtete Trefferzahl im Prognoseintervall zu $p$ liegt."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$n=150$, $p=0{,}12$. Obere Grenze des $95\\,\\%$-Prognoseintervalls, nach innen auf eine ganze Zahl gerundet?",
        "loesung": 25,
        "toleranz": 0.001,
        "weg": "$18+1{,}96\\cdot3{,}98\\approx 25{,}8$, nach innen: $25$."
       }
      ]
     },
     {
      "id": "pi-5",
      "titel": "Prognoseintervalle üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$95\\,\\%$-Prognoseintervall $[11;\\,25]$. Beobachtet werden $28$ Treffer. Das ist …",
        "optionen": [
         "eine signifikante Abweichung",
         "genau erwartet",
         "keine Abweichung",
         "ein Rechenfehler"
        ],
        "richtig": 0,
        "weg": "$28$ liegt außerhalb des $95\\,\\%$-Intervalls."
       },
       {
        "typ": "mc",
        "frage": "Früher waren $6\\,\\%$ Vegetarier. In einer neuen Umfrage unter $300$ Personen sind es $25$. Ist $p=0{,}06$ mit der Umfrage verträglich ($95\\,\\%$)?",
        "optionen": [
         "Ja",
         "Nein"
        ],
        "richtig": 0,
        "weg": "$\\mu=18$, $\\sigma\\approx 4{,}11$. Intervall $[18-1{,}96\\sigma;\\,18+1{,}96\\sigma]\\approx[9{,}9;\\,26{,}1]$. $25$ liegt drin."
       },
       {
        "typ": "zahl",
        "frage": "$800$ Surfbretter, $2\\,\\%$ fehlerhaft. Obere Grenze des $99\\,\\%$-Prognoseintervalls, ungerundet? (zwei Nachkommastellen)",
        "loesung": 26.216278774583238,
        "toleranz": 0.02,
        "weg": "$\\mu=16$, $\\sigma=\\sqrt{15{,}68}\\approx 3{,}96>3$. $16+2{,}58\\sigma\\approx 26{,}22$."
       },
       {
        "typ": "mc",
        "frage": "Wann heißt eine Abweichung hochsignifikant?",
        "optionen": [
         "wenn sie außerhalb des $99\\,\\%$-Prognoseintervalls liegt",
         "wenn sie außerhalb des $95\\,\\%$-Intervalls liegt",
         "wenn sie größer als $\\mu$ ist",
         "wenn $\\sigma>3$ ist"
        ],
        "richtig": 0,
        "weg": "$95\\,\\%$: signifikant. $99\\,\\%$: hochsignifikant."
       },
       {
        "typ": "mc",
        "frage": "In welche Richtung schließt ein Prognoseintervall?",
        "optionen": [
         "von der Grundgesamtheit auf die Stichprobe",
         "von der Stichprobe auf die Grundgesamtheit",
         "von $\\sigma$ auf $\\mu$",
         "von der Vergangenheit auf $p$"
        ],
        "richtig": 0,
        "weg": "$p$ ist bekannt, vorhergesagt wird die künftige Stichprobe."
       },
       {
        "typ": "zahl",
        "frage": "$n=500$, $p=0{,}4$. Untere Grenze des $95\\,\\%$-Prognoseintervalls, nach innen gerundet?",
        "loesung": 179,
        "toleranz": 0.001,
        "weg": "$\\mu=200$, $\\sigma\\approx 10{,}95$. $200-1{,}96\\sigma\\approx 178{,}53$, nach innen: $179$."
       }
      ]
     },
     {
      "id": "pi-6",
      "titel": "Relative Häufigkeiten und 1 durch Wurzel n",
      "typ": "input",
      "karten": [
       {
        "titel": "Alles durch n",
        "text": "Relative Häufigkeit $h=\\tfrac{X}{n}$. Teilt man das Prognoseintervall für $X$ durch $n$, erhält man:",
        "formel": "\\left[p-c\\cdot\\sqrt{\\frac{p\\,(1-p)}{n}};\\ p+c\\cdot\\sqrt{\\frac{p\\,(1-p)}{n}}\\right]"
       },
       {
        "titel": "Ellipsendiagramm",
        "text": "Für festes $n$ zeichnet man die Grenzen als Funktionen von $p$: Sie bilden eine Ellipse. Senkrecht über $p$ liest man die untere und obere Grenze für $h$ ab. Wichtig: Das $n$ muss fest sein."
       },
       {
        "titel": "Das 1-durch-Wurzel-n-Gesetz",
        "text": "Die Länge des Prognoseintervalls ist proportional zu $\\tfrac{1}{\\sqrt n}$. Willst du die Länge halbieren, musst du den Stichprobenumfang vervierfachen. Mit wachsendem $n$ wird das Intervall enger (Wurzeltrichter), schlechte Vermutungen für $p$ fallen eher auf."
       },
       {
        "titel": "Münze",
        "text": "$p=0{,}5$, $2\\sigma$-Regel: $n=100$: $[0{,}4;\\,0{,}6]$. $n=400$: $[0{,}45;\\,0{,}55]$. $n=1600$: $[0{,}475;\\,0{,}525]$."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$2$ grüne, $1$ rote Kugel, $600$-mal ziehen. Obere Grenze des $2\\sigma$-Intervalls für die relative Häufigkeit „rot“? (drei Nachkommastellen)",
        "loesung": 0.3718233512793084,
        "toleranz": 0.001,
        "weg": "$\\tfrac13+2\\sqrt{\\tfrac{1/3\\cdot2/3}{600}}\\approx 0{,}333+0{,}038=0{,}372$."
       }
      ]
     },
     {
      "id": "pi-7",
      "titel": "Relative Häufigkeiten üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Münze, $p=0{,}5$, $n=400$. Obere Grenze des $2\\sigma$-Intervalls für $h$?",
        "loesung": 0.55,
        "toleranz": 0.001,
        "weg": "$\\sqrt{\\tfrac{0{,}25}{400}}=0{,}025$, $0{,}5+2\\cdot0{,}025=0{,}55$."
       },
       {
        "typ": "zahl",
        "frage": "Münze, $p=0{,}5$, $n=1600$. Untere Grenze des $2\\sigma$-Intervalls für $h$?",
        "loesung": 0.475,
        "toleranz": 0.001,
        "weg": "$\\sqrt{\\tfrac{0{,}25}{1600}}=0{,}0125$, $0{,}5-0{,}025=0{,}475$."
       },
       {
        "typ": "mc",
        "frage": "Wie ändert sich die Länge des Prognoseintervalls, wenn man $n$ vervierfacht?",
        "optionen": [
         "sie halbiert sich",
         "sie viertelt sich",
         "sie verdoppelt sich",
         "sie bleibt gleich"
        ],
        "richtig": 0,
        "weg": "Länge $\\sim\\tfrac{1}{\\sqrt n}$, und $\\sqrt4=2$."
       },
       {
        "typ": "zahl",
        "frage": "Lego-Stein: $p=0{,}3$, $n=120$. Untere Grenze des $95\\,\\%$-Intervalls für $h$? (drei Nachkommastellen)",
        "loesung": 0.2180073173996606,
        "toleranz": 0.001,
        "weg": "$0{,}3-1{,}96\\sqrt{\\tfrac{0{,}21}{120}}\\approx 0{,}3-0{,}082=0{,}218$."
       },
       {
        "typ": "mc",
        "frage": "Was muss beim Ablesen im Ellipsendiagramm fest sein?",
        "optionen": [
         "der Stichprobenumfang $n$",
         "die relative Häufigkeit $h$",
         "die Wahrscheinlichkeit $p$",
         "nichts"
        ],
        "richtig": 0,
        "weg": "Jede Ellipse gehört zu genau einem $n$."
       },
       {
        "typ": "zahl",
        "frage": "Bei $n=100$ ist ein Prognoseintervall $0{,}2$ lang. Wie lang ist es bei $n=900$ (gleiches $p$)? (drei Nachkommastellen)",
        "loesung": 0.06666666666666667,
        "toleranz": 0.001,
        "weg": "$\\sqrt{900}/\\sqrt{100}=3$, also ein Drittel: $\\approx 0{,}067$."
       }
      ]
     },
     {
      "id": "pi-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "Welcher Faktor $c$ gehört zur Sicherheitswahrscheinlichkeit $90\\,\\%$?",
        "loesung": 1.64,
        "toleranz": 0.001,
        "weg": "$90\\,\\%$: $1{,}64\\sigma$."
       },
       {
        "typ": "zahl",
        "frage": "$n=500$, $p=0{,}4$. Obere Grenze des $95\\,\\%$-Prognoseintervalls, nach innen gerundet?",
        "loesung": 221,
        "toleranz": 0.001,
        "weg": "$200+1{,}96\\cdot10{,}95\\approx 221{,}47$, nach innen: $221$."
       },
       {
        "typ": "mc",
        "frage": "$n=40$, $p=0{,}5$. Laplace-Bedingung?",
        "optionen": [
         "erfüllt, $\\sigma\\approx 3{,}16$",
         "nicht erfüllt, $\\sigma=2$",
         "erfüllt, $\\sigma=10$",
         "nicht erfüllt, $\\sigma=20$"
        ],
        "richtig": 0,
        "weg": "$\\sqrt{40\\cdot0{,}25}=\\sqrt{10}\\approx 3{,}16>3$."
       },
       {
        "typ": "zahl",
        "frage": "$n=1000$, $p=0{,}5$. Obere Grenze des $95\\,\\%$-Intervalls für $h$? (drei Nachkommastellen)",
        "loesung": 0.5309903210696502,
        "toleranz": 0.001,
        "weg": "$0{,}5+1{,}96\\cdot0{,}0158\\approx 0{,}531$."
       },
       {
        "typ": "mc",
        "frage": "Wann ist ein vermutetes $p$ mit einer Stichprobe verträglich?",
        "optionen": [
         "wenn die Trefferzahl im Prognoseintervall zu $p$ liegt",
         "wenn $h=p$ genau gilt",
         "wenn $\\sigma>3$ ist",
         "wenn die Stichprobe groß ist"
        ],
        "richtig": 0,
        "weg": "So ist Verträglichkeit definiert."
       },
       {
        "typ": "mc",
        "frage": "Ein Ergebnis liegt außerhalb des $95\\,\\%$-, aber innerhalb des $99\\,\\%$-Prognoseintervalls. Die Abweichung ist …",
        "optionen": [
         "signifikant",
         "hochsignifikant",
         "nicht signifikant",
         "unmöglich"
        ],
        "richtig": 0,
        "weg": "Außerhalb $95\\,\\%$ heißt signifikant, für hochsignifikant müsste es auch außerhalb $99\\,\\%$ liegen."
       },
       {
        "typ": "zahl",
        "frage": "Um welchen Faktor ändert sich die Länge des Prognoseintervalls von $n=100$ auf $n=400$?",
        "loesung": 0.5,
        "toleranz": 0.001,
        "weg": "$\\tfrac{1}{\\sqrt4}=0{,}5$."
       },
       {
        "typ": "mc",
        "frage": "Was macht die beurteilende Statistik?",
        "optionen": [
         "Sie schließt von einer Stichprobe auf die Grundgesamtheit",
         "Sie stellt Daten nur übersichtlich dar",
         "Sie befragt immer alle",
         "Sie berechnet nur Mittelwerte"
        ],
        "richtig": 0,
        "weg": "Beschreiben ist deskriptive Statistik."
       }
      ]
     }
    ]
   },
   {
    "id": "konfidenz",
    "titel": "Konfidenzintervalle und Stichprobenumfang",
    "thema": "stochastik",
    "ziel": "Du schätzt ein unbekanntes p mit einem Konfidenzintervall, deutest es richtig und schätzt den nötigen Stichprobenumfang ab.",
    "quelle": "Merkteil 13 S. 137–169",
    "lektionen": [
     {
      "id": "ki-1",
      "titel": "Die Idee",
      "typ": "input",
      "karten": [
       {
        "titel": "Wer hat recht?",
        "text": "$36$ von $100$ befragten Schülern fahren Rad. Der Schulleiter: „Also $36\\,\\%$ aller Schüler.“ Eine Schülerin: „Bei einer anderen Stichprobe wären es vielleicht $30\\,\\%$ oder $40\\,\\%$.“ Die Schülerin hat recht: $h=0{,}36$ ist nur eine Schätzung."
       },
       {
        "titel": "Alle passenden p",
        "text": "Man prüft für viele Vermutungen $p$, ob $h=0{,}36$ im $95\\,\\%$-Prognoseintervall zu $p$ liegt. Alle $p$, bei denen das klappt, bilden das $95\\,\\%$-Konfidenzintervall. Hier $[0{,}273;\\,0{,}458]$."
       },
       {
        "titel": "Ablesen",
        "text": "Im Ellipsendiagramm zu $n$ die waagerechte Gerade $h=0{,}36$ einzeichnen. Die Schnittpunkte mit der Ellipse sind die Grenzen. Lateinisch confidere heißt vertrauen: Diesen $p$ muss man nicht misstrauen."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$h=0{,}36$, $n=100$. Ist die Vermutung $p=0{,}30$ verträglich ($95\\,\\%$)?",
        "optionen": [
         "Ja",
         "Nein"
        ],
        "richtig": 0,
        "weg": "Prognoseintervall zu $p=0{,}3$: $0{,}3\\pm1{,}96\\sqrt{\\tfrac{0{,}21}{100}}\\approx[0{,}210;\\,0{,}390]$. $0{,}36$ liegt drin."
       }
      ]
     },
     {
      "id": "ki-2",
      "titel": "Konfidenzintervall berechnen",
      "typ": "input",
      "karten": [
       {
        "titel": "Definition",
        "text": "Bernoulli-Kette der Länge $n$, beobachtete relative Häufigkeit $h$. Das $95\\,\\%$-Konfidenzintervall enthält alle $p$, für die $h$ im $95\\,\\%$-Prognoseintervall zu $p$ liegt. Die Grenzen sind die Lösungen von:",
        "formel": "h=p\\pm1{,}96\\cdot\\sqrt{\\frac{p\\,(1-p)}{n}}"
       },
       {
        "titel": "Im Rechner",
        "text": "solve(abs(h-p)=1.96*sqrt(p*(1-p)/n),p) mit Zahlen für $h$ und $n$. Für ein anderes Konfidenzniveau ersetzt man $1{,}96$ durch den Faktor aus den Sigma-Regeln, etwa $2{,}58$ für $99\\,\\%$."
       },
       {
        "titel": "Richtig deuten",
        "text": "Die Grenzen hängen von der Stichprobe ab, sie sind zufällig. $p$ selbst ist fest, aber unbekannt. Bei sehr vielen Stichproben würden etwa $95\\,\\%$ der so berechneten Intervalle das wahre $p$ überdecken."
       },
       {
        "titel": "Prognose oder Konfidenz?",
        "text": "Prognoseintervall: $p$ bekannt, Vorhersage für $h$ (Grundgesamtheit zu Stichprobe). Konfidenzintervall: $h$ beobachtet, Schätzung für $p$ (Stichprobe zu Grundgesamtheit)."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$h=0{,}36$, $n=100$. Untere Grenze des $95\\,\\%$-Konfidenzintervalls? (drei Nachkommastellen)",
        "loesung": 0.2727107459049014,
        "toleranz": 0.002,
        "weg": "Gleichung lösen, ergibt $[0{,}273;\\,0{,}458]$."
       }
      ]
     },
     {
      "id": "ki-3",
      "titel": "Konfidenzintervalle üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$9$ von $75$ Äpfeln haben eine Druckstelle. Untere Grenze des $95\\,\\%$-Konfidenzintervalls für den Anteil? (drei Nachkommastellen)",
        "loesung": 0.06443298969072164,
        "toleranz": 0.002,
        "weg": "$h=0{,}12$. Lösen ergibt $[0{,}064;\\,0{,}213]$."
       },
       {
        "typ": "zahl",
        "frage": "$9$ von $75$ Äpfeln haben eine Druckstelle. Obere Grenze des $95\\,\\%$-Konfidenzintervalls? (drei Nachkommastellen)",
        "loesung": 0.2125984251968504,
        "toleranz": 0.002,
        "weg": "$\\approx 0{,}213$."
       },
       {
        "typ": "mc",
        "frage": "Wie deutet man ein $95\\,\\%$-Konfidenzintervall richtig?",
        "optionen": [
         "Bei vielen Stichproben überdecken etwa $95\\,\\%$ der so berechneten Intervalle das wahre $p$",
         "$95\\,\\%$ der Stichproben haben genau dieses $h$",
         "$p$ schwankt zu $95\\,\\%$ in diesem Intervall",
         "Das Intervall enthält $95\\,\\%$ der Daten"
        ],
        "richtig": 0,
        "weg": "$p$ ist fest. Zufällig sind die Intervallgrenzen."
       },
       {
        "typ": "mc",
        "frage": "Was ist an einem Konfidenzintervall zufällig?",
        "optionen": [
         "seine Grenzen",
         "die Wahrscheinlichkeit $p$",
         "das Konfidenzniveau",
         "der Faktor $1{,}96$"
        ],
        "richtig": 0,
        "weg": "Die Grenzen hängen von der gezogenen Stichprobe ab."
       },
       {
        "typ": "zahl",
        "frage": "$n=400$, $h=0{,}5$. Obere Grenze des $95\\,\\%$-Konfidenzintervalls? (drei Nachkommastellen)",
        "loesung": 0.5487663834000448,
        "toleranz": 0.002,
        "weg": "$\\approx 0{,}549$."
       },
       {
        "typ": "mc",
        "frage": "$p$ ist bekannt, gesucht ist ein Bereich für das Ergebnis einer künftigen Stichprobe. Was brauchst du?",
        "optionen": [
         "ein Prognoseintervall",
         "ein Konfidenzintervall",
         "einen Stichprobenumfang",
         "die Dichtefunktion"
        ],
        "richtig": 0,
        "weg": "Von der Grundgesamtheit auf die Stichprobe: Prognose."
       }
      ]
     },
     {
      "id": "ki-4",
      "titel": "Stichprobenumfang schätzen",
      "typ": "input",
      "karten": [
       {
        "titel": "Wie groß muss n sein?",
        "text": "Die relative Häufigkeit $h$ soll mit $95\\,\\%$ Sicherheit höchstens um $d$ von $p$ abweichen. Aus $1{,}96\\sqrt{\\tfrac{p(1-p)}{n}}\\leq d$ folgt $n\\geq\\tfrac{1{,}96^2\\,p(1-p)}{d^2}$."
       },
       {
        "titel": "Ohne Vorwissen über p",
        "text": "$p(1-p)$ ist höchstens $0{,}25$ (bei $p=0{,}5$). Damit ist man auf der sicheren Seite:",
        "formel": "n\\geq\\left(\\frac{1{,}96}{2d}\\right)^2\\qquad\\text{gröber:}\\quad n\\geq\\frac{1}{d^2}"
       },
       {
        "titel": "Beispiel Wahl",
        "text": "Abweichung höchstens $4$ Prozentpunkte, also $d=0{,}04$. Grob: $n\\geq\\tfrac{1}{0{,}0016}=625$. Probe mit $h=0{,}5$: Konfidenzintervall $\\approx[0{,}461;\\,0{,}539]$, die Grenzen liegen etwa $4$ Prozentpunkte von $h$ weg."
       }
      ],
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$d=0{,}04$. Mindest-Stichprobenumfang nach $n\\geq\\left(\\tfrac{1{,}96}{2d}\\right)^2$?",
        "loesung": 601,
        "toleranz": 0.5,
        "weg": "$\\left(\\tfrac{1{,}96}{0{,}08}\\right)^2=600{,}25$, also $n=601$."
       }
      ]
     },
     {
      "id": "ki-5",
      "titel": "Stichprobenumfang üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$d=0{,}02$. Stichprobenumfang nach der groben Regel $n\\geq\\tfrac{1}{d^2}$?",
        "loesung": 2500,
        "toleranz": 0.5,
        "weg": "$\\tfrac{1}{0{,}0004}=2500$."
       },
       {
        "typ": "zahl",
        "frage": "$d=0{,}03$. Mindestumfang nach $n\\geq\\left(\\tfrac{1{,}96}{2d}\\right)^2$?",
        "loesung": 1068,
        "toleranz": 0.5,
        "weg": "$\\left(\\tfrac{1{,}96}{0{,}06}\\right)^2\\approx 1067{,}1$, also $1068$."
       },
       {
        "typ": "mc",
        "frage": "Man will die erlaubte Abweichung $d$ halbieren. Wie ändert sich $n$?",
        "optionen": [
         "vervierfachen",
         "verdoppeln",
         "halbieren",
         "bleibt gleich"
        ],
        "richtig": 0,
        "weg": "$n\\sim\\tfrac{1}{d^2}$."
       },
       {
        "typ": "zahl",
        "frage": "Man weiß schon, dass $p\\approx 0{,}1$ ist. Welches $n$ braucht man für $d=0{,}03$ ($95\\,\\%$)?",
        "loesung": 385,
        "toleranz": 0.5,
        "weg": "$\\tfrac{1{,}96^2\\cdot0{,}1\\cdot0{,}9}{0{,}03^2}\\approx 384{,}2$, also $385$."
       },
       {
        "typ": "mc",
        "frage": "Warum rechnet man ohne Vorwissen mit $p(1-p)=0{,}25$?",
        "optionen": [
         "Das ist der größte mögliche Wert, so ist $n$ sicher groß genug",
         "Weil $p$ immer $0{,}5$ ist",
         "Weil es einfacher aussieht",
         "Weil $d$ dann null wird"
        ],
        "richtig": 0,
        "weg": "Bei $p=0{,}5$ ist die Streuung am größten."
       },
       {
        "typ": "zahl",
        "frage": "$n=625$, $h=0{,}5$. Obere Grenze des $95\\,\\%$-Konfidenzintervalls? (drei Nachkommastellen)",
        "loesung": 0.539080079963479,
        "toleranz": 0.002,
        "weg": "$\\approx 0{,}539$, also rund $4$ Prozentpunkte über $h$."
       }
      ]
     },
     {
      "id": "ki-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$n=400$, $h=0{,}2$. Untere Grenze des $95\\,\\%$-Konfidenzintervalls? (drei Nachkommastellen)",
        "loesung": 0.1637364478713371,
        "toleranz": 0.002,
        "weg": "$\\approx 0{,}164$."
       },
       {
        "typ": "zahl",
        "frage": "$d=0{,}05$. Stichprobenumfang nach $n\\geq\\tfrac1{d^2}$?",
        "loesung": 400,
        "toleranz": 0.5,
        "weg": "$\\tfrac{1}{0{,}0025}=400$."
       },
       {
        "typ": "mc",
        "frage": "Welche $p$ enthält das Konfidenzintervall zu $h$?",
        "optionen": [
         "alle $p$, in deren Prognoseintervall $h$ liegt",
         "nur $p=h$",
         "alle $p$ zwischen $0$ und $1$",
         "alle $p$ mit $\\sigma>3$"
        ],
        "richtig": 0,
        "weg": "So ist es definiert."
       },
       {
        "typ": "mc",
        "frage": "Was passiert mit dem Konfidenzintervall, wenn man $99\\,\\%$ statt $95\\,\\%$ nimmt?",
        "optionen": [
         "Es wird breiter",
         "Es wird schmaler",
         "Es bleibt gleich",
         "Es verschiebt sich"
        ],
        "richtig": 0,
        "weg": "$2{,}58$ statt $1{,}96$: mehr Sicherheit kostet Genauigkeit."
       },
       {
        "typ": "zahl",
        "frage": "$d=0{,}01$. Mindestumfang nach $n\\geq\\left(\\tfrac{1{,}96}{2d}\\right)^2$?",
        "loesung": 9604,
        "toleranz": 0.5,
        "weg": "$\\left(\\tfrac{1{,}96}{0{,}02}\\right)^2=98^2=9604$."
       },
       {
        "typ": "zahl",
        "frage": "$n=200$, $h=0{,}3$. Obere Grenze des $95\\,\\%$-Konfidenzintervalls? (drei Nachkommastellen)",
        "loesung": 0.3667919599332645,
        "toleranz": 0.002,
        "weg": "$\\approx 0{,}367$."
       },
       {
        "typ": "mc",
        "frage": "Man beobachtet $h$ und will $p$ schätzen. Welche Richtung ist das?",
        "optionen": [
         "von der Stichprobe auf die Grundgesamtheit",
         "von der Grundgesamtheit auf die Stichprobe",
         "von $p$ auf $\\sigma$",
         "von $n$ auf $d$"
        ],
        "richtig": 0,
        "weg": "Das ist der Kern der beurteilenden Statistik."
       }
      ]
     }
    ]
   },
   {
    "id": "normalverteilung",
    "titel": "Kompakt: Formeldokument und Testen",
    "thema": "stochastik",
    "ziel": "Du wiederholst Sigma-Regeln, Prognose- und Konfidenzintervall kompakt nach dem Formeldokument und kennst die Fehler beim Testen.",
    "quelle": "Formeldokument S. 7–8",
    "lektionen": [
     {
      "id": "nv-1",
      "titel": "Sigma-Regeln und Intervalle",
      "typ": "input",
      "karten": [
       {
        "titel": "Normalverteilung",
        "text": "Die Dichtefunktion einer normalverteilten Zufallsgröße ist die Glockenkurve. Sie ist symmetrisch zu $\\mu$, $\\sigma$ bestimmt die Breite.",
        "formel": "\\varphi(x)=\\frac{1}{\\sigma\\sqrt{2\\pi}}\\,e^{-\\frac12\\left(\\frac{x-\\mu}{\\sigma}\\right)^2}"
       },
       {
        "titel": "Sigma-Regeln",
        "text": "$P(\\mu-\\sigma\\leq X\\leq\\mu+\\sigma)\\approx68{,}3\\,\\%$. Bei $1{,}64\\sigma$: $90\\,\\%$. Bei $1{,}96\\sigma$: $95\\,\\%$. Bei $2\\sigma$: $95{,}4\\,\\%$. Bei $2{,}58\\sigma$: $99\\,\\%$. Bei $3\\sigma$: $99{,}7\\,\\%$."
       },
       {
        "titel": "Prognose- und Konfidenzintervall",
        "text": "Prognoseintervall für die relative Häufigkeit bei bekanntem $p$ (mit $c$ aus den Sigma-Regeln, z. B. $1{,}96$ für $95\\,\\%$). Die Gleichung $|h-p|=c\\sqrt{\\tfrac{p(1-p)}{n}}$ liefert die Grenzen eines Konfidenzintervalls für unbekanntes $p$.",
        "formel": "\\left[p-c\\sqrt{\\tfrac{p(1-p)}{n}}\\;;\\;p+c\\sqrt{\\tfrac{p(1-p)}{n}}\\right]"
       },
       {
        "titel": "Signifikanztest",
        "text": "Fehler 1. Art: Die Nullhypothese wird abgelehnt, obwohl sie stimmt. Das Signifikanzniveau ist die Grenze, die diese Wahrscheinlichkeit nicht überschreiten soll. Fehler 2. Art: Die Nullhypothese wird nicht abgelehnt, obwohl sie falsch ist."
       }
      ],
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "$X$ ist normalverteilt mit $\\mu=100$ und $\\sigma=10$. Wie groß ist etwa $P(90\\leq X\\leq110)$?",
        "optionen": [
         "$68{,}3\\,\\%$",
         "$95{,}4\\,\\%$",
         "$50\\,\\%$",
         "$99{,}7\\,\\%$"
        ],
        "richtig": 0,
        "weg": "Das ist genau $\\mu\\pm\\sigma$."
       }
      ]
     },
     {
      "id": "nv-2",
      "titel": "Normalverteilung und Testen üben",
      "typ": "uebung",
      "aufgaben": [
       {
        "typ": "zahl",
        "frage": "$\\mu=100$, $\\sigma=10$. Untere Grenze des $95\\,\\%$-Intervalls um $\\mu$? (eine Nachkommastelle)",
        "loesung": 80.4,
        "toleranz": 0.05,
        "weg": "$100-1{,}96\\cdot10=80{,}4$."
       },
       {
        "typ": "zahl",
        "frage": "$p=0{,}5$, $n=100$, $c=1{,}96$. Obere Grenze des Prognoseintervalls? (drei Nachkommastellen)",
        "loesung": 0.598,
        "toleranz": 0.001,
        "weg": "$\\sqrt{\\tfrac{0{,}25}{100}}=0{,}05$. $0{,}5+1{,}96\\cdot0{,}05=0{,}598$."
       },
       {
        "typ": "mc",
        "frage": "Die Nullhypothese stimmt, wird aber abgelehnt. Das ist …",
        "optionen": [
         "ein Fehler 1. Art",
         "ein Fehler 2. Art",
         "kein Fehler",
         "das Signifikanzniveau"
        ],
        "richtig": 0,
        "weg": "Irrtümlich abgelehnt: Fehler 1. Art."
       },
       {
        "typ": "mc",
        "frage": "Was passiert mit dem Prognoseintervall, wenn $n$ größer wird?",
        "optionen": [
         "Es wird schmaler",
         "Es wird breiter",
         "Es bleibt gleich",
         "Es verschiebt sich nach rechts"
        ],
        "richtig": 0,
        "weg": "$n$ steht unter dem Bruchstrich in der Wurzel, die halbe Breite $c\\sqrt{\\tfrac{p(1-p)}{n}}$ schrumpft."
       },
       {
        "typ": "zahl",
        "frage": "$\\mu=50$, $\\sigma=4$. Wie viel Prozent liegen etwa außerhalb von $[38;\\,62]$? (eine Nachkommastelle)",
        "loesung": 0.3,
        "toleranz": 0.05,
        "weg": "$[38;62]=\\mu\\pm3\\sigma$ enthält etwa $99{,}7\\,\\%$. Außerhalb: $0{,}3\\,\\%$."
       }
      ]
     },
     {
      "id": "nv-test",
      "titel": "Einheitstest",
      "typ": "test",
      "aufgaben": [
       {
        "typ": "mc",
        "frage": "Welche Sigma-Regel gehört zu $99\\,\\%$?",
        "optionen": [
         "$\\mu\\pm2{,}58\\sigma$",
         "$\\mu\\pm1{,}96\\sigma$",
         "$\\mu\\pm3\\sigma$",
         "$\\mu\\pm\\sigma$"
        ],
        "richtig": 0,
        "weg": "Laut Formeldokument $2{,}58\\sigma$ für $99\\,\\%$."
       },
       {
        "typ": "mc",
        "frage": "Die Nullhypothese ist falsch, wird aber nicht abgelehnt. Das ist …",
        "optionen": [
         "ein Fehler 2. Art",
         "ein Fehler 1. Art",
         "das Signifikanzniveau",
         "kein Fehler"
        ],
        "richtig": 0,
        "weg": "Irrtümlich nicht abgelehnt: Fehler 2. Art."
       },
       {
        "typ": "zahl",
        "frage": "$\\mu=20$, $\\sigma=2$. Obere Grenze des $90\\,\\%$-Intervalls um $\\mu$? (zwei Nachkommastellen)",
        "loesung": 23.28,
        "toleranz": 0.01,
        "weg": "$20+1{,}64\\cdot2=23{,}28$."
       },
       {
        "typ": "mc",
        "frage": "Wo liegt das Maximum der Glockenkurve?",
        "optionen": [
         "bei $x=\\mu$",
         "bei $x=\\sigma$",
         "bei $x=0$",
         "bei $x=\\mu+\\sigma$"
        ],
        "richtig": 0,
        "weg": "Die Dichtefunktion ist symmetrisch zu $\\mu$ und dort am größten."
       }
      ]
     }
    ]
   }
  ]
 }
];
