// Eigener Taschenrechner im Rechner-Tab: rechnet und zeichnet mit der Schreibweise der TI-Nspire-CAS-App.
// Routen:
//   #rechner-rechnen            Rechner mit Verlauf, Tasten, Befehlssuche
//   #rechner-graph              Graphen mit Nullstellen, Extrema, Wendepunkten, Schnittpunkten
//   #rechner-speedrun           Start: Bereich wählen, Kurs-Bestenliste
//   #rechner-speedrun-<bereich> Lauf auf Zeit (10 Aufgaben)
//   #rechner-ueben-<bereich>    dieselben Aufgaben ohne Uhr, mit Tipps und Lösungsweg (5 Aufgaben, XP)
// Dazu ein schwebender Rechner-Knopf in Lektionen (#lektion-…) mit passenden Befehlen zur Aufgabe.
// Rechenkern: js/cas.js (window.MatheCAS). Aufgaben: js/rechner-aufgaben.js. Bestenliste: supabase/19-rechner-speedrun.sql.
(function () {
  "use strict";

  const K = function () { return window.MatheKern; };
  const A = function () { return window.MatheApp; };
  const C = function () { return window.MatheCAS; };
  const AUF = function () { return window.RECHNER_AUFGABEN; };
  const SPEICHER_KEY = "mathe-vorabi-rechner-app-v1";
  const SPEEDRUN_ANZAHL = 10, UEBEN_ANZAHL = 5;
  const STRAFE_FALSCH = 10000, STRAFE_SKIP = 30000, STRAFE_TIPP = 10000;
  const THEMA = { analysis: "kurvendiskussion", integral: "efunktion", stochastik: "stochastik", geometrie: "geometrie", mix: "kurvendiskussion" };
  let zaehler = 0;

  // ---------- Speicher ----------
  function laden() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(SPEICHER_KEY) || "{}") || {}; } catch (e) { s = {}; }
    return {
      defs: Array.isArray(s.defs) ? s.defs.slice(-40) : [],
      verlauf: Array.isArray(s.verlauf) ? s.verlauf.slice(-60) : [],
      grad: !!s.grad,
      graph: Array.isArray(s.graph) && s.graph.length ? s.graph : [{ term: "x^3-3x", an: true }, { term: "", an: true }, { term: "", an: true }, { term: "", an: true }],
      analyse: s.analyse || { nullstellen: true, extrema: true, wende: false, schnitt: true },
      rekorde: s.rekorde || {}
    };
  }
  let zustand = laden();
  function sichern() { try { localStorage.setItem(SPEICHER_KEY, JSON.stringify(zustand)); } catch (e) { /* privater Modus */ } }

  let env = null;
  function speicher() {
    if (!env) {
      env = C().neuerSpeicher();
      env.grad = zustand.grad;
      zustand.defs.forEach(function (d) { C().ausfuehren(d, env); });
    }
    return env;
  }
  function defName(eingabe) {
    const m = eingabe.match(/^\s*define\s+([^\s(=]+)/i) || eingabe.match(/^\s*([^\s(:=]+)\s*(\([^)]*\))?\s*:=/) || eingabe.match(/->\s*([^\s]+)\s*$/);
    return m ? m[1].toLowerCase() : null;
  }
  function definitionMerken(eingabe) {
    const n = defName(eingabe);
    if (!n) return;
    zustand.defs = zustand.defs.filter(function (d) { return defName(d) !== n; });
    zustand.defs.push(eingabe);
  }

  // ---------- Katalog: Befehle schnell finden ----------
  // v: Vorlage, | markiert die Schreibmarke
  const KATALOG = [
    { n: "solve", v: "solve(|,x)", s: "solve(Gleichung,x)", w: "Gleichung lösen, auch Schnittstellen", t: "lösen gleichung nullstelle schnittpunkt schnittstelle gleichsetzen" },
    { n: "nSolve", v: "nSolve(|,x)", s: "nSolve(Gleichung,x,Start)", w: "Eine Lösung numerisch, nahe am Startwert", t: "näherung numerisch lösen" },
    { n: "zeros", v: "zeros(|,x)", s: "zeros(Term,x)", w: "Alle Nullstellen als Liste", t: "nullstellen nullstelle schnittpunkt x-achse" },
    { n: "d", v: "d(|,x)", s: "d(Term,x) · d(Term,x,2)", w: "Ableitung, auch zweite und dritte", t: "ableitung ableiten steigung tangente differenzieren" },
    { n: "d(…)|x=", v: "d(|,x)|x=", s: "d(Term,x)|x=Stelle", w: "Steigung an einer Stelle", t: "steigung stelle ableitung tangente" },
    { n: "∫", v: "∫(|,x,a,b)", s: "∫(Term,x,a,b)", w: "Bestimmtes Integral", t: "integral fläche flächeninhalt integrieren bestimmt" },
    { n: "∫ unbestimmt", v: "∫(|,x)", s: "∫(Term,x)", w: "Stammfunktion", t: "stammfunktion integral unbestimmt aufleiten" },
    { n: "nInt", v: "nInt(|,x,a,b)", s: "nInt(Term,x,a,b)", w: "Integral numerisch", t: "integral numerisch fläche" },
    { n: "fMax", v: "fMax(|,x)", s: "fMax(Term,x) · fMax(Term,x,a,b)", w: "Stelle des Maximums", t: "hochpunkt maximum extrem extremstelle größter" },
    { n: "fMin", v: "fMin(|,x)", s: "fMin(Term,x) · fMin(Term,x,a,b)", w: "Stelle des Minimums", t: "tiefpunkt minimum extrem extremstelle kleinster" },
    { n: "tangentLine", v: "tangentLine(|,x,)", s: "tangentLine(Term,x,Stelle)", w: "Gleichung der Tangente", t: "tangente tangentengleichung" },
    { n: "normalLine", v: "normalLine(|,x,)", s: "normalLine(Term,x,Stelle)", w: "Gleichung der Normalen", t: "normale senkrecht" },
    { n: "limit", v: "limit(|,x,∞)", s: "limit(Term,x,Stelle)", w: "Grenzwert", t: "grenzwert unendlich asymptote verhalten" },
    { n: "Define", v: "Define f(x)=|", s: "Define f(x)=Term", w: "Funktion speichern", t: "definieren funktion speichern festlegen" },
    { n: ":=", v: "|:=", s: "a:=Wert", w: "Wert in Variable speichern", t: "speichern variable zuweisen" },
    { n: "|", v: "|x=", s: "Ausdruck|x=Wert", w: "Wert einsetzen", t: "einsetzen mit bedingung" },
    { n: "approx", v: "approx(|)", s: "approx(Ausdruck)", w: "Als Dezimalzahl", t: "dezimal näherung komma runden" },
    { n: "expand", v: "expand(|)", s: "expand(Term)", w: "Ausmultiplizieren", t: "ausmultiplizieren klammer auflösen" },
    { n: "binomPdf", v: "binomPdf(|,,)", s: "binomPdf(n,p,k)", w: "P(X=k), genau k Treffer", t: "binomial genau treffer wahrscheinlichkeit bernoulli" },
    { n: "binomCdf", v: "binomCdf(|,,,)", s: "binomCdf(n,p,untere,obere)", w: "P(a≤X≤b), höchstens, mindestens", t: "binomial höchstens mindestens kumuliert summe wahrscheinlichkeit" },
    { n: "invBinom", v: "invBinom(|,,)", s: "invBinom(Wahrscheinlichkeit,n,p)", w: "Kleinstes k mit P(X≤k)≥Wert", t: "kleinstes k quantil umkehrung binomial" },
    { n: "normCdf", v: "normCdf(|,,,)", s: "normCdf(untere,obere,μ,σ)", w: "Wahrscheinlichkeit bei Normalverteilung", t: "normalverteilung gauß glocke wahrscheinlichkeit sigma" },
    { n: "normPdf", v: "normPdf(|,,)", s: "normPdf(x,μ,σ)", w: "Dichte der Normalverteilung", t: "dichte glockenkurve gauß" },
    { n: "invNorm", v: "invNorm(|,,)", s: "invNorm(Fläche,μ,σ)", w: "Grenze zu einer Wahrscheinlichkeit", t: "umkehrung normalverteilung quantil grenze" },
    { n: "nCr", v: "nCr(|,)", s: "nCr(n,k)", w: "Binomialkoeffizient", t: "binomialkoeffizient kombinationen auswahl über" },
    { n: "!", v: "|!", s: "n!", w: "Fakultät", t: "fakultät anordnungen" },
    { n: "dotP", v: "dotP(|,)", s: "dotP(u,v)", w: "Skalarprodukt", t: "skalarprodukt orthogonal senkrecht winkel" },
    { n: "crossP", v: "crossP(|,)", s: "crossP(u,v)", w: "Kreuzprodukt", t: "kreuzprodukt vektorprodukt normalenvektor ebene fläche" },
    { n: "norm", v: "norm(|)", s: "norm(v)", w: "Länge eines Vektors", t: "betrag länge abstand vektor" },
    { n: "unitV", v: "unitV(|)", s: "unitV(v)", w: "Einheitsvektor", t: "einheitsvektor normieren" },
    { n: "cos⁻¹", v: "cos⁻¹(|)", s: "cos⁻¹(Wert)", w: "Winkel aus dem Kosinus", t: "winkel arccos umkehrung kosinus" },
    { n: "rref", v: "rref([|])", s: "rref([1,2,3;4,5,6])", w: "Gleichungssystem in Stufenform", t: "gauß lgs gleichungssystem matrix stufenform" },
    { n: "solve and", v: "solve(| and ,{x,y})", s: "solve(Gl1 and Gl2,{x,y})", w: "Lineares Gleichungssystem", t: "gleichungssystem lgs zwei gleichungen schnitt geraden" },
    { n: "ln", v: "ln(|)", s: "ln(x)", w: "Natürlicher Logarithmus", t: "logarithmus ln e-funktion" },
    { n: "√", v: "√(|)", s: "√(x)", w: "Wurzel", t: "wurzel quadratwurzel" },
    { n: "abs", v: "abs(|)", s: "abs(x)", w: "Betrag, z. B. für Flächen", t: "betrag fläche positiv" },
    { n: "round", v: "round(|,2)", s: "round(Zahl,Stellen)", w: "Runden", t: "runden stellen" }
  ];
  function finde(name) { return KATALOG.find(function (k) { return k.n === name; }); }
  function suchen(q) {
    q = q.trim().toLowerCase();
    if (!q) return KATALOG.slice(0, 8);
    const treffer = [];
    KATALOG.forEach(function (k) {
      const n = k.n.toLowerCase();
      let p = 0;
      if (n === q) p = 100;
      else if (n.indexOf(q) === 0) p = 80;
      else if (k.t.split(" ").some(function (w) { return w.indexOf(q) === 0; })) p = 60;
      else if ((k.w + " " + k.t).toLowerCase().indexOf(q) >= 0) p = 40;
      if (p) treffer.push({ k: k, p: p });
    });
    return treffer.sort(function (a, b) { return b.p - a.p; }).map(function (t) { return t.k; });
  }

  // Passende Befehle zu einem Aufgabentext (für die Hilfe in Lektionen)
  const STICHWORTE = [
    [/ableitung|steigung|änderungsrate/i, ["d(…)|x=", "d"]],
    [/tangente/i, ["tangentLine"]],
    [/normale\b/i, ["normalLine"]],
    [/nullstelle|schnittpunkt|schneid|gleichung|löse/i, ["solve", "zeros"]],
    [/hochpunkt|tiefpunkt|extrem|maxim|minim/i, ["fMax", "fMin"]],
    [/wendepunkt|wendestelle|krümmung/i, ["d", "solve"]],
    [/integral|fläche|stammfunktion|mittelwert/i, ["∫", "∫ unbestimmt"]],
    [/grenzwert|unendlich|asymptot/i, ["limit"]],
    [/binomial|treffer|bernoulli|höchstens|mindestens|genau/i, ["binomPdf", "binomCdf"]],
    [/normalvert|gauß|glocke|σ|μ/i, ["normCdf", "invNorm"]],
    [/vektor|betrag|länge|abstand/i, ["norm", "dotP"]],
    [/winkel|orthogonal|senkrecht/i, ["dotP", "cos⁻¹"]],
    [/ebene|normalenvektor|kreuzprodukt/i, ["crossP", "dotP"]],
    [/wahrscheinlichkeit/i, ["binomCdf", "normCdf"]]
  ];
  function passendeBefehle(textInhalt) {
    const aus = [];
    STICHWORTE.forEach(function (s) { if (s[0].test(textInhalt)) s[1].forEach(function (n) { if (aus.indexOf(n) < 0) aus.push(n); }); });
    return aus.slice(0, 6);
  }

  // ---------- Rechner-Baustein ----------
  const TASTEN = {
    Analysis: ["d(|,x)", "∫(|,x,a,b)", "solve(|,x)", "nSolve(|,x)", "zeros(|,x)", "fMax(|,x)", "fMin(|,x)", "tangentLine(|,x,)", "Define f(x)=|", "f(|)"],
    Stochastik: ["binomPdf(|,,)", "binomCdf(|,,,)", "invBinom(|,,)", "normCdf(|,,,)", "invNorm(|,,)", "nCr(|,)", "-∞", "∞"],
    Vektoren: ["[|]", "dotP(|,)", "crossP(|,)", "norm(|)", "unitV(|)", "cos⁻¹(|)", "rref([|])"],
    Zeichen: ["^", "√(|)", "e^(|)", "ln(|)", "π", "(", ")", ",", "|x=", ":=", "≤", "≥", "and"]
  };

  function rechnerBauen(opt) {
    opt = opt || {};
    const k = K(), el = k.el;
    const id = "tr-" + (++zaehler);
    let verlaufIdx = -1;

    const schirm = el("ol", { class: "tr-schirm", "aria-label": "Verlauf", "aria-live": "polite" });
    const eingabe = el("input", { id: id, type: "text", class: "tr-eingabe__feld", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", enterkeyhint: "go", placeholder: opt.platzhalter || "z. B. solve(x^2-4=0,x)", "aria-label": "Eingabe" });
    const vorschlag = el("div", { class: "tr-vorschlag", role: "group", "aria-label": "Passende Befehle" });
    const gleich = el("button", { class: "btn btn--primary tr-eingabe__los", type: "submit", "aria-label": "Rechnen", text: "=" });
    const naeherung = el("button", { class: "btn tr-eingabe__los", type: "button", title: "Als Dezimalzahl", "aria-label": "Als Dezimalzahl rechnen", text: "≈", onclick: function () { rechnen(true); } });
    const form = el("form", { class: "tr-eingabe", novalidate: "" }, [eingabe, gleich, naeherung]);
    form.addEventListener("submit", function (e) { e.preventDefault(); rechnen(false); });

    function zeile(z) {
      const li = el("li", { class: "tr-zeile" + (z.fehler ? " ist-fehler" : "") });
      const ein = el("button", { type: "button", class: "tr-zeile__ein", title: "Eingabe übernehmen", text: z.ein, onclick: function () { setzen(z.ein); } });
      li.append(ein);
      if (z.fehler) {
        li.append(el("p", { class: "tr-zeile__fehler", text: z.fehler }));
        if (z.tipp) li.append(el("p", { class: "tr-zeile__tipp", text: z.tipp }));
      } else {
        li.append(el("button", { type: "button", class: "tr-zeile__aus", title: "Ergebnis einfügen", text: z.aus, onclick: function () { einfuegen(z.aus === "Fertig" ? "" : z.aus); } }));
        if (z.hinweis) li.append(el("p", { class: "tr-zeile__tipp", text: z.hinweis }));
      }
      return li;
    }
    function verlaufZeigen() {
      const liste = opt.kompakt ? (opt.verlauf || []) : zustand.verlauf;
      schirm.replaceChildren.apply(schirm, liste.length ? liste.map(zeile) : [el("li", { class: "tr-leer", text: opt.leerText || "Tippe einen Befehl und drücke =. Unten findest du Tasten und die Befehlssuche." })]);
      schirm.scrollTop = schirm.scrollHeight;
    }

    function rechnen(dezimal) {
      const text = eingabe.value.trim();
      if (!text) { eingabe.focus(); return; }
      // Wie im Rechner: eine Kommazahl in der Eingabe macht das Ergebnis dezimal
      const r = C().ausfuehren(dezimal ? "approx(" + text + ")" : text, speicher(), { dezimal: /(^|[^0-9])\.?\d*\.\d/.test(text) });
      if (r.fertig || (!r.fehler && defName(text))) { definitionMerken(text); }
      const z = { ein: text, aus: r.ausgabe, fehler: r.fehler, tipp: r.tipp, hinweis: r.hinweis };
      const liste = opt.kompakt ? (opt.verlauf = opt.verlauf || []) : zustand.verlauf;
      liste.push(z);
      if (liste.length > 60) liste.splice(0, liste.length - 60);
      if (!opt.kompakt) sichern(); else { sichern(); }
      verlaufZeigen();
      if (!r.fehler) { eingabe.value = ""; vorschlaegeZeigen(); }
      else eingabe.select();
      verlaufIdx = -1;
      if (opt.beiErgebnis) opt.beiErgebnis(r, text);
      eingabe.focus({ preventScroll: true });
    }

    function setzen(t) { eingabe.value = t; eingabe.focus({ preventScroll: true }); try { eingabe.setSelectionRange(t.length, t.length); } catch (e) { /* alt */ } vorschlaegeZeigen(); }
    function einfuegen(vorlage, ersetzeWort) {
      const s = eingabe.selectionStart == null ? eingabe.value.length : eingabe.selectionStart;
      const e = eingabe.selectionEnd == null ? s : eingabe.selectionEnd;
      let anfang = s;
      if (ersetzeWort) { const m = eingabe.value.slice(0, s).match(/[A-Za-zÄÖÜäöüß]+$/); if (m) anfang = s - m[0].length; }
      const pos = vorlage.indexOf("|") >= 0 && vorlage !== "|x=" ? vorlage.indexOf("|") : vorlage.length;
      const t = vorlage === "|x=" ? vorlage : vorlage.replace("|", "");
      eingabe.value = eingabe.value.slice(0, anfang) + t + eingabe.value.slice(e);
      const neu = anfang + (vorlage === "|x=" ? t.length : pos);
      eingabe.focus({ preventScroll: true });
      try { eingabe.setSelectionRange(neu, neu); } catch (err) { /* alt */ }
      vorschlaegeZeigen();
    }

    // Autovervollständigen beim Tippen
    let aktuelleVorschlaege = [];
    function vorschlaegeZeigen() {
      const s = eingabe.selectionStart == null ? eingabe.value.length : eingabe.selectionStart;
      const m = eingabe.value.slice(0, s).match(/[A-Za-zÄÖÜäöüß]+$/);
      let liste = [];
      if (m && m[0].length >= 1 && !/^(x|y|z|t|a|b|n|p|k)$/i.test(m[0])) liste = suchen(m[0]).slice(0, 5);
      else if (!eingabe.value && opt.vorschlaege) liste = opt.vorschlaege.map(finde).filter(Boolean);
      aktuelleVorschlaege = liste;
      vorschlag.replaceChildren.apply(vorschlag, liste.map(function (kk) {
        return el("button", { type: "button", class: "tr-chip", title: kk.w, onclick: function () { einfuegen(kk.v, !!m); } }, [el("code", { class: "ti-code", text: kk.s })]);
      }));
    }
    eingabe.addEventListener("input", vorschlaegeZeigen);
    eingabe.addEventListener("keydown", function (e) {
      if (e.key === "Tab" && !e.shiftKey && aktuelleVorschlaege.length && /[A-Za-z]$/.test(eingabe.value.slice(0, eingabe.selectionStart || 0))) {
        e.preventDefault(); einfuegen(aktuelleVorschlaege[0].v, true);
      } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        const liste = (opt.kompakt ? (opt.verlauf || []) : zustand.verlauf).map(function (z) { return z.ein; });
        if (!liste.length) return;
        e.preventDefault();
        verlaufIdx = e.key === "ArrowUp" ? (verlaufIdx < 0 ? liste.length - 1 : Math.max(0, verlaufIdx - 1)) : (verlaufIdx < 0 ? -1 : verlaufIdx + 1);
        if (verlaufIdx >= liste.length) verlaufIdx = -1;
        eingabe.value = verlaufIdx < 0 ? "" : liste[verlaufIdx];
      }
    });

    // Tasten in Gruppen
    const gruppen = Object.keys(TASTEN);
    let gruppe = opt.gruppe || gruppen[0];
    const reiter = el("div", { class: "tr-tasten__reiter", role: "group", "aria-label": "Tastengruppe" });
    const feld = el("div", { class: "tr-tasten__feld" });
    function tastenZeigen() {
      reiter.replaceChildren.apply(reiter, gruppen.map(function (g) {
        return el("button", { type: "button", class: "tr-tasten__gruppe", "aria-pressed": String(g === gruppe), text: g, onclick: function () { gruppe = g; tastenZeigen(); } });
      }));
      feld.replaceChildren.apply(feld, TASTEN[gruppe].map(function (t) {
        const anzeige = /^Define/.test(t) ? "Define" : /^[A-Za-z∫√⁻¹]+.*\(/.test(t) && t.indexOf("(") > 0 ? t.slice(0, t.indexOf("(")) + "( )" : t.replace("|", " ");
        return el("button", { type: "button", class: "tr-taste", onclick: function () { einfuegen(t); } }, [el("code", { class: "ti-code", text: anzeige })]);
      }));
    }
    tastenZeigen();

    const modus = el("button", { type: "button", class: "tr-modus", "aria-pressed": String(zustand.grad), title: "Winkelmaß umschalten", onclick: function () {
      zustand.grad = !zustand.grad; speicher().grad = zustand.grad; sichern();
      modus.setAttribute("aria-pressed", String(zustand.grad)); modus.textContent = zustand.grad ? "Grad" : "Bogenmaß";
    }, text: zustand.grad ? "Grad" : "Bogenmaß" });
    const leeren = el("button", { type: "button", class: "tr-modus", text: "Verlauf leeren", onclick: function () {
      if (opt.kompakt) opt.verlauf = []; else zustand.verlauf = [];
      sichern(); verlaufZeigen(); eingabe.focus();
    } });
    const speicherKnopf = opt.kompakt ? null : el("button", { type: "button", class: "tr-modus", text: "Gespeichertes", onclick: function () { speicherZeigen(); } });
    function speicherZeigen() {
      const defs = zustand.defs;
      const dlg = el("dialog", { class: "tr-dialog", "aria-labelledby": id + "-sp" });
      const liste = el("ul", { class: "tr-defs" });
      function fuellen() {
        liste.replaceChildren.apply(liste, defs.length ? defs.map(function (d, i) {
          return el("li", null, [el("code", { class: "ti-code", text: d }), el("button", { type: "button", class: "btn btn--quiet btn--klein", text: "Löschen", onclick: function () {
            defs.splice(i, 1); sichern(); env = null; fuellen();
          } })]);
        }) : [el("li", { class: "tr-leer", text: "Noch nichts gespeichert. Mit Define f(x)=… oder a:=3 speicherst du Funktionen und Werte." })]);
      }
      fuellen();
      dlg.append(el("h2", { id: id + "-sp", text: "Gespeicherte Funktionen und Werte" }), liste,
        el("div", { class: "aktionen" }, [el("button", { type: "button", class: "btn btn--primary", text: "Schließen", onclick: function () { dlg.close(); } })]));
      dlg.addEventListener("close", function () { dlg.remove(); });
      document.body.append(dlg);
      dlg.showModal();
    }

    verlaufZeigen();
    vorschlaegeZeigen();
    const knoten = el("div", { class: "tr" + (opt.kompakt ? " tr--kompakt" : "") }, [
      el("div", { class: "tr__leiste" }, [modus, speicherKnopf, leeren]),
      schirm,
      el("label", { class: "visually-hidden", for: id, text: "Eingabe" }),
      form,
      vorschlag,
      el("div", { class: "tr-tasten" }, [reiter, feld])
    ]);
    return { knoten: knoten, einfuegen: einfuegen, setzen: setzen, fokus: function () { eingabe.focus({ preventScroll: true }); } };
  }

  // ---------- Befehlssuche ----------
  function sucheBauen(beiWahl) {
    const el = K().el;
    const sid = "tr-suche-" + (++zaehler);
    const feld = el("input", { id: sid, type: "search", class: "tr-suche__feld", placeholder: "z. B. Hochpunkt, höchstens, Fläche", autocomplete: "off", spellcheck: "false" });
    const liste = el("ul", { class: "tr-suche__liste" });
    function zeigen() {
      const r = suchen(feld.value);
      liste.replaceChildren.apply(liste, r.length ? r.map(function (kk) {
        return el("li", null, [el("button", { type: "button", class: "tr-befehl", onclick: function () { beiWahl(kk); } }, [
          el("code", { class: "ti-code tr-befehl__syntax", text: kk.s }),
          el("span", { class: "tr-befehl__wofuer", text: kk.w })
        ])]);
      }) : [el("li", { class: "tr-leer", text: "Nichts gefunden. Versuch ein anderes Wort, z. B. Ableitung oder Normalverteilung." })]);
    }
    feld.addEventListener("input", zeigen);
    zeigen();
    return el("section", { class: "tr-suche", "aria-labelledby": sid + "-t" }, [
      el("h2", { id: sid + "-t", class: "tr-suche__titel" }, [el("label", { for: sid, text: "Befehl finden" })]),
      feld, liste
    ]);
  }

  // ---------- Graph ----------
  const FARBEN = ["var(--color-pfad-analysis)", "var(--color-pfad-stochastik-deep)", "var(--color-pfad-integral-deep)", "var(--color-pfad-geometrie-deep)"];
  function farbeWert(v) {
    const m = v.match(/var\((--[^)]+)\)/);
    return m ? getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim() || "#333" : v;
  }

  function graphBauen() {
    const k = K(), el = k.el;
    const canvas = el("canvas", { class: "tr-graph__flaeche", role: "img", "aria-label": "Koordinatensystem" });
    const info = el("p", { class: "tr-graph__info", role: "status" });
    const punkteListe = el("ul", { class: "tr-punkte" });
    let fenster = { x0: -6, x1: 6, y0: -4, y1: 4 };
    let funktionen = [];
    let punkte = [];
    let spur = null;

    const zeilen = zustand.graph.map(function (g, i) {
      const fid = "tr-f" + (++zaehler);
      const input = el("input", { id: fid, type: "text", class: "tr-graph__term", value: g.term, autocomplete: "off", autocapitalize: "off", spellcheck: "false", placeholder: i === 0 ? "x^2-3" : "", "aria-describedby": fid + "-m" });
      const an = el("input", { type: "checkbox", class: "tr-graph__an", "aria-label": "f" + (i + 1) + " zeigen" });
      an.checked = g.an !== false;
      const meldung = el("p", { id: fid + "-m", class: "tr-graph__meldung" });
      input.addEventListener("input", function () { g.term = input.value; sichern(); neuBerechnen(); });
      an.addEventListener("change", function () { g.an = an.checked; sichern(); neuBerechnen(); });
      return { g: g, input: input, meldung: meldung, knoten: el("li", { class: "tr-graph__zeile", style: "--fc:" + FARBEN[i] }, [
        an, el("label", { class: "tr-graph__name", for: fid }, [el("span", { class: "ti-code", text: "f" + (i + 1) + "(x)=" })]), input, meldung
      ]) };
    });

    function neuBerechnen() {
      funktionen = [];
      zeilen.forEach(function (z, i) {
        z.meldung.textContent = "";
        z.input.removeAttribute("aria-invalid");
        if (!z.g.term.trim() || z.g.an === false) return;
        const r = C().funktion(z.g.term, speicher(), "x");
        if (r.fehler) { z.meldung.textContent = r.fehler + (r.tipp ? " " + r.tipp : ""); z.input.setAttribute("aria-invalid", "true"); return; }
        funktionen.push({ i: i, f: r.f, df: r.df, ddf: r.ddf, text: r.text });
      });
      analysieren();
      zeichnen();
    }

    // Besondere Punkte im sichtbaren Fenster
    function analysieren() {
      punkte = [];
      const a = zustand.analyse, lo = fenster.x0, hi = fenster.x1;
      const ns = C().nullstellen;
      function sicher(fn) { return function (x) { try { const y = fn(x); return isFinite(y) ? y : NaN; } catch (e) { return NaN; } }; }
      function num1(f) { return function (x) { const h = 1e-5 * Math.max(1, Math.abs(x)); return (f(x + h) - f(x - h)) / (2 * h); }; }
      function num2(f) { return function (x) { const h = 1e-4 * Math.max(1, Math.abs(x)); return (f(x + h) - 2 * f(x) + f(x - h)) / (h * h); }; }
      funktionen.forEach(function (fu) {
        const f = sicher(fu.f), df = sicher(fu.df || num1(fu.f)), ddf = sicher(fu.ddf || num2(fu.f));
        if (a.nullstellen) ns(f, lo, hi, { n: 1500 }).forEach(function (x) { punkte.push({ art: "Nullstelle", f: fu.i, x: x, y: 0 }); });
        if (a.extrema) ns(df, lo, hi, { n: 1500 }).forEach(function (x) {
          const k2 = ddf(x);
          if (Math.abs(k2) < 1e-9) return;
          punkte.push({ art: k2 < 0 ? "Hochpunkt" : "Tiefpunkt", f: fu.i, x: x, y: f(x) });
        });
        if (a.wende) ns(ddf, lo, hi, { n: 1500 }).forEach(function (x) {
          const h = 1e-3 * Math.max(1, Math.abs(x));
          if ((ddf(x - h) < 0) === (ddf(x + h) < 0)) return;
          punkte.push({ art: "Wendepunkt", f: fu.i, x: x, y: f(x) });
        });
      });
      if (a.schnitt) {
        for (let i = 0; i < funktionen.length; i++) for (let j = i + 1; j < funktionen.length; j++) {
          const f = sicher(funktionen[i].f), g = sicher(funktionen[j].f);
          ns(function (x) { return f(x) - g(x); }, lo, hi, { n: 1500 }).forEach(function (x) { punkte.push({ art: "Schnittpunkt", f: funktionen[i].i, g: funktionen[j].i, x: x, y: f(x) }); });
        }
      }
      punkte = punkte.filter(function (p) { return isFinite(p.y); });
      punkteListe.replaceChildren.apply(punkteListe, punkte.length ? punkte.map(function (p) {
        return el("li", { class: "tr-punkt", style: "--fc:" + FARBEN[p.f] }, [
          el("span", { class: "tr-punkt__art", text: p.art + " " + (p.g != null ? "f" + (p.f + 1) + " und f" + (p.g + 1) : "f" + (p.f + 1)) }),
          el("code", { class: "ti-code", text: "(" + C().dezimal(p.x).replace(/\.$/, "") + " | " + C().dezimal(p.y).replace(/\.$/, "") + ")" })
        ]);
      }) : [el("li", { class: "tr-leer", text: funktionen.length ? "Im sichtbaren Bereich keine besonderen Punkte. Verschiebe oder zoome den Graphen." : "Gib oben einen Term ein, zum Beispiel x^3-3x oder f(x)." })]);
    }

    // Zeichnen
    let breite = 600, hoehe = 400;
    function px(x) { return (x - fenster.x0) / (fenster.x1 - fenster.x0) * breite; }
    function py(y) { return hoehe - (y - fenster.y0) / (fenster.y1 - fenster.y0) * hoehe; }
    function schritt(spanne, pixel) {
      const roh = spanne / Math.max(2, pixel / 70);
      const p = Math.pow(10, Math.floor(Math.log10(roh)));
      const m = roh / p;
      return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
    }
    function zahlKurz(v) { return Math.abs(v) < 1e-10 ? "0" : String(parseFloat(v.toPrecision(4))).replace(".", ","); }
    function zeichnen() {
      const dpr = window.devicePixelRatio || 1;
      const r = canvas.getBoundingClientRect();
      breite = Math.max(200, r.width || 600); hoehe = Math.max(200, r.height || 400);
      // Seitenverhältnis halten: y-Fenster aus x-Fenster
      const ym = (fenster.y0 + fenster.y1) / 2, yHalb = (fenster.x1 - fenster.x0) * hoehe / breite / 2;
      fenster.y0 = ym - yHalb; fenster.y1 = ym + yHalb;
      canvas.width = Math.round(breite * dpr); canvas.height = Math.round(hoehe * dpr);
      const c = canvas.getContext("2d");
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, breite, hoehe);
      const tinte = farbeWert("var(--color-ink)"), regel = farbeWert("var(--color-rule)"), leise = farbeWert("var(--color-muted)");
      const sx = schritt(fenster.x1 - fenster.x0, breite), sy = schritt(fenster.y1 - fenster.y0, hoehe);
      c.lineWidth = 1; c.strokeStyle = regel;
      c.beginPath();
      for (let x = Math.ceil(fenster.x0 / sx) * sx; x <= fenster.x1; x += sx) { c.moveTo(Math.round(px(x)) + 0.5, 0); c.lineTo(Math.round(px(x)) + 0.5, hoehe); }
      for (let y = Math.ceil(fenster.y0 / sy) * sy; y <= fenster.y1; y += sy) { c.moveTo(0, Math.round(py(y)) + 0.5); c.lineTo(breite, Math.round(py(y)) + 0.5); }
      c.stroke();
      // Achsen
      c.strokeStyle = tinte; c.lineWidth = 1.5;
      const ax = Math.min(Math.max(py(0), 0), hoehe), ay = Math.min(Math.max(px(0), 0), breite);
      c.beginPath(); c.moveTo(0, ax); c.lineTo(breite, ax); c.moveTo(ay, 0); c.lineTo(ay, hoehe); c.stroke();
      c.fillStyle = leise; c.font = "12px " + getComputedStyle(document.body).fontFamily;
      c.textAlign = "center"; c.textBaseline = "top";
      for (let x = Math.ceil(fenster.x0 / sx) * sx; x <= fenster.x1; x += sx) if (Math.abs(x) > sx / 2) c.fillText(zahlKurz(x), px(x), Math.min(ax + 4, hoehe - 16));
      c.textAlign = "right"; c.textBaseline = "middle";
      for (let y = Math.ceil(fenster.y0 / sy) * sy; y <= fenster.y1; y += sy) if (Math.abs(y) > sy / 2) c.fillText(zahlKurz(y), Math.max(ay - 5, 28), py(y));
      // Funktionen
      funktionen.forEach(function (fu) {
        c.strokeStyle = farbeWert(FARBEN[fu.i]); c.lineWidth = 2.5; c.lineJoin = "round";
        c.beginPath();
        let offen = false, letztY = null;
        const n = Math.round(breite * 1.5);
        for (let i = 0; i <= n; i++) {
          const x = fenster.x0 + (fenster.x1 - fenster.x0) * i / n;
          let y; try { y = fu.f(x); } catch (e) { y = NaN; }
          if (!isFinite(y)) { offen = false; continue; }
          const Y = py(y);
          // Sprung (Polstelle): Linie unterbrechen
          if (offen && letztY != null && Math.abs(Y - letztY) > hoehe * 2) offen = false;
          const Yc = Math.max(-hoehe * 3, Math.min(hoehe * 4, Y));
          if (!offen) { c.moveTo(px(x), Yc); offen = true; } else c.lineTo(px(x), Yc);
          letztY = Y;
        }
        c.stroke();
      });
      // Punkte
      punkte.forEach(function (p) {
        c.fillStyle = farbeWert("var(--color-card)"); c.strokeStyle = farbeWert(FARBEN[p.f]); c.lineWidth = 2.5;
        c.beginPath(); c.arc(px(p.x), py(p.y), 5, 0, 2 * Math.PI); c.fill(); c.stroke();
      });
      // Spur
      if (spur) {
        c.fillStyle = farbeWert(FARBEN[spur.f]);
        c.beginPath(); c.arc(px(spur.x), py(spur.y), 6, 0, 2 * Math.PI); c.fill();
        const t = "(" + zahlKurz(spur.x) + " | " + zahlKurz(spur.y) + ")";
        c.font = "600 13px " + getComputedStyle(document.body).fontFamily;
        const w = c.measureText(t).width + 12;
        let bx = px(spur.x) + 10, by = py(spur.y) - 30;
        if (bx + w > breite) bx = px(spur.x) - 10 - w;
        if (by < 0) by = py(spur.y) + 10;
        c.fillStyle = tinte; c.beginPath(); c.roundRect ? c.roundRect(bx, by, w, 22, 6) : c.rect(bx, by, w, 22); c.fill();
        c.fillStyle = farbeWert("var(--color-paper)"); c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(t, bx + 6, by + 11);
      }
      canvas.setAttribute("aria-label", "Koordinatensystem von x=" + zahlKurz(fenster.x0) + " bis " + zahlKurz(fenster.x1) + (funktionen.length ? ", " + funktionen.map(function (f) { return "f" + (f.i + 1) + "(x)=" + f.text; }).join(", ") : ""));
    }

    // Verschieben, Zoomen, Spur
    const zeiger = new Map();
    let start = null;
    function weltX(clientX) { const r = canvas.getBoundingClientRect(); return fenster.x0 + (clientX - r.left) / r.width * (fenster.x1 - fenster.x0); }
    function weltY(clientY) { const r = canvas.getBoundingClientRect(); return fenster.y1 - (clientY - r.top) / r.height * (fenster.y1 - fenster.y0); }
    function zoom(faktor, wx, wy) {
      fenster = { x0: wx + (fenster.x0 - wx) * faktor, x1: wx + (fenster.x1 - wx) * faktor, y0: wy + (fenster.y0 - wy) * faktor, y1: wy + (fenster.y1 - wy) * faktor };
      spaeter();
    }
    let zeitgeber = null;
    function spaeter() { zeichnen(); clearTimeout(zeitgeber); zeitgeber = setTimeout(function () { analysieren(); zeichnen(); }, 120); }
    canvas.addEventListener("pointerdown", function (e) {
      canvas.setPointerCapture(e.pointerId);
      zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY });
      start = { fenster: Object.assign({}, fenster), zeiger: new Map(zeiger), bewegt: false };
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!zeiger.has(e.pointerId)) {
        if (e.pointerType === "mouse") spurSetzen(e.clientX, e.clientY);
        return;
      }
      zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const r = canvas.getBoundingClientRect();
      const proPx = (start.fenster.x1 - start.fenster.x0) / r.width;
      if (zeiger.size === 1) {
        const p0 = start.zeiger.get(e.pointerId);
        if (!p0) return;
        const dx = e.clientX - p0.x, dy = e.clientY - p0.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) start.bewegt = true;
        if (!start.bewegt) return;
        fenster = { x0: start.fenster.x0 - dx * proPx, x1: start.fenster.x1 - dx * proPx, y0: start.fenster.y0 + dy * proPx, y1: start.fenster.y1 + dy * proPx };
        spur = null;
        spaeter();
      } else if (zeiger.size === 2) {
        const ids = Array.from(zeiger.keys());
        const a0 = start.zeiger.get(ids[0]), b0 = start.zeiger.get(ids[1]);
        if (!a0 || !b0) return;
        const a1 = zeiger.get(ids[0]), b1 = zeiger.get(ids[1]);
        const d0 = Math.hypot(a0.x - b0.x, a0.y - b0.y), d1 = Math.hypot(a1.x - b1.x, a1.y - b1.y);
        if (d0 < 10 || d1 < 10) return;
        start.bewegt = true;
        const f = d0 / d1;
        const mx = (a0.x + b0.x) / 2, my = (a0.y + b0.y) / 2;
        const wx = start.fenster.x0 + (mx - r.left) * proPx, wy = start.fenster.y1 - (my - r.top) * proPx;
        fenster = { x0: wx + (start.fenster.x0 - wx) * f, x1: wx + (start.fenster.x1 - wx) * f, y0: wy + (start.fenster.y0 - wy) * f, y1: wy + (start.fenster.y1 - wy) * f };
        spaeter();
      }
    });
    function loslassen(e) {
      const war = start && !start.bewegt && zeiger.size === 1;
      zeiger.delete(e.pointerId);
      if (war) spurSetzen(e.clientX, e.clientY);
      if (zeiger.size) start = { fenster: Object.assign({}, fenster), zeiger: new Map(zeiger), bewegt: true };
    }
    canvas.addEventListener("pointerup", loslassen);
    canvas.addEventListener("pointercancel", function (e) { zeiger.delete(e.pointerId); });
    canvas.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && !zeiger.size) { spur = null; zeichnen(); } });
    canvas.addEventListener("wheel", function (e) { e.preventDefault(); zoom(e.deltaY > 0 ? 1.15 : 1 / 1.15, weltX(e.clientX), weltY(e.clientY)); }, { passive: false });
    function spurSetzen(cx, cy) {
      if (!funktionen.length) return;
      const x = weltX(cx), y = weltY(cy);
      // nächster besonderer Punkt in der Nähe hat Vorrang
      const r = canvas.getBoundingClientRect(), proPx = (fenster.x1 - fenster.x0) / r.width;
      const nah = punkte.find(function (p) { return Math.hypot(p.x - x, p.y - y) < 12 * proPx; });
      if (nah) { spur = { f: nah.f, x: nah.x, y: nah.y }; info.textContent = nah.art + ": (" + C().dezimal(nah.x).replace(/\.$/, "") + " | " + C().dezimal(nah.y).replace(/\.$/, "") + ")"; zeichnen(); return; }
      let best = null;
      funktionen.forEach(function (fu) { let fy; try { fy = fu.f(x); } catch (e) { return; } if (isFinite(fy) && (!best || Math.abs(fy - y) < Math.abs(best.y - y))) best = { f: fu.i, x: x, y: fy }; });
      spur = best;
      if (best) info.textContent = "f" + (best.f + 1) + "(" + zahlKurz(best.x) + ") = " + zahlKurz(best.y);
      zeichnen();
    }

    const knopf = function (t, label, fn) { return el("button", { type: "button", class: "btn btn--klein", "aria-label": label, text: t, onclick: fn }); };
    const steuer = el("div", { class: "tr-graph__steuer" }, [
      knopf("+", "Vergrößern", function () { zoom(1 / 1.5, (fenster.x0 + fenster.x1) / 2, (fenster.y0 + fenster.y1) / 2); }),
      knopf("−", "Verkleinern", function () { zoom(1.5, (fenster.x0 + fenster.x1) / 2, (fenster.y0 + fenster.y1) / 2); }),
      knopf("Standard", "Standardfenster", function () { fenster = { x0: -6, x1: 6, y0: -4, y1: 4 }; spur = null; analysieren(); zeichnen(); })
    ]);
    const analyseKnoepfe = el("div", { class: "tr-graph__analyse", role: "group", "aria-label": "Besondere Punkte zeigen" }, [
      ["nullstellen", "Nullstellen"], ["extrema", "Extrema"], ["wende", "Wendepunkte"], ["schnitt", "Schnittpunkte"]
    ].map(function (a) {
      const b = el("button", { type: "button", class: "tr-chip", "aria-pressed": String(!!zustand.analyse[a[0]]), text: a[1], onclick: function () {
        zustand.analyse[a[0]] = !zustand.analyse[a[0]]; sichern();
        b.setAttribute("aria-pressed", String(zustand.analyse[a[0]]));
        analysieren(); zeichnen();
      } });
      return b;
    }));

    const knoten = el("div", { class: "tr-graph" }, [
      el("ul", { class: "tr-graph__terme" }, zeilen.map(function (z) { return z.knoten; })),
      el("div", { class: "tr-graph__bild" }, [canvas, steuer]),
      info,
      analyseKnoepfe,
      el("section", { "aria-label": "Besondere Punkte" }, [punkteListe])
    ]);
    const beobachter = window.ResizeObserver ? new ResizeObserver(function () { zeichnen(); }) : null;
    if (beobachter) beobachter.observe(canvas); else window.addEventListener("resize", zeichnen);
    requestAnimationFrame(neuBerechnen);
    return { knoten: knoten, neu: neuBerechnen };
  }

  // ---------- Seitenrahmen ----------
  function reiter(aktiv) {
    const el = K().el;
    const eintraege = [["rechnen", "Rechnen"], ["graph", "Graph"], ["speedrun", "Speedrun"]];
    return el("nav", { class: "tr-reiter", "aria-label": "Rechner" }, eintraege.map(function (e) {
      return el("a", { class: "tr-reiter__link", href: "#rechner-" + e[0], "aria-current": e[0] === aktiv ? "page" : null, text: e[1] });
    }));
  }
  function kopf(titel, unter, aktiv) {
    const el = K().el;
    return el("div", { class: "kopf kopf--schmal" }, [el("a", { class: "zurueck", href: "#rechner", text: "Taschenrechner" }), el("h1", { text: titel }), unter ? el("p", { class: "lead", text: unter }) : null, aktiv ? reiter(aktiv) : null]);
  }

  function ansichtRechnen() {
    const k = K(), el = k.el;
    k.navMarkieren("rechner");
    const r = rechnerBauen({});
    const suche = sucheBauen(function (kk) { r.einfuegen(kk.v); });
    k.seite([
      kopf("Rechner", "Rechnet mit den Befehlen aus dem Unterricht", "rechnen"),
      el("div", { class: "tr-seite" }, [el("section", { class: "tr-seite__haupt", "aria-label": "Rechner" }, [r.knoten]), suche])
    ], "Rechner");
    r.fokus();
    return true;
  }

  function ansichtGraph() {
    const k = K(), el = k.el;
    k.navMarkieren("rechner");
    const g = graphBauen();
    k.seite([
      kopf("Graph", "Funktionen zeichnen, Punkte ablesen", "graph"),
      el("div", { class: "tr-seite tr-seite--graph" }, [g.knoten])
    ], "Graph · Rechner");
    return true;
  }

  // ---------- Speedrun und Üben ----------
  function zeitText(ms) {
    const s = Math.max(0, ms) / 1000, m = Math.floor(s / 60);
    return m + ":" + (s - m * 60).toFixed(1).padStart(4, "0").replace(".", ",");
  }

  function bestenlisteLaden(bereich) {
    const k = K();
    if (!k.online) {
      const r = zustand.rekorde[bereich];
      return Promise.resolve(r ? [{ name: "Du", zeit_ms: r.zeit_ms, fehler: r.fehler, ich: true }] : []);
    }
    return k.sb.rpc("rechner_speedrun_bestenliste", { p_modus: bereich }).then(function (a) {
      if (a.error) throw a.error;
      const ich = k.nutzer() && k.nutzer().id;
      return (a.data || []).map(function (z) { z.ich = z.id === ich; return z; });
    });
  }
  function bestenlisteKnoten(bereich, markieren) {
    const k = K(), el = k.el;
    const liste = el("ol", { class: "tr-bestenliste" }, [el("li", { class: "tr-leer", text: "Lädt …" })]);
    bestenlisteLaden(bereich).then(function (zeilen) {
      liste.replaceChildren.apply(liste, zeilen.length ? zeilen.slice(0, 20).map(function (z, i) {
        const av = window.MatheSozial && window.MatheSozial.avatar && z.name !== "Du" ? window.MatheSozial.avatar({ name: z.name, avatarPfad: z.avatar_pfad }, 32) : null;
        return el("li", { class: "tr-platz" + (z.ich ? " ist-ich" : "") + (markieren && z.ich ? " ist-neu" : "") }, [
          el("span", { class: "tr-platz__nr num", text: String(i + 1) }),
          av,
          el("span", { class: "tr-platz__name", text: z.name }),
          el("span", { class: "tr-platz__zeit num", text: zeitText(z.zeit_ms) })
        ]);
      }) : [el("li", { class: "tr-leer", text: "Noch keine Zeit. Sei die erste Person auf der Liste." })]);
    }, function (f) {
      liste.replaceChildren(el("li", { class: "tr-leer", text: /rechner_speedrun_bestenliste|function|schema cache/i.test((f && f.message) || "") ? "Die Bestenliste ist noch nicht eingerichtet." : k.fehlerText(f) }));
    });
    return liste;
  }

  function ansichtSpeedrunStart(bereich) {
    const k = K(), el = k.el;
    k.navMarkieren("rechner");
    bereich = bereich || zustand.letzterBereich || "mix";
    const listePlatz = el("div", { class: "tr-bestenliste__platz" });
    const titel = el("h2", { class: "tr-karte__titel", text: "Kurs-Bestenliste" });
    const start = el("a", { class: "btn btn--primary", href: "#rechner-speedrun-" + bereich, text: "Speedrun starten" });
    const ueben = el("a", { class: "btn", href: "#rechner-ueben-" + bereich, text: "Ohne Zeit üben" });
    const rekord = el("p", { class: "tr-rekord" });
    function waehlen(b) {
      bereich = b; zustand.letzterBereich = b; sichern();
      start.setAttribute("href", "#rechner-speedrun-" + b);
      ueben.setAttribute("href", "#rechner-ueben-" + b);
      knoepfe.forEach(function (kn) { kn.setAttribute("aria-pressed", String(kn.dataset.b === b)); });
      const r = zustand.rekorde[b];
      rekord.textContent = r ? "Deine Bestzeit: " + zeitText(r.zeit_ms) : "";
      listePlatz.replaceChildren(bestenlisteKnoten(b));
    }
    const knoepfe = AUF().bereiche.map(function (b) {
      return el("button", { type: "button", class: "segment__knopf", "data-b": b.id, "aria-pressed": String(b.id === bereich), text: b.titel, onclick: function () { waehlen(b.id); } });
    });
    k.seite([
      kopf("Speedrun", "10 Rechenaufgaben mit dem Rechner, so schnell wie möglich", "speedrun"),
      el("div", { class: "tr-seite tr-seite--speedrun" }, [
        el("section", { class: "tr-karte", "aria-labelledby": "sr-titel" }, [
          el("h2", { id: "sr-titel", class: "tr-karte__titel", text: "Bereich" }),
          el("div", { class: "segment", role: "group", "aria-label": "Bereich" }, knoepfe),
          el("ul", { class: "tr-regeln" }, [
            el("li", { text: SPEEDRUN_ANZAHL + " Aufgaben, die Uhr läuft ab der ersten" }),
            el("li", { text: "Falsche Antwort: +10 s, dann nochmal" }),
            el("li", { text: "Tipp ansehen: +10 s" }),
            el("li", { text: "Überspringen: +30 s" })
          ]),
          rekord,
          el("div", { class: "aktionen" }, [start, ueben])
        ]),
        el("section", { class: "tr-karte", "aria-labelledby": "bl-titel" }, [Object.assign(titel, { id: "bl-titel" }), listePlatz])
      ])
    ], "Speedrun · Rechner");
    waehlen(bereich);
    return true;
  }

  function ansichtLauf(bereich, aufZeit) {
    const k = K(), el = k.el;
    if (!AUF().bereiche.some(function (b) { return b.id === bereich; })) return false;
    k.navMarkieren("rechner");
    const anzahl = aufZeit ? SPEEDRUN_ANZAHL : UEBEN_ANZAHL;
    const aufgaben = AUF().erzeugen(bereich, anzahl, C());
    let nr = 0, strafe = 0, fehler = 0, skips = 0, tipps = 0, richtigeOhneHilfe = 0;
    let startZeit = null, uhr = null, fertig = false;

    const zeitAnzeige = el("span", { class: "tr-lauf__zeit num", "aria-label": "Zeit", text: aufZeit ? "0:00,0" : "" });
    const strafAnzeige = el("span", { class: "tr-lauf__strafe num", "aria-live": "polite" });
    const balken = el("span", { class: "lektion__balken-wert" });
    const kopfZeile = el("div", { class: "tr-lauf__kopf" }, [
      el("a", { class: "zurueck", href: "#rechner-speedrun", text: "Abbrechen" }),
      el("div", { class: "lektion__balken", role: "progressbar", "aria-label": "Fortschritt", "aria-valuemin": "0", "aria-valuemax": String(aufgaben.length) }, [balken]),
      aufZeit ? el("span", { class: "tr-lauf__uhr" }, [zeitAnzeige, strafAnzeige]) : null
    ]);
    const aufgabePlatz = el("div", { class: "tr-lauf__aufgabe" });
    const rechner = rechnerBauen({ kompakt: true, verlauf: [], leerText: "Rechne hier. Das Ergebnis tippst du oben ins Antwortfeld." });
    const wurzel = el("div", { class: "tr-lauf" }, [kopfZeile, el("div", { class: "tr-lauf__buehne" }, [aufgabePlatz, el("section", { class: "tr-lauf__rechner", "aria-label": "Rechner" }, [rechner.knoten])])]);

    function jetzt() { return startZeit == null ? 0 : performance.now() - startZeit + strafe; }
    function uhrZeigen() { zeitAnzeige.textContent = zeitText(jetzt()); }
    function uhrStarten() {
      if (!aufZeit || startZeit != null) return;
      startZeit = performance.now();
      uhr = setInterval(function () { if (!document.body.contains(wurzel)) { clearInterval(uhr); return; } uhrZeigen(); }, 100);
    }
    function strafen(ms, grund) {
      if (!aufZeit) return;
      strafe += ms;
      strafAnzeige.textContent = "+" + (ms / 1000) + " s " + grund;
      strafAnzeige.classList.remove("ist-neu"); void strafAnzeige.offsetWidth; strafAnzeige.classList.add("ist-neu");
      uhrZeigen();
    }

    function zeige() {
      balken.style.transform = "scaleX(" + (nr / aufgaben.length) + ")";
      balken.parentNode.setAttribute("aria-valuenow", String(nr));
      if (nr >= aufgaben.length) return abschluss();
      const a = aufgaben[nr];
      let tippGezeigt = false, falschHier = 0;
      const aid = "tr-antwort-" + (++zaehler);
      const antwort = el("input", { id: aid, type: "text", inputmode: "decimal", class: "tr-antwort__feld", autocomplete: "off", spellcheck: "false", enterkeyhint: "done", "aria-describedby": aid + "-h" });
      const meldung = el("p", { id: aid + "-h", class: "tr-antwort__meldung", role: "status" });
      const tippPlatz = el("div", { class: "tr-antwort__tipp" });
      const pruefen = el("button", { type: "submit", class: "btn btn--primary", text: "Prüfen" });
      const tippKnopf = el("button", { type: "button", class: "btn btn--quiet btn--klein", text: aufZeit ? "Tipp (+10 s)" : "Tipp", onclick: function () {
        if (tippGezeigt) return;
        tippGezeigt = true; tipps++;
        strafen(STRAFE_TIPP, "Tipp");
        tippPlatz.replaceChildren(el("p", { class: "befehl__tipp", text: a.tipp }));
        tippKnopf.disabled = true;
        antwort.focus();
      } });
      const skipKnopf = el("button", { type: "button", class: "btn btn--quiet btn--klein", text: aufZeit ? "Überspringen (+30 s)" : "Lösung zeigen", onclick: function () {
        skips++;
        buchen(false);
        if (aufZeit) { strafen(STRAFE_SKIP, "übersprungen"); nr++; zeige(); return; }
        aufloesen(false);
      } });
      const stellenText = a.stellen === 0 ? "Antwort als ganze Zahl" : "Auf " + a.stellen + " Nachkommastellen";
      const form = el("form", { class: "tr-antwort", novalidate: "" }, [
        el("p", { class: "lektion__art", text: "Aufgabe " + (nr + 1) + " von " + aufgaben.length + " · " + (AUF().bereiche.find(function (b) { return b.id === a.bereich; }) || {}).titel }),
        k.mathe(a.frage, "h2"),
        el("div", { class: "tr-antwort__zeile" }, [
          el("label", { for: aid, class: "visually-hidden", text: "Antwort" }),
          antwort, pruefen
        ]),
        el("p", { class: "feld__hilfe", text: stellenText + ", Komma oder Punkt" }),
        meldung, tippPlatz,
        el("div", { class: "tr-antwort__neben" }, [tippKnopf, skipKnopf])
      ]);
      form.querySelector("h2").className = "tr-antwort__frage";
      let gebucht = false;
      function buchen(richtig) {
        if (gebucht) return;
        gebucht = true;
        document.dispatchEvent(new CustomEvent("mv:aufgabe", { detail: { einheit: a.einheit, format: "zahl", quelle: "rechner", richtig: richtig } }));
      }
      function aufloesen(richtig) {
        buchen(richtig && !tippGezeigt && !falschHier);
        form.dataset.fertig = "1";
        antwort.readOnly = true; pruefen.disabled = true; tippKnopf.disabled = true; skipKnopf.disabled = true;
        if (richtig && !tippGezeigt && !falschHier) richtigeOhneHilfe++;
        meldung.className = "tr-antwort__meldung " + (richtig ? "ist-richtig" : "ist-falsch");
        meldung.textContent = richtig ? "Richtig" : "Lösung: " + C().zahlText(Math.round(a.loesung * 1e6) / 1e6).replace(".", ",");
        const weg = el("div", { class: "tr-weg" }, [
          el("p", { class: "befehl__label", text: "So geht's im Rechner" }),
          el("button", { type: "button", class: "tr-weg__befehl", title: "In den Rechner übernehmen", onclick: function () { rechner.setzen(a.zeige || a.befehl); } }, [el("code", { class: "ti-code", text: a.zeige || a.befehl })])
        ]);
        const weiter = el("button", { type: "button", class: "btn btn--primary", text: nr + 1 < aufgaben.length ? "Weiter" : "Auswerten", onclick: function () { nr++; zeige(); } });
        form.append(weg, el("div", { class: "aktionen" }, [weiter]));
        weiter.focus();
      }
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (form.dataset.fertig) return;
        uhrStarten();
        const p = AUF().pruefen(a, antwort.value);
        if (p.keineZahl) { meldung.className = "tr-antwort__meldung ist-falsch"; meldung.textContent = "Bitte eine Zahl eingeben, z. B. 0,4164."; antwort.focus(); return; }
        if (p.ok) {
          if (aufZeit) {
            buchen(!tippGezeigt && !falschHier);
            meldung.className = "tr-antwort__meldung ist-richtig"; meldung.textContent = "Richtig";
            if (!tippGezeigt && !falschHier) richtigeOhneHilfe++;
            nr++;
            setTimeout(zeige, 250);
            return;
          }
          aufloesen(true);
          return;
        }
        buchen(false);
        fehler++; falschHier++;
        strafen(STRAFE_FALSCH, "falsch");
        meldung.className = "tr-antwort__meldung ist-falsch";
        meldung.textContent = p.zuGrob ? "Fast. Runde genauer: " + stellenText.toLowerCase() + "." : "Stimmt nicht. Nochmal" + (tippGezeigt ? "." : ", oder hol dir einen Tipp.");
        antwort.select();
      });
      aufgabePlatz.replaceChildren(form);
      antwort.addEventListener("focus", uhrStarten, { once: true });
      if (nr === 0) window.scrollTo(0, 0);
      antwort.focus({ preventScroll: true });
    }

    function speichernOnline(zeit) {
      return k.sb.rpc("rechner_speedrun_eintragen", { p_modus: bereich, p_zeit_ms: Math.round(zeit), p_fehler: fehler, p_uebersprungen: skips }).then(function (r) {
        if (r.error) throw r.error;
        const z = Array.isArray(r.data) ? r.data[0] : r.data;
        if (z && z.xp != null && A()) A().xpVerbuchen(null, 0, 0, 0, z.xp);
        return z;
      });
    }
    function uebenSpeichern() {
      // Üben gibt XP wie ein Training: 10 pro Aufgabe ohne Hilfe, über runde_abschliessen
      const thema = THEMA[bereich];
      const xp = richtigeOhneHilfe * 10;
      if (!k.online) { A().xpVerbuchen(thema, richtigeOhneHilfe, aufgaben.length, xp); return Promise.resolve(xp); }
      return k.sb.rpc("runde_abschliessen", { p_thema: thema, p_richtig: richtigeOhneHilfe, p_gesamt: aufgaben.length, p_xp: xp }).then(function (r) {
        if (r.error) throw r.error;
        const zeile = Array.isArray(r.data) ? r.data[0] : r.data;
        A().xpVerbuchen(thema, richtigeOhneHilfe, aufgaben.length, xp, zeile ? zeile.xp : null);
        return xp;
      });
    }

    function abschluss() {
      if (fertig) return;
      fertig = true;
      clearInterval(uhr);
      const zeit = jetzt();
      const meldung = el("p", { class: "feld__hilfe", role: "status" });
      const werte = aufZeit ? [
        ["Zeit", zeitText(zeit)], ["Fehler", String(fehler)], ["Übersprungen", String(skips)]
      ] : [["Ohne Hilfe richtig", richtigeOhneHilfe + " von " + aufgaben.length], ["XP", "+" + richtigeOhneHilfe * 10]];
      const alterRekord = zustand.rekorde[bereich];
      const neuerRekord = aufZeit && (!alterRekord || zeit < alterRekord.zeit_ms);
      if (neuerRekord) { zustand.rekorde[bereich] = { zeit_ms: Math.round(zeit), fehler: fehler }; sichern(); }
      const listePlatz = el("div");
      wurzel.replaceChildren(el("div", { class: "ende tr-ende" }, [
        el("h1", { class: "ende__titel", text: aufZeit ? (neuerRekord ? "Neue Bestzeit" : "Geschafft") : "Übung beendet" }),
        el("p", { class: "lead", text: (AUF().bereiche.find(function (b) { return b.id === bereich; }) || {}).titel }),
        el("dl", { class: "bilanz" }, werte.map(function (w, i) {
          return el("div", { class: "bilanz__wert" + (i === 0 ? " bilanz__wert--xp" : "") }, [el("dt", { text: w[0] }), el("dd", { class: "num", text: w[1] })]);
        })),
        meldung,
        aufZeit ? el("section", { class: "tr-karte", "aria-labelledby": "ende-bl" }, [el("h2", { id: "ende-bl", class: "tr-karte__titel", text: "Kurs-Bestenliste" }), listePlatz]) : null,
        el("div", { class: "aktionen" }, [
          el("button", { type: "button", class: "btn btn--primary", text: "Nochmal", onclick: function () { ansichtLauf(bereich, aufZeit); } }),
          el("a", { class: "btn", href: "#rechner-speedrun", text: "Zur Übersicht" })
        ])
      ]));
      const h = wurzel.querySelector("h1"); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      function versuchen() {
        meldung.className = "feld__hilfe"; meldung.textContent = "Speichert …";
        const p = aufZeit ? (k.online ? speichernOnline(zeit) : Promise.resolve(null)) : uebenSpeichern();
        p.then(function (z) {
          meldung.textContent = "";
          if (aufZeit) {
            if (z && z.platz) meldung.textContent = "Platz " + z.platz + " im Kurs" + (z.xp_dazu ? ", +" + z.xp_dazu + " XP" : "");
            listePlatz.replaceChildren(bestenlisteKnoten(bereich, true));
            if (!k.online) {
              const xp = (aufgaben.length - skips) * 3;
              A().xpVerbuchen(THEMA[bereich], 0, 0, xp);
              meldung.textContent = "+" + xp + " XP";
            }
          } else if (window.MatheSozial) window.MatheSozial.rundeGespeichert(richtigeOhneHilfe * 10);
          document.dispatchEvent(new CustomEvent("mv:lektion-fertig", { detail: { lektionId: null, quelle: aufZeit ? "rechner-speedrun" : "rechner-ueben", xp: 0, richtige: aufgaben.length - skips, gesamt: aufgaben.length, bestanden: true, zeit_ms: aufZeit ? Math.round(zeit) : null } }));
        }, function (f) {
          const m = (f && f.message) || "";
          meldung.className = "feld__hilfe ist-fehler";
          meldung.replaceChildren(/Zu schnell/.test(m) ? "Kurz warten, dann nochmal speichern. " : /rechner_speedrun_eintragen|schema cache/.test(m) ? "Die Bestenliste ist noch nicht eingerichtet. " : k.fehlerText(f) + " ",
            el("button", { class: "btn btn--klein", type: "button", text: "Nochmal speichern", onclick: versuchen }));
          if (aufZeit) listePlatz.replaceChildren(bestenlisteKnoten(bereich));
        });
      }
      versuchen();
    }

    k.seite([wurzel], (aufZeit ? "Speedrun" : "Üben") + " · Rechner");
    zeige();
    return true;
  }

  // ---------- Hilfe in Lektionen: schwebender Rechner ----------
  let hilfeKnopf = null;
  function hilfeAktualisieren() {
    const h = location.hash.replace(/^#/, "");
    const inLektion = /^lektion-/.test(h);
    if (!inLektion) { if (hilfeKnopf) { hilfeKnopf.remove(); hilfeKnopf = null; } return; }
    if (hilfeKnopf || !K()) return;
    const el = K().el;
    hilfeKnopf = el("button", { type: "button", class: "tr-hilfe-knopf", "aria-haspopup": "dialog", onclick: hilfeOeffnen }, [
      el("span", { class: "tr-hilfe-knopf__symbol", "aria-hidden": "true", text: "=" }), el("span", { text: "Rechner" })
    ]);
    document.body.append(hilfeKnopf);
  }
  function hilfeOeffnen(vorgabe) {
    const el = K().el;
    const app = document.getElementById("app") || document.querySelector("main") || document.body;
    const frage = app.querySelector("h1, .aufgabe__frage");
    const textInhalt = (frage ? frage.textContent : "") + " " + (app.textContent || "").slice(0, 600);
    const vorschlaege = Array.isArray(vorgabe) ? vorgabe : passendeBefehle(textInhalt);
    const r = rechnerBauen({ kompakt: true, verlauf: [], vorschlaege: vorschlaege, leerText: vorschlaege.length ? "Passende Befehle für diese Aufgabe stehen unter dem Eingabefeld." : "Tippe einen Befehl und drücke =." });
    const dlg = el("dialog", { class: "tr-dialog tr-dialog--rechner", "aria-labelledby": "tr-hilfe-titel" }, [
      el("div", { class: "tr-dialog__kopf" }, [
        el("h2", { id: "tr-hilfe-titel", text: "Rechner" }),
        el("button", { type: "button", class: "btn btn--quiet btn--klein", text: "Schließen", onclick: function () { dlg.close(); } })
      ]),
      vorschlaege.length ? el("p", { class: "tr-dialog__hinweis", text: "Hilft hier vielleicht:" }) : null,
      vorschlaege.length ? el("ul", { class: "tr-dialog__befehle" }, vorschlaege.map(finde).filter(Boolean).map(function (kk) {
        return el("li", null, [el("button", { type: "button", class: "tr-befehl", onclick: function () { r.einfuegen(kk.v); } }, [
          el("code", { class: "ti-code tr-befehl__syntax", text: kk.s }), el("span", { class: "tr-befehl__wofuer", text: kk.w })
        ])]);
      })) : null,
      r.knoten
    ]);
    dlg.addEventListener("close", function () { dlg.remove(); if (hilfeKnopf) hilfeKnopf.focus(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    document.body.append(dlg);
    dlg.showModal();
    r.fokus();
  }
  // Graph als Fenster (Probeabitur, Teil B)
  function graphOeffnen() {
    const el = K().el, g = graphBauen();
    const dlg = el("dialog", { class: "tr-dialog tr-dialog--graph", "aria-labelledby": "tr-graph-titel" }, [
      el("div", { class: "tr-dialog__kopf" }, [
        el("h2", { id: "tr-graph-titel", text: "Graph" }),
        el("button", { type: "button", class: "btn btn--quiet btn--klein", text: "Schließen", onclick: function () { dlg.close(); } })
      ]),
      g.knoten
    ]);
    dlg.addEventListener("close", function () { dlg.remove(); });
    document.body.append(dlg);
    dlg.showModal();
  }
  window.addEventListener("hashchange", hilfeAktualisieren);
  document.addEventListener("DOMContentLoaded", function () { setTimeout(hilfeAktualisieren, 0); });

  // ---------- Router ----------
  function route(h) {
    if (!C() || !AUF()) return false;
    if (h === "rechner-rechnen") return ansichtRechnen();
    if (h === "rechner-graph") return ansichtGraph();
    if (h === "rechner-speedrun") return ansichtSpeedrunStart();
    let m = h.match(/^rechner-speedrun-([a-z]+)$/);
    if (m) return ansichtLauf(m[1], true);
    m = h.match(/^rechner-ueben-([a-z]+)$/);
    if (m) return ansichtLauf(m[1], false);
    return false;
  }

  window.MatheRechnerApp = {
    route: route,
    // Für andere Bereiche: Rechner als Fenster öffnen, optional mit Befehlsvorschlägen (Namen aus dem Katalog)
    oeffnen: function (vorschlaege) { hilfeOeffnen(vorschlaege || []); },
    graphOeffnen: graphOeffnen,
    passendeBefehle: passendeBefehle
  };
})();
