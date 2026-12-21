// Rechenaufgaben für Speedrun und Üben im eigenen Taschenrechner (js/rechner-app.js).
// Jede Aufgabe wird mit Zufallszahlen erzeugt. Die richtige Antwort rechnet der eigene Rechenkern
// (js/cas.js) aus dem Befehl `befehl` aus, damit Lösung und Rechner immer zusammenpassen.
//
// Felder einer Aufgabe:
//   bereich  analysis | integral | stochastik | geometrie
//   frage    Text mit $…$ für KaTeX
//   befehl   Eingabe, die die Aufgabe im Rechner löst (wird als Lösungsweg gezeigt)
//   tipp     Hilfestellung: welcher Befehl, ohne die Lösung zu verraten
//   stellen  auf wie viele Nachkommastellen geantwortet wird (Toleranz daraus)
(function (global) {
  "use strict";

  function zufall(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function wahl(liste) { return liste[Math.floor(Math.random() * liste.length)]; }
  function ohneNull(a, b) { let z = 0; while (z === 0) z = zufall(a, b); return z; }
  function de(x) { return String(x).replace(".", "{,}"); }

  // Polynom [a0, a1, …] als Rechner-Eingabe und als TeX
  function polyTi(p) {
    let s = "";
    for (let i = p.length - 1; i >= 0; i--) {
      const c = p[i];
      if (!c) continue;
      const betrag = Math.abs(c);
      const zahl = i === 0 || betrag !== 1 ? String(betrag) + (i > 0 ? "*" : "") : "";
      const pot = i === 0 ? "" : i === 1 ? "x" : "x^" + i;
      s += (c < 0 ? "-" : s ? "+" : "") + zahl + pot;
    }
    return s || "0";
  }
  function polyTex(p) {
    return polyTi(p).replace(/\*/g, "").replace(/\^(\d+)/g, "^{$1}").replace(/\./g, "{,}");
  }

  const ERZEUGER = {
    analysis: [
      function () {
        const p = [zufall(-5, 5), zufall(-6, 6), ohneNull(-4, 4), ohneNull(-2, 2)], x0 = zufall(-3, 3);
        return { frage: "Berechne $f'(" + x0 + ")$ für $f(x)=" + polyTex(p) + "$.", befehl: "d(" + polyTi(p) + ",x)|x=" + x0, tipp: "Ableitung an einer Stelle: d(Term,x)|x=Stelle", stellen: 2 };
      },
      function () {
        const a = zufall(1, 4), x0 = zufall(1, 3);
        return { frage: "Wie groß ist die Steigung von $f(x)=(x-" + a + ")\\cdot e^{x}$ an der Stelle $x=" + x0 + "$?", befehl: "d((x-" + a + ")*e^(x),x)|x=" + x0, tipp: "Steigung = Ableitung: d(Term,x)|x=Stelle. e^( ) mit Klammer.", stellen: 2 };
      },
      function () {
        const a = zufall(2, 9), b = zufall(1, 9);
        return { frage: "Bestimme die positive Nullstelle von $f(x)=x^{3}-" + a + "x-" + b + "$.", befehl: "solve(x^3-" + a + "*x-" + b + "=0,x)|x>0", tipp: "solve(Term=0,x), mit |x>0 nur positive Lösungen.", stellen: 2 };
      },
      function () {
        const c = zufall(1, 3), b = zufall(1, 4);
        return { frage: "$f(x)=x^{" + c + "}\\cdot e^{-x/" + b + "}$ hat für $x>0$ einen Hochpunkt. Gib seinen $y$-Wert an.", befehl: "x^" + c + "*e^(-x/" + b + ")|x=" + (c * b), tipp: "Erst fMax(Term,x,0,100) für die Stelle, dann den Term mit |x=Stelle ausrechnen.", stellen: 2 };
      },
      function () {
        const a = zufall(1, 4), b = zufall(3, 8);
        return { frage: "Die Graphen von $f(x)=e^{x/" + a + "}$ und $g(x)=" + b + "-x$ schneiden sich einmal. Bestimme die $x$-Koordinate.", befehl: "solve(e^(x/" + a + ")=" + b + "-x,x)", tipp: "Schnittstelle: solve(f(x)=g(x),x).", stellen: 2 };
      },
      function () {
        const a = ohneNull(-6, 6) * 3, b = zufall(-5, 5);
        const p = [0, b, a, 1];
        return { frage: "Bestimme die Wendestelle von $f(x)=" + polyTex(p) + "$.", befehl: "solve(d(" + polyTi(p) + ",x,2)=0,x)", tipp: "Wendestelle: zweite Ableitung null setzen, solve(d(Term,x,2)=0,x).", stellen: 2 };
      },
      function () {
        const a = zufall(2, 5), x0 = zufall(2, 4);
        return { frage: "Gib den $y$-Achsenabschnitt der Tangente an $f(x)=" + a + "\\ln(x)$ an der Stelle $x=" + x0 + "$ an.", befehl: a + "*ln(" + x0 + ")-" + a + "/" + x0 + "*" + x0, zeige: "tangentLine(" + a + "*ln(x),x," + x0 + ")", tipp: "tangentLine(Term,x,Stelle) liefert m*x+n. Gesucht ist n.", stellen: 2 };
      }
    ],
    integral: [
      function () {
        const p = [zufall(-4, 6), zufall(-5, 5), ohneNull(-3, 3)], a = zufall(-2, 1), b = a + zufall(1, 4);
        return { frage: "Berechne $\\displaystyle\\int_{" + a + "}^{" + b + "} \\left(" + polyTex(p) + "\\right)\\,dx$.", befehl: "∫(" + polyTi(p) + ",x," + a + "," + b + ")", tipp: "Bestimmtes Integral: ∫(Term,x,untere,obere).", stellen: 2 };
      },
      function () {
        const k = zufall(2, 6), c = wahl([0.5, 0.25, 2, -1, -0.5]), b = zufall(1, 3);
        return { frage: "Berechne $\\displaystyle\\int_{0}^{" + b + "} " + k + "e^{" + (c === -1 ? "-" : de(c)) + "x}\\,dx$.", befehl: "∫(" + k + "*e^(" + c + "*x),x,0," + b + ")", tipp: "∫(Term,x,0," + b + "). Kommazahlen mit Punkt.", stellen: 2 };
      },
      function () {
        const a = zufall(2, 6);
        return { frage: "Wie groß ist die Fläche zwischen $f(x)=x^{2}$ und $g(x)=" + a + "x$?", befehl: "∫(" + a + "*x-x^2,x,0," + a + ")", tipp: "Schnittstellen mit solve(x^2=" + a + "x,x), dann ∫(oben-unten,x,a,b).", stellen: 2 };
      },
      function () {
        const a = zufall(0, 2), b = a + zufall(2, 4), k = zufall(1, 3);
        return { frage: "Bestimme den Mittelwert von $f(x)=" + k + "\\sqrt{x+1}$ auf $[" + a + ";" + b + "]$.", befehl: "1/(" + b + "-" + a + ")*∫(" + k + "*√(x+1),x," + a + "," + b + ")", tipp: "Mittelwert: 1/(b-a)*∫(f(x),x,a,b).", stellen: 2 };
      },
      function () {
        const a = zufall(1, 3), p = [0, -a * a, 0, 1];
        return { frage: "Berechne die Fläche, die $f(x)=" + polyTex(p) + "$ mit der $x$-Achse einschließt.", befehl: "∫(abs(" + polyTi(p) + "),x,-" + a + "," + a + ")", tipp: "Nullstellen mit zeros( ), dann ∫(abs(Term),x,a,b) über alles.", stellen: 2 };
      },
      function () {
        const c = wahl([2, 3, 5, 6, 7, 10]);
        return { frage: "Für welches $b>0$ gilt $\\displaystyle\\int_{0}^{b} 2x\\,dx=" + c + "$?", befehl: "solve(∫(2*x,x,0,b)=" + c + ",b)|b>0", tipp: "Das Integral in solve einsetzen: solve(∫(2x,x,0,b)=" + c + ",b)|b>0.", stellen: 2 };
      }
    ],
    stochastik: [
      function () {
        const n = zufall(10, 40), p = wahl([0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75]), k = Math.min(n - 1, Math.max(1, Math.round(n * p) + zufall(-2, 2)));
        return { frage: "$X$ ist binomialverteilt mit $n=" + n + "$ und $p=" + de(p) + "$. Berechne $P(X=" + k + ")$.", befehl: "binomPdf(" + n + "," + p + "," + k + ")", tipp: "Genau k Treffer: binomPdf(n,p,k).", stellen: 4 };
      },
      function () {
        const n = zufall(10, 50), p = wahl([0.1, 0.2, 0.3, 0.35, 0.4, 0.5, 0.65]), k = Math.min(n - 1, Math.max(1, Math.round(n * p) + zufall(-3, 2)));
        return { frage: "$X\\sim B(" + n + ";\\," + de(p) + ")$. Berechne $P(X\\le " + k + ")$.", befehl: "binomCdf(" + n + "," + p + ",0," + k + ")", tipp: "Höchstens k: binomCdf(n,p,0,k).", stellen: 4 };
      },
      function () {
        const n = zufall(20, 60), p = wahl([0.1, 0.2, 0.3, 0.4, 0.45, 0.6]), k = Math.min(n - 1, Math.max(1, Math.round(n * p) + zufall(-1, 4)));
        return { frage: "$X\\sim B(" + n + ";\\," + de(p) + ")$. Berechne $P(X\\ge " + k + ")$.", befehl: "binomCdf(" + n + "," + p + "," + k + "," + n + ")", tipp: "Mindestens k: binomCdf(n,p,k,n).", stellen: 4 };
      },
      function () {
        const n = zufall(30, 100), p = wahl([0.2, 0.3, 0.4, 0.5]), m = Math.round(n * p), a = m - zufall(2, 5), b = m + zufall(2, 5);
        return { frage: "$X\\sim B(" + n + ";\\," + de(p) + ")$. Berechne $P(" + a + "\\le X\\le " + b + ")$.", befehl: "binomCdf(" + n + "," + p + "," + a + "," + b + ")", tipp: "Zwischen a und b: binomCdf(n,p,a,b).", stellen: 4 };
      },
      function () {
        const mu = wahl([50, 100, 170, 500]), s = wahl([2, 5, 8, 10, 15]), c = mu + s * wahl([-1.5, -1, -0.5, 0.5, 1, 1.2, 2]);
        return { frage: "$X$ ist normalverteilt mit $\\mu=" + mu + "$ und $\\sigma=" + s + "$. Berechne $P(X\\le " + de(c) + ")$.", befehl: "normCdf(-∞," + c + "," + mu + "," + s + ")", tipp: "normCdf(untere,obere,μ,σ), untere Grenze -∞.", stellen: 4 };
      },
      function () {
        const mu = wahl([20, 75, 120, 300]), s = wahl([3, 4, 6, 12]), a = mu - s * wahl([0.5, 1, 1.5]), b = mu + s * wahl([0.5, 1, 2]);
        return { frage: "$X\\sim N(" + mu + ";\\," + s + "^2)$. Berechne $P(" + de(a) + "\\le X\\le " + de(b) + ")$.", befehl: "normCdf(" + a + "," + b + "," + mu + "," + s + ")", tipp: "normCdf(untere,obere,μ,σ). Achtung: σ, nicht σ².", stellen: 4 };
      },
      function () {
        const mu = wahl([60, 100, 250]), s = wahl([5, 10, 15, 20]), w = wahl([0.8, 0.9, 0.95, 0.99, 0.1, 0.05]);
        return { frage: "$X\\sim N(" + mu + ";\\," + s + "^2)$. Für welches $c$ gilt $P(X\\le c)=" + de(w) + "$?", befehl: "invNorm(" + w + "," + mu + "," + s + ")", tipp: "Umkehrung der Normalverteilung: invNorm(Fläche links,μ,σ).", stellen: 2 };
      },
      function () {
        const n = zufall(20, 80), p = wahl([0.2, 0.3, 0.4, 0.5]), w = wahl([0.9, 0.95, 0.99]);
        return { frage: "$X\\sim B(" + n + ";\\," + de(p) + ")$. Bestimme das kleinste $k$ mit $P(X\\le k)\\ge " + de(w) + "$.", befehl: "invBinom(" + w + "," + n + "," + p + ")", tipp: "Kleinstes k: invBinom(Wahrscheinlichkeit,n,p).", stellen: 0 };
      }
    ],
    geometrie: [
      function () {
        const v = [ohneNull(-6, 6), zufall(-6, 6), ohneNull(-6, 6)];
        return { frage: "Berechne die Länge des Vektors $\\vec v=\\begin{pmatrix}" + v.join("\\\\") + "\\end{pmatrix}$.", befehl: "norm([" + v.join(",") + "])", tipp: "Betrag eines Vektors: norm([x,y,z]).", stellen: 2 };
      },
      function () {
        const u = [zufall(-5, 5), zufall(-5, 5), zufall(-5, 5)], v = [zufall(-5, 5), zufall(-5, 5), zufall(-5, 5)];
        return { frage: "Berechne $\\vec u\\cdot\\vec v$ für $\\vec u=\\begin{pmatrix}" + u.join("\\\\") + "\\end{pmatrix}$ und $\\vec v=\\begin{pmatrix}" + v.join("\\\\") + "\\end{pmatrix}$.", befehl: "dotP([" + u.join(",") + "],[" + v.join(",") + "])", tipp: "Skalarprodukt: dotP(u,v).", stellen: 0 };
      },
      function () {
        const u = [ohneNull(-4, 4), zufall(-4, 4), ohneNull(-4, 4)], v = [zufall(-4, 4), ohneNull(-4, 4), zufall(-4, 4)];
        return { frage: "Wie groß ist der Winkel zwischen $\\vec u=\\begin{pmatrix}" + u.join("\\\\") + "\\end{pmatrix}$ und $\\vec v=\\begin{pmatrix}" + v.join("\\\\") + "\\end{pmatrix}$ in Grad?", befehl: "cos⁻¹(dotP([" + u.join(",") + "],[" + v.join(",") + "])/(norm([" + u.join(",") + "])*norm([" + v.join(",") + "])))*180/π", tipp: "cos⁻¹(dotP(u,v)/(norm(u)*norm(v))). Im Bogenmaß danach *180/π, oder oben auf Grad stellen.", stellen: 1 };
      },
      function () {
        const n = [ohneNull(-3, 3), zufall(-3, 3), ohneNull(-3, 3)], d = zufall(-8, 8), p = [zufall(-5, 5), zufall(-5, 5), zufall(-5, 5)];
        const ebene = n.map(function (c, i) { return c ? (c < 0 ? "-" : "+") + (Math.abs(c) === 1 ? "" : Math.abs(c)) + "xyz"[i] : ""; }).join("").replace(/^\+/, "");
        return { frage: "Berechne den Abstand des Punktes $P(" + p.join("|") + ")$ von der Ebene $E: " + ebene + "=" + d + "$.", befehl: "abs(dotP([" + n.join(",") + "],[" + p.join(",") + "])-" + "(" + d + "))/norm([" + n.join(",") + "])", tipp: "Abstand: abs(dotP(n,p)-d)/norm(n).", stellen: 2 };
      },
      function () {
        const a = [zufall(-3, 3), zufall(-3, 3), zufall(-3, 3)];
        const b = a.map(function (c) { return c + zufall(-4, 4); }), c = a.map(function (k) { return k + zufall(-4, 4); });
        return { frage: "Berechne den Flächeninhalt des Dreiecks mit $A(" + a.join("|") + ")$, $B(" + b.join("|") + ")$ und $C(" + c.join("|") + ")$.", befehl: "0.5*norm(crossP([" + b.join(",") + "]-[" + a.join(",") + "],[" + c.join(",") + "]-[" + a.join(",") + "]))", tipp: "Fläche = 1/2 * norm(crossP(AB,AC)). Vektoren lassen sich direkt abziehen: [..]-[..].", stellen: 2 };
      }
    ]
  };

  // Passende Lernpfad-Einheit je Aufgabentyp (für das Ereignis mv:aufgabe der Abi-Fitness)
  const EINHEIT = {
    analysis: ["ableitung", "e-funktion", "kurvendiskussion", "kurvendiskussion", "e-funktion", "kurvendiskussion", "tangenten"],
    integral: ["integral", "e-integral", "flaechen", "integral", "flaechen", "integral"],
    stochastik: ["binomial", "binomial", "binomial", "binomial", "normalverteilung", "normalverteilung", "normalverteilung", "binomial"],
    geometrie: ["raum-vektoren", "raum-vektoren", "raum-vektoren", "abstaende", "raum-vektoren"]
  };

  const BEREICHE = [
    { id: "mix", titel: "Gemischt" },
    { id: "analysis", titel: "Analysis" },
    { id: "integral", titel: "Integral" },
    { id: "stochastik", titel: "Stochastik" },
    { id: "geometrie", titel: "Vektoren" }
  ];

  // n Aufgaben eines Bereichs (oder gemischt), jede mit berechneter Lösung
  function erzeugen(bereich, n, cas) {
    const aus = [];
    let versuche = 0;
    const benutzt = {};
    while (aus.length < n && versuche++ < n * 20) {
      const b = bereich === "mix" ? ["analysis", "integral", "stochastik", "geometrie"][aus.length % 4] : bereich;
      const liste = ERZEUGER[b];
      let idx = Math.floor(Math.random() * liste.length);
      // möglichst verschiedene Aufgabentypen
      if (benutzt[b + idx] && Object.keys(benutzt).length < liste.length * (bereich === "mix" ? 4 : 1)) { idx = (idx + 1) % liste.length; if (benutzt[b + idx]) continue; }
      const a = liste[idx]();
      const r = cas.ausfuehren(a.befehl, cas.neuerSpeicher());
      let wert = r.wert;
      if (wert == null && r.baum && r.baum.t === "rel") wert = r.baum.r.v;
      if (typeof wert !== "number" || !isFinite(wert)) continue;
      benutzt[b + idx] = true;
      a.bereich = b;
      a.einheit = EINHEIT[b][idx];
      a.loesung = wert;
      aus.push(a);
    }
    return aus.sort(function () { return Math.random() - 0.5; });
  }

  // Eingabe des Nutzers prüfen: Komma oder Punkt, Prozent erlaubt, Toleranz nach Nachkommastellen
  function pruefen(aufgabe, eingabe) {
    let t = String(eingabe).trim().replace(/\s/g, "").replace(",", ".").replace(/^x=/i, "").replace(/^[a-z]=/i, "");
    let prozent = false;
    if (/%$/.test(t)) { prozent = true; t = t.slice(0, -1); }
    if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return { ok: false, keineZahl: true };
    let w = parseFloat(t);
    if (prozent) w /= 100;
    const tol = aufgabe.stellen === 0 ? 0.01 : 0.6 * Math.pow(10, -aufgabe.stellen);
    const ok = Math.abs(w - aufgabe.loesung) <= tol + 1e-9 * Math.abs(aufgabe.loesung);
    return { ok: ok, zuGrob: !ok && Math.abs(w - aufgabe.loesung) <= 10 * tol };
  }

  const API = { erzeugen: erzeugen, pruefen: pruefen, bereiche: BEREICHE, _erzeuger: ERZEUGER };
  global.RECHNER_AUFGABEN = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
