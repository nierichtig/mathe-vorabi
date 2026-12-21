// Taschenrechner-Tab: Befehle der TI-Nspire-CAS-App wiederholen.
// Routen: #rechner (Übersicht), #rechner-<bereich> (Befehle + Live-Rechner), #rechner-training-<bereich|mix> (Runde).
// Daten: window.RECHNER aus js/rechner-daten.js. XP über die vorhandene RPC runde_abschliessen (kein neues SQL).
(function () {
  "use strict";

  const K = function () { return window.MatheKern; };
  const A = function () { return window.MatheApp; };
  const D = function () { return window.RECHNER || { bereiche: [] }; };
  const SVG = "http://www.w3.org/2000/svg";
  const SPEICHER_KEY = "mathe-vorabi-rechner-v1";
  const RUNDE = 5;
  const XP_TIPPEN = 15, XP_SONST = 10;
  let zaehler = 0;

  // ---------- Hilfen ----------
  function bereich(id) { return D().bereiche.find(function (b) { return b.id === id; }) || null; }
  function aktuell() { return location.hash.replace(/^#/, ""); }
  function mischen(a) { return A() && A().mischen ? A().mischen(a) : a.slice().sort(function () { return Math.random() - 0.5; }); }

  function svg(tag, attrs, kinder) {
    const n = document.createElementNS(SVG, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    (kinder || []).forEach(function (c) { n.append(c); });
    return n;
  }

  // Zahl so, wie der Rechner sie im Dezimalmodus zeigt: 6 gültige Stellen, Punkt, ganze Zahlen mit Punkt am Ende.
  function ti(x) {
    if (!isFinite(x)) return x > 0 ? "∞" : x < 0 ? "-∞" : "undef";
    if (Math.abs(x) < 1e-10) return "0.";
    let s = String(parseFloat(x.toPrecision(6)));
    if (/e/.test(s)) s = s.replace("e", "E");
    else if (!/\./.test(s)) s += ".";
    return s;
  }
  // Eingabewert: ganze Zahlen mit Punkt, damit der Rechner dezimal rechnet.
  function tiEin(x) {
    const r = Math.round(x * 1000) / 1000;
    const s = String(r);
    return /\./.test(s) ? s : s + ".";
  }
  function tiGanz(x) { return String(Math.round(x)); }
  function komma(x, st) { return x.toLocaleString("de-DE", { maximumFractionDigits: st == null ? 2 : st }); }

  function lokal() {
    try { return JSON.parse(localStorage.getItem(SPEICHER_KEY) || "{}") || {}; } catch (e) { return {}; }
  }
  function lokalMerken(id, richtige) {
    const s = lokal();
    const b = s[id] || { runden: 0, beste: 0 };
    b.runden++;
    b.beste = Math.max(b.beste, richtige);
    s[id] = b;
    try { localStorage.setItem(SPEICHER_KEY, JSON.stringify(s)); } catch (e) { /* privater Modus */ }
  }

  // ---------- Bildschirm: Eingabe links, Ergebnis rechts ----------
  function bildschirm(zeilen) {
    const el = K().el;
    const liste = el("ol", { class: "ti-schirm", "aria-label": "Rechner-Bildschirm" });
    function setzen(z) {
      liste.replaceChildren.apply(liste, z.map(function (r) {
        return el("li", { class: "ti-schirm__zeile" + (r.klasse ? " " + r.klasse : "") }, [
          el("code", { class: "ti-schirm__ein", text: r.ein }),
          el("output", { class: "ti-schirm__aus", text: r.aus })
        ]);
      }));
    }
    setzen(zeilen || []);
    return { knoten: liste, setzen: setzen };
  }

  // Antwort ohne Leerzeichen und ohne $ ist Rechner-Eingabe, sonst Text.
  function istCode(t) { return !/[\s$]/.test(t); }

  function befehlsCode(text, klasse) {
    return K().el("code", { class: "ti-code" + (klasse ? " " + klasse : ""), text: text });
  }

  // ---------- Kleines Koordinatensystem ----------
  function plot(b) {
    const B = 320, H = 220, R = 12;
    const s = svg("svg", { viewBox: "0 0 " + B + " " + H, class: "feed-plot rechner-plot", role: "img" });
    const X = function (x) { return R + (x - b.x0) / (b.x1 - b.x0) * (B - 2 * R); };
    const Y = function (y) { return H - R - (y - b.y0) / (b.y1 - b.y0) * (H - 2 * R); };
    function neu(tag, attrs) { const n = svg(tag, attrs); s.append(n); return n; }
    const gitter = neu("g", {});
    function achsen() {
      gitter.replaceChildren();
      const xs = b.xStep || 1, ys = b.yStep || 1;
      for (let x = Math.ceil(b.x0 / xs) * xs; x <= b.x1 + 1e-9; x += xs) gitter.append(svg("line", { x1: X(x), x2: X(x), y1: Y(b.y0), y2: Y(b.y1), class: Math.abs(x) < 1e-9 ? "achse" : "gitter" }));
      for (let y = Math.ceil(b.y0 / ys) * ys; y <= b.y1 + 1e-9; y += ys) gitter.append(svg("line", { x1: X(b.x0), x2: X(b.x1), y1: Y(y), y2: Y(y), class: Math.abs(y) < 1e-9 ? "achse" : "gitter" }));
    }
    achsen();
    function pfad(f, von, bis) {
      von = von == null ? b.x0 : von; bis = bis == null ? b.x1 : bis;
      let d = "", offen = false;
      const n = 240, h = b.y1 - b.y0;
      for (let i = 0; i <= n; i++) {
        const x = von + (bis - von) * i / n, y = f(x);
        if (!isFinite(y) || y > b.y1 + h || y < b.y0 - h) { offen = false; continue; }
        d += (offen ? "L" : "M") + X(x).toFixed(1) + " " + Y(y).toFixed(1);
        offen = true;
      }
      return d;
    }
    function flaeche(f, von, bis) {
      const y0 = Math.max(b.y0, Math.min(b.y1, 0));
      let d = "M" + X(von).toFixed(1) + " " + Y(y0).toFixed(1);
      const n = 120;
      for (let i = 0; i <= n; i++) {
        const x = von + (bis - von) * i / n;
        d += "L" + X(x).toFixed(1) + " " + Y(Math.max(b.y0, Math.min(b.y1, f(x)))).toFixed(1);
      }
      return d + "L" + X(bis).toFixed(1) + " " + Y(y0).toFixed(1) + "Z";
    }
    function bereichSetzen(nb) { Object.assign(b, nb); achsen(); }
    return { svg: s, X: X, Y: Y, neu: neu, pfad: pfad, flaeche: flaeche, b: b, bereichSetzen: bereichSetzen };
  }

  function regler(name, tex, min, max, schritt, wert, beiAenderung, anzeigen) {
    const el = K().el;
    const id = "rr-" + (++zaehler);
    const input = el("input", { type: "range", id: id, min: String(min), max: String(max), step: String(schritt), value: String(wert) });
    const anzeige = el("output", { for: id, class: "regler__wert num" });
    function zeigen() { anzeige.textContent = anzeigen ? anzeigen(Number(input.value)) : komma(Number(input.value), 2); }
    input.addEventListener("input", function () { zeigen(); beiAenderung(); });
    zeigen();
    return {
      knoten: el("div", { class: "regler" }, [el("label", { for: id, class: "regler__name" }, [K().mathe("$" + tex + "$", "span"), el("span", { class: "visually-hidden", text: " " + name })]), input, anzeige]),
      wert: function () { return Number(input.value); },
      setzen: function (v) { input.value = String(v); zeigen(); },
      grenzen: function (mi, ma) { input.min = String(mi); input.max = String(ma); zeigen(); }
    };
  }

  // Auswahlknöpfe (Segment): eine Option aktiv.
  function segment(name, optionen, start, beiWahl) {
    const el = K().el;
    let wert = start;
    const knoepfe = optionen.map(function (o) {
      return el("button", { type: "button", class: "segment__knopf", "aria-pressed": String(o.id === start), onclick: function () {
        wert = o.id;
        knoepfe.forEach(function (k, i) { k.setAttribute("aria-pressed", String(optionen[i].id === wert)); });
        beiWahl(wert);
      } }, [o.tex ? K().mathe(o.tex, "span") : null, o.text ? el("span", { class: o.code ? "ti-code" : null, text: o.text }) : null]);
    });
    return { knoten: el("div", { class: "segment", role: "group", "aria-label": name }, knoepfe), wert: function () { return wert; } };
  }

  // ---------- Mathe für die Live-Rechner ----------
  function nCr(n, k) { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; }
  function binomPdf(n, p, k) { return k < 0 || k > n ? 0 : nCr(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k); }
  function binomCdf(n, p, a, b) { let s = 0; for (let k = Math.max(0, a); k <= Math.min(n, b); k++) s += binomPdf(n, p, k); return Math.min(1, s); }
  // Fehlerfunktion als Reihe (genau genug für 6 Stellen), außen über die Kettenbruch-Näherung.
  function erf(x) {
    const ax = Math.abs(x);
    if (ax > 5) return Math.sign(x);
    if (ax < 2.5) {
      let sum = x, term = x;
      for (let n = 1; n < 120; n++) { term *= -x * x / n; sum += term / (2 * n + 1); }
      return 2 / Math.sqrt(Math.PI) * sum;
    }
    // erfc-Kettenbruch
    let f = 0;
    for (let n = 60; n >= 1; n--) f = n / 2 / (ax + f);
    const erfc = Math.exp(-ax * ax) / Math.sqrt(Math.PI) / (ax + f);
    return Math.sign(x) * (1 - erfc);
  }
  function Phi(z) { return 0.5 * (1 + erf(z / Math.SQRT2)); }
  function normPdf(x, m, s) { return Math.exp(-0.5 * Math.pow((x - m) / s, 2)) / (s * Math.sqrt(2 * Math.PI)); }
  function normCdf(a, b, m, s) { return Phi((b - m) / s) - Phi((a - m) / s); }
  function invNorm(p, m, s) {
    let lo = -10, hi = 10;
    for (let i = 0; i < 100; i++) { const mid = (lo + hi) / 2; if (Phi(mid) < p) lo = mid; else hi = mid; }
    return m + s * (lo + hi) / 2;
  }
  function simpson(f, a, b) {
    const n = 400, h = (b - a) / n;
    let s = f(a) + f(b);
    for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
    return s * h / 3;
  }

  // ---------- Live-Rechner je Bereich ----------
  const FUNKTIONEN = [
    { id: "f1", ti: "(2-x)*e^(x)", tex: "$(2-x)\\,e^{x}$", f: function (x) { return (2 - x) * Math.exp(x); }, df: function (x) { return (1 - x) * Math.exp(x); }, b: { x0: -4, x1: 3, y0: -3, y1: 4 } },
    { id: "f2", ti: "x^3-3*x", tex: "$x^3-3x$", f: function (x) { return x * x * x - 3 * x; }, df: function (x) { return 3 * x * x - 3; }, b: { x0: -3, x1: 3, y0: -4, y1: 4 } },
    { id: "f3", ti: "x*e^(-x)", tex: "$x\\,e^{-x}$", f: function (x) { return x * Math.exp(-x); }, df: function (x) { return (1 - x) * Math.exp(-x); }, b: { x0: -1, x1: 6, y0: -1.5, y1: 1, yStep: 0.5 } }
  ];

  function laborTangente(el) {
    let fn = FUNKTIONEN[0];
    const p = plot(Object.assign({}, fn.b));
    const kurve = p.neu("path", { class: "kurve" });
    const tang = p.neu("path", { class: "kurve kurve--zwei" });
    const punkt = p.neu("circle", { r: 6, class: "punkt" });
    const schirm = bildschirm();
    const a = regler("Stelle", "a", fn.b.x0 + 0.5, fn.b.x1 - 0.5, 0.1, 0, zeichnen);
    const wahl = segment("Funktion", FUNKTIONEN.map(function (f) { return { id: f.id, tex: f.tex }; }), fn.id, function (id) {
      fn = FUNKTIONEN.find(function (f) { return f.id === id; });
      p.bereichSetzen(Object.assign({ xStep: 1, yStep: 1 }, fn.b));
      a.grenzen(fn.b.x0 + 0.5, fn.b.x1 - 0.5);
      zeichnen();
    });
    function zeichnen() {
      const x0 = a.wert(), y0 = fn.f(x0), m = fn.df(x0), c = y0 - m * x0;
      kurve.setAttribute("d", p.pfad(fn.f));
      tang.setAttribute("d", p.pfad(function (x) { return m * x + c; }));
      punkt.setAttribute("cx", p.X(x0)); punkt.setAttribute("cy", p.Y(Math.max(p.b.y0, Math.min(p.b.y1, y0))));
      p.svg.setAttribute("aria-label", "Graph von f mit Tangente an der Stelle " + komma(x0, 1));
      const ms = ti(m), cs = ti(Math.abs(c));
      const term = (Math.abs(m) < 1e-10 ? "" : ms + "*x") + (Math.abs(c) < 1e-10 ? (Math.abs(m) < 1e-10 ? "0." : "") : (Math.abs(m) < 1e-10 ? (c < 0 ? "-" : "") + cs : (c < 0 ? "-" : "+") + cs));
      schirm.setzen([
        { ein: "Define f(x)=" + fn.ti, aus: "Fertig", klasse: "ist-alt" },
        { ein: "f(" + tiEin(x0) + ")", aus: ti(y0) },
        { ein: "d(f(x),x)|x=" + tiEin(x0), aus: ms },
        { ein: "tangentLine(f(x),x," + tiEin(x0) + ")", aus: term }
      ]);
    }
    zeichnen();
    return el("div", { class: "labor" }, [
      el("div", { class: "labor__steuer" }, [wahl.knoten, el("div", { class: "feed-regler" }, [a.knoten]), schirm.knoten]),
      el("div", { class: "labor__bild" }, [p.svg])
    ]);
  }

  function laborIntegral(el) {
    let fn = FUNKTIONEN[1];
    const p = plot(Object.assign({}, fn.b));
    const plus = p.neu("path", { class: "flaeche flaeche--plus" });
    const minus = p.neu("path", { class: "flaeche flaeche--minus" });
    const kurve = p.neu("path", { class: "kurve" });
    const schirm = bildschirm();
    const a = regler("Untere Grenze", "a", fn.b.x0, fn.b.x1, 0.5, -1, zeichnen);
    const b = regler("Obere Grenze", "b", fn.b.x0, fn.b.x1, 0.5, 2, zeichnen);
    const wahl = segment("Funktion", FUNKTIONEN.map(function (f) { return { id: f.id, tex: f.tex }; }), fn.id, function (id) {
      fn = FUNKTIONEN.find(function (f) { return f.id === id; });
      p.bereichSetzen(Object.assign({ xStep: 1, yStep: 1 }, fn.b));
      a.grenzen(fn.b.x0, fn.b.x1); b.grenzen(fn.b.x0, fn.b.x1);
      zeichnen();
    });
    function zeichnen() {
      let von = a.wert(), bis = b.wert();
      const lo = Math.min(von, bis), hi = Math.max(von, bis);
      kurve.setAttribute("d", p.pfad(fn.f));
      plus.setAttribute("d", p.flaeche(function (x) { return Math.max(0, fn.f(x)); }, lo, hi));
      minus.setAttribute("d", p.flaeche(function (x) { return Math.min(0, fn.f(x)); }, lo, hi));
      p.svg.setAttribute("aria-label", "Fläche unter f zwischen " + komma(von, 1) + " und " + komma(bis, 1));
      const wert = simpson(fn.f, von, bis);
      const flaeche = Math.sign(bis - von) * simpson(function (x) { return Math.abs(fn.f(x)); }, von, bis);
      schirm.setzen([
        { ein: "Define f(x)=" + fn.ti, aus: "Fertig", klasse: "ist-alt" },
        { ein: "nInt(f(x),x," + tiEin(von) + "," + tiEin(bis) + ")", aus: ti(wert) },
        { ein: "∫(abs(f(x)),x," + tiEin(von) + "," + tiEin(bis) + ")", aus: ti(flaeche) }
      ]);
    }
    zeichnen();
    return el("div", { class: "labor" }, [
      el("div", { class: "labor__steuer" }, [wahl.knoten, el("div", { class: "feed-regler" }, [a.knoten, b.knoten]), schirm.knoten]),
      el("div", { class: "labor__bild" }, [p.svg])
    ]);
  }

  // Wurzel vereinfachen wie der CAS: √(8) → 2*√(2)
  function wurzel(n) {
    if (n === 0) return "0";
    let aussen = 1, innen = n;
    for (let k = 2; k * k <= innen; k++) while (innen % (k * k) === 0) { innen /= k * k; aussen *= k; }
    if (innen === 1) return String(aussen);
    return (aussen > 1 ? aussen + "*" : "") + "√(" + innen + ")";
  }

  function laborVektor(el) {
    const u = [1, 2, 2], v = [2, 1, -2];
    const schirm = bildschirm();
    const status = el("p", { class: "labor__status", "aria-live": "polite" });
    function eingabe(vek, name) {
      return el("fieldset", { class: "vektor-eingabe" }, [el("legend", null, [K().mathe("$\\vec " + name + "$", "span")])].concat(vek.map(function (w, i) {
        const id = "vk-" + name + i + "-" + (++zaehler);
        return el("label", { for: id, class: "vektor-eingabe__feld" }, [
          el("span", { class: "visually-hidden", text: name + " Koordinate " + (i + 1) }),
          el("input", { id: id, type: "number", inputmode: "numeric", step: "1", min: "-9", max: "9", value: String(w), oninput: function (e) {
            const z = Math.max(-9, Math.min(9, Math.round(Number(e.target.value) || 0)));
            vek[i] = z; rechnen();
          } })
        ]);
      })));
    }
    function txt(vek) { return "[" + vek.join(",") + "]"; }
    function rechnen() {
      const dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const cr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const nu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], nv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
      const zeilen = [
        { ein: "u:=" + txt(u), aus: "[" + u.join(" ") + "]", klasse: "ist-alt" },
        { ein: "v:=" + txt(v), aus: "[" + v.join(" ") + "]", klasse: "ist-alt" },
        { ein: "dotP(u,v)", aus: String(dot) },
        { ein: "crossP(u,v)", aus: "[" + cr.join(" ") + "]" },
        { ein: "norm(u)", aus: wurzel(nu) }
      ];
      if (nu > 0 && nv > 0) {
        const w = Math.acos(Math.max(-1, Math.min(1, dot / Math.sqrt(nu * nv)))) * 180 / Math.PI;
        zeilen.push({ ein: "approx(cos⁻¹(dotP(u,v)/(norm(u)*norm(v))))", aus: ti(w) });
      }
      schirm.setzen(zeilen);
      const parallel = cr.every(function (c) { return c === 0; }) && nu > 0 && nv > 0;
      status.textContent = nu === 0 || nv === 0 ? "Nullvektor" : dot === 0 ? "Orthogonal: dotP ist 0" : parallel ? "Parallel: crossP ist der Nullvektor" : "";
      status.hidden = !status.textContent;
    }
    rechnen();
    return el("div", { class: "labor labor--vektor" }, [
      el("div", { class: "labor__steuer" }, [el("div", { class: "vektor-paar" }, [eingabe(u, "u"), eingabe(v, "v")]), status]),
      el("div", { class: "labor__bild" }, [schirm.knoten])
    ]);
  }

  function laborStochastik(el) {
    const schirm = bildschirm();
    const p = plot({ x0: 0, x1: 20, y0: 0, y1: 0.3, xStep: 5, yStep: 0.1 });
    const ebene = p.neu("g", {});
    const regelPlatz = el("div", { class: "feed-regler" });
    let modus = "binomCdf";
    const n = regler("n", "n", 1, 60, 1, 20, zeichnen, tiGanz);
    const pp = regler("p", "p", 0.01, 0.99, 0.01, 0.3, zeichnen, function (x) { return komma(x, 2); });
    const k1 = regler("untere Grenze", "a", 0, 60, 1, 0, zeichnen, tiGanz);
    const k2 = regler("obere Grenze", "b", 0, 60, 1, 5, zeichnen, tiGanz);
    const k = regler("k", "k", 0, 60, 1, 5, zeichnen, tiGanz);
    const mu = regler("Erwartungswert", "\\mu", 60, 140, 1, 100, zeichnen, tiGanz);
    const sg = regler("Standardabweichung", "\\sigma", 5, 30, 1, 15, zeichnen, tiGanz);
    const na = regler("untere Grenze", "a", 40, 160, 1, 85, zeichnen, tiGanz);
    const nb = regler("obere Grenze", "b", 40, 160, 1, 115, zeichnen, tiGanz);
    const fl = regler("Fläche", "A", 0.01, 0.99, 0.01, 0.95, zeichnen, function (x) { return komma(x, 2); });
    const wahl = segment("Befehl", [
      { id: "binomPdf", text: "binomPdf", code: true }, { id: "binomCdf", text: "binomCdf", code: true },
      { id: "normCdf", text: "normCdf", code: true }, { id: "invNorm", text: "invNorm", code: true }
    ], modus, function (m) { modus = m; aufbauen(); });

    function aufbauen() {
      const r = modus === "binomPdf" ? [n, pp, k] : modus === "binomCdf" ? [n, pp, k1, k2] : modus === "normCdf" ? [mu, sg, na, nb] : [fl, mu, sg];
      regelPlatz.replaceChildren.apply(regelPlatz, r.map(function (x) { return x.knoten; }));
      zeichnen();
    }

    function balken(nn, prob, an, bis) {
      ebene.replaceChildren();
      let max = 0;
      for (let i = 0; i <= nn; i++) max = Math.max(max, binomPdf(nn, prob, i));
      p.bereichSetzen({ x0: -0.5, x1: nn + 0.5, y0: 0, y1: Math.max(0.05, max * 1.15), xStep: nn > 30 ? 10 : 5, yStep: max > 0.25 ? 0.1 : max > 0.1 ? 0.05 : 0.02 });
      const breite = Math.max(1, (p.X(1) - p.X(0)) * 0.8);
      for (let i = 0; i <= nn; i++) {
        const h = binomPdf(nn, prob, i);
        const drin = i >= an && i <= bis;
        ebene.append(svg("rect", { x: p.X(i) - breite / 2, y: p.Y(h), width: breite, height: Math.max(0, p.Y(0) - p.Y(h)), class: "saeule" + (drin ? " ist-drin" : "") }));
      }
    }
    function glocke(m, s, von, bis) {
      ebene.replaceChildren();
      const top = normPdf(m, m, s);
      p.bereichSetzen({ x0: m - 4 * s, x1: m + 4 * s, y0: 0, y1: top * 1.15, xStep: s * 2 >= 20 ? 20 : 10, yStep: top > 0.05 ? 0.02 : 0.01 });
      const lo = Math.max(p.b.x0, von), hi = Math.min(p.b.x1, bis);
      if (hi > lo) ebene.append(svg("path", { d: p.flaeche(function (x) { return normPdf(x, m, s); }, lo, hi), class: "flaeche flaeche--plus" }));
      ebene.append(svg("path", { d: p.pfad(function (x) { return normPdf(x, m, s); }), class: "kurve" }));
    }

    function zeichnen() {
      const nn = n.wert(), prob = pp.wert();
      [k, k1, k2].forEach(function (r) { r.grenzen(0, nn); });
      if (modus === "binomPdf") {
        const kk = Math.min(k.wert(), nn);
        balken(nn, prob, kk, kk);
        schirm.setzen([{ ein: "binomPdf(" + nn + "," + prob + "," + kk + ")", aus: ti(binomPdf(nn, prob, kk)) }]);
        p.svg.setAttribute("aria-label", "Binomialverteilung, Säule bei k=" + kk + " markiert");
      } else if (modus === "binomCdf") {
        const a = Math.min(k1.wert(), nn), b = Math.min(k2.wert(), nn);
        balken(nn, prob, a, b);
        schirm.setzen([{ ein: "binomCdf(" + nn + "," + prob + "," + a + "," + b + ")", aus: ti(a > b ? 0 : binomCdf(nn, prob, a, b)) }]);
        p.svg.setAttribute("aria-label", "Binomialverteilung, Säulen von " + a + " bis " + b + " markiert");
      } else if (modus === "normCdf") {
        const m = mu.wert(), s = sg.wert(), a = na.wert(), b = nb.wert();
        glocke(m, s, a, b);
        schirm.setzen([{ ein: "normCdf(" + a + "," + b + "," + m + "," + s + ")", aus: ti(normCdf(a, b, m, s)) }]);
        p.svg.setAttribute("aria-label", "Glockenkurve, Fläche von " + a + " bis " + b);
      } else {
        const m = mu.wert(), s = sg.wert(), f = fl.wert();
        const x = invNorm(f, m, s);
        glocke(m, s, -Infinity, x);
        schirm.setzen([{ ein: "invNorm(" + f + "," + m + "," + s + ")", aus: ti(x) }]);
        p.svg.setAttribute("aria-label", "Glockenkurve, Fläche links von " + komma(x, 2));
      }
    }
    aufbauen();
    return el("div", { class: "labor" }, [
      el("div", { class: "labor__steuer" }, [wahl.knoten, regelPlatz, schirm.knoten]),
      el("div", { class: "labor__bild" }, [p.svg])
    ]);
  }

  const LABORE = {
    analysis: { titel: "Tangente live", bauen: laborTangente },
    integral: { titel: "Integral live", bauen: laborIntegral },
    geometrie: { titel: "Vektoren live", bauen: laborVektor },
    stochastik: { titel: "Verteilungen live", bauen: laborStochastik }
  };

  // ---------- Ansicht: Übersicht ----------
  function ansichtUebersicht() {
    const k = K(), el = k.el, st = lokal();
    k.navMarkieren("rechner");
    const karten = D().bereiche.map(function (b) {
      const s = st[b.id];
      return el("li", null, [el("a", { class: "menue-karte rechner-karte", href: "#rechner-" + b.id, "data-abschnitt": b.id }, [
        el("span", { class: "menue-karte__bild rechner-karte__bild", "aria-hidden": "true" }, [el("span", { class: "ti-code", text: b.befehle[0].name.split(" ")[0] })]),
        el("span", { class: "menue-karte__text" }, [
          el("span", { class: "menue-karte__titel", text: b.titel }),
          el("span", { class: "menue-karte__unter", text: b.unter }),
          el("span", { class: "rechner-karte__zahl" }, [el("span", { class: "num", text: String(b.befehle.length) }), " Befehle", s ? " · Bestes Training " : "", s ? el("span", { class: "num", text: s.beste + "/" + RUNDE }) : null])
        ])
      ])]);
    });
    k.seite([
      el("div", { class: "kopf kopf--schmal" }, [el("h1", { text: "Taschenrechner" }), el("p", { class: "lead", text: "Befehle der TI-Nspire-CAS-App" })]),
      el("div", { class: "rechner" }, [
        window.MatheRechnerApp ? el("nav", { class: "tr-start", "aria-label": "Eigener Rechner" }, [
          ["#rechner-rechnen", "=", "Rechner", "solve, d, ∫, binomCdf und mehr"],
          ["#rechner-graph", "f(x)", "Graph", "Nullstellen, Extrema, Schnittpunkte"],
          ["#rechner-speedrun", "0:42", "Speedrun", "Auf Zeit rechnen, Kurs-Bestenliste"]
        ].map(function (z, i) {
          return el("a", { class: "tr-start__karte" + (i === 2 ? " tr-start__karte--speedrun" : ""), href: z[0] }, [
            el("span", { class: "tr-start__symbol", "aria-hidden": "true", text: z[1] }),
            el("span", { class: "tr-start__titel", text: z[2] }),
            el("span", { class: "tr-start__unter", text: z[3] })
          ]);
        })) : null,
        el("section", { class: "rechner-mix", "aria-labelledby": "mix-titel" }, [
          el("div", null, [el("h2", { id: "mix-titel", text: "Gemischtes Training" }), el("p", { text: RUNDE + " Aufgaben aus allen Bereichen: Befehl wählen, legen oder tippen." })]),
          el("a", { class: "btn btn--primary", href: "#rechner-training-mix", text: "Training starten" })
        ]),
        el("ul", { class: "mehr-liste rechner-liste" }, karten)
      ])
    ], "Taschenrechner");
  }

  // ---------- Ansicht: Bereich ----------
  function befehlKarte(b) {
    const el = K().el;
    const schirm = bildschirm([{ ein: b.beispiel.eingabe, aus: b.beispiel.ausgabe }]);
    return el("li", { class: "befehl" }, [
      el("h3", { class: "befehl__name" }, [befehlsCode(b.name)]),
      K().mathe(b.wofuer, "p"),
      el("div", { class: "befehl__syntax" }, [
        el("p", { class: "befehl__label", text: "Syntax" }),
        el("ul", { class: "befehl__zeilen" }, b.syntax.map(function (s) { return el("li", null, [befehlsCode(s)]); }))
      ]),
      el("div", { class: "befehl__beispiel" }, [el("p", { class: "befehl__label", text: "Beispiel" }), schirm.knoten]),
      el("p", { class: "befehl__menue" }, [el("span", { class: "befehl__label", text: "Wo" }), " ", b.menue]),
      b.tipp ? el("p", { class: "befehl__tipp", text: b.tipp }) : null
    ]);
  }

  function ansichtBereich(id) {
    const k = K(), el = k.el, b = bereich(id);
    if (!b) return false;
    k.navMarkieren("rechner");
    const labor = LABORE[b.id];
    const liste = el("ul", { class: "befehle" }, b.befehle.map(befehlKarte));

    // Abdecken: Syntax verstecken, zum Aufdecken antippen.
    const abdecken = el("button", { class: "btn btn--quiet btn--klein", type: "button", "aria-pressed": "false", text: "Syntax abdecken", onclick: function () {
      const an = abdecken.getAttribute("aria-pressed") !== "true";
      abdecken.setAttribute("aria-pressed", String(an));
      abdecken.textContent = an ? "Alles aufdecken" : "Syntax abdecken";
      liste.querySelectorAll(".befehl").forEach(function (li) { li.classList.toggle("ist-verdeckt", an); });
    } });
    liste.addEventListener("click", function (e) {
      const li = e.target.closest(".befehl.ist-verdeckt");
      if (li && e.target.closest(".befehl__syntax, .befehl__beispiel")) li.classList.remove("ist-verdeckt");
    });
    liste.addEventListener("keydown", function (e) {
      if ((e.key === "Enter" || e.key === " ") && e.target.matches(".ist-verdeckt .befehl__syntax, .ist-verdeckt .befehl__beispiel")) { e.preventDefault(); e.target.closest(".befehl").classList.remove("ist-verdeckt"); }
    });
    liste.querySelectorAll(".befehl__syntax, .befehl__beispiel").forEach(function (n) { n.setAttribute("tabindex", "0"); });

    k.seite([
      el("div", { class: "kopf kopf--schmal" }, [el("a", { class: "zurueck", href: "#rechner", text: "Taschenrechner" }), el("h1", { text: b.titel }), el("p", { class: "lead", text: b.unter })]),
      el("div", { class: "rechner", "data-abschnitt": b.id }, [
        el("div", { class: "aktionen" }, [el("a", { class: "btn btn--primary", href: "#rechner-training-" + b.id, text: "Training starten" }), abdecken]),
        labor ? el("section", { class: "sheet labor-blatt", "aria-labelledby": "labor-titel" }, [el("h2", { id: "labor-titel", text: labor.titel }), labor.bauen(el)]) : null,
        el("section", { "aria-labelledby": "befehle-titel" }, [el("h2", { id: "befehle-titel", class: "visually-hidden", text: "Befehle" }), liste])
      ])
    ], b.titel + " · Taschenrechner");
    return true;
  }

  // ---------- Training ----------
  function normal(s) {
    return String(s).toLowerCase()
      .replace(/[\s*·×]/g, "")
      .replace(/[−–]/g, "-")
      .replace(/ℯ/g, "e")
      .replace(/derivative\(/g, "d(")
      .replace(/integral\(/g, "∫(")
      .replace(/\^\(([a-z0-9.]+)\)/g, "^$1")
      .replace(/(^|[^0-9])\.(\d)/g, "$10.$2")
      .replace(/infinity/g, "∞");
  }

  function aufgabenFuer(id) {
    let pool = [];
    if (id === "mix") D().bereiche.forEach(function (b) { b.aufgaben.forEach(function (a) { pool.push({ a: a, b: b }); }); });
    else { const b = bereich(id); if (!b) return null; pool = b.aufgaben.map(function (a) { return { a: a, b: b }; }); }
    // Möglichst alle drei Typen in einer Runde.
    const nachTyp = {};
    mischen(pool).forEach(function (x) { (nachTyp[x.a.typ] = nachTyp[x.a.typ] || []).push(x); });
    const runde = [];
    const typen = mischen(Object.keys(nachTyp));
    while (runde.length < Math.min(RUNDE, pool.length)) {
      let dazu = false;
      typen.forEach(function (t) { if (runde.length < RUNDE && nachTyp[t].length) { runde.push(nachTyp[t].pop()); dazu = true; } });
      if (!dazu) break;
    }
    return mischen(runde);
  }

  const TASTEN = ["(", ")", ",", ".", "[", "]", "{", "}", "^", "=", "|", "∫(", "∞", "-", "*", "/", "√(", "e^("];

  function ansichtTraining(id) {
    const k = K(), el = k.el;
    const b = id === "mix" ? { id: "mix", titel: "Gemischtes Training", thema: null } : bereich(id);
    if (!b) return false;
    const aufgaben = aufgabenFuer(id);
    if (!aufgaben || !aufgaben.length) return false;
    k.navMarkieren("rechner");
    let nr = 0;
    const ergebnisse = [];

    const balken = el("span", { class: "lektion__balken-wert" });
    const kopf = el("div", { class: "rechner-training__kopf" }, [
      el("a", { class: "zurueck", href: id === "mix" ? "#rechner" : "#rechner-" + id, text: "Abbrechen" }),
      el("div", { class: "lektion__balken", role: "progressbar", "aria-label": "Fortschritt", "aria-valuemin": "0", "aria-valuemax": String(aufgaben.length) }, [balken])
    ]);
    const buehne = el("div", { class: "rechner-training__buehne", "aria-live": "polite" });
    const wurzel = el("div", { class: "rechner-training", "data-abschnitt": id === "mix" ? "grundlagen" : id }, [kopf, buehne]);

    function fortschritt() {
      balken.style.transform = "scaleX(" + (ergebnisse.length / aufgaben.length) + ")";
      balken.parentNode.setAttribute("aria-valuenow", String(ergebnisse.length));
    }

    function zeige() {
      fortschritt();
      if (nr >= aufgaben.length) return abschluss();
      const x = aufgaben[nr], a = x.a;
      const art = { wahl: "Befehl wählen", bauen: "Befehl legen", tippen: "Befehl tippen" }[a.typ];
      const urteilPlatz = el("div", { class: "rechner-urteil", role: "status" });
      const pruefen = el("button", { class: "btn btn--primary", type: "submit", text: "Prüfen" });
      let antwort = null, pruefeAntwort = null, sperren = null;

      const form = el("form", { class: "rechner-aufgabe", novalidate: "" });
      form.append(
        el("p", { class: "lektion__art" }, [art, " · ", x.b.titel]),
        k.mathe(a.frage, "h1")
      );
      form.querySelector("h1").className = "aufgabe__frage rechner-aufgabe__frage";

      if (a.typ === "wahl") {
        const reihen = mischen(a.optionen.map(function (_, i) { return i; }));
        const feld = el("fieldset", { class: "kacheln kacheln--code" }, [el("legend", { class: "visually-hidden", text: "Antwort wählen" })].concat(reihen.map(function (i, p) {
          const r = el("input", { type: "radio", name: "wahl", id: "rw-" + p, value: String(i) });
          return el("label", { class: "kachel", for: "rw-" + p }, [r, el("span", { class: "kachel__taste", "aria-hidden": "true", text: String(p + 1) }), istCode(a.optionen[i]) ? befehlsCode(a.optionen[i]) : k.mathe(a.optionen[i], "span")]);
        })));
        form.append(feld);
        antwort = function () { const c = feld.querySelector("input:checked"); return c ? Number(c.value) : null; };
        pruefeAntwort = function (w) { return w === 0; };
        sperren = function (w) {
          feld.querySelectorAll(".kachel").forEach(function (lab) {
            const inp = lab.querySelector("input"); inp.disabled = true;
            const i = Number(inp.value);
            if (i === 0) lab.classList.add("ist-richtig"); else if (i === w) lab.classList.add("ist-falsch");
          });
        };
      } else if (a.typ === "bauen") {
        const gelegt = [];
        const ablage = el("div", { class: "bau-ablage", "aria-label": "Dein Befehl" });
        const vorrat = el("div", { class: "bau-vorrat", role: "group", "aria-label": "Bausteine" });
        const teile = mischen(a.teile.concat(a.falle || []).map(function (t, i) { return { t: t, i: i }; }));
        const leer = el("span", { class: "bau-ablage__leer", text: "Bausteine antippen" });
        function zeichnen() {
          ablage.replaceChildren.apply(ablage, gelegt.length ? gelegt.map(function (s, pos) {
            return el("button", { type: "button", class: "baustein ist-gelegt", "aria-label": s.t + " entfernen", onclick: function () { gelegt.splice(pos, 1); zeichnen(); } }, [befehlsCode(s.t)]);
          }) : [leer]);
          vorrat.replaceChildren.apply(vorrat, teile.map(function (s) {
            const benutzt = gelegt.indexOf(s) >= 0;
            return el("button", { type: "button", class: "baustein", disabled: benutzt ? "" : null, "aria-label": s.t, onclick: function () { gelegt.push(s); zeichnen(); } }, [befehlsCode(s.t)]);
          }));
        }
        zeichnen();
        form.append(ablage, vorrat);
        antwort = function () { return gelegt.length ? gelegt.map(function (s) { return s.t; }).join("") : null; };
        pruefeAntwort = function (w) { return [a.teile.join("")].concat(a.auch || []).some(function (r) { return normal(r) === normal(w); }); };
        sperren = function () { ablage.querySelectorAll("button").forEach(function (b2) { b2.disabled = true; }); vorrat.querySelectorAll("button").forEach(function (b2) { b2.disabled = true; }); };
      } else {
        const fid = "tipp-" + (++zaehler);
        const input = el("input", { id: fid, type: "text", class: "tipp-feld", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", enterkeyhint: "done", "aria-describedby": fid + "-h" });
        const hilfe = el("p", { id: fid + "-h", class: "feld__hilfe" });
        const tasten = el("div", { class: "tipp-tasten", role: "group", "aria-label": "Sonderzeichen" }, TASTEN.map(function (t) {
          return el("button", { type: "button", class: "baustein baustein--taste", onclick: function () {
            const s = input.selectionStart == null ? input.value.length : input.selectionStart, e = input.selectionEnd == null ? s : input.selectionEnd;
            input.value = input.value.slice(0, s) + t + input.value.slice(e);
            const pos = s + t.length;
            input.focus({ preventScroll: true });
            try { input.setSelectionRange(pos, pos); } catch (err) { /* älterer Browser */ }
          } }, [befehlsCode(t)]);
        }));
        form.append(el("div", { class: "feld feld--breit" }, [el("label", { for: fid, text: "Eingabe" }), input, hilfe]), tasten);
        antwort = function () { const v = input.value.trim(); return v ? v : null; };
        pruefeAntwort = function (w) { return a.antworten.some(function (r) { return normal(r) === normal(w); }); };
        sperren = function () { input.readOnly = true; tasten.querySelectorAll("button").forEach(function (b2) { b2.disabled = true; }); };
        // Typischer Fehler: Komma statt Punkt.
        a._hinweis = function (w) {
          const kommaVariante = a.antworten.some(function (r) { return normal(r.replace(/(\d)\.(\d)/g, "$1,$2")) === normal(w); });
          if (kommaVariante) return "Fast: Kommazahlen schreibt der Rechner mit Punkt, also 0.3 statt 0,3.";
          if (/[a-z]\s*\(/i.test(w) === false) return "";
          const name = (w.match(/^[^(]+/) || [""])[0].toLowerCase().trim();
          const richtigName = (a.loesung.match(/^[^(]+/) || [""])[0].toLowerCase().trim();
          if (name && richtigName && name !== richtigName) return "Der Befehl heißt " + a.loesung.match(/^[^(]+/)[0] + ".";
          return "";
        };
      }

      const aktionen = el("div", { class: "aktionen rechner-aufgabe__fuss" }, [pruefen]);
      form.append(urteilPlatz, aktionen);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (form.dataset.fertig) return;
        const w = antwort();
        if (w == null) {
          urteilPlatz.replaceChildren(el("p", { class: "feld__hilfe ist-fehler", text: a.typ === "wahl" ? "Wähle eine Antwort." : a.typ === "bauen" ? "Lege zuerst Bausteine." : "Tippe zuerst einen Befehl." }));
          return;
        }
        form.dataset.fertig = "1";
        const richtig = pruefeAntwort(w);
        sperren(w);
        const xp = richtig ? (a.typ === "tippen" ? XP_TIPPEN : XP_SONST) : 0;
        ergebnisse.push({ richtig: richtig, xp: xp, bereich: x.b });
        const loesung = a.typ === "wahl" ? a.optionen[0] : a.typ === "bauen" ? a.teile.join("") : a.loesung;
        const hinweis = !richtig && a._hinweis ? a._hinweis(w) : "";
        urteilPlatz.className = "rechner-urteil " + (richtig ? "ist-richtig" : "ist-falsch");
        urteilPlatz.replaceChildren.apply(urteilPlatz, [
          el("p", { class: "urteil", text: richtig ? "Richtig" + (xp ? ", +" + xp + " XP" : "") : "Nicht ganz" }),
          hinweis ? el("p", { class: "rechner-urteil__hinweis", text: hinweis }) : null,
          (a.typ !== "wahl" || istCode(loesung)) ? bildschirm([{ ein: loesung, aus: "" }]).knoten : null,
          k.mathe(a.erklaerung, "p"),
          window.MatheSozial ? window.MatheSozial.teilenKnopf(a, { titel: "Taschenrechner" + (x.b && x.b.titel ? " · " + x.b.titel : ""), id: null }) : null
        ].filter(Boolean));
        const weiter = el("button", { class: "btn btn--primary", type: "button", text: nr + 1 < aufgaben.length ? "Weiter" : "Auswerten", onclick: function () { nr++; zeige(); } });
        aktionen.replaceChildren(weiter);
        fortschritt();
        weiter.focus({ preventScroll: false });
      });

      buehne.replaceChildren(form);
      const h = form.querySelector("h1"); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true });
      if (nr === 0) window.scrollTo(0, 0);
    }

    function themaDerRunde() {
      if (b.thema) return b.thema;
      const z = {};
      ergebnisse.forEach(function (r) { z[r.bereich.thema] = (z[r.bereich.thema] || 0) + 1; });
      return Object.keys(z).sort(function (p, q) { return z[q] - z[p]; })[0] || "kurvendiskussion";
    }

    function speichern(richtige, gesamt, xp) {
      const thema = themaDerRunde();
      if (!k.online) {
        A().xpVerbuchen(thema, richtige, gesamt, xp);
        return Promise.resolve(xp);
      }
      return k.sb.rpc("runde_abschliessen", { p_thema: thema, p_richtig: richtige, p_gesamt: gesamt, p_xp: xp }).then(function (r) {
        if (r.error) throw r.error;
        const zeile = Array.isArray(r.data) ? r.data[0] : r.data;
        A().xpVerbuchen(thema, richtige, gesamt, xp, zeile ? zeile.xp : null);
        return xp;
      });
    }

    function abschluss() {
      const richtige = ergebnisse.filter(function (r) { return r.richtig; }).length;
      const xp = ergebnisse.reduce(function (s, r) { return s + r.xp; }, 0);
      lokalMerken(id, richtige);
      const meldung = el("p", { class: "feld__hilfe", role: "status", text: "Speichert …" });
      const xpWert = el("dd", { class: "num", text: "+" + xp });
      const nochmal = el("button", { class: "btn btn--primary", type: "button", text: "Nochmal", onclick: function () { ansichtTraining(id); } });
      buehne.replaceChildren(el("div", { class: "ende" }, [
        el("h1", { class: "ende__titel", text: richtige === aufgaben.length ? "Alles richtig" : richtige >= aufgaben.length - 1 ? "Stark" : "Training beendet" }),
        el("p", { class: "lead", text: b.titel }),
        el("dl", { class: "bilanz" }, [
          el("div", { class: "bilanz__wert bilanz__wert--xp" }, [el("dt", { text: "XP" }), xpWert]),
          el("div", { class: "bilanz__wert" }, [el("dt", { text: "Richtig" }), el("dd", { class: "num", text: richtige + " von " + aufgaben.length })])
        ]),
        meldung,
        el("div", { class: "aktionen" }, [nochmal, el("a", { class: "btn", href: id === "mix" ? "#rechner" : "#rechner-" + id, text: id === "mix" ? "Zur Übersicht" : "Zu den Befehlen" })])
      ]));
      const h = buehne.querySelector("h1"); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true });

      function versuchen() {
        meldung.className = "feld__hilfe"; meldung.textContent = "Speichert …";
        speichern(richtige, aufgaben.length, xp).then(function () {
          meldung.textContent = "";
          if (window.MatheSozial) window.MatheSozial.rundeGespeichert(xp);
          document.dispatchEvent(new CustomEvent("mv:lektion-fertig", { detail: { lektionId: null, quelle: "rechner", xp: xp, richtige: richtige, gesamt: aufgaben.length, bestanden: true } }));
        }, function (f) {
          meldung.className = "feld__hilfe ist-fehler";
          const m = (f && f.message) || "";
          meldung.replaceChildren(/Zu schnell/.test(m) ? "Kurz warten, dann nochmal speichern. " : k.fehlerText(f) + " ",
            el("button", { class: "btn btn--klein", type: "button", text: "Nochmal speichern", onclick: versuchen }));
        });
      }
      versuchen();
    }

    k.seite([wurzel], b.titel + " · Training");
    zeige();
    return true;
  }

  // ---------- Router ----------
  function route(h) {
    if (window.MatheRechnerApp && window.MatheRechnerApp.route(h)) return true;
    if (h === "rechner") { ansichtUebersicht(); return true; }
    let m = h.match(/^rechner-training-([a-z]+)$/);
    if (m) return ansichtTraining(m[1]);
    m = h.match(/^rechner-([a-z]+)$/);
    if (m) return ansichtBereich(m[1]);
    return false;
  }

  window.MatheRechner = { route: route, _normal: normal, _ti: ti };
})();
