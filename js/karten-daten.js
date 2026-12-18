// Sammelkarten. Seltenheit: 0 gewöhnlich, 1 selten, 2 episch, 3 legendär.
// art: formel (Formel aus dem Abi-Stoff), satz (berühmter Satz), kopf (Mathematiker:in).
// Die IDs und Seltenheiten stehen auch in supabase/08-gedankenstriche.sql (Tabelle karten_katalog).
window.KARTEN = [
  // ---------- Gewöhnlich: Formeln ----------
  { id: "potenzregel", s: 0, art: "formel", name: "Potenzregel", formel: "(x^n)' = n\\,x^{n-1}", text: "Exponent nach vorne, Exponent minus eins." },
  { id: "e-ableitung", s: 0, art: "formel", name: "e-Funktion ableiten", formel: "(e^x)' = e^x", text: "Die e-Funktion ist ihre eigene Ableitung." },
  { id: "ln-ableitung", s: 0, art: "formel", name: "ln ableiten", formel: "(\\ln x)' = \\frac{1}{x}", text: "Gilt für x > 0." },
  { id: "kettenregel", s: 0, art: "formel", name: "Kettenregel", formel: "\\big(f(g(x))\\big)' = f'(g(x))\\cdot g'(x)", text: "Äußere Ableitung mal innere Ableitung." },
  { id: "produktregel", s: 0, art: "formel", name: "Produktregel", formel: "(u\\cdot v)' = u'v + uv'", text: "Einmal links ableiten, einmal rechts ableiten, addieren." },
  { id: "tangente", s: 0, art: "formel", name: "Tangentengleichung", formel: "t(x) = f'(x_0)(x - x_0) + f(x_0)", text: "Steigung und Punkt genügen für jede Gerade." },
  { id: "mitternachtsformel", s: 0, art: "formel", name: "Mitternachtsformel", formel: "x_{1,2} = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}", text: "Die Diskriminante unter der Wurzel entscheidet über 0, 1 oder 2 Lösungen." },
  { id: "stammfunktion", s: 0, art: "formel", name: "Stammfunktion", formel: "\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C", text: "Exponent plus eins, durch den neuen Exponenten teilen. Gilt für n ≠ −1." },
  { id: "rotationsvolumen", s: 0, art: "formel", name: "Rotationsvolumen", formel: "V = \\pi \\int_a^b f(x)^2\\,dx", text: "Unendlich viele dünne Zylinderscheiben." },
  { id: "skalarprodukt", s: 0, art: "formel", name: "Skalarprodukt", formel: "\\vec a \\circ \\vec b = a_1b_1 + a_2b_2 + a_3b_3", text: "Ist es null, stehen die Vektoren senkrecht aufeinander." },
  { id: "vektorbetrag", s: 0, art: "formel", name: "Länge eines Vektors", formel: "|\\vec a| = \\sqrt{a_1^2 + a_2^2 + a_3^2}", text: "Pythagoras in drei Dimensionen." },
  { id: "geradengleichung", s: 0, art: "formel", name: "Geradengleichung", formel: "g:\\ \\vec x = \\vec p + t\\cdot\\vec u", text: "Stützvektor plus Vielfache des Richtungsvektors." },
  { id: "binomialkoeffizient", s: 0, art: "formel", name: "Binomialkoeffizient", formel: "\\binom{n}{k} = \\frac{n!}{k!\\,(n-k)!}", text: "So viele Wege gibt es, k aus n auszuwählen." },
  { id: "bernoulli-formel", s: 0, art: "formel", name: "Bernoulli-Formel", formel: "P(X=k) = \\binom{n}{k} p^k (1-p)^{n-k}", text: "Genau k Treffer bei n unabhängigen Versuchen." },
  { id: "erwartungswert", s: 0, art: "formel", name: "Erwartungswert", formel: "E(X) = \\sum_i x_i \\cdot P(X = x_i)", text: "Der Mittelwert, wenn man das Experiment sehr oft wiederholt." },
  { id: "binomial-kennwerte", s: 0, art: "formel", name: "Kennwerte der Binomialverteilung", formel: "\\mu = np,\\quad \\sigma = \\sqrt{np(1-p)}", text: "Erwartungswert und Standardabweichung ohne Tabelle." },

  // ---------- Selten: berühmte Sätze ----------
  { id: "hauptsatz", s: 1, art: "satz", name: "Hauptsatz der Analysis", formel: "\\int_a^b f(x)\\,dx = F(b) - F(a)", text: "Verbindet Ableiten und Integrieren: Das eine macht das andere rückgängig." },
  { id: "euler-identitaet", s: 1, art: "satz", name: "Eulersche Identität", formel: "e^{i\\pi} + 1 = 0", text: "Die fünf wichtigsten Zahlen der Mathematik in einer Gleichung." },
  { id: "satz-pythagoras", s: 1, art: "satz", name: "Satz des Pythagoras", formel: "a^2 + b^2 = c^2", text: "Es gibt über 300 verschiedene Beweise dafür." },
  { id: "kreuzprodukt", s: 1, art: "satz", name: "Vektorprodukt", formel: "\\vec a \\times \\vec b \\perp \\vec a,\\ \\vec b", text: "Liefert einen Normalenvektor. Seine Länge ist die Fläche des Parallelogramms." },
  { id: "newton-verfahren", s: 1, art: "satz", name: "Newton-Verfahren", formel: "x_{n+1} = x_n - \\frac{f(x_n)}{f'(x_n)}", text: "Mit jeder Tangente näher an die Nullstelle." },
  { id: "sigma-regeln", s: 1, art: "satz", name: "Sigma-Regeln", formel: "P(|X - \\mu| \\le 2\\sigma) \\approx 95{,}4\\,\\%", text: "Fast alles liegt in zwei Standardabweichungen um den Erwartungswert." },
  { id: "bayes", s: 1, art: "satz", name: "Satz von Bayes", formel: "P_B(A) = \\frac{P(A)\\cdot P_A(B)}{P(B)}", text: "Dreht bedingte Wahrscheinlichkeiten um." },
  { id: "gauss-glocke", s: 1, art: "satz", name: "Gaußsche Glockenkurve", formel: "\\varphi(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}}\\, e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}", text: "Die Dichte der Normalverteilung." },

  // ---------- Episch: Mathematiker:innen ----------
  { id: "pascal", s: 2, art: "kopf", name: "Blaise Pascal", jahre: "1623–1662", zeichen: "\\binom{n}{k}", text: "Pascal-Dreieck, eine der ersten Rechenmaschinen und mit Fermat 1654 die Anfänge der Wahrscheinlichkeitsrechnung." },
  { id: "fermat", s: 2, art: "kopf", name: "Pierre de Fermat", jahre: "1607–1665", zeichen: "a^n + b^n \\ne c^n", text: "Schrieb an einen Buchrand, er habe einen Beweis, der dort keinen Platz habe. Bewiesen wurde der Satz erst 1994." },
  { id: "descartes", s: 2, art: "kopf", name: "René Descartes", jahre: "1596–1650", zeichen: "(x,\\,y)", text: "Nach ihm heißt das kartesische Koordinatensystem. Von ihm stammt auch „Ich denke, also bin ich“." },
  { id: "leibniz", s: 2, art: "kopf", name: "Gottfried Wilhelm Leibniz", jahre: "1646–1716", zeichen: "\\int f\\,dx", text: "Erfand die Differential- und Integralrechnung, unabhängig von Newton. Das Zeichen ∫ und dx stammen von ihm." },
  { id: "newton", s: 2, art: "kopf", name: "Isaac Newton", jahre: "1643–1727", zeichen: "\\dot x", text: "Entwickelte die Analysis für die Physik: Bewegung, Schwerkraft, Planetenbahnen." },
  { id: "jakob-bernoulli", s: 2, art: "kopf", name: "Jakob Bernoulli", jahre: "1655–1705", zeichen: "e", text: "Bewies das Gesetz der großen Zahlen und stieß beim Zinseszins auf die Zahl e." },
  { id: "lovelace", s: 2, art: "kopf", name: "Ada Lovelace", jahre: "1815–1852", zeichen: "B_n", text: "Schrieb 1843 den ersten veröffentlichten Algorithmus für eine Maschine: Er berechnete Bernoulli-Zahlen." },
  { id: "hilbert", s: 2, art: "kopf", name: "David Hilbert", jahre: "1862–1943", zeichen: "23", text: "Stellte 1900 in Paris 23 offene Probleme vor, die die Mathematik eines ganzen Jahrhunderts prägten." },
  { id: "kolmogorow", s: 2, art: "kopf", name: "Andrei Kolmogorow", jahre: "1903–1987", zeichen: "P(\\Omega) = 1", text: "Legte 1933 mit drei Axiomen das Fundament der modernen Wahrscheinlichkeitsrechnung." },
  { id: "mandelbrot", s: 2, art: "kopf", name: "Benoît Mandelbrot", jahre: "1924–2010", zeichen: "z^2 + c", text: "Prägte 1975 das Wort Fraktal. Nach ihm ist die Mandelbrot-Menge benannt." },

  // ---------- Legendär ----------
  { id: "gauss", s: 3, art: "kopf", name: "Carl Friedrich Gauß", jahre: "1777–1855", zeichen: "\\sum_{k=1}^{100} k = 5050", text: "Soll als Schulkind die Zahlen von 1 bis 100 in Sekunden addiert haben. Seine Glockenkurve war auf dem 10-DM-Schein." },
  { id: "euler", s: 3, art: "kopf", name: "Leonhard Euler", jahre: "1707–1783", zeichen: "f(x)", text: "Der produktivste Mathematiker der Geschichte. Die Schreibweisen f(x), e und π verdanken wir vor allem ihm." },
  { id: "noether", s: 3, art: "kopf", name: "Emmy Noether", jahre: "1882–1935", zeichen: "\\text{Symmetrie}", text: "Bewies, dass zu jeder Symmetrie der Physik ein Erhaltungssatz gehört. Einstein nannte sie ein Genie." },
  { id: "archimedes", s: 3, art: "kopf", name: "Archimedes", jahre: "ca. 287–212 v. Chr.", zeichen: "\\pi \\approx \\tfrac{22}{7}", text: "Schloss π zwischen zwei Brüche ein und zerlegte Flächen in immer kleinere Teile: ein Vorläufer des Integrals." }
];
