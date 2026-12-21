// Formeleingabe: Term lesen, als TeX zeigen, numerisch auswerten und auf Gleichheit prüfen.
// window.MatheFormel = { lesen, tex, wert, gleich, stammGleich, feld }
// Läuft auch in Node (für Tests): module.exports, wenn es kein window gibt.
(function (wurzel) {
  "use strict";

  // ---------- Text vorbereiten ----------
  const HOCH = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };

  function vorbereiten(text) {
    let s = String(text || "");
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, function (m) { return "^(" + m.split("").map(function (c) { return HOCH[c]; }).join("") + ")"; });
    s = s.replace(/[·×∙⋅]/g, "*").replace(/[−–—]/g, "-").replace(/÷|:/g, "/")
      .replace(/√/g, "sqrt").replace(/π/g, "pi").replace(/,/g, ".")
      .replace(/[{[]/g, "(").replace(/[}\]]/g, ")");
    // "f'(x) =", "F(x)=", "y =" vorne weglassen
    s = s.replace(/^\s*(?:[a-zA-Z]'*\s*\(\s*x\s*\)|y)\s*=/, "");
    // Integrationskonstante hinten weglassen: "+ C", "+c"
    s = s.replace(/\s*\+\s*[cC]\s*$/, "");
    return s;
  }

  // ---------- Zerlegen ----------
  const WOERTER = ["sqrt", "wurzel", "sin", "cos", "tan", "ln", "exp", "pi", "e", "x"];
  const FUNKTIONEN = { sqrt: "sqrt", wurzel: "sqrt", sin: "sin", cos: "cos", tan: "tan", ln: "ln", exp: "exp" };

  function fehler(text, pos) { const f = new Error(text); f.pos = pos; f.formel = true; return f; }

  function zerlegen(s) {
    const t = [];
    let i = 0, luecke = false;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; luecke = true; continue; }
      if (/[0-9.]/.test(c)) {
        let j = i;
        while (j < s.length && /[0-9.]/.test(s[j])) j++;
        const roh = s.slice(i, j);
        if ((roh.match(/\./g) || []).length > 1 || roh === ".") throw fehler("Die Zahl „" + roh + "“ verstehe ich nicht.", i);
        t.push({ art: "zahl", wert: Number(roh), pos: i, luecke: luecke });
        i = j;
      } else if (/[a-zA-Z]/.test(c)) {
        let j = i;
        while (j < s.length && /[a-zA-Z]/.test(s[j])) j++;
        const wort = s.slice(i, j).toLowerCase();
        let k = 0, erstes = true;
        while (k < wort.length) {
          const w = WOERTER.find(function (x) { return wort.startsWith(x, k); });
          if (!w) throw fehler("„" + s.slice(i + k, j) + "“ kenne ich nicht. Erlaubt sind x, e, pi, sin, cos, tan, ln, sqrt.", i + k);
          t.push({ art: FUNKTIONEN[w] ? "fn" : "name", wert: FUNKTIONEN[w] || w, pos: i + k, luecke: erstes ? luecke : false });
          k += w.length; erstes = false;
        }
        i = j;
      } else if ("+-*/^()|".indexOf(c) >= 0) {
        t.push({ art: c, pos: i, luecke: luecke });
        i++;
      } else {
        throw fehler("Das Zeichen „" + c + "“ kann ich nicht lesen.", i);
      }
      luecke = false;
    }
    t.push({ art: "ende", pos: s.length });
    return t;
  }

  // ---------- Lesen (rekursiver Abstieg) ----------
  // summe   := produkt (('+'|'-') produkt)*
  // produkt := '-'? faktor (('*'|'/')? faktor)*      (ohne Zeichen = Malpunkt)
  // faktor  := '-' faktor | potenz
  // potenz  := atom ('^' hochzahl)?
  // hochzahl:= ('-'|'+')? eng ('^' hochzahl)?          (e^2x heißt e^(2x), e^-x heißt e^(-x))
  // eng     := zahl 'x'? | atom
  function lesen(text) {
    const s = vorbereiten(text);
    if (!s.trim()) throw fehler("Gib einen Term ein.", 0);
    const t = zerlegen(s);
    let p = 0, betrag = 0;
    const blick = function () { return t[p]; };
    const nimm = function (art) {
      if (t[p].art !== art) throw fehler(art === ")" ? "Eine Klammer wird nicht geschlossen." : "Hier fehlt „" + art + "“.", t[p].pos);
      return t[p++];
    };

    function startetAtom(tok) {
      return tok.art === "zahl" || tok.art === "name" || tok.art === "fn" || tok.art === "(" || (tok.art === "|" && betrag === 0);
    }

    function summe() {
      let a = produkt();
      while (blick().art === "+" || blick().art === "-") {
        const op = t[p++].art;
        const b = produkt();
        a = { t: op === "+" ? "add" : "sub", a: a, b: b };
      }
      return a;
    }

    function produkt() {
      let minus = false;
      if (blick().art === "-") { p++; minus = true; }
      else if (blick().art === "+") p++;
      let a = faktor();
      for (;;) {
        const tok = blick();
        if (tok.art === "*" || tok.art === "/") {
          p++;
          const b = faktor();
          a = { t: tok.art === "*" ? "mul" : "div", a: a, b: b };
        } else if (startetAtom(tok)) {
          a = { t: "mul", a: a, b: faktor(), still: true };
        } else break;
      }
      return minus ? { t: "neg", a: a } : a;
    }

    function faktor() {
      if (blick().art === "-") { p++; return { t: "neg", a: faktor() }; }
      if (blick().art === "+") { p++; return faktor(); }
      return potenz();
    }

    function potenz() {
      const basis = atom();
      if (blick().art === "^") { p++; return { t: "pow", a: basis, b: hochzahl() }; }
      return basis;
    }

    function hochzahl() {
      let minus = false;
      if (blick().art === "-") { p++; minus = true; }
      else if (blick().art === "+") p++;
      let a = eng();
      if (blick().art === "^") { p++; a = { t: "pow", a: a, b: hochzahl() }; }
      return minus ? { t: "neg", a: a } : a;
    }

    function eng() {
      const tok = blick();
      if (tok.art === "zahl" && t[p + 1].art === "name" && t[p + 1].wert === "x" && !t[p + 1].luecke) {
        p += 2;
        return { t: "mul", a: { t: "num", v: tok.wert }, b: { t: "x" }, still: true };
      }
      return atom();
    }

    function atom() {
      const tok = blick();
      if (tok.art === "zahl") { p++; return { t: "num", v: tok.wert }; }
      if (tok.art === "name") {
        p++;
        if (tok.wert === "x") return { t: "x" };
        return { t: "konst", n: tok.wert };
      }
      if (tok.art === "fn") {
        p++;
        let arg;
        if (blick().art === "(") { p++; arg = summe(); nimm(")"); }
        else if (blick().art === "^" && tok.wert !== "sqrt") {
          throw fehler("Schreib Potenzen von Funktionen mit Klammern, z. B. (sin(x))^2.", blick().pos);
        } else {
          if (blick().art === "ende") throw fehler("Nach „" + tok.wert + "“ fehlt etwas.", blick().pos);
          let minus = false;
          if (blick().art === "-") { p++; minus = true; }
          arg = eng();
          if (blick().art === "^") { p++; arg = { t: "pow", a: arg, b: hochzahl() }; }
          if (minus) arg = { t: "neg", a: arg };
        }
        return tok.wert === "exp" ? { t: "pow", a: { t: "konst", n: "e" }, b: arg } : { t: "fn", n: tok.wert, a: arg };
      }
      if (tok.art === "(") {
        p++;
        const innen = summe();
        nimm(")");
        return innen;
      }
      if (tok.art === "|" && betrag === 0) {
        p++; betrag++;
        const innen = summe();
        betrag--;
        if (blick().art !== "|") throw fehler("Der Betrag wird nicht mit | geschlossen.", blick().pos);
        p++;
        return { t: "abs", a: innen };
      }
      if (tok.art === "ende") throw fehler("Der Term hört zu früh auf.", tok.pos);
      if (tok.art === ")") throw fehler("Hier ist eine Klammer zu viel.", tok.pos);
      throw fehler("„" + tok.art + "“ steht hier an einer seltsamen Stelle.", tok.pos);
    }

    const baum = summe();
    if (blick().art !== "ende") {
      throw fehler(blick().art === ")" ? "Hier ist eine Klammer zu viel." : "Ab hier verstehe ich den Term nicht.", blick().pos);
    }
    return baum;
  }

  // ---------- Auswerten ----------
  function wert(b, x) {
    switch (b.t) {
      case "num": return b.v;
      case "x": return x;
      case "konst": return b.n === "e" ? Math.E : Math.PI;
      case "neg": return -wert(b.a, x);
      case "add": return wert(b.a, x) + wert(b.b, x);
      case "sub": return wert(b.a, x) - wert(b.b, x);
      case "mul": return wert(b.a, x) * wert(b.b, x);
      case "div": return wert(b.a, x) / wert(b.b, x);
      case "pow": return potenzWert(wert(b.a, x), b.b, x);
      case "abs": return Math.abs(wert(b.a, x));
      case "fn": {
        const a = wert(b.a, x);
        if (b.n === "sqrt") return a < 0 ? NaN : Math.sqrt(a);
        if (b.n === "ln") return a <= 0 ? NaN : Math.log(a);
        return Math[b.n](a);
      }
    }
    return NaN;
  }
  // Negative Basis: nur ganzzahlige Hochzahl oder Brüche mit ungeradem Nenner (wie im Unterricht x^(1/3) nur für x >= 0).
  function potenzWert(basis, hochBaum, x) {
    const h = wert(hochBaum, x);
    if (basis < 0 && !Number.isInteger(h)) return NaN;
    return Math.pow(basis, h);
  }

  // ---------- TeX ----------
  const RANG = { add: 1, sub: 1, neg: 2, mul: 2, div: 3, pow: 4, num: 5, x: 5, konst: 5, fn: 5, abs: 5 };
  function zahlTex(v) {
    let s = String(Math.round(v * 1e9) / 1e9);
    if (/e/.test(s)) s = String(v);
    return s.replace(".", "{,}");
  }
  function klammer(s) { return "\\left(" + s + "\\right)"; }
  function beginntMitZahl(b) {
    if (b.t === "num") return true;
    if (b.t === "mul" || b.t === "pow") return beginntMitZahl(b.a);
    return false;
  }
  function tex(b) {
    switch (b.t) {
      case "num": return zahlTex(b.v);
      case "x": return "x";
      case "konst": return b.n === "e" ? "e" : "\\pi";
      case "neg": {
        const innen = tex(b.a);
        return "-" + (RANG[b.a.t] <= 1 || b.a.t === "neg" ? klammer(innen) : innen);
      }
      case "add": return tex(b.a) + "+" + (b.b.t === "neg" ? klammer(tex(b.b)) : tex(b.b));
      case "sub": return tex(b.a) + "-" + (RANG[b.b.t] <= 1 || b.b.t === "neg" ? klammer(tex(b.b)) : tex(b.b));
      case "mul": {
        let l = tex(b.a), r = tex(b.b);
        if (RANG[b.a.t] <= 1) l = klammer(l);
        if (RANG[b.b.t] <= 2) r = klammer(r);
        const punkt = beginntMitZahl(b.b) && RANG[b.b.t] > 2 || (b.a.t === "div" && b.b.t === "div");
        return l + (punkt ? "\\cdot " : " ") + r;
      }
      case "div": return "\\frac{" + tex(b.a) + "}{" + tex(b.b) + "}";
      case "pow": {
        let basis = tex(b.a);
        if (RANG[b.a.t] < 5 || b.a.t === "fn" && b.a.n !== "sqrt" || b.a.t === "num" && b.a.v < 0) basis = klammer(basis);
        return basis + "^{" + tex(b.b) + "}";
      }
      case "abs": return "\\left|" + tex(b.a) + "\\right|";
      case "fn": {
        if (b.n === "sqrt") return "\\sqrt{" + tex(b.a) + "}";
        const arg = tex(b.a);
        return "\\" + b.n + (/\\frac/.test(arg) ? klammer(arg) : "(" + arg + ")");
      }
    }
    return "";
  }

  // ---------- Vergleichen ----------
  // Feste Stellen im Bereich [von, bis], leicht verschoben, damit keine "schönen" Zahlen getroffen werden.
  function stellen(bereich, n) {
    const von = bereich[0], bis = bereich[1], aus = [];
    for (let i = 0; i < n; i++) aus.push(von + (bis - von) * (i + 0.5 + 0.37 * Math.sin(7.3 * i + 1.1)) / n);
    return aus;
  }
  function nah(a, b, skala) { return Math.abs(a - b) <= 1e-7 * (1 + skala); }

  // Gleicher Wert an allen Stellen, an denen die Referenz definiert ist.
  function gleich(nutzer, referenz, bereich) {
    let treffer = 0;
    for (const x of stellen(bereich || [-2, 2], 14)) {
      const r = wert(referenz, x);
      if (!isFinite(r)) continue;
      const u = wert(nutzer, x);
      if (!isFinite(u) || !nah(u, r, Math.abs(r))) return false;
      treffer++;
    }
    return treffer >= 6;
  }

  // Stammfunktion: Unterschied zur Referenz überall dieselbe Konstante.
  function stammGleich(nutzer, referenz, bereich) {
    let d0 = null, s0 = 0, treffer = 0;
    for (const x of stellen(bereich || [-2, 2], 14)) {
      const r = wert(referenz, x);
      if (!isFinite(r)) continue;
      const u = wert(nutzer, x);
      if (!isFinite(u)) return false;
      const d = u - r;
      if (d0 === null) { d0 = d; s0 = Math.abs(r) + Math.abs(u); }
      else if (!nah(d, d0, Math.abs(r) + Math.abs(u) + s0)) return false;
      treffer++;
    }
    return treffer >= 6;
  }

  const MatheFormel = { vorbereiten: vorbereiten, lesen: lesen, tex: tex, wert: wert, gleich: gleich, stammGleich: stammGleich };

  // ---------- Eingabefeld mit Vorschau und Tastenfeld ----------
  // feld({ id, beschriftung, beiEnter, platzhalter, tastenExtern }) -> { knoten, eingabe, tasten, text(), baum(), leeren(), fokus(), sperren(an) }
  // tastenExtern: Tastenfeld nicht im Knoten, sondern selbst platzieren (feld.tasten).
  const TASTEN = [
    [["7"], ["8"], ["9"], ["÷", "/"], ["(", "("], [")", ")"]],
    [["4"], ["5"], ["6"], ["×", "*"], ["x", "x", "taste--x"], ["xⁿ", "^", null, "Hochzahl"]],
    [["1"], ["2"], ["3"], ["−", "-"], ["eˣ", "e^(|)", null, "e hoch"], ["√", "sqrt(|)", null, "Wurzel"]],
    [["0"], [","], ["π", "pi"], ["+", "+"], ["ln", "ln(|)"], ["x²", "^2", null, "hoch 2"]],
    [["sin", "sin(|)"], ["cos", "cos(|)"], ["←", "links", "taste--steuer", "Cursor nach links"], ["→", "rechts", "taste--steuer", "Cursor nach rechts"], ["⌫", "loeschen", "taste--steuer taste--breit", "Löschen"]]
  ];

  function feld(o) {
    if (typeof document === "undefined") return null;
    const id = o.id || "formel-" + Math.random().toString(36).slice(2, 8);
    const grob = !!(window.matchMedia && (window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(hover: none)").matches)) || navigator.maxTouchPoints > 0 && window.innerWidth < 900;
    const mk = function (tag, attrs, kinder) {
      const n = document.createElement(tag);
      for (const k in attrs || {}) {
        if (attrs[k] == null) continue;
        if (k === "class") n.className = attrs[k];
        else if (k === "text") n.textContent = attrs[k];
        else if (k.startsWith("on")) n.addEventListener(k.slice(2), attrs[k]);
        else n.setAttribute(k, attrs[k]);
      }
      (kinder || []).forEach(function (c) { if (c != null) n.append(c); });
      return n;
    };

    const eingabe = mk("input", {
      id: id, class: "formel__eingabe", type: "text", autocomplete: "off", autocorrect: "off", autocapitalize: "off",
      spellcheck: "false", enterkeyhint: "done", inputmode: grob ? "none" : "text",
      "aria-describedby": id + "-vorschau"
    });
    const vorschau = mk("div", { class: "formel__vorschau", id: id + "-vorschau", "aria-live": "polite" });
    let letzterBaum = null;

    function zeigen() {
      const text = eingabe.value;
      letzterBaum = null;
      vorschau.classList.remove("ist-fehler");
      if (!text.trim()) { vorschau.replaceChildren(mk("span", { class: "formel__platzhalter", text: o.platzhalter || "Vorschau" })); return; }
      try {
        letzterBaum = lesen(text);
        const s = mk("span", { class: "tex" });
        const t = tex(letzterBaum);
        if (window.katex) window.katex.render(t, s, { throwOnError: false });
        else s.textContent = text;
        vorschau.replaceChildren(s);
      } catch (f) {
        vorschau.classList.add("ist-fehler");
        vorschau.replaceChildren(mk("span", { text: f.formel ? f.message : "Den Term verstehe ich nicht." }));
      }
    }

    function einfuegen(roh) {
      const a = eingabe.selectionStart ?? eingabe.value.length, z = eingabe.selectionEnd ?? a;
      const cursor = roh.indexOf("|");
      const text = roh.replace("|", "");
      eingabe.value = eingabe.value.slice(0, a) + text + eingabe.value.slice(z);
      const neu = a + (cursor >= 0 ? cursor : text.length);
      eingabe.setSelectionRange(neu, neu);
      zeigen();
    }

    function taste(t) {
      const [beschr, wertRoh, klasse, name] = t;
      const w = wertRoh || beschr;
      return mk("button", {
        type: "button", class: "taste" + (klasse ? " " + klasse : ""), tabindex: "-1", "aria-label": name || null,
        onpointerdown: function (e) { e.preventDefault(); },
        onclick: function () {
          if (eingabe.disabled) return;
          const a = eingabe.selectionStart ?? eingabe.value.length;
          if (w === "links") eingabe.setSelectionRange(Math.max(0, a - 1), Math.max(0, a - 1));
          else if (w === "rechts") eingabe.setSelectionRange(a + 1, a + 1);
          else if (w === "loeschen") {
            const z = eingabe.selectionEnd ?? a;
            if (z > a) { eingabe.value = eingabe.value.slice(0, a) + eingabe.value.slice(z); eingabe.setSelectionRange(a, a); }
            else if (a > 0) { eingabe.value = eingabe.value.slice(0, a - 1) + eingabe.value.slice(a); eingabe.setSelectionRange(a - 1, a - 1); }
            zeigen();
          } else einfuegen(w);
          if (!grob) eingabe.focus();
        }
      }, [beschr]);
    }

    const tastenfeld = mk("div", { class: "tastenfeld", role: "group", "aria-label": "Tasten für Formeln", hidden: grob ? null : "" },
      TASTEN.map(function (zeile) { return mk("div", { class: "tastenfeld__zeile" }, zeile.map(taste)); }));

    const umschalter = mk("button", { type: "button", class: "formel__umschalten", "aria-expanded": String(grob), onclick: function () {
      if (grob) {
        // Handy: zwischen eigenem Tastenfeld und Systemtastatur wechseln
        const system = eingabe.getAttribute("inputmode") === "none";
        eingabe.setAttribute("inputmode", system ? "text" : "none");
        tastenfeld.hidden = system;
        umschalter.textContent = system ? "Formeltasten" : "Tastatur";
        umschalter.setAttribute("aria-expanded", String(!system));
        eingabe.blur(); eingabe.focus();
      } else {
        tastenfeld.hidden = !tastenfeld.hidden;
        umschalter.setAttribute("aria-expanded", String(!tastenfeld.hidden));
        umschalter.textContent = tastenfeld.hidden ? "Formeltasten" : "Tasten ausblenden";
        eingabe.focus();
      }
    } }, [grob ? "Tastatur" : "Formeltasten"]);

    eingabe.addEventListener("input", zeigen);
    eingabe.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); if (o.beiEnter) o.beiEnter(); }
    });

    const knoten = mk("div", { class: "formel" }, [
      mk("div", { class: "formel__zeile" }, [
        o.beschriftung ? mk("label", { class: "formel__beschriftung", for: id }, [o.beschriftung]) : null,
        eingabe
      ]),
      vorschau,
      mk("div", { class: "formel__werkzeug" }, [
        mk("span", { class: "formel__tipp", text: "z. B. 3x^2, e^(2x), sqrt(x), ln(x), sin(2x)" }),
        umschalter
      ]),
      o.tastenExtern ? null : tastenfeld
    ]);
    zeigen();

    return {
      knoten: knoten, eingabe: eingabe, tasten: tastenfeld,
      text: function () { return eingabe.value; },
      baum: function () { return letzterBaum; },
      leeren: function () { eingabe.value = ""; zeigen(); },
      fokus: function () { eingabe.focus({ preventScroll: true }); },
      sperren: function (an) { eingabe.disabled = !!an; knoten.classList.toggle("ist-gesperrt", !!an); }
    };
  }
  MatheFormel.feld = feld;

  if (typeof window !== "undefined") window.MatheFormel = MatheFormel;
  if (typeof module !== "undefined" && module.exports) module.exports = MatheFormel;
})(this);
