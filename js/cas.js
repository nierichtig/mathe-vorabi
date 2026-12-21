// Rechenkern für den eigenen Taschenrechner (Route #rechner-rechnen, #rechner-graph, #rechner-speedrun).
// Versteht die Schreibweise der TI-Nspire-CAS-App, so wie sie im Unterricht benutzt wird:
//   Define f(x)=…, f(x):=…, a:=3, Ausdruck|x=3, solve, nSolve, zeros, d, ∫, nInt, fMax, fMin,
//   limit, tangentLine, normalLine, binomPdf/Cdf, invBinom, normPdf/Cdf, invNorm, nCr, nPr,
//   dotP, crossP, norm, unitV, rref, approx, expand, round …
// Rechnet mit Gleitkommazahlen, Brüche und ganze Zahlen werden beim Anzeigen erkannt.
// Ohne DOM nutzbar (auch in Node für Tests): window.MatheCAS bzw. module.exports.
(function (global) {
  "use strict";

  // ---------- Fehler mit Hilfestellung ----------
  function Fehler(text, tipp) { const e = new Error(text); e.cas = true; e.tipp = tipp || ""; return e; }

  // ---------- Bausteine des Ausdrucksbaums ----------
  // n: Zahl, v: Variable, +: Summe, *: Produkt, ^: Potenz, f: Funktionsaufruf,
  // rel: Gleichung/Ungleichung, and/or, with (Mit-Operator |), list {…}, mat […], !: Fakultät
  const N = function (v) { return { t: "n", v: v }; };
  const V = function (n) { return { t: "v", n: n }; };
  const S = function (a) { return { t: "+", a: a }; };
  const P = function (a) { return { t: "*", a: a }; };
  const W = function (b, e) { return { t: "^", b: b, e: e }; };
  const F = function (n, a) { return { t: "f", n: n, a: a }; };
  const NEG = function (x) { return P([N(-1), x]); };
  const KONST = { pi: Math.PI, e: Math.E, inf: Infinity };

  // ---------- Zerlegen in Tokens ----------
  const GRIECH = "μσπλαβγδθφωΔ";
  function vorbereiten(text) {
    return String(text)
      .replace(/[−–—]/g, "-").replace(/[·×⋅]/g, "*").replace(/÷/g, "/")
      .replace(/≤/g, "<=").replace(/≥/g, ">=").replace(/≠/g, "/=")
      .replace(/ℯ/g, "e").replace(/π/g, " pi ").replace(/∞/g, " inf ")
      .replace(/∫\s*\(/g, "integral(").replace(/√\s*\(/g, "sqrt(").replace(/√\s*([0-9a-zA-Z.]+)/g, "sqrt($1)")
      .replace(/(sin|cos|tan)⁻¹/gi, "arc$1").replace(/²/g, "^2").replace(/³/g, "^3")
      .replace(/→/g, "->").replace(/\u00a0/g, " ");
  }

  function tokens(text) {
    const s = vorbereiten(text), out = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[0-9.]/.test(c)) {
        let j = i;
        while (j < s.length && /[0-9]/.test(s[j])) j++;
        if (s[j] === ".") { j++; while (j < s.length && /[0-9]/.test(s[j])) j++; }
        if (s[j] === "E" && /^E[-+]?[0-9]/.test(s.slice(j))) {
          j++; if (/[-+]/.test(s[j])) j++; while (j < s.length && /[0-9]/.test(s[j])) j++;
        }
        const roh = s.slice(i, j);
        if (roh === ".") throw Fehler("Syntaxfehler: einzelner Punkt");
        out.push({ k: "num", v: parseFloat(roh.startsWith(".") ? "0" + roh : roh), roh: roh });
        i = j; continue;
      }
      if (/[A-Za-zÄÖÜäöüß_]/.test(c) || GRIECH.indexOf(c) >= 0) {
        let j = i + 1;
        while (j < s.length && (/[A-Za-z0-9ÄÖÜäöüß_₀-₉]/.test(s[j]) || GRIECH.indexOf(s[j]) >= 0)) j++;
        out.push({ k: "id", v: s.slice(i, j).toLowerCase(), roh: s.slice(i, j) });
        i = j; continue;
      }
      const zwei = s.slice(i, i + 2);
      if ([":=", "<=", ">=", "/=", "->"].indexOf(zwei) >= 0) { out.push({ k: "op", v: zwei }); i += 2; continue; }
      if ("+-*/^()[]{},=<>|!';".indexOf(c) >= 0) { out.push({ k: "op", v: c }); i++; continue; }
      throw Fehler("Unbekanntes Zeichen „" + c + "“");
    }
    return out;
  }

  // ---------- Parser ----------
  // Namen, die vor "(" immer ein Funktionsaufruf sind, auch wenn sie nicht definiert sind.
  const FUNKTIONSBUCHSTABEN = { f: 1, g: 1, h: 1, k: 0 };

  function parse(text, env) {
    const tk = tokens(text);
    let p = 0;
    function sieh(o) { return p < tk.length ? tk[p] : null; }
    function ist(v) { const t = tk[p]; return t && t.k === "op" && t.v === v; }
    function nimm(v) { if (!ist(v)) throw Fehler("Syntaxfehler: „" + v + "“ fehlt", v === ")" ? "Zähle die Klammern: jede ( braucht eine )." : ""); p++; }
    function istFunktion(name) {
      return !!(BEFEHLE[name] || ZAHLFN[name] || (env && env.funcs[name]) || FUNKTIONSBUCHSTABEN[name] || name.length > 1 && !(env && env.vars[name]) && !KONST.hasOwnProperty(name));
    }

    function mitOp() {
      let e = logik();
      while (ist("|")) { p++; e = { t: "with", e: e, c: logik() }; }
      return e;
    }
    function logik() {
      let e = relation();
      while (sieh() && sieh().k === "id" && (sieh().v === "and" || sieh().v === "or")) {
        const op = tk[p++].v, r = relation();
        if (e.t === op) e.a.push(r); else e = { t: op, a: [e, r] };
      }
      return e;
    }
    function relation() {
      let l = summe();
      const ops = ["=", "<", ">", "<=", ">=", "/="];
      if (sieh() && sieh().k === "op" && ops.indexOf(sieh().v) >= 0) {
        const op = tk[p++].v, r = summe();
        const erste = { t: "rel", op: op, l: l, r: r };
        // a<x<b
        if (sieh() && sieh().k === "op" && ops.indexOf(sieh().v) >= 0 && op !== "=") {
          const op2 = tk[p++].v, r2 = summe();
          return { t: "and", a: [erste, { t: "rel", op: op2, l: r, r: r2 }] };
        }
        return erste;
      }
      return l;
    }
    function summe() {
      const teile = [produkt()];
      while (ist("+") || ist("-")) {
        const minus = tk[p++].v === "-";
        const t = produkt();
        teile.push(minus ? NEG(t) : t);
      }
      return teile.length === 1 ? teile[0] : S(teile);
    }
    function beginntFaktor() {
      const t = sieh();
      if (!t) return false;
      if (t.k === "num") return true;
      if (t.k === "id") return t.v !== "and" && t.v !== "or";
      return t.k === "op" && (t.v === "(" || t.v === "[" || t.v === "{");
    }
    function produkt() {
      const teile = [vorzeichen()];
      for (;;) {
        if (ist("*")) { p++; teile.push(vorzeichen()); }
        else if (ist("/")) { p++; teile.push(W(vorzeichen(), N(-1))); }
        else if (beginntFaktor()) teile.push(potenz());
        else break;
      }
      return teile.length === 1 ? teile[0] : P(teile);
    }
    function vorzeichen() {
      if (ist("-")) { p++; const x = vorzeichen(); return x.t === "n" ? N(-x.v) : NEG(x); }
      if (ist("+")) { p++; return vorzeichen(); }
      return potenz();
    }
    function potenz() {
      const b = nachgestellt();
      if (ist("^")) { p++; return W(b, vorzeichen()); }
      return b;
    }
    function nachgestellt() {
      let x = atom();
      while (ist("!")) { p++; x = F("factorial", [x]); }
      return x;
    }
    function argumente(schluss) {
      const a = [];
      if (ist(schluss)) { p++; return a; }
      for (;;) {
        a.push(mitOp());
        if (ist(",")) { p++; continue; }
        nimm(schluss); return a;
      }
    }
    function atom() {
      const t = sieh();
      if (!t) throw Fehler("Syntaxfehler: Ausdruck endet zu früh");
      if (t.k === "num") { p++; return N(t.v); }
      if (t.k === "id") {
        p++;
        let name = t.v;
        if (name === "derivative") name = "d";
        if (ist("'") && env && env.funcs[name]) {
          let ord = 0; while (ist("'")) { p++; ord++; }
          nimm("(");
          const a = argumente(")");
          return { t: "ableitung", n: name, ord: ord, a: a };
        }
        if (ist("(") && (name === "sqrt" || name === "exp")) {
          p++;
          const a = argumente(")");
          if (a.length !== 1) throw Fehler((name === "sqrt" ? "√" : "exp") + " braucht genau ein Argument");
          return name === "sqrt" ? W(a[0], N(0.5)) : W(V("e"), a[0]);
        }
        if (ist("(") && istFunktion(name)) { p++; return F(name, argumente(")")); }
        return V(name);
      }
      if (t.v === "(") { p++; const e = mitOp(); nimm(")"); return e; }
      if (t.v === "{") { p++; return { t: "list", a: argumente("}") }; }
      if (t.v === "[") {
        p++;
        // [1,2,3], [1,2;3,4] oder [[1,2][3,4]]
        if (ist("[")) {
          const zeilen = [];
          while (ist("[")) { p++; zeilen.push(argumente("]")); if (ist(",")) p++; }
          nimm("]");
          return { t: "mat", z: zeilen };
        }
        const zeilen = [[]];
        if (ist("]")) throw Fehler("Leerer Vektor");
        for (;;) {
          zeilen[zeilen.length - 1].push(mitOp());
          if (ist(",")) { p++; continue; }
          if (ist(";")) { p++; zeilen.push([]); continue; }
          nimm("]"); break;
        }
        return { t: "mat", z: zeilen };
      }
      if (t.v === ")") throw Fehler("Syntaxfehler: „)“ ohne passende „(“");
      throw Fehler("Syntaxfehler bei „" + t.v + "“");
    }

    // Anweisungen: Define, :=, ->
    let anweisung = null;
    if (tk.length && tk[0].k === "id" && tk[0].v === "define") {
      p = 1;
      const kopf = definitionsKopf();
      if (!ist("=")) throw Fehler("Syntaxfehler: „=“ fehlt", "Schreibweise: Define f(x)=x^2");
      p++;
      anweisung = { t: "def", n: kopf.n, params: kopf.params, rumpf: null };
    } else {
      const zuw = tk.findIndex(function (t) { return t.k === "op" && t.v === ":="; });
      if (zuw > 0) {
        p = 0;
        const kopf = definitionsKopf();
        if (p !== zuw) throw Fehler("Syntaxfehler vor „:=“", "Links von := steht nur ein Name, z. B. a:=3 oder f(x):=x^2.");
        p++;
        anweisung = { t: "def", n: kopf.n, params: kopf.params, rumpf: null };
      }
    }
    function definitionsKopf() {
      const t = sieh();
      if (!t || t.k !== "id") throw Fehler("Syntaxfehler: Name fehlt", "Schreibweise: Define f(x)=x^2");
      p++;
      if (BEFEHLE[t.v] || ZAHLFN[t.v] || KONST.hasOwnProperty(t.v)) throw Fehler("„" + t.roh + "“ ist schon ein Befehl", "Nimm einen anderen Namen, z. B. f, g oder h.");
      let params = null;
      if (ist("(")) {
        p++; params = [];
        while (!ist(")")) {
          const q = sieh();
          if (!q || q.k !== "id") throw Fehler("Syntaxfehler in der Variablenliste");
          params.push(q.v); p++;
          if (ist(",")) p++;
        }
        p++;
      }
      return { n: t.v, params: params };
    }

    let e = mitOp();
    if (ist("->")) {
      p++;
      const t = sieh();
      if (!t || t.k !== "id") throw Fehler("Syntaxfehler: Name nach → fehlt");
      p++;
      anweisung = { t: "def", n: t.v, params: null, rumpf: e };
    }
    if (p < tk.length) {
      const rest = tk[p];
      if (rest.v === ")") throw Fehler("Syntaxfehler: eine „)“ zu viel");
      throw Fehler("Syntaxfehler bei „" + (rest.roh || rest.v) + "“");
    }
    if (anweisung) { if (!anweisung.rumpf) anweisung.rumpf = e; return anweisung; }
    return e;
  }

  // ---------- Zahlenfunktionen ----------
  let GRAD = false;
  const zuRad = function (x) { return GRAD ? x * Math.PI / 180 : x; };
  const vonRad = function (x) { return GRAD ? x * 180 / Math.PI : x; };

  function lgamma(x) {
    const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
    x -= 1;
    let a = c[0];
    const t = x + g + 0.5;
    for (let i = 1; i < g + 2; i++) a += c[i] / (x + i);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  function ganz(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  function fakultaet(n) {
    if (!ganz(n) || n < 0) throw Fehler("factorial braucht eine natürliche Zahl");
    n = Math.round(n);
    if (n > 170) return Infinity;
    let r = 1; for (let i = 2; i <= n; i++) r *= i; return r;
  }
  function nCr(n, k) {
    if (!ganz(n) || !ganz(k)) throw Fehler("nCr braucht ganze Zahlen", "nCr(n,k): n Elemente, k davon ausgewählt.");
    n = Math.round(n); k = Math.round(k);
    if (k < 0 || k > n) return 0;
    if (n <= 60) { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }
    return Math.round(Math.exp(lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1)));
  }
  function nPr(n, k) { return nCr(n, k) * fakultaet(k); }
  function pruefeBinom(n, p, name) {
    if (!ganz(n) || n < 0) throw Fehler(name + ": n muss eine natürliche Zahl sein", "Reihenfolge: " + name + "(n,p,…), zuerst die Anzahl der Versuche.");
    if (!(p >= 0 && p <= 1)) throw Fehler(name + ": p muss zwischen 0 und 1 liegen", "Kommazahlen mit Punkt schreiben: 0.3 statt 0,3.");
  }
  function binomPdf(n, p, k) {
    pruefeBinom(n, p, "binomPdf");
    if (!ganz(k)) return 0;
    n = Math.round(n); k = Math.round(k);
    if (k < 0 || k > n) return 0;
    if (p === 0) return k === 0 ? 1 : 0;
    if (p === 1) return k === n ? 1 : 0;
    return Math.exp(lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1) + k * Math.log(p) + (n - k) * Math.log(1 - p));
  }
  function binomCdf(n, p, a, b) {
    pruefeBinom(n, p, "binomCdf");
    if (b === undefined) { b = a; a = 0; }
    const lo = Math.max(0, Math.ceil(a - 1e-9)), hi = Math.min(Math.round(n), Math.floor(b + 1e-9));
    let s = 0;
    for (let k = lo; k <= hi; k++) s += binomPdf(n, p, k);
    return Math.min(1, s);
  }
  function invBinom(w, n, p) {
    pruefeBinom(n, p, "invBinom");
    if (!(w >= 0 && w <= 1)) throw Fehler("invBinom: Wahrscheinlichkeit zwischen 0 und 1", "Reihenfolge: invBinom(Wahrscheinlichkeit,n,p).");
    let s = 0;
    for (let k = 0; k <= n; k++) { s += binomPdf(n, p, k); if (s >= w - 1e-12) return k; }
    return Math.round(n);
  }
  function erf(x) {
    const ax = Math.abs(x);
    if (ax < 3) {
      let summe = 0, term = x, n = 0;
      do { summe += term / (2 * n + 1); n++; term = -term * x * x / n; } while (Math.abs(term) > 1e-17 * Math.abs(summe) && n < 200);
      return 2 / Math.sqrt(Math.PI) * summe;
    }
    // erfc als Kettenbruch (Lentz)
    let f = ax, C = ax, D = 0;
    for (let i = 1; i < 200; i++) {
      const an = i / 2;
      D = ax + an * D; D = D === 0 ? 1e-300 : 1 / D;
      C = ax + an / C; if (C === 0) C = 1e-300;
      const delta = C * D; f *= delta;
      if (Math.abs(delta - 1) < 1e-16) break;
    }
    const erfc = Math.exp(-ax * ax) / Math.sqrt(Math.PI) / f;
    return x > 0 ? 1 - erfc : erfc - 1;
  }
  function Phi(z) { return z === Infinity ? 1 : z === -Infinity ? 0 : 0.5 * (1 + erf(z / Math.SQRT2)); }
  function pruefeSigma(s) { if (!(s > 0)) throw Fehler("σ muss größer als 0 sein", "Reihenfolge: normCdf(untere,obere,μ,σ)."); }
  function normPdf(x, m, s) { m = m == null ? 0 : m; s = s == null ? 1 : s; pruefeSigma(s); return Math.exp(-0.5 * Math.pow((x - m) / s, 2)) / (s * Math.sqrt(2 * Math.PI)); }
  function normCdf(a, b, m, s) { m = m == null ? 0 : m; s = s == null ? 1 : s; pruefeSigma(s); return Phi((b - m) / s) - Phi((a - m) / s); }
  function invNorm(w, m, s) {
    m = m == null ? 0 : m; s = s == null ? 1 : s; pruefeSigma(s);
    if (!(w > 0 && w < 1)) throw Fehler("invNorm: Fläche zwischen 0 und 1", "invNorm(Fläche links,μ,σ).");
    // Acklam, danach zwei Newton-Schritte
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
    const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
    const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    let z;
    if (w < 0.02425) { const q = Math.sqrt(-2 * Math.log(w)); z = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    else if (w > 1 - 0.02425) { const q = Math.sqrt(-2 * Math.log(1 - w)); z = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    else { const q = w - 0.5, r = q * q; z = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
    for (let i = 0; i < 2; i++) z -= (Phi(z) - w) / normPdf(z, 0, 1);
    return m + s * z;
  }
  function runden(x, st) { const f = Math.pow(10, st == null ? 0 : Math.round(st)); return Math.round(x * f) / f; }

  // name: [minArgs, maxArgs, fn]
  const ZAHLFN = {
    sin: [1, 1, function (x) { return Math.sin(zuRad(x)); }],
    cos: [1, 1, function (x) { return Math.cos(zuRad(x)); }],
    tan: [1, 1, function (x) { return Math.tan(zuRad(x)); }],
    arcsin: [1, 1, function (x) { return vonRad(Math.asin(x)); }],
    arccos: [1, 1, function (x) { return vonRad(Math.acos(x)); }],
    arctan: [1, 1, function (x) { return vonRad(Math.atan(x)); }],
    ln: [1, 1, Math.log],
    log: [1, 2, function (x, b) { return b == null ? Math.log10(x) : Math.log(x) / Math.log(b); }],
    abs: [1, 1, Math.abs],
    sign: [1, 1, Math.sign],
    floor: [1, 1, Math.floor],
    ceiling: [1, 1, Math.ceil],
    int: [1, 1, Math.floor],
    round: [1, 2, runden],
    mod: [2, 2, function (a, b) { return a - b * Math.floor(a / b); }],
    factorial: [1, 1, fakultaet],
    ncr: [2, 2, nCr],
    npr: [2, 2, nPr],
    binompdf: [3, 3, binomPdf],
    binomcdf: [3, 4, binomCdf],
    invbinom: [3, 3, invBinom],
    normpdf: [1, 3, normPdf],
    normcdf: [2, 4, normCdf],
    invnorm: [1, 3, invNorm],
    max: [2, 9, Math.max],
    min: [2, 9, Math.min]
  };
  const ANZEIGENAME = {
    arcsin: "sin⁻¹", arccos: "cos⁻¹", arctan: "tan⁻¹", ncr: "nCr", npr: "nPr", binompdf: "binomPdf", binomcdf: "binomCdf",
    invbinom: "invBinom", normpdf: "normPdf", normcdf: "normCdf", invnorm: "invNorm", nsolve: "nSolve", fmax: "fMax", fmin: "fMin",
    tangentline: "tangentLine", normalline: "normalLine", dotp: "dotP", crossp: "crossP", unitv: "unitV", nint: "nInt", integral: "∫"
  };

  // ---------- Hilfen auf dem Baum ----------
  function istZahl(x) { return x.t === "n"; }
  function istKonst(x) { return x.t === "v" && KONST.hasOwnProperty(x.n); }
  function frei(x, menge) {
    menge = menge || {};
    (function lauf(y) {
      if (!y) return;
      if (y.t === "v") { if (!KONST.hasOwnProperty(y.n)) menge[y.n] = true; return; }
      if (y.t === "n") return;
      if (y.a) y.a.forEach(lauf);
      if (y.t === "^") { lauf(y.b); lauf(y.e); }
      if (y.t === "rel") { lauf(y.l); lauf(y.r); }
      if (y.t === "mat") y.z.forEach(function (z) { z.forEach(lauf); });
      if (y.t === "with") { lauf(y.e); lauf(y.c); }
    })(x);
    return menge;
  }
  function enthaelt(x, v) { return !!frei(x)[v]; }
  function ersetze(x, v, durch) {
    if (x.t === "v") return x.n === v ? durch : x;
    if (x.t === "n") return x;
    if (x.t === "^") return W(ersetze(x.b, v, durch), ersetze(x.e, v, durch));
    if (x.t === "rel") return { t: "rel", op: x.op, l: ersetze(x.l, v, durch), r: ersetze(x.r, v, durch) };
    if (x.t === "mat") return { t: "mat", z: x.z.map(function (z) { return z.map(function (y) { return ersetze(y, v, durch); }); }) };
    if (x.a) {
      // Befehle, die v selbst binden, nicht anfassen
      if (x.t === "f" && BINDEND[x.n] && x.a[1] && x.a[1].t === "v" && x.a[1].n === v) return x;
      return Object.assign({}, x, { a: x.a.map(function (y) { return ersetze(y, v, durch); }) });
    }
    if (x.t === "with") return { t: "with", e: ersetze(x.e, v, durch), c: ersetze(x.c, v, durch) };
    return x;
  }

  // Zahlwert eines konstanten Baums oder NaN
  function zahlwert(x) {
    if (x.t === "n") return x.v;
    if (x.t === "v") return KONST.hasOwnProperty(x.n) ? KONST[x.n] : NaN;
    try { return kompiliere(x, null)(0); } catch (e) { return NaN; }
  }

  // ---------- Vereinfachen ----------
  function schluessel(x) {
    switch (x.t) {
      case "n": return "#" + x.v;
      case "v": return x.n;
      case "+": return "S(" + x.a.map(schluessel).join(",") + ")";
      case "*": return "P(" + x.a.map(schluessel).join(",") + ")";
      case "^": return "W(" + schluessel(x.b) + "," + schluessel(x.e) + ")";
      case "f": return x.n + "(" + x.a.map(schluessel).join(",") + ")";
      case "mat": return "[" + x.z.map(function (z) { return z.map(schluessel).join(","); }).join(";") + "]";
      case "list": return "{" + x.a.map(schluessel).join(",") + "}";
      default: return x.t + JSON.stringify(x);
    }
  }
  function grad(x, v) {
    if (!v) return 0;
    if (x.t === "v") return x.n === v ? 1 : 0;
    if (x.t === "^" && x.b.t === "v" && x.b.n === v && istZahl(x.e)) return x.e.v;
    if (x.t === "*") return x.a.reduce(function (s, y) { return s + grad(y, v); }, 0);
    if (x.t === "n") return 0;
    return enthaelt(x, v) ? 0.5 : 0;
  }
  function rang(x) {
    if (x.t === "n") return 0;
    if (x.t === "v") return istKonst(x) ? (x.n === "e" ? 6 : 1) : 2;
    if (x.t === "+") return 3;
    if (x.t === "^") return x.b.t === "v" && x.b.n === "e" ? 6 : rang(x.b) === 1 ? 1 : 4;
    if (x.t === "f") return 5;
    return 7;
  }
  function koeffizient(x) {
    if (x.t === "n") return { c: x.v, r: null };
    if (x.t === "*" && istZahl(x.a[0])) {
      const rest = x.a.slice(1);
      return { c: x.a[0].v, r: rest.length === 1 ? rest[0] : P(rest) };
    }
    return { c: 1, r: x };
  }
  function istMat(x) { return x.t === "mat"; }
  function matMap(m, fn) { return { t: "mat", z: m.z.map(function (z) { return z.map(fn); }) }; }

  function vereinfache(x, hv) {
    switch (x.t) {
      case "n": case "v": return x;
      case "list": return { t: "list", a: x.a.map(function (y) { return vereinfache(y, hv); }) };
      case "mat": return matMap(x, function (y) { return vereinfache(y, hv); });
      case "rel": return { t: "rel", op: x.op, l: vereinfache(x.l, hv), r: vereinfache(x.r, hv) };
      case "and": case "or": return { t: x.t, a: x.a.map(function (y) { return vereinfache(y, hv); }) };
      case "+": return summeVereinfachen(x.a.map(function (y) { return vereinfache(y, hv); }), hv);
      case "*": return produktVereinfachen(x.a.map(function (y) { return vereinfache(y, hv); }), hv);
      case "^": return potenzVereinfachen(vereinfache(x.b, hv), vereinfache(x.e, hv), hv);
      case "f": return funktionVereinfachen(x.n, x.a.map(function (y) { return vereinfache(y, hv); }), hv);
      default: return x;
    }
  }

  function summeVereinfachen(teile, hv) {
    let flach = [];
    teile.forEach(function (t) { if (t.t === "+") flach = flach.concat(t.a); else flach.push(t); });
    // Vektoren addieren
    const mats = flach.filter(istMat);
    if (mats.length) {
      if (mats.length !== flach.length) throw Fehler("Vektor und Zahl kann man nicht addieren");
      const z0 = mats[0].z;
      mats.forEach(function (m) { if (m.z.length !== z0.length || m.z[0].length !== z0[0].length) throw Fehler("Dimensionen passen nicht zusammen", "Beide Vektoren brauchen gleich viele Koordinaten."); });
      return vereinfache({ t: "mat", z: z0.map(function (z, i) { return z.map(function (_, j) { return S(mats.map(function (m) { return m.z[i][j]; })); }); }) }, hv);
    }
    let zahl = 0;
    const gruppen = [], idx = {};
    flach.forEach(function (t) {
      if (t.t === "n") { zahl += t.v; return; }
      const k = koeffizient(t), key = schluessel(k.r);
      if (idx.hasOwnProperty(key)) gruppen[idx[key]].c += k.c;
      else { idx[key] = gruppen.length; gruppen.push({ c: k.c, r: k.r }); }
    });
    let aus = [];
    gruppen.forEach(function (g) {
      if (Math.abs(g.c) < 1e-14) return;
      aus.push(g.c === 1 ? g.r : produktVereinfachen([N(g.c), g.r], hv));
    });
    aus = aus.map(function (y, i) { return { y: y, i: i, g: grad(y, hv) }; }).sort(function (a, b) { return b.g - a.g || a.i - b.i; }).map(function (o) { return o.y; });
    if (Math.abs(zahl) > 1e-15 || !aus.length) aus.push(N(rund(zahl)));
    return aus.length === 1 ? aus[0] : S(aus);
  }
  function rund(v) {
    // Rundungsrauschen wie 0.30000000000000004 glätten
    if (!isFinite(v)) return v;
    const r = parseFloat(v.toPrecision(14));
    return Math.abs(r) < 1e-14 ? 0 : r;
  }

  function produktVereinfachen(teile, hv) {
    let flach = [];
    teile.forEach(function (t) { if (t.t === "*") flach = flach.concat(t.a); else flach.push(t); });
    let zahl = 1;
    const mats = [];
    const basen = [], idx = {};
    flach.forEach(function (t) {
      if (t.t === "n") { zahl *= t.v; return; }
      if (istMat(t)) { mats.push(t); return; }
      let b = t, e = N(1);
      if (t.t === "^") { b = t.b; e = t.e; }
      const key = schluessel(b);
      if (idx.hasOwnProperty(key)) basen[idx[key]].e.push(e);
      else { idx[key] = basen.length; basen.push({ b: b, e: [e] }); }
    });
    if (zahl === 0 && !mats.length) return N(0);
    let aus = [];
    basen.forEach(function (g) {
      const e = g.e.length === 1 ? g.e[0] : summeVereinfachen(g.e, hv);
      const w = potenzVereinfachen(g.b, e, hv);
      if (w.t === "n") zahl *= w.v;
      else if (w.t === "*") w.a.forEach(function (y) { if (y.t === "n") zahl *= y.v; else aus.push(y); });
      else aus.push(w);
    });
    zahl = rund(zahl);
    if (mats.length) {
      if (mats.length > 1) throw Fehler("Vektoren nicht mit * multiplizieren", "Skalarprodukt: dotP(u,v), Kreuzprodukt: crossP(u,v).");
      const faktor = aus.length ? P([N(zahl)].concat(aus)) : N(zahl);
      return vereinfache(matMap(mats[0], function (y) { return P([faktor, y]); }), hv);
    }
    if (zahl === 0) return N(0);
    // Zahl mal Summe ausmultiplizieren: -1*(2-x) = x-2
    if (aus.length === 1 && aus[0].t === "+" && zahl !== 1) {
      return summeVereinfachen(aus[0].a.map(function (y) { return produktVereinfachen([N(zahl), y], hv); }), hv);
    }
    aus = aus.map(function (y, i) { return { y: y, i: i }; }).sort(function (a, b) {
      return rang(a.y) - rang(b.y) || (schluessel(a.y) < schluessel(b.y) ? -1 : schluessel(a.y) > schluessel(b.y) ? 1 : 0);
    }).map(function (o) { return o.y; });
    if (zahl !== 1 || !aus.length) aus.unshift(N(zahl));
    return aus.length === 1 ? aus[0] : P(aus);
  }

  function potenzVereinfachen(b, e, hv) {
    if (e.t === "n") {
      if (e.v === 0) return N(1);
      if (e.v === 1) return b;
    }
    if (b.t === "n") {
      if (b.v === 1) return N(1);
      if (b.v === 0 && e.t === "n" && e.v > 0) return N(0);
      if (e.t === "n") {
        let w = Math.pow(b.v, e.v);
        if (isNaN(w) && b.v < 0) {
          // ungerade Wurzel aus negativer Zahl
          const kehr = 1 / e.v;
          if (ganz(kehr) && Math.round(kehr) % 2 !== 0) w = -Math.pow(-b.v, e.v);
          else throw Fehler("Nicht reell: Wurzel aus negativer Zahl");
        }
        if (!isFinite(w) && b.v === 0) throw Fehler("Division durch 0");
        return N(rund(w));
      }
    }
    if (istKonst(b) && e.t === "n" && b.n !== "e") return N(rund(Math.pow(KONST[b.n], e.v)));
    if (b.t === "v" && b.n === "e" && e.t === "n") return N(rund(Math.exp(e.v)));
    // e^(ln(u)) = u
    if (b.t === "v" && b.n === "e" && e.t === "f" && e.n === "ln") return e.a[0];
    if (b.t === "^" && e.t === "n" && (ganz(e.v) || b.e.t === "n" && ganz(b.e.v) && b.e.v % 2 !== 0)) return potenzVereinfachen(b.b, produktVereinfachen([b.e, e], hv), hv);
    if (b.t === "*" && e.t === "n" && ganz(e.v)) return produktVereinfachen(b.a.map(function (y) { return potenzVereinfachen(y, e, hv); }), hv);
    // kleine ganze Potenzen von Summen aus Zahlen/Variablen nicht ausmultiplizieren (lesbarer), außer für Polynome später
    return W(b, e);
  }

  function funktionVereinfachen(name, a, hv) {
    const z = ZAHLFN[name];
    if (z && a.every(function (y) { return !istMat(y) && y.t !== "list" && !Object.keys(frei(y)).length; })) {
      if (a.length < z[0] || a.length > z[1]) throw argumentFehler(name, a.length);
      const w = z[2].apply(null, a.map(zahlwert));
      if (typeof w === "number" && isNaN(w)) throw Fehler("Nicht reell: " + (ANZEIGENAME[name] || name) + " ist hier nicht definiert", name === "ln" || name === "log" ? "Der Logarithmus braucht eine positive Zahl." : "");
      return N(rund(w));
    }
    if (z && a.some(istMat)) {
      if (name === "abs" && a.length === 1) return funktionVereinfachen("norm", a, hv);
      throw Fehler((ANZEIGENAME[name] || name) + " geht nicht mit Vektoren");
    }
    if (name === "ln" && a.length === 1) {
      const u = a[0];
      if (u.t === "v" && u.n === "e") return N(1);
      if (u.t === "^" && u.b.t === "v" && u.b.n === "e") return u.e;
    }
    if (name === "norm" && a.length === 1 && istMat(a[0])) {
      return vereinfache(W(S(a[0].z.reduce(function (s, z) { return s.concat(z); }, []).map(function (y) { return W(y, N(2)); })), N(0.5)), hv);
    }
    return F(name, a);
  }

  // ---------- Polynome ----------
  function polyMul(p, q) {
    const r = new Array(p.length + q.length - 1).fill(0);
    for (let i = 0; i < p.length; i++) for (let j = 0; j < q.length; j++) r[i + j] += p[i] * q[j];
    return r;
  }
  function polyAdd(p, q) {
    const r = new Array(Math.max(p.length, q.length)).fill(0);
    p.forEach(function (c, i) { r[i] += c; }); q.forEach(function (c, i) { r[i] += c; });
    return r;
  }
  function polyKuerzen(p) { while (p.length > 1 && Math.abs(p[p.length - 1]) < 1e-13) p.pop(); return p; }
  // Koeffizienten [a0, a1, …] mit Zahlen, sonst null
  function alsPolynom(x, v) {
    switch (x.t) {
      case "n": return [x.v];
      case "v": return x.n === v ? [0, 1] : istKonst(x) && x.n !== "inf" ? [KONST[x.n]] : null;
      case "+": {
        let r = [0];
        for (let i = 0; i < x.a.length; i++) { const q = alsPolynom(x.a[i], v); if (!q) return null; r = polyAdd(r, q); }
        return polyKuerzen(r);
      }
      case "*": {
        let r = [1];
        for (let i = 0; i < x.a.length; i++) { const q = alsPolynom(x.a[i], v); if (!q) return null; r = polyMul(r, q); }
        return polyKuerzen(r);
      }
      case "^": {
        if (!enthaelt(x, v)) { const w = zahlwert(x); return isFinite(w) ? [w] : null; }
        if (x.e.t !== "n" || !ganz(x.e.v) || x.e.v < 0 || x.e.v > 40) return null;
        const b = alsPolynom(x.b, v); if (!b) return null;
        let r = [1]; for (let i = 0; i < x.e.v; i++) r = polyMul(r, b);
        return polyKuerzen(r);
      }
      default: {
        if (enthaelt(x, v)) return null;
        const w = zahlwert(x); return isFinite(w) ? [w] : null;
      }
    }
  }
  function polynomBaum(p, v) {
    const teile = [];
    for (let i = p.length - 1; i >= 0; i--) {
      const c = rund(p[i]);
      if (Math.abs(c) < 1e-13) continue;
      const pot = i === 0 ? null : i === 1 ? V(v) : W(V(v), N(i));
      teile.push(!pot ? N(c) : c === 1 ? pot : P([N(c), pot]));
    }
    if (!teile.length) return N(0);
    return teile.length === 1 ? teile[0] : S(teile);
  }

  // Für die Anzeige: Polynome ausmultipliziert, gemeinsame e-Faktoren ausklammern
  function huebsch(x, hv) {
    if (x.t === "list") return { t: "list", a: x.a.map(function (y) { return huebsch(y, hv); }) };
    if (x.t === "mat") return matMap(x, function (y) { return huebsch(y, hv); });
    if (x.t === "rel") return { t: "rel", op: x.op, l: huebsch(x.l, hv), r: huebsch(x.r, hv) };
    if (x.t === "and" || x.t === "or") return { t: x.t, a: x.a.map(function (y) { return huebsch(y, hv); }) };
    const fv = Object.keys(frei(x));
    if (x.t === "*" && fv.length === 1) {
      // Polynomfaktor mit negativem Leitkoeffizienten: Minus nach vorne, wie -(x-3)*e^x
      let c = 1;
      const fs = x.a.map(function (f) {
        if (f.t === "n") { c *= f.v; return null; }
        const p = f.t === "+" ? alsPolynom(f, fv[0]) : null;
        if (p && p.length > 1) {
          if (p[p.length - 1] < 0) { c = -c; return polynomBaum(p.map(function (k) { return -k; }), fv[0]); }
          return polynomBaum(p, fv[0]);
        }
        return f;
      }).filter(Boolean);
      return c === 1 ? (fs.length === 1 ? fs[0] : P(fs)) : P([N(c)].concat(fs));
    }
    if (fv.length === 1) {
      const p = alsPolynom(x, fv[0]);
      if (p && p.length <= 13) return polynomBaum(p, fv[0]);
    }
    if (x.t === "+" && fv.length === 1) {
      // gemeinsamen Faktor e^(…) ausklammern
      const v = fv[0];
      const exp = function (t) {
        const fs = t.t === "*" ? t.a : [t];
        return fs.find(function (f) { return f.t === "^" && f.b.t === "v" && f.b.n === "e"; });
      };
      const e0 = exp(x.a[0]);
      if (e0 && x.a.every(function (t) { const e = exp(t); return e && schluessel(e) === schluessel(e0); })) {
        const rest = S(x.a.map(function (t) { return produktVereinfachen([t, W(e0.b, NEG(e0.e))], v); }));
        const innen = vereinfache(rest, v);
        const p = alsPolynom(innen, v);
        if (p) {
          const pb = polynomBaum(p, v);
          // führendes Minus nach vorne holen: -(x-1)*e^x wie im Rechner
          if (p[p.length - 1] < 0 && p.length > 1) return P([N(-1), polynomBaum(p.map(function (c) { return -c; }), v), e0]);
          return pb.t === "n" ? produktVereinfachen([pb, e0], v) : P([pb, e0]);
        }
      }
    }
    return x;
  }

  // ---------- Ausgeben ----------
  let DEZIMAL = false;
  function bruch(x) {
    if (!isFinite(x) || Math.abs(x) > 1e12) return null;
    if (ganz(x) && Math.abs(x - Math.round(x)) < 1e-10 * Math.max(1, Math.abs(x))) return [Math.round(x), 1];
    // Kettenbruch
    let h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = x;
    for (let i = 0; i < 20; i++) {
      const a = Math.floor(b);
      const h2 = a * h1 + h0, k2 = a * k1 + k0;
      if (k2 > 1000 || Math.abs(h2) > 1e9) break;
      if (Math.abs(x - h2 / k2) < 1e-13 * Math.max(1, Math.abs(x))) return [h2, k2];
      h0 = h1; h1 = h2; k0 = k1; k1 = k2;
      const rest = b - a; if (rest < 1e-15) break;
      b = 1 / rest;
    }
    return null;
  }
  // Zahl wie im Dezimalmodus: 6 gültige Stellen
  function dezimal(x) {
    if (x === Infinity) return "∞";
    if (x === -Infinity) return "-∞";
    if (isNaN(x)) return "undef";
    if (Math.abs(x) < 1e-13) return "0.";
    let s = String(parseFloat(x.toPrecision(6)));
    if (/e/.test(s)) s = s.replace(/e\+?/, "E");
    else if (!/\./.test(s)) s += ".";
    return s;
  }
  function zahlText(x) {
    if (DEZIMAL) return dezimal(x);
    if (x === Infinity) return "∞";
    if (x === -Infinity) return "-∞";
    const b = bruch(x);
    if (b) return b[1] === 1 ? String(b[0]) : b[0] + "/" + b[1];
    return dezimal(x);
  }
  const VORRANG = { "+": 1, "*": 2, "^": 4 };
  function negativ(x) {
    if (x.t === "n") return x.v < 0;
    if (x.t === "*" && x.a[0].t === "n") return x.a[0].v < 0;
    return false;
  }
  function negiert(x) {
    if (x.t === "n") return N(-x.v);
    if (x.t === "*" && x.a[0].t === "n") {
      const c = -x.a[0].v, rest = x.a.slice(1);
      if (c === 1) return rest.length === 1 ? rest[0] : P(rest);
      return P([N(c)].concat(rest));
    }
    return NEG(x);
  }
  function text(x, vor) {
    vor = vor || 0;
    switch (x.t) {
      case "n": {
        const s = zahlText(x.v);
        return (vor >= 2 && (x.v < 0 || /\//.test(s))) || (vor >= 4 && /E/.test(s)) ? "(" + s + ")" : s;
      }
      case "v": return x.n === "pi" ? "π" : x.n === "inf" ? "∞" : x.n;
      case "+": {
        let s = text(x.a[0], 1);
        for (let i = 1; i < x.a.length; i++) {
          const t = x.a[i];
          s += negativ(t) ? "-" + text(negiert(t), 1) : "+" + text(t, 1);
        }
        return vor > 1 ? "(" + s + ")" : s;
      }
      case "*": return produktText(x.a, vor);
      case "^": {
        if (x.e.t === "n" && x.e.v < 0) return produktText([x], vor);
        if (x.e.t === "n" && x.e.v === 0.5) return "√(" + text(x.b) + ")";
        const b = text(x.b, 4);
        const eAtom = (x.e.t === "n" && x.e.v >= 0 && ganz(x.e.v)) || x.e.t === "v";
        const s = b + "^" + (eAtom ? text(x.e, 4) : "(" + text(x.e) + ")");
        return vor >= 4 ? "(" + s + ")" : s;
      }
      case "f": return (ANZEIGENAME[x.n] || x.n) + "(" + x.a.map(function (y) { return text(y); }).join(",") + ")";
      case "list": return "{" + x.a.map(function (y) { return text(y); }).join(",") + "}";
      case "mat":
        if (x.z.length === 1) return "[" + x.z[0].map(function (y) { return text(y); }).join(",") + "]";
        return "[" + x.z.map(function (z) { return "[" + z.map(function (y) { return text(y); }).join(",") + "]"; }).join("") + "]";
      case "rel": return text(x.l) + ({ "<=": "≤", ">=": "≥", "/=": "≠" }[x.op] || x.op) + text(x.r);
      case "and": case "or": return x.a.map(function (y) { return text(y); }).join(" " + x.t + " ");
      case "fertig": return "Fertig";
      case "wort": return x.s;
      default: return "?";
    }
  }
  function produktText(fs, vor) {
    let c = 1;
    const oben = [], unten = [];
    fs.forEach(function (f) {
      if (f.t === "n") c *= f.v;
      else if (f.t === "^" && f.e.t === "n" && f.e.v < 0) unten.push(f.e.v === -1 ? f.b : W(f.b, N(-f.e.v)));
      else oben.push(f);
    });
    const minus = c < 0; c = Math.abs(c);
    const br = DEZIMAL ? null : bruch(c);
    if (br) { if (br[0] !== 1 || !oben.length) oben.unshift(N(br[0])); if (br[1] !== 1) unten.unshift(N(br[1])); }
    else if (c !== 1 || !oben.length) oben.unshift(N(c));
    let s = oben.map(function (f) { return text(f, 2); }).join("*");
    if (unten.length) {
      const u = unten.map(function (f) { return text(f, 2); }).join("*");
      s += "/" + (unten.length > 1 ? "(" + u + ")" : text(unten[0], 3));
    }
    if (minus) s = "-" + s;
    return (vor >= 2 && (minus || unten.length)) || vor >= 4 ? "(" + s + ")" : s;
  }

  // ---------- In JavaScript-Funktion übersetzen (für Plot, Nullstellen, Integrale) ----------
  function kompiliere(x, v) {
    switch (x.t) {
      case "n": { const c = x.v; return function () { return c; }; }
      case "v":
        if (x.n === v) return function (t) { return t; };
        if (KONST.hasOwnProperty(x.n)) { const c = KONST[x.n]; return function () { return c; }; }
        throw Fehler("Variable " + x.n + " hat keinen Wert", "Setze einen Wert mit " + x.n + ":=… oder mit |" + x.n + "=… ein.");
      case "+": {
        const fs = x.a.map(function (y) { return kompiliere(y, v); });
        return function (t) { let s = 0; for (let i = 0; i < fs.length; i++) s += fs[i](t); return s; };
      }
      case "*": {
        const fs = x.a.map(function (y) { return kompiliere(y, v); });
        return function (t) { let s = 1; for (let i = 0; i < fs.length; i++) s *= fs[i](t); return s; };
      }
      case "^": {
        const b = kompiliere(x.b, v), e = kompiliere(x.e, v);
        if (x.b.t === "v" && x.b.n === "e") return function (t) { return Math.exp(e(t)); };
        const ungeradeWurzel = x.e.t === "n" && ganz(1 / x.e.v) && Math.round(1 / x.e.v) % 2 !== 0;
        return function (t) {
          const bb = b(t), ee = e(t);
          if (bb < 0 && ungeradeWurzel) return -Math.pow(-bb, ee);
          return Math.pow(bb, ee);
        };
      }
      case "f": {
        const z = ZAHLFN[x.n];
        if (!z) throw Fehler("„" + (ANZEIGENAME[x.n] || x.n) + "“ geht hier nicht", "Diesen Befehl einzeln ausrechnen, nicht innerhalb einer Funktion.");
        if (x.a.length < z[0] || x.a.length > z[1]) throw argumentFehler(x.n, x.a.length);
        const fs = x.a.map(function (y) { return kompiliere(y, v); });
        const fn = z[2];
        if (fs.length === 1) { const f0 = fs[0]; return function (t) { return fn(f0(t)); }; }
        return function (t) { return fn.apply(null, fs.map(function (f) { return f(t); })); };
      }
      default: throw Fehler("Das geht hier nicht als Funktionsterm");
    }
  }

  // ---------- Ableiten ----------
  function ableiten(x, v) {
    if (!enthaelt(x, v)) return N(0);
    switch (x.t) {
      case "v": return N(x.n === v ? 1 : 0);
      case "+": return S(x.a.map(function (y) { return ableiten(y, v); }));
      case "*": return S(x.a.map(function (y, i) {
        return P(x.a.map(function (z, j) { return i === j ? ableiten(z, v) : z; }));
      }));
      case "^": {
        const b = x.b, e = x.e;
        if (!enthaelt(e, v)) return P([e, W(b, S([e, N(-1)])), ableiten(b, v)]);
        if (!enthaelt(b, v)) return P([x, F("ln", [b]), ableiten(e, v)]);
        return P([x, S([P([ableiten(e, v), F("ln", [b])]), P([e, ableiten(b, v), W(b, N(-1))])])]);
      }
      case "f": {
        const u = x.a[0], du = ableiten(u, v), k = GRAD ? Math.PI / 180 : 1;
        const kette = function (aussen) { return P([aussen, du]); };
        switch (x.n) {
          case "sin": return kette(P([N(k), F("cos", [u])]));
          case "cos": return kette(P([N(-k), F("sin", [u])]));
          case "tan": return kette(P([N(k), W(F("cos", [u]), N(-2))]));
          case "ln": return kette(W(u, N(-1)));
          case "log": return x.a.length === 1 ? kette(W(P([u, F("ln", [N(10)])]), N(-1))) : ableiten(P([F("ln", [u]), W(F("ln", [x.a[1]]), N(-1))]), v);
          case "abs": return kette(F("sign", [u]));
          case "arcsin": return kette(P([N(1 / k), W(S([N(1), NEG(W(u, N(2)))]), N(-0.5))]));
          case "arccos": return kette(P([N(-1 / k), W(S([N(1), NEG(W(u, N(2)))]), N(-0.5))]));
          case "arctan": return kette(P([N(1 / k), W(S([N(1), W(u, N(2))]), N(-1))]));
          case "sign": case "floor": case "ceiling": case "int": return N(0);
          default: throw Fehler("Ableitung von " + (ANZEIGENAME[x.n] || x.n) + " geht nicht symbolisch", "Für eine Stelle numerisch: nDeriv oder d(…)|x=Stelle mit einfacherem Term.");
        }
      }
      case "mat": return matMap(x, function (y) { return ableiten(y, v); });
      default: throw Fehler("Kann diesen Ausdruck nicht ableiten");
    }
  }

  // ---------- Stammfunktion (die Abi-Fälle) ----------
  function linear(u, v) {
    const p = alsPolynom(u, v);
    return p && p.length === 2 && p[1] !== 0 ? { a: p[1], b: p[0] } : null;
  }
  function stamm(x, v) {
    if (!enthaelt(x, v)) return P([x, V(v)]);
    const vv = vereinfache(x, v);
    // Polynom
    const p = alsPolynom(vv, v);
    if (p) return polynomBaum([0].concat(p.map(function (c, i) { return c / (i + 1); })), v);
    if (vv.t === "+") {
      const teile = vv.a.map(function (t) { return stamm(t, v); });
      return teile.some(function (t) { return t === null; }) ? null : S(teile);
    }
    // konstanter Faktor
    if (vv.t === "*") {
      const konst = vv.a.filter(function (f) { return !enthaelt(f, v); });
      const rest = vv.a.filter(function (f) { return enthaelt(f, v); });
      if (konst.length) { const s = stamm(rest.length === 1 ? rest[0] : P(rest), v); return s ? P(konst.concat([s])) : null; }
      // Polynom * e^(ax+b): Q mit Q' + aQ = P
      const ef = rest.find(function (f) { return f.t === "^" && f.b.t === "v" && f.b.n === "e"; });
      if (ef) {
        const lin = linear(ef.e, v);
        const poly = alsPolynom(rest.length === 2 ? rest[rest.indexOf(ef) === 0 ? 1 : 0] : P(rest.filter(function (f) { return f !== ef; })), v);
        if (lin && poly) {
          // Q = P/a - P'/a^2 + P''/a^3 - …
          let q = [0], abl = poly.slice(), vz = 1, pot = lin.a;
          while (abl.length && abl.some(function (c) { return c !== 0; })) {
            q = polyAdd(q, abl.map(function (c) { return vz * c / pot; }));
            abl = abl.slice(1).map(function (c, i) { return c * (i + 1); });
            vz = -vz; pot *= lin.a;
          }
          return P([polynomBaum(polyKuerzen(q), v), ef]);
        }
      }
      // Kehrwert linear: 1/(ax+b)
      return null;
    }
    if (vv.t === "^") {
      const lin = linear(vv.b, v);
      if (vv.b.t === "v" && vv.b.n === "e") {
        const l = linear(vv.e, v);
        if (l) return P([N(1 / l.a), vv]);
        return null;
      }
      if (!enthaelt(vv.b, v)) {
        const l = linear(vv.e, v);
        if (l) return P([W(P([N(l.a), F("ln", [vv.b])]), N(-1)), vv]);
        return null;
      }
      if (lin && !enthaelt(vv.e, v)) {
        const n = zahlwert(vv.e);
        if (Math.abs(n + 1) < 1e-14) return P([N(1 / lin.a), F("ln", [F("abs", [vv.b])])]);
        return P([N(1 / (lin.a * (n + 1))), W(vv.b, N(n + 1))]);
      }
      return null;
    }
    if (vv.t === "f") {
      const l = linear(vv.a[0], v);
      if (!l) return null;
      const k = GRAD ? 180 / Math.PI : 1;
      if (vv.n === "sin") return P([N(-k / l.a), F("cos", [vv.a[0]])]);
      if (vv.n === "cos") return P([N(k / l.a), F("sin", [vv.a[0]])]);
      if (vv.n === "ln") return S([P([N(1 / l.a), vv.a[0], vv]), NEG(V(v))]);
      return null;
    }
    return null;
  }

  // ---------- Numerik ----------
  const XGK = [0.991455371120812639206854697526329, 0.949107912342758524526189684047851, 0.864864423359769072789712788640926, 0.741531185599394439863864773280788, 0.586087235467691130294144845693013, 0.405845151377397166906606412076961, 0.207784955007898467600689403773245, 0];
  const WGK = [0.022935322010529224963732008058970, 0.063092092629978553290700663189204, 0.104790010322250183839876322541518, 0.140653259715525918745189590510238, 0.169004726639267902826583426598550, 0.190350578064785409913256402421014, 0.204432940075298892414161999234649, 0.209482141084727828012999174891714];
  const WG = [0.129484966168869693270611432679082, 0.279705391489276667901467771423780, 0.381830050505118944950369775488975, 0.417959183673469387755102040816327];
  function gk15(f, a, b) {
    const m = (a + b) / 2, h = (b - a) / 2;
    const fc = f(m);
    let k = fc * WGK[7], g = fc * WG[3];
    for (let i = 0; i < 7; i++) {
      const dx = h * XGK[i], s = f(m - dx) + f(m + dx);
      k += WGK[i] * s;
      if (i % 2 === 1) g += WG[(i - 1) / 2] * s;
    }
    return { k: k * h, fehler: Math.abs((k - g) * h) };
  }
  function integriere(f, a, b) {
    if (a === b) return 0;
    if (a > b) return -integriere(f, b, a);
    let g = f;
    if (!isFinite(a) || !isFinite(b)) {
      // x = t/(1-t²) für beidseitig, sonst x = a + t/(1-t)
      if (!isFinite(a) && !isFinite(b)) { g = function (t) { const q = 1 - t * t; return f(t / q) * (1 + t * t) / (q * q); }; a = -1; b = 1; }
      else if (!isFinite(b)) { const a0 = a; g = function (t) { return f(a0 + t / (1 - t)) / ((1 - t) * (1 - t)); }; a = 0; b = 1; }
      else { const b0 = b; g = function (t) { return f(b0 - (1 - t) / t) / (t * t); }; a = 0; b = 1; }
    }
    let anzahl = 0;
    function rek(lo, hi, tief) {
      const r = gk15(g, lo, hi);
      anzahl++;
      if (tief > 40 || anzahl > 4000 || r.fehler < 1e-12 * Math.max(1, Math.abs(r.k)) || hi - lo < 1e-12) return r.k;
      const m = (lo + hi) / 2;
      return rek(lo, m, tief + 1) + rek(m, hi, tief + 1);
    }
    const w = rek(a, b, 0);
    if (!isFinite(w)) throw Fehler("Integral existiert nicht (unendlich)");
    return w;
  }

  function brent(f, a, b, fa, fb) {
    // Bisektion mit Sekante, robust genug für glatte Funktionen
    for (let i = 0; i < 200; i++) {
      let m = (a + b) / 2;
      if (i % 3 !== 2 && fb !== fa) {
        const s = b - fb * (b - a) / (fb - fa);
        if (s > Math.min(a, b) && s < Math.max(a, b)) m = s;
      }
      const fm = f(m);
      if (fm === 0 || Math.abs(b - a) < 1e-15 * Math.max(1, Math.abs(m))) return m;
      if ((fm < 0) === (fa < 0)) { a = m; fa = fm; } else { b = m; fb = fm; }
    }
    return (a + b) / 2;
  }
  function goldMin(f, a, b) {
    const r = (Math.sqrt(5) - 1) / 2;
    let c = b - r * (b - a), d = a + r * (b - a), fc = f(c), fd = f(d);
    for (let i = 0; i < 120 && Math.abs(b - a) > 1e-14 * Math.max(1, Math.abs(a)); i++) {
      if (fc < fd) { b = d; d = c; fd = fc; c = b - r * (b - a); fc = f(c); }
      else { a = c; c = d; fc = fd; d = a + r * (b - a); fd = f(d); }
    }
    return (a + b) / 2;
  }
  function schoen(x) {
    // Auf einfache Brüche einrasten, wenn es passt
    const b = bruch(parseFloat(x.toPrecision(10)));
    if (b && b[1] <= 100 && Math.abs(b[0] / b[1] - x) < 1e-9 * Math.max(1, Math.abs(x))) return b[0] / b[1];
    return x;
  }
  // Alle Nullstellen von f in [lo, hi] (Stichproben + Verfeinern)
  function nullstellen(f, lo, hi, opt) {
    opt = opt || {};
    const n = opt.n || 4000;
    const xs = [], ys = [];
    const trafo = opt.sinh;
    for (let i = 0; i <= n; i++) {
      let x;
      if (trafo) { const s = -trafo + 2 * trafo * i / n; x = Math.sinh(s); }
      else x = lo + (hi - lo) * i / n;
      xs.push(x);
      let y; try { y = f(x); } catch (e) { y = NaN; }
      if (Math.abs(y) < 1e-250) y = 0;
      ys.push(y);
    }
    const loes = [];
    function dazu(x, grenze) {
      let y; try { y = f(x); } catch (e) { return; }
      if (!isFinite(y) || Math.abs(y) > grenze) return;
      x = schoen(x);
      if (Math.abs(x) < 1e-12) x = 0;
      if (loes.some(function (z) { return Math.abs(z - x) < 1e-7 * Math.max(1, Math.abs(x)); })) return;
      loes.push(x);
    }
    for (let i = 0; i < n; i++) {
      const y0 = ys[i], y1 = ys[i + 1];
      if (y0 === 0) {
        // echte Null, nicht nur Unterlauf in einem flachen Bereich
        if (i > 0 && ys[i - 1] !== 0 && y1 !== 0) dazu(xs[i], 0);
        continue;
      }
      if (isFinite(y0) && isFinite(y1) && (y0 < 0) !== (y1 < 0) && y1 !== 0) {
        // Polstelle: Wert an der "Nullstelle" größer als an den Rändern
        dazu(brent(f, xs[i], xs[i + 1], y0, y1), Math.min(Math.abs(y0), Math.abs(y1)));
      }
    }
    // Berührstellen: |f| hat ein deutliches lokales Minimum ohne Vorzeichenwechsel
    for (let i = 1; i < n; i++) {
      const a = Math.abs(ys[i - 1]), b = Math.abs(ys[i]), c = Math.abs(ys[i + 1]);
      if (isFinite(a) && isFinite(b) && isFinite(c) && b > 0 && b <= a && b <= c && b < 0.5 * Math.max(a, c) && (ys[i - 1] < 0) === (ys[i + 1] < 0)) {
        const x = goldMin(function (t) { const y = f(t); return isFinite(y) ? Math.abs(y) : Infinity; }, xs[i - 1], xs[i + 1]);
        dazu(x, 1e-9 * Math.max(a, c));
      }
    }
    return loes.sort(function (a, b) { return a - b; });
  }
  function hatTrig(x) {
    let ja = false;
    (function lauf(y) {
      if (!y || ja) return;
      if (y.t === "f" && /^(sin|cos|tan)$/.test(y.n)) { ja = true; return; }
      if (y.a) y.a.forEach(lauf);
      if (y.t === "^") { lauf(y.b); lauf(y.e); }
    })(x);
    return ja;
  }

  // Nullstellen eines Terms in v, mit optionalem Bereich {lo, hi}
  function loese(term, v, bereich) {
    const t = vereinfache(term, v);
    if (!enthaelt(t, v)) {
      const w = zahlwert(t);
      if (Math.abs(w) < 1e-12) return { alle: true, x: [] };
      return { alle: false, x: [] };
    }
    let lo = bereich && bereich.lo != null ? bereich.lo : null, hi = bereich && bereich.hi != null ? bereich.hi : null;
    const poly = alsPolynom(t, v);
    let hinweis = "";
    if (poly && poly.length <= 3) {
      const r = poly.length === 2 ? [-poly[0] / poly[1]] : (function () {
        const a = poly[2], b = poly[1], c = poly[0], D = b * b - 4 * a * c;
        if (D < -1e-12 * Math.max(1, b * b)) return [];
        if (Math.abs(D) <= 1e-12 * Math.max(1, b * b)) return [-b / (2 * a)];
        const s = Math.sqrt(D);
        return [(-b - s) / (2 * a), (-b + s) / (2 * a)].sort(function (p, q) { return p - q; });
      })();
      return { alle: false, x: r.map(function (z) { return rund(z); }).filter(function (z) { return (lo == null || z >= lo - 1e-12) && (hi == null || z <= hi + 1e-12); }) };
    }
    const f = kompiliere(t, v);
    let x;
    if (lo != null || hi != null) {
      const a = lo != null ? lo : -1e6, b = hi != null ? hi : 1e6;
      if (isFinite(a) && isFinite(b) && b - a <= 2000) x = nullstellen(f, a, b, { n: 6000 });
      else x = nullstellen(f, 0, 0, { sinh: 14.5, n: 20000 }).filter(function (z) { return z >= a - 1e-9 && z <= b + 1e-9; });
    } else if (poly) {
      const an = poly[poly.length - 1];
      const R = 1 + Math.max.apply(null, poly.slice(0, -1).map(function (c) { return Math.abs(c / an); }));
      x = nullstellen(f, -R - 0.01, R + 0.01, { n: 8000 });
    } else if (hatTrig(t)) {
      const p = GRAD ? 360 : 2 * Math.PI;
      x = nullstellen(f, -p, p, { n: 8000 });
      if (x.length) hinweis = "Nur Lösungen zwischen " + (GRAD ? "-360 und 360" : "-2π und 2π") + ". Bereich mit | angeben, z. B. …|0≤x≤" + (GRAD ? "360" : "2π") + ".";
    } else {
      x = nullstellen(f, 0, 0, { sinh: 14.5, n: 20000 });
    }
    return { alle: false, x: x, hinweis: hinweis };
  }

  // Bereich aus Bedingungen wie 0≤x≤5 oder x>0
  function bereichAus(c, v) {
    const b = { lo: null, hi: null };
    const teile = c.t === "and" ? c.a : [c];
    let ok = true;
    teile.forEach(function (r) {
      if (r.t !== "rel" || r.op === "=" || r.op === "/=") { ok = false; return; }
      let links = r.l, rechts = r.r, op = r.op;
      if (rechts.t === "v" && rechts.n === v) { const t = links; links = rechts; rechts = t; op = { "<": ">", ">": "<", "<=": ">=", ">=": "<=" }[op]; }
      if (!(links.t === "v" && links.n === v)) { ok = false; return; }
      const w = zahlwert(vereinfache(rechts));
      if (isNaN(w)) { ok = false; return; }
      if (op === ">" || op === ">=") b.lo = b.lo == null ? w : Math.max(b.lo, w);
      else b.hi = b.hi == null ? w : Math.min(b.hi, w);
    });
    return ok ? b : null;
  }

  function argumentFehler(name, anzahl) {
    const info = KATALOG_SYNTAX[name];
    const anzeigen = ANZEIGENAME[name] || name;
    let tipp = info ? "Schreibweise: " + info : "";
    const z = ZAHLFN[name];
    if (z && anzahl > z[1]) tipp += (tipp ? " " : "") + "Zu viele Argumente: Kommazahlen schreibst du mit Punkt, also 0.3 statt 0,3.";
    return Fehler(anzeigen + ": " + (z && anzahl > z[1] ? "zu viele" : "zu wenige") + " Argumente", tipp);
  }
  const KATALOG_SYNTAX = {
    binompdf: "binomPdf(n,p,k)", binomcdf: "binomCdf(n,p,untere,obere)", invbinom: "invBinom(Wahrscheinlichkeit,n,p)",
    normcdf: "normCdf(untere,obere,μ,σ)", normpdf: "normPdf(x,μ,σ)", invnorm: "invNorm(Fläche,μ,σ)", ncr: "nCr(n,k)", npr: "nPr(n,k)",
    solve: "solve(Gleichung,x)", nsolve: "nSolve(Gleichung,x) oder nSolve(Gleichung,x,Startwert)", zeros: "zeros(Term,x)",
    d: "d(Term,x) oder d(Term,x,2)", integral: "∫(Term,x) oder ∫(Term,x,a,b)", nint: "nInt(Term,x,a,b)", fmax: "fMax(Term,x) oder fMax(Term,x,a,b)",
    fmin: "fMin(Term,x) oder fMin(Term,x,a,b)", limit: "limit(Term,x,Stelle)", tangentline: "tangentLine(Term,x,Stelle)", normalline: "normalLine(Term,x,Stelle)",
    dotp: "dotP(u,v)", crossp: "crossP(u,v)", norm: "norm(v)", unitv: "unitV(v)", round: "round(Zahl,Stellen)", log: "log(x) oder log(x,Basis)", rref: "rref([1,2,3;4,5,6])",
    approx: "approx(Ausdruck)", expand: "expand(Term)"
  };

  // ---------- Befehle ----------
  function zahlArg(x, name, was) {
    const w = zahlwert(vereinfache(x));
    if (isNaN(w)) throw Fehler((ANZEIGENAME[name] || name) + ": " + (was || "Zahl") + " erwartet", KATALOG_SYNTAX[name] ? "Schreibweise: " + KATALOG_SYNTAX[name] : "");
    return w;
  }
  function variablenArg(x, name) {
    if (!x || x.t !== "v" || KONST.hasOwnProperty(x.n)) throw Fehler((ANZEIGENAME[name] || name) + ": Variable fehlt", "Schreibweise: " + (KATALOG_SYNTAX[name] || name + "(…,x)"));
    return x.n;
  }
  function anzahl(name, a, min, max) {
    if (a.length < min || a.length > max) throw argumentFehler(name, a.length);
  }
  function gleichungAlsTerm(e) {
    if (e.t === "rel") {
      if (e.op !== "=") throw Fehler("Ungleichungen löst dieser Rechner nicht", "Löse die Gleichung mit = und lies am Graphen ab, wo es größer oder kleiner ist.");
      return S([e.l, NEG(e.r)]);
    }
    return e;
  }
  function vektor(x, name) {
    if (!istMat(x) || x.z.length !== 1) throw Fehler((ANZEIGENAME[name] || name) + " braucht Vektoren", "Vektoren in eckigen Klammern: [1,2,3].");
    return x.z[0].map(function (y) { return zahlArg(y, name); });
  }
  function ergebnisOder(v, xs) {
    if (!xs.length) return { t: "wort", s: "false" };
    const r = xs.map(function (z) { return { t: "rel", op: "=", l: V(v), r: N(z) }; });
    return r.length === 1 ? r[0] : { t: "or", a: r };
  }
  function bindendVereinfacht(raw, ctx, v) {
    const g = Object.assign({}, ctx.geb); g[v] = true;
    return vereinfache(rech(raw, Object.assign({}, ctx, { geb: g })), v);
  }

  const BEFEHLE = {
    d: function (a, ctx) {
      anzahl("d", a, 2, 3);
      const v = variablenArg(a[1], "d");
      const ord = a[2] ? zahlArg(rech(a[2], ctx), "d", "Ordnung") : 1;
      let t = bindendVereinfacht(a[0], ctx, v);
      for (let i = 0; i < ord; i++) t = vereinfache(ableiten(t, v), v);
      return t;
    },
    integral: function (a, ctx) {
      anzahl("integral", a, 2, 4);
      const v = variablenArg(a[1], "integral");
      const t = bindendVereinfacht(a[0], ctx, v);
      if (a.length === 3) throw Fehler("∫: obere Grenze fehlt", "Schreibweise: ∫(Term,x,a,b).");
      if (a.length === 2) {
        const s = stamm(t, v);
        if (!s) throw Fehler("Diese Stammfunktion findet der Rechner nicht", "Mit Grenzen rechnet er numerisch: ∫(Term,x,a,b).");
        return vereinfache(s, v);
      }
      const gLo = vereinfache(rech(a[2], ctx)), gHi = vereinfache(rech(a[3], ctx));
      if (Object.keys(frei(gLo)).length || Object.keys(frei(gHi)).length) {
        // Grenzen mit Variable: über die Stammfunktion, z. B. solve(∫(2x,x,0,b)=9,b)
        const s = stamm(t, v);
        if (!s) throw Fehler("Mit Variablen in den Grenzen braucht der Rechner eine Stammfunktion", "Setze Zahlen als Grenzen ein.");
        const sv = vereinfache(s, v);
        return vereinfache(S([ersetze(sv, v, gHi), NEG(ersetze(sv, v, gLo))]));
      }
      const lo = zahlArg(gLo, "integral", "untere Grenze"), hi = zahlArg(gHi, "integral", "obere Grenze");
      return N(rund(integriere(kompiliere(t, v), lo, hi)));
    },
    nint: function (a, ctx) { anzahl("nint", a, 4, 4); return BEFEHLE.integral(a, ctx); },
    solve: function (a, ctx, bereich) {
      anzahl("solve", a, 2, 2);
      if (a[1].t === "list" || a[0].t === "and") return systemLoesen(a, ctx);
      const v = variablenArg(a[1], "solve");
      const g = Object.assign({}, ctx.geb); g[v] = true;
      const gl = rech(a[0], Object.assign({}, ctx, { geb: g }));
      const r = loese(gleichungAlsTerm(gl), v, bereich);
      if (r.alle) return { t: "wort", s: "true" };
      ctx.hinweis = r.hinweis || "";
      return ergebnisOder(v, r.x);
    },
    nsolve: function (a, ctx, bereich) {
      anzahl("nsolve", a, 2, 3);
      const v = variablenArg(a[1], "nsolve");
      const g = Object.assign({}, ctx.geb); g[v] = true;
      const t = vereinfache(gleichungAlsTerm(rech(a[0], Object.assign({}, ctx, { geb: g }))), v);
      const start = a[2] ? zahlArg(rech(a[2], ctx), "nsolve", "Startwert") : 0;
      const r = loese(t, v, bereich);
      if (r.alle) return { t: "rel", op: "=", l: V(v), r: N(start) };
      if (!r.x.length) return { t: "wort", s: "Keine Lösung gefunden" };
      const best = r.x.slice().sort(function (p, q) { return Math.abs(p - start) - Math.abs(q - start); })[0];
      ctx.dezimal = true;
      return N(best);
    },
    zeros: function (a, ctx, bereich) {
      anzahl("zeros", a, 2, 2);
      const v = variablenArg(a[1], "zeros");
      const t = bindendVereinfacht(a[0], ctx, v);
      const r = loese(gleichungAlsTerm(t), v, bereich);
      ctx.hinweis = r.hinweis || "";
      return { t: "list", a: r.x.map(N) };
    },
    fmax: function (a, ctx, bereich) { return extremum(a, ctx, bereich, 1); },
    fmin: function (a, ctx, bereich) { return extremum(a, ctx, bereich, -1); },
    limit: function (a, ctx) {
      anzahl("limit", a, 3, 4);
      const v = variablenArg(a[1], "limit");
      const t = bindendVereinfacht(a[0], ctx, v);
      const stelle = zahlArg(rech(a[2], ctx), "limit", "Stelle");
      const seite = a[3] ? zahlArg(rech(a[3], ctx), "limit") : 0;
      return N(grenzwert(kompiliere(t, v), stelle, seite));
    },
    tangentline: function (a, ctx) { return tangente(a, ctx, false); },
    normalline: function (a, ctx) { return tangente(a, ctx, true); },
    approx: function (a, ctx) { anzahl("approx", a, 1, 1); ctx.dezimal = true; return rech(a[0], ctx); },
    expand: function (a, ctx) {
      anzahl("expand", a, 1, 2);
      const t = vereinfache(rech(a[0], ctx));
      const fv = Object.keys(frei(t));
      if (fv.length === 1) { const p = alsPolynom(t, fv[0]); if (p) return polynomBaum(p, fv[0]); }
      return t;
    },
    dotp: function (a, ctx) {
      anzahl("dotp", a, 2, 2);
      const u = vektor(vereinfache(rech(a[0], ctx)), "dotp"), w = vektor(vereinfache(rech(a[1], ctx)), "dotp");
      if (u.length !== w.length) throw Fehler("dotP: Vektoren verschieden lang");
      return N(rund(u.reduce(function (s, c, i) { return s + c * w[i]; }, 0)));
    },
    crossp: function (a, ctx) {
      anzahl("crossp", a, 2, 2);
      const u = vektor(vereinfache(rech(a[0], ctx)), "crossp"), w = vektor(vereinfache(rech(a[1], ctx)), "crossp");
      if (u.length !== 3 || w.length !== 3) throw Fehler("crossP geht nur mit Vektoren aus drei Koordinaten");
      return { t: "mat", z: [[u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]].map(function (c) { return N(rund(c)); })] };
    },
    norm: function (a, ctx) {
      anzahl("norm", a, 1, 1);
      const u = vektor(vereinfache(rech(a[0], ctx)), "norm");
      return N(rund(Math.sqrt(u.reduce(function (s, c) { return s + c * c; }, 0))));
    },
    unitv: function (a, ctx) {
      anzahl("unitv", a, 1, 1);
      const u = vektor(vereinfache(rech(a[0], ctx)), "unitv");
      const l = Math.sqrt(u.reduce(function (s, c) { return s + c * c; }, 0));
      if (!l) throw Fehler("Nullvektor hat keine Richtung");
      return { t: "mat", z: [u.map(function (c) { return N(rund(c / l)); })] };
    },
    rref: function (a, ctx) {
      anzahl("rref", a, 1, 1);
      const m = vereinfache(rech(a[0], ctx));
      if (!istMat(m)) throw Fehler("rref braucht eine Matrix", "Zeilen mit Semikolon trennen: rref([1,2,3;4,5,6]).");
      const A = m.z.map(function (z) { return z.map(function (y) { return zahlArg(y, "rref"); }); });
      return { t: "mat", z: stufenform(A).map(function (z) { return z.map(function (c) { return N(rund(c)); }); }) };
    },
    mean: function (a, ctx) {
      const l = vereinfache(rech(a[0], ctx));
      if (l.t !== "list") throw Fehler("mean braucht eine Liste", "Liste in geschweiften Klammern: mean({1,2,3}).");
      const w = l.a.map(function (y) { return zahlArg(y, "mean"); });
      return N(w.reduce(function (s, c) { return s + c; }, 0) / w.length);
    }
  };
  const BINDEND = { d: 1, integral: 1, nint: 1, solve: 1, nsolve: 1, zeros: 1, fmax: 1, fmin: 1, limit: 1, tangentline: 1, normalline: 1 };

  function stufenform(A) {
    A = A.map(function (z) { return z.slice(); });
    const m = A.length, n = A[0].length;
    let r = 0;
    for (let c = 0; c < n && r < m; c++) {
      let p = r;
      for (let i = r + 1; i < m; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i;
      if (Math.abs(A[p][c]) < 1e-12) continue;
      const t = A[p]; A[p] = A[r]; A[r] = t;
      const piv = A[r][c];
      for (let j = 0; j < n; j++) A[r][j] /= piv;
      for (let i = 0; i < m; i++) if (i !== r) { const f = A[i][c]; for (let j = 0; j < n; j++) A[i][j] -= f * A[r][j]; }
      r++;
    }
    return A;
  }

  function systemLoesen(a, ctx) {
    const vars = a[1].t === "list" ? a[1].a.map(function (x) { return variablenArg(x, "solve"); }) : [variablenArg(a[1], "solve")];
    const g = Object.assign({}, ctx.geb); vars.forEach(function (v) { g[v] = true; });
    const c2 = Object.assign({}, ctx, { geb: g });
    const gl = a[0].t === "and" ? a[0].a : [a[0]];
    const terme = gl.map(function (e) { return vereinfache(gleichungAlsTerm(rech(e, c2))); });
    // Linear? Koeffizienten durch Einsetzen bestimmen
    const fns = terme.map(function (t) {
      const fv = Object.keys(frei(t)).filter(function (v) { return vars.indexOf(v) < 0; });
      if (fv.length) throw Fehler("Unbekannte Variable " + fv[0], "Alle Unbekannten in die Liste schreiben: {" + vars.concat(fv).join(",") + "}.");
      return function (werte) { let t2 = t; vars.forEach(function (v, i) { t2 = ersetze(t2, v, N(werte[i])); }); return zahlwert(vereinfache(t2)); };
    });
    const null0 = vars.map(function () { return 0; });
    const A = fns.map(function (f) {
      const c = -f(null0);
      return vars.map(function (_, j) { const e = null0.slice(); e[j] = 1; return f(e) + c; }).concat([c]);
    });
    const linearOk = fns.every(function (f, i) {
      const probe = vars.map(function (_, j) { return 1.3 + 0.7 * j; });
      const lin = A[i].slice(0, -1).reduce(function (s, k, j) { return s + k * probe[j]; }, 0) - A[i][vars.length];
      return Math.abs(f(probe) - lin) < 1e-8 * Math.max(1, Math.abs(lin));
    });
    if (!linearOk) throw Fehler("Nur lineare Gleichungssysteme", "Bei nichtlinearen Systemen eine Gleichung nach einer Variable umstellen und einsetzen.");
    const R = stufenform(A);
    const n = vars.length;
    for (let i = 0; i < R.length; i++) {
      if (R[i].slice(0, n).every(function (c) { return Math.abs(c) < 1e-10; }) && Math.abs(R[i][n]) > 1e-10) return { t: "wort", s: "false" };
    }
    const rang = R.filter(function (z) { return z.slice(0, n).some(function (c) { return Math.abs(c) > 1e-10; }); }).length;
    if (rang < n) throw Fehler("Unendlich viele Lösungen", "Das System ist unterbestimmt: eine Variable bleibt frei wählbar.");
    return { t: "and", a: vars.map(function (v, i) { return { t: "rel", op: "=", l: V(v), r: N(rund(schoen(R[i][n]))) }; }) };
  }

  function extremum(a, ctx, bereich, vz) {
    const name = vz > 0 ? "fmax" : "fmin";
    anzahl(name, a, 2, 4);
    const v = variablenArg(a[1], name);
    const t = bindendVereinfacht(a[0], ctx, v);
    let lo = null, hi = null;
    if (a.length === 4) { lo = zahlArg(rech(a[2], ctx), name); hi = zahlArg(rech(a[3], ctx), name); }
    else if (bereich) { lo = bereich.lo; hi = bereich.hi; }
    const f = kompiliere(t, v);
    let kand;
    try {
      const abl = vereinfache(ableiten(t, v), v);
      kand = loese(abl, v, lo != null || hi != null ? { lo: lo, hi: hi } : null).x;
    } catch (e) {
      const g = function (x) { const h = 1e-6 * Math.max(1, Math.abs(x)); return (f(x + h) - f(x - h)) / (2 * h); };
      kand = nullstellen(g, lo != null ? lo : -100, hi != null ? hi : 100, { n: 6000 });
    }
    if (lo != null) kand.push(lo);
    if (hi != null) kand.push(hi);
    kand = kand.filter(function (x) { return isFinite(f(x)); });
    // Ränder ohne Grenzen: wächst die Funktion weiter?
    let best = null;
    kand.forEach(function (x) { if (best === null || vz * f(x) > vz * f(best) + 1e-12) best = x; });
    if (lo == null || hi == null) {
      const weit = [];
      if (lo == null) weit.push([-1e7, -Infinity]);
      if (hi == null) weit.push([1e7, Infinity]);
      for (let i = 0; i < weit.length; i++) {
        let y; try { y = f(weit[i][0]); } catch (e) { y = NaN; }
        if (isFinite(y) && (best === null || vz * y > vz * f(best) + 1e-9)) {
          return { t: "rel", op: "=", l: V(v), r: N(weit[i][1]) };
        }
      }
    }
    if (best === null) return { t: "wort", s: "Keine Extremstelle gefunden" };
    return { t: "rel", op: "=", l: V(v), r: N(rund(schoen(best))) };
  }

  function grenzwert(f, a, seite) {
    if (!isFinite(a)) {
      const xs = [1e2, 1e3, 1e4, 1e5, 1e6, 1e8].map(function (x) { return a > 0 ? x : -x; });
      const ys = xs.map(function (x) { try { return f(x); } catch (e) { return NaN; } });
      return zielwert(ys);
    }
    function folge(s) {
      return [1e-2, 1e-3, 1e-4, 1e-5, 1e-6, 1e-7].map(function (h) { try { return f(a + s * h); } catch (e) { return NaN; } });
    }
    const r = zielwert(folge(1)), l = zielwert(folge(-1));
    if (seite > 0) return r;
    if (seite < 0) return l;
    if (isNaN(r) || isNaN(l)) return NaN;
    if (r === l || Math.abs(r - l) < 1e-6 * Math.max(1, Math.abs(r))) return r;
    return NaN;
  }
  function zielwert(ys) {
    const n = ys.length, z = ys[n - 1], v = ys[n - 2];
    if (!isFinite(z) && !isNaN(z)) return z;
    if (isNaN(z)) return NaN;
    if (Math.abs(z) > 1e6 && Math.abs(z) > Math.abs(v) * 1.5) return z > 0 ? Infinity : -Infinity;
    if (Math.abs(z - v) > 1e-3 * Math.max(1, Math.abs(z))) {
      // schwingt oder wächst langsam
      if (Math.abs(z) > Math.abs(v) && Math.abs(v) > Math.abs(ys[n - 3]) && Math.abs(z) > 50) return z > 0 ? Infinity : -Infinity;
      return NaN;
    }
    return rund(schoen(parseFloat(z.toPrecision(7))));
  }

  function tangente(a, ctx, normal) {
    const name = normal ? "normalline" : "tangentline";
    anzahl(name, a, 3, 3);
    const v = variablenArg(a[1], name);
    const t = bindendVereinfacht(a[0], ctx, v);
    const x0 = zahlArg(rech(a[2], ctx), name, "Stelle");
    const f = kompiliere(t, v), y0 = f(x0);
    let m = kompiliere(vereinfache(ableiten(t, v), v), v)(x0);
    if (normal) {
      if (Math.abs(m) < 1e-14) throw Fehler("Normale ist hier senkrecht: x=" + zahlText(x0));
      m = -1 / m;
    }
    return vereinfache(S([P([N(rund(m)), V(v)]), N(rund(y0 - m * x0))]), v);
  }

  // ---------- Auswerten mit Speicher ----------
  function rech(x, ctx) {
    switch (x.t) {
      case "n": return x;
      case "v": {
        if (ctx.geb[x.n] || KONST.hasOwnProperty(x.n)) return x;
        if (ctx.env.vars.hasOwnProperty(x.n)) return ctx.env.vars[x.n];
        return x;
      }
      case "+": case "*": return vereinfache({ t: x.t, a: x.a.map(function (y) { return rech(y, ctx); }) });
      case "^": return vereinfache(W(rech(x.b, ctx), rech(x.e, ctx)));
      case "list": return { t: "list", a: x.a.map(function (y) { return vereinfache(rech(y, ctx)); }) };
      case "mat": return vereinfache({ t: "mat", z: x.z.map(function (z) { return z.map(function (y) { return rech(y, ctx); }); }) });
      case "rel": return { t: "rel", op: x.op, l: vereinfache(rech(x.l, ctx)), r: vereinfache(rech(x.r, ctx)) };
      case "and": case "or": return { t: x.t, a: x.a.map(function (y) { return rech(y, ctx); }) };
      case "ableitung": {
        const fn = ctx.env.funcs[x.n];
        if (x.a.length !== fn.params.length) throw Fehler(x.n + " erwartet " + fn.params.length + " Argument(e)");
        const v = fn.params[0];
        let t = fn.rumpf;
        for (let i = 0; i < x.ord; i++) t = vereinfache(ableiten(t, v), v);
        return einsetzen(t, fn.params, x.a.map(function (y) { return rech(y, ctx); }));
      }
      case "with": return mitOperator(x, ctx);
      case "f": {
        if (BEFEHLE[x.n]) return BEFEHLE[x.n](x.a, ctx, null);
        const fn = ctx.env.funcs[x.n];
        if (fn) {
          if (x.a.length !== fn.params.length) throw Fehler(x.n + " erwartet " + fn.params.length + " Argument(e)", "Definiert ist " + x.n + "(" + fn.params.join(",") + ").");
          return einsetzen(fn.rumpf, fn.params, x.a.map(function (y) { return rech(y, ctx); }));
        }
        if (ZAHLFN[x.n]) {
          const z = ZAHLFN[x.n];
          if (x.a.length < z[0] || x.a.length > z[1]) throw argumentFehler(x.n, x.a.length);
          return vereinfache(F(x.n, x.a.map(function (y) { return rech(y, ctx); })));
        }
        if (FUNKTIONSBUCHSTABEN.hasOwnProperty(x.n)) throw Fehler(x.n + " ist noch nicht definiert", "Zuerst definieren: Define " + x.n + "(x)=… ");
        throw Fehler("Unbekannter Befehl „" + x.n + "“", vorschlag(x.n));
      }
      default: return x;
    }
  }
  function einsetzen(rumpf, params, werte) {
    let t = rumpf;
    // gleichzeitig ersetzen: erst auf Platzhalter, dann auf Werte
    params.forEach(function (p, i) { t = ersetze(t, p, V("\u0000" + i)); });
    werte.forEach(function (w, i) { t = ersetze(t, "\u0000" + i, w); });
    return vereinfache(t);
  }
  function mitOperator(x, ctx) {
    const c = rech(x.c, ctx);
    const bed = c.t === "and" ? c.a : [c];
    // solve(…)|0≤x≤5: Bereich an den Befehl geben
    if (x.e.t === "f" && (x.e.n === "solve" || x.e.n === "nsolve" || x.e.n === "zeros" || x.e.n === "fmax" || x.e.n === "fmin") && x.e.a[1] && x.e.a[1].t === "v") {
      const b = bereichAus(c, x.e.a[1].n);
      if (b) return BEFEHLE[x.e.n](x.e.a, ctx, b);
    }
    let r = rech(x.e, ctx);
    bed.forEach(function (b) {
      if (b.t !== "rel" || b.op !== "=" || b.l.t !== "v") throw Fehler("Nach | steht eine Belegung wie x=3", "Mehrere mit and verbinden: …|x=1 and y=2.");
      r = vereinfache(ersetze(r, b.l.n, b.r));
    });
    return r;
  }

  // ---------- Hilfestellung bei Tippfehlern ----------
  const ALLE_NAMEN = function () { return Object.keys(BEFEHLE).concat(Object.keys(ZAHLFN)).concat(["define"]); };
  function abstand(a, b) {
    const d = [];
    for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    return d[a.length][b.length];
  }
  const DEUTSCH = { ableitung: "d", ableiten: "d", integrieren: "integral", loesen: "solve", löse: "solve", nullstellen: "zeros", nullstelle: "zeros", maximum: "fmax", minimum: "fmin", tangente: "tangentline", grenzwert: "limit", betrag: "abs", wurzel: "sqrt", binompdf: "binompdf", fakultaet: "factorial", skalarprodukt: "dotp", kreuzprodukt: "crossp", laenge: "norm", sqrt: "√", exp: "e^" };
  function vorschlag(name) {
    if (DEUTSCH[name]) return "Meinst du " + (ANZEIGENAME[DEUTSCH[name]] || DEUTSCH[name]) + "?";
    let best = null, bd = 99;
    ALLE_NAMEN().forEach(function (n) { const d = abstand(name, n); if (d < bd) { bd = d; best = n; } });
    if (best && bd <= Math.max(1, Math.floor(name.length / 3))) return "Meinst du " + (ANZEIGENAME[best] || best) + "?";
    return "Im Katalog findest du alle Befehle.";
  }

  // ---------- Öffentliche Schnittstelle ----------
  function neuerSpeicher() { return { vars: {}, funcs: {}, grad: false }; }

  // Führt eine Eingabezeile aus. Gibt {ausgabe, fehler, tipp, hinweis, wert} zurück.
  function ausfuehren(eingabe, env, opt) {
    opt = opt || {};
    env = env || neuerSpeicher();
    GRAD = !!env.grad;
    DEZIMAL = false;
    const ctx = { env: env, geb: {}, dezimal: !!opt.dezimal, hinweis: "" };
    try {
      if (!String(eingabe).trim()) return { ausgabe: "", leer: true };
      const baum = parse(eingabe, env);
      let erg;
      if (baum.t === "def") {
        if (baum.params) {
          const g = {}; baum.params.forEach(function (p) { g[p] = true; });
          const rumpf = vereinfache(rech(baum.rumpf, Object.assign({}, ctx, { geb: g })), baum.params[0]);
          if (rumpf.t === "rel" || rumpf.t === "and" || rumpf.t === "or") throw Fehler("Nach = steht ein Term, keine Gleichung");
          env.funcs[baum.n] = { params: baum.params, rumpf: rumpf };
          delete env.vars[baum.n];
          return { ausgabe: "Fertig", fertig: true };
        }
        erg = vereinfache(rech(baum.rumpf, ctx));
        env.vars[baum.n] = erg;
        delete env.funcs[baum.n];
      } else {
        erg = vereinfache(rech(baum, ctx));
      }
      const fv = Object.keys(frei(erg));
      if (!fv.length && (erg.t === "+" || erg.t === "*" || erg.t === "^" || erg.t === "f" || istKonst(erg))) {
        const w = zahlwert(erg);
        if (isNaN(w)) throw Fehler("Nicht reell");
        erg = N(rund(w));
      }
      erg = huebsch(erg, fv[0]);
      DEZIMAL = ctx.dezimal;
      if (erg.t !== "wort" && erg.t !== "rel" && erg.t !== "and" && erg.t !== "or") env.vars.ans = erg;
      const wert = erg.t === "n" ? erg.v : null;
      return { ausgabe: text(erg), wert: wert, hinweis: ctx.hinweis, baum: erg };
    } catch (e) {
      if (e && e.cas) return { fehler: e.message, tipp: e.tipp };
      if (e instanceof RangeError) return { fehler: "Zu kompliziert für diesen Rechner", tipp: "Teile die Aufgabe in kleinere Schritte." };
      return { fehler: "Fehler: " + (e && e.message ? e.message : String(e)) };
    } finally {
      DEZIMAL = false;
    }
  }

  // Term in x als JS-Funktion (für den Graphen). Gibt {f, df, text} oder {fehler}.
  function funktion(eingabe, env, v) {
    v = v || "x";
    env = env || neuerSpeicher();
    GRAD = !!env.grad;
    try {
      const baum = parse(eingabe, env);
      if (baum.t === "def") throw Fehler("Hier nur den Term eingeben", "Zum Beispiel x^2-3 oder f(x).");
      const g = {}; g[v] = true;
      const t = vereinfache(rech(baum, { env: env, geb: g, hinweis: "" }), v);
      if (t.t === "rel" || t.t === "list" || t.t === "mat" || t.t === "wort") throw Fehler("Hier nur einen Term eingeben", "Zum Beispiel x^2-3 oder f(x).");
      const fv = Object.keys(frei(t)).filter(function (n) { return n !== v; });
      if (fv.length) throw Fehler("Variable " + fv[0] + " hat keinen Wert", "Setze sie im Rechner mit " + fv[0] + ":=… oder schreibe eine Zahl.");
      const f = kompiliere(t, v);
      let df = null, ddf = null;
      try {
        const a1 = vereinfache(ableiten(t, v), v);
        df = kompiliere(a1, v);
        ddf = kompiliere(vereinfache(ableiten(a1, v), v), v);
      } catch (e) { /* nur numerisch */ }
      const grad = !!env.grad;
      const mitModus = function (fn) { return fn && function (x) { const alt = GRAD; GRAD = grad; try { return fn(x); } finally { GRAD = alt; } }; };
      return { f: mitModus(f), df: mitModus(df), ddf: mitModus(ddf), text: text(huebsch(t, v)) };
    } catch (e) {
      if (e && e.cas) return { fehler: e.message, tipp: e.tipp };
      return { fehler: "Fehler: " + (e && e.message ? e.message : String(e)) };
    }
  }

  const MatheCAS = {
    ausfuehren: ausfuehren,
    funktion: funktion,
    neuerSpeicher: neuerSpeicher,
    nullstellen: nullstellen,
    integriere: integriere,
    dezimal: dezimal,
    zahlText: function (x) { DEZIMAL = false; return zahlText(x); },
    stochastik: { binomPdf: binomPdf, binomCdf: binomCdf, invBinom: invBinom, normPdf: normPdf, normCdf: normCdf, invNorm: invNorm, nCr: nCr },
    vorschlag: vorschlag
  };
  global.MatheCAS = MatheCAS;
  if (typeof module !== "undefined" && module.exports) module.exports = MatheCAS;
})(typeof window !== "undefined" ? window : globalThis);
