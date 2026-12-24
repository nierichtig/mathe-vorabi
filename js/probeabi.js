// Probeabitur: Prüfung schreiben wie in der echten (Teil A ohne Hilfsmittel, Teil B mit Rechner), danach Korrektur und Notenpunkte.
// Routen: #probeabi (Übersicht), #probeabi-pruefung (laufende Prüfung und Korrektur), #probeabi-ergebnis-<id>.
// Aufgaben: js/probeabi-daten.js. Datenbank: supabase/21-probeabi.sql (probeabi_starten, _beenden, _liste, _bestenliste).
//
// Die laufende Prüfung liegt nur auf diesem Gerät (localStorage), sie übersteht Neuladen und Schließen. Die Uhr läuft dabei weiter.
// Jede bearbeitete Teilaufgabe geht als mv:aufgabe an Abi-Fitness und Fehlerkiste.
(function () {
  "use strict";

  const K = function () { return window.MatheKern; };
  const A = function () { return window.MatheApp; };
  const F = function () { return window.MatheFormel; };
  const D = function () { return window.PROBEABI; };

  const KEY = "mathe-vorabi-probeabi";
  const MIN = 60000;
  const XP_PRO_BE = 3;
  const XP_SPERRE = 7 * 864e5;
  const GEBIETE = ["analysis", "geometrie", "stochastik"];

  let ohneSkript = false;
  let timer = null;

  // ---------- Speicher ----------
  function speicherKey() { const n = K() && K().nutzer(); return KEY + ":" + (K() && K().online && n && n.id ? n.id : "lokal"); }
  function lesen() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(speicherKey()) || "null"); } catch (e) { d = null; }
    d = d || {};
    d.verlauf = d.verlauf || [];
    d.lauf = d.lauf || null;
    return d;
  }
  function schreiben(d) { try { localStorage.setItem(speicherKey(), JSON.stringify(d)); return true; } catch (e) { return false; } }
  function laufAendern(fn) { const d = lesen(); if (!d.lauf) return null; fn(d.lauf); schreiben(d); return d.lauf; }

  // ---------- Prüfung und Zeit ----------
  function pruefung(id) { return D().pruefungen.find(function (p) { return p.id === id; }); }
  function art(l) { return D().ARTEN[l.art]; }
  // Aufgaben eines Teils ("A"/"B"); in der Kurzfassung nur die markierten Teilaufgaben, ohne Wahlaufgaben.
  function aufgaben(l, teil) {
    const p = pruefung(l.pruefung);
    const alle = teil === "A" ? (l.art === "kurz" ? p.a : p.a.concat(p.wahl)) : p.b;
    if (l.art !== "kurz") return alle;
    return alle.map(function (a) { return Object.assign({}, a, { teile: a.teile.filter(function (t) { return t.kurz; }) }); })
      .filter(function (a) { return a.teile.length; });
  }
  function istWahl(a) { return a.id[0] === "w"; }
  // Alles, was gewertet wird: Wahlaufgaben nur, wenn gewählt.
  function gewertet(l) {
    return aufgaben(l, "A").filter(function (a) { return !istWahl(a) || l.wahl.indexOf(a.id) >= 0; }).concat(aufgaben(l, "B"));
  }
  function beSumme(a) { return a.teile.reduce(function (s, t) { return s + t.be; }, 0); }

  function verstrichen(l) { return Math.max(0, (l.pauseSeit || Date.now()) - l.start - (l.pauseSumme || 0)); }
  function restGesamt(l) { return art(l).minuten * MIN - verstrichen(l); }
  function restA(l) { return art(l).teilA * MIN - verstrichen(l); }
  // Uhr abgelaufen? Dann Teil A oder die ganze Prüfung schließen, auch wenn die Seite zu war.
  function nachUhr(l) {
    if (!l || l.phase === "korrektur" || l.pauseSeit) return false;
    if (restGesamt(l) <= 0) { l.phase = "korrektur"; l.dauer = art(l).minuten * MIN; l.zeitUm = true; korrekturVorbereiten(l); return true; }
    if (l.phase === "A" && restA(l) <= 0) { l.phase = "B"; l.teilAZu = true; return true; }
    return false;
  }
  function laufHolen() {
    const d = lesen();
    if (d.lauf && nachUhr(d.lauf)) schreiben(d);
    return d.lauf;
  }
  // Teil A ohne Hilfsmittel: solange er läuft, bleibt der Rechner der App zu (js/app.js fragt das ab).
  function rechnerGesperrt() {
    if (!K() || !D()) return false;
    const l = laufHolen();
    return !!(l && l.phase === "A" && !l.pauseSeit);
  }

  function uhr(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
    const zz = function (n) { return String(n).padStart(2, "0"); };
    return h ? h + ":" + zz(m) + ":" + zz(s % 60) : m + ":" + zz(s % 60);
  }
  function dauerText(ms) {
    const m = Math.round(ms / MIN), h = Math.floor(m / 60);
    return h ? h + " h " + (m % 60) + " min" : m + " min";
  }
  function datum(t) { return new Date(t).toLocaleDateString("de-DE", { day: "numeric", month: "long", timeZone: "Europe/Berlin" }); }

  // ---------- Antworten prüfen ----------
  // Zahlenfelder nehmen auch Terme an (27/4, sqrt(ln(4)), e^2+1) und Prozent (57,6 %).
  function hatX(b) { return !!b && (b.t === "x" || hatX(b.a) || hatX(b.b)); }
  function zahlLesen(text) {
    let s = String(text || "").trim().replace(/^[a-zA-Zµσ][₀-₉0-9]?\s*=/, "");
    const prozent = /%\s*$/.test(s);
    if (prozent) s = s.replace(/%\s*$/, "");
    if (!s) return NaN;
    try {
      const b = F().lesen(s);
      return hatX(b) ? NaN : F().wert(b, 0) / (prozent ? 100 : 1);
    } catch (e) { return NaN; }
  }
  function feldRichtig(f, text) {
    if (!String(text || "").trim()) return false;
    if (f.art === "zahl") { const w = zahlLesen(text); return isFinite(w) && Math.abs(w - f.loesung) <= f.tol + 1e-12; }
    try { return F().gleich(F().lesen(text), F().lesen(f.term), f.bereich); } catch (e) { return false; }
  }
  function felderStand(l, t) {
    const an = l.antworten[t.key] || [];
    return t.felder.map(function (f, i) { return feldRichtig(f, an[i]); });
  }
  function alleFelderRichtig(l, t) { return t.felder.length > 0 && felderStand(l, t).every(Boolean); }
  // Von der App allein bewertbar: nur Ergebnisse, keine Begründung.
  function autoTeil(t) { return t.felder.length > 0 && !t.selbst; }
  function eingegeben(l, t) {
    return (l.antworten[t.key] || []).some(function (x) { return String(x || "").trim(); }) || !!String(l.notiz[t.key] || "").trim();
  }
  function punkte(l, t) {
    if (autoTeil(t) && alleFelderRichtig(l, t)) return t.be;
    const kr = l.krit[t.key] || [];
    return t.kriterien.reduce(function (s, k, i) { return s + (kr[i] ? k[0] : 0); }, 0);
  }
  function korrekturVorbereiten(l) {
    l.krit = l.krit || {};
    gewertet(l).forEach(function (a) {
      a.teile.forEach(function (t) {
        if (l.krit[t.key]) return;
        const st = felderStand(l, t);
        l.krit[t.key] = t.kriterien.map(function (k) { return k[2] != null && !!st[k[2]]; });
      });
    });
  }
  function bilanz(l) {
    const b = { be: 0, max: art(l).be, auto: 0, autoMax: 0, richtig: 0, gesamt: 0, gebiete: {} };
    GEBIETE.forEach(function (g) { b.gebiete[g] = { be: 0, max: 0 }; });
    gewertet(l).forEach(function (a) {
      a.teile.forEach(function (t) {
        const p = punkte(l, t);
        b.be += p; b.gesamt++;
        if (p === t.be) b.richtig++;
        b.gebiete[a.gebiet].be += p;
        b.gebiete[a.gebiet].max += t.be;
        if (autoTeil(t)) { b.autoMax += t.be; if (alleFelderRichtig(l, t)) b.auto += t.be; }
      });
    });
    b.np = D().notenpunkte(b.be, b.max);
    return b;
  }

  // ---------- Bausteine ----------
  function el() { return K().el.apply(null, arguments); }
  // Kurze Formeln (etwa Punkte) brechen nicht um, und ein Satzzeichen bleibt an seiner Formel.
  function mathe(text, tag) {
    const knoten = K().mathe(text, tag);
    if (knoten.querySelectorAll) knoten.querySelectorAll(".tex").forEach(function (t) {
      const sichtbar = t.querySelector(".katex-html");
      if (!sichtbar || sichtbar.textContent.length > 18) return;
      const paar = el("span", { class: "pa-fest" }), danach = t.nextSibling;
      t.replaceWith(paar); paar.append(t);
      const zeichen = danach && danach.nodeType === 3 && /^[.,;:?!)]+/.exec(danach.data);
      if (zeichen) { paar.append(zeichen[0]); danach.data = danach.data.slice(zeichen[0].length); }
    });
    return knoten;
  }
  function texKnoten(tex) {
    const s = el("span", { class: "tex" });
    if (window.katex) { try { window.katex.render(tex, s, { throwOnError: false }); } catch (e) { s.textContent = tex; } } else s.textContent = tex;
    return s;
  }
  function beText(n) { return n + " BE"; }
  function dialog(titel, inhalt, knoepfe, klasse) {
    const dlg = el("dialog", { class: "tr-dialog pa-dialog" + (klasse ? " " + klasse : ""), "aria-labelledby": "pa-dlg-titel" }, [
      el("h2", { id: "pa-dlg-titel", text: titel })
    ].concat(inhalt));
    dlg.append(el("div", { class: "aktionen" }, knoepfe.map(function (k) {
      return el("button", { type: "button", class: "btn " + (k.klasse || ""), text: k.text, onclick: function () { dlg.close(); if (k.fn) k.fn(); } });
    })));
    dlg.addEventListener("close", function () { dlg.remove(); });
    document.body.append(dlg);
    dlg.showModal();
    return dlg;
  }
  function wahlGruppe(name, optionen, aktiv, beiWahl) {
    const knoepfe = optionen.map(function (o) {
      return el("button", { type: "button", class: "sr-wahl__knopf", "aria-pressed": String(o.id === aktiv), onclick: function () {
        knoepfe.forEach(function (kn, i) { kn.setAttribute("aria-pressed", String(optionen[i].id === o.id)); });
        beiWahl(o.id);
      } }, [o.name]);
    });
    return el("div", { class: "sr-wahl", role: "group", "aria-label": name }, knoepfe);
  }

  // Bild zur Musterlösung einer Skizze.
  function bild(plot) {
    const NS = "http://www.w3.org/2000/svg", B = 420, H = 240, L = 34, U = 28, O = 14, R = 14;
    const s = function (tag, attrs, text) { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; return n; };
    const X = function (x) { return L + (x - plot.x[0]) / (plot.x[1] - plot.x[0]) * (B - L - R); };
    const Y = function (y) { return H - U - (y - plot.y[0]) / (plot.y[1] - plot.y[0]) * (H - U - O); };
    const svg = s("svg", { viewBox: "0 0 " + B + " " + H, class: "pa-bild", role: "img", "aria-label": "Skizze der Musterlösung" });
    const dx = 1, dy = plot.y[1] > 3 ? 1 : 0.5;
    for (let x = plot.x[0]; x <= plot.x[1] + 1e-9; x += dx) {
      svg.append(s("line", { x1: X(x), x2: X(x), y1: Y(plot.y[0]), y2: Y(plot.y[1]), class: "pa-bild__gitter" }), s("text", { x: X(x), y: H - 10, class: "pa-bild__zahl", "text-anchor": "middle" }, String(x)));
    }
    for (let y = plot.y[0]; y <= plot.y[1] + 1e-9; y += dy) {
      svg.append(s("line", { x1: X(plot.x[0]), x2: X(plot.x[1]), y1: Y(y), y2: Y(y), class: "pa-bild__gitter" }), s("text", { x: L - 7, y: Y(y) + 4, class: "pa-bild__zahl", "text-anchor": "end" }, String(y).replace(".", ",")));
    }
    svg.append(s("line", { x1: X(plot.x[0]), x2: X(plot.x[1]), y1: Y(0), y2: Y(0), class: "pa-bild__achse" }), s("line", { x1: X(0), x2: X(0), y1: Y(plot.y[0]), y2: Y(plot.y[1]), class: "pa-bild__achse" }));
    const b = F().lesen(plot.term);
    let pfad = "";
    for (let i = 0; i <= 160; i++) { const x = plot.x[0] + (plot.x[1] - plot.x[0]) * i / 160; pfad += (i ? "L" : "M") + X(x).toFixed(1) + " " + Y(F().wert(b, x)).toFixed(1); }
    svg.append(s("path", { d: pfad, class: "pa-bild__graph" }));
    return svg;
  }

  // ---------- Formeldokument (Teil B) ----------
  const FORMELN = [
    ["Analysis", [
      ["Produktregel", "(u\\cdot v)'=u'v+uv'"], ["Kettenregel", "\\left(u(v(x))\\right)'=u'(v(x))\\cdot v'(x)"],
      ["Tangente", "t(x)=f'(x_0)\\cdot(x-x_0)+f(x_0)"], ["Steigungswinkel", "\\tan\\alpha=f'(x_0)"],
      ["Hauptsatz", "\\int_a^b f(x)\\,dx=F(b)-F(a)"], ["Mittelwert", "\\overline m=\\frac{1}{b-a}\\int_a^b f(x)\\,dx"],
      ["Rotation um die x-Achse", "V=\\pi\\int_a^b (f(x))^2\\,dx"]
    ]],
    ["Analytische Geometrie", [
      ["Betrag", "|\\vec a|=\\sqrt{a_1^2+a_2^2+a_3^2}"], ["Skalarprodukt", "\\vec a\\cdot\\vec b=a_1b_1+a_2b_2+a_3b_3=|\\vec a||\\vec b|\\cos\\varphi"],
      ["Kreuzprodukt", "\\vec a\\times\\vec b=\\begin{pmatrix}a_2b_3-a_3b_2\\\\a_3b_1-a_1b_3\\\\a_1b_2-a_2b_1\\end{pmatrix}"], ["Dreieck", "A=\\tfrac12|\\vec a\\times\\vec b|"],
      ["Gerade und Ebene", "\\sin\\varphi=\\frac{|\\vec u\\cdot\\vec n|}{|\\vec u||\\vec n|}"], ["Ebene und Ebene", "\\cos\\varphi=\\frac{|\\vec n_1\\cdot\\vec n_2|}{|\\vec n_1||\\vec n_2|}"],
      ["Abstand Punkt und Ebene", "d=\\frac{|n_1p_1+n_2p_2+n_3p_3-d_E|}{|\\vec n|}"], ["Pyramide", "V=\\tfrac13G\\cdot h"]
    ]],
    ["Stochastik", [
      ["Bedingte Wahrscheinlichkeit", "P_B(A)=\\frac{P(A\\cap B)}{P(B)}"], ["Binomialverteilung", "P(X=k)=\\binom nk p^k(1-p)^{n-k}"],
      ["Erwartungswert, Standardabweichung", "\\mu=np,\\quad\\sigma=\\sqrt{np(1-p)}"], ["Prognoseintervall 95 %", "[\\mu-1{,}96\\sigma;\\ \\mu+1{,}96\\sigma]"],
      ["Konfidenzintervall", "|h-p|\\leq c\\cdot\\sqrt{\\frac{p(1-p)}{n}}"], ["Normalverteilung, Dichte", "\\varphi(x)=\\frac{1}{\\sigma\\sqrt{2\\pi}}e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}"]
    ]]
  ];
  function formelnZeigen() {
    dialog("Formeln", FORMELN.map(function (g) {
      return el("section", { class: "pa-formeln" }, [el("h3", { text: g[0] }), el("dl", null, g[1].map(function (f) {
        return el("div", null, [el("dt", { text: f[0] }), el("dd", null, [texKnoten("\\displaystyle " + f[1])])]);
      }))]);
    }), [{ text: "Schließen", klasse: "btn--primary" }], "pa-dialog--breit");
  }

  // ---------- Übersicht (#probeabi) ----------
  function wahlMerken(a) { const d = lesen(); d.artWahl = a; schreiben(d); }
  function starten(id, artId) {
    const d = lesen();
    d.lauf = { pruefung: id, art: artId, start: Date.now(), pauseSumme: 0, pauseSeit: null, pausiert: false, phase: "A", teil: "A", offen: { A: 0, B: 0 }, antworten: {}, notiz: {}, wahl: [], krit: null, serverId: null };
    if (!schreiben(d)) {
      dialog("Prüfung kann nicht gespeichert werden", [el("p", { text: "Dein Browser erlaubt keinen Speicher, zum Beispiel im privaten Modus. Öffne die App in einem normalen Fenster." })], [{ text: "Schließen" }]);
      return;
    }
    serverStarten();
    if (location.hash === "#probeabi-pruefung") ansichtPruefung(); else location.hash = "#probeabi-pruefung";
  }
  function serverStarten() {
    const k = K(), l = lesen().lauf;
    if (!k.online || ohneSkript || !l || l.serverId) return;
    const start = l.start;
    k.sb.rpc("probeabi_starten", { p_pruefung: l.pruefung, p_art: l.art }).then(function (a) {
      if (a.error) { if (istOhneSkript(a.error)) ohneSkript = true; return; }
      laufAendern(function (x) { if (x.start === start) x.serverId = a.data; });
    }, function () { /* offline: beim nächsten Öffnen nochmal */ });
  }
  function istOhneSkript(f) { return /probeabi_|schema cache|does not exist|Could not find the function/i.test((f && f.message) || ""); }

  function startFragen(p, artId) {
    const ar = D().ARTEN[artId];
    dialog(p.titel + " starten?", [el("ul", { class: "pa-liste" }, [
      el("li", { text: ar.minuten + " Minuten, " + ar.be + " BE. Die Uhr läuft weiter, auch wenn du die App schließt." }),
      el("li", { text: "Teil A ohne Rechner, höchstens " + ar.teilA + " Minuten. Danach ist er endgültig zu." }),
      el("li", { text: "Leg Papier, Stift und Lineal bereit. In die App kommen die Ergebnisse." })
    ])], [
      { text: "Abbrechen" },
      { text: "Los geht’s", klasse: "btn--primary", fn: function () { starten(p.id, artId); } }
    ]);
  }

  function versuchZeile(v) {
    return el("li", null, [el("a", { class: "pa-versuch", href: "#probeabi-ergebnis-" + v.id }, [
      el("span", { class: "pa-versuch__np num", text: String(v.np) }),
      el("span", { class: "pa-versuch__text" }, [
        el("strong", { text: pruefung(v.pruefung).titel + " · " + D().ARTEN[v.art].name }),
        el("span", { text: datum(v.ende) + " · " + v.be + " von " + v.max + " BE" + (v.pausiert ? " · mit Pause" : "") })
      ])
    ])]);
  }

  function ansichtStart() {
    const k = K(), d = lesen(), l = laufHolen();
    k.navMarkieren("start");
    let artId = d.artWahl || "voll";
    const listePlatz = el("div", { class: "pa-bestenliste", "aria-live": "polite" });
    const eckdaten = el("p", { class: "pa-eckdaten" });
    const hinweisKurz = el("p", { class: "pa-klein", text: "Die Kurzfassung nimmt Aufgaben aus der vollen Prüfung. Willst du die volle noch frisch schreiben, nimm hier eine andere Nummer." });

    function karte(p) {
      const v = d.verlauf.filter(function (x) { return x.pruefung === p.id; }).sort(function (a, b) { return b.be / b.max - a.be / a.max; })[0];
      return el("li", { class: "pa-karte" }, [
        el("h2", { text: p.titel }),
        el("p", { class: "pa-karte__themen", text: p.themen }),
        el("p", { class: "pa-karte__stand" }, v ? ["Bisher bestes Ergebnis: ", el("strong", { class: "num", text: v.np + " Notenpunkte" })] : ["Noch nicht geschrieben"]),
        el("button", { type: "button", class: "btn" + (l ? "" : " btn--primary"), disabled: l ? "" : null, text: "Starten", "aria-label": p.titel + " starten", onclick: function () { startFragen(p, artId); } })
      ]);
    }
    function aktualisieren() {
      const ar = D().ARTEN[artId];
      eckdaten.textContent = ar.minuten + " Minuten, " + ar.be + " BE, erhöhtes Niveau";
      hinweisKurz.hidden = artId !== "kurz";
      bestenliste(artId, listePlatz);
    }

    k.seite([el("div", { class: "pa" }, [
      el("div", { class: "kopf kopf--schmal" }, [
        el("h1", { text: "Probeabitur" }),
        el("p", { class: "lead", text: "Aufgebaut wie die Prüfung in Thüringen, mit Korrektur und Notenpunkten." })
      ]),
      l ? laufKarte(l) : null,
      el("section", { class: "pa-block", "aria-label": "Länge" }, [
        wahlGruppe("Länge", [{ id: "voll", name: "Volle Prüfung" }, { id: "kurz", name: "Kurzfassung" }], artId, function (id) { artId = id; wahlMerken(id); aktualisieren(); }),
        eckdaten
      ]),
      el("ul", { class: "pa-karten" }, D().pruefungen.map(karte)),
      hinweisKurz,
      d.verlauf.length ? el("section", { class: "pa-block", "aria-labelledby": "pa-versuche" }, [
        el("h2", { id: "pa-versuche", text: "Deine Prüfungen" }),
        el("ul", { class: "pa-versuche" }, d.verlauf.slice().reverse().map(versuchZeile))
      ]) : null,
      el("section", { class: "sheet pa-regeln", "aria-labelledby": "pa-regeln-t" }, [
        el("h2", { id: "pa-regeln-t", text: "So läuft es ab" }),
        el("ul", { class: "pa-liste" }, [
          el("li", { text: "Teil A (30 BE): vier Pflichtaufgaben und zwei von sechs Wahlaufgaben, ohne Rechner. Nach höchstens 110 Minuten gibst du ihn ab." }),
          el("li", { text: "Teil B (70 BE): je eine große Aufgabe zu Analysis, Geometrie und Stochastik, mit Rechner, Graph und Formeln." }),
          el("li", { text: "Ergebnisse prüft die App. Begründungen, Skizzen und Teilpunkte vergibst du selbst mit der Musterlösung." }),
          el("li", { text: "Du kannst pausieren. Dann zählt der Versuch nicht für die Kurs-Bestenliste." }),
          el("li", { text: "Notenpunkte siehst nur du." })
        ])
      ]),
      k.online ? el("section", { class: "sheet", "aria-labelledby": "pa-best-t" }, [
        el("h2", { id: "pa-best-t", text: "Kurs-Bestenliste" }),
        el("p", { class: "pa-klein", text: "Freiwillig. Gezeigt wird der Anteil der Punkte, die die App selbst geprüft hat, aus dem ersten Versuch ohne Pause." }),
        listePlatz
      ]) : null
    ])], "Probeabitur");
    aktualisieren();
  }

  function laufKarte(l) {
    const p = pruefung(l.pruefung);
    const zeit = l.phase === "korrektur" ? "Abgegeben, Korrektur offen" : l.pauseSeit ? "Pausiert, noch " + dauerText(restGesamt(l)) : "Läuft, noch " + dauerText(restGesamt(l));
    return el("section", { class: "pa-lauf-karte", "aria-label": "Laufende Prüfung" }, [
      el("div", null, [el("h2", { text: p.titel + " · " + art(l).name }), el("p", { text: zeit })]),
      el("a", { class: "btn btn--primary", href: "#probeabi-pruefung", text: l.phase === "korrektur" ? "Korrigieren" : "Weiterschreiben" })
    ]);
  }

  function person(z) {
    const S = window.MatheSozial, Sh = window.MatheShop;
    const text = z.ich ? z.name + " (du)" : z.name;
    if (!S) return el("span", { text: text });
    const av = S.avatar({ name: z.name, avatarPfad: z.avatarPfad }, 32);
    const inhalt = Sh ? [Sh.rahmen(z, av), Sh.nameKnoten(z, text)] : [av, el("span", { text: text })];
    return z.ich ? el("span", { class: "person-zeile" }, inhalt) : el("a", { class: "person-zeile", href: "#person-" + z.id }, inhalt);
  }
  function bestenliste(artId, platz) {
    const k = K();
    if (!k.online) return;
    if (ohneSkript) { platz.replaceChildren(el("p", { class: "pa-klein", text: "Die Bestenliste braucht supabase/21-probeabi.sql." })); return; }
    k.sb.rpc("probeabi_bestenliste", { p_art: artId }).then(function (a) {
      if (!platz.isConnected) return;
      if (a.error) {
        if (istOhneSkript(a.error)) { ohneSkript = true; return bestenliste(artId, platz); }
        platz.replaceChildren(el("p", { class: "hinweis hinweis--fehler", role: "alert", text: k.fehlerText(a.error) }));
        return;
      }
      const uid = k.nutzer() && k.nutzer().id;
      const zeilen = (a.data || []).map(function (r) { return { id: r.user_id, name: r.name, avatarPfad: r.avatar_pfad, ausgeruestet: r.ausgeruestet, anteil: Number(r.anteil), pruefung: r.pruefung, ich: r.user_id === uid }; });
      let rang = 0, vorher = null;
      platz.replaceChildren(zeilen.length ? el("table", { class: "tabelle tabelle--rang" }, [
        el("thead", null, [el("tr", null, [el("th", { scope: "col", class: "num", text: "Platz" }), el("th", { scope: "col", text: "Name" }), el("th", { scope: "col", text: "Prüfung" }), el("th", { scope: "col", class: "num", text: "Geprüfte Punkte" })])]),
        el("tbody", null, zeilen.map(function (z, i) {
          if (z.anteil !== vorher) { rang = i + 1; vorher = z.anteil; }
          return el("tr", { class: z.ich ? "ist-ich" : "" }, [
            el("td", { class: "num", "data-label": "Platz", text: String(rang) }), el("th", { scope: "row" }, [person(z)]),
            el("td", { "data-label": "Prüfung", text: pruefung(z.pruefung) ? pruefung(z.pruefung).titel : z.pruefung }), el("td", { class: "num", "data-label": "Geprüfte Punkte", text: Math.round(z.anteil) + " %" })
          ]);
        }))
      ]) : el("p", { class: "pa-klein", text: "Noch niemand eingetragen." }));
    });
  }

  // ---------- Prüfung schreiben ----------
  function ansichtPruefung() {
    const k = K();
    stoppen();
    const l0 = laufHolen();
    if (!l0) { location.replace("#probeabi"); return; }
    if (l0.phase === "korrektur") return ansichtKorrektur();
    serverStarten();
    k.navMarkieren("start");
    document.body.classList.add("im-fokus");
    if (l0.pauseSeit) return ansichtPause(l0);
    const p = pruefung(l0.pruefung);

    let teil = l0.phase === "A" ? l0.teil : "B";
    let phase = l0.phase;
    const zeit = el("span", { class: "pa-uhr__zeit num", role: "timer" });
    const zeitA = el("span", { class: "pa-uhr__a" });
    const tabA = el("button", { type: "button", class: "pa-tab", onclick: function () { teilZeigen("A"); } });
    const tabB = el("button", { type: "button", class: "pa-tab", onclick: function () { teilZeigen("B"); } });
    const werkzeuge = el("div", { class: "pa-werkzeuge", role: "group", "aria-label": "Hilfsmittel" });
    const abgeben = el("button", { type: "button", class: "btn btn--klein btn--primary", onclick: abgebenFragen });
    const nav = el("nav", { class: "pa-nav", "aria-label": "Aufgaben" });
    const platz = el("div", { class: "pa-aufgabe-platz" });
    const meldung = el("p", { class: "pa-meldung", role: "status", hidden: "" });

    k.seite([el("div", { class: "pa-lauf" }, [
      el("header", { class: "pa-kopf" }, [
        el("div", { class: "pa-kopf__zeile" }, [
          el("h1", { class: "pa-kopf__titel", text: p.titel }),
          el("p", { class: "pa-uhr" }, [zeit, zeitA]),
          el("button", { type: "button", class: "btn btn--quiet btn--klein", text: "Pause", onclick: pauseFragen }),
          abgeben
        ]),
        el("div", { class: "pa-kopf__zeile" }, [el("div", { class: "pa-tabs", role: "group", "aria-label": "Prüfungsteil" }, [tabA, tabB]), werkzeuge])
      ]),
      meldung, nav, platz
    ])], p.titel);

    function sagen(text) { meldung.hidden = !text; meldung.textContent = text || ""; }

    function kopfZeigen() {
      const l = lesen().lauf, inA = phase === "A";
      const be = function (t) { return (l.art === "kurz" ? 10 : t === "A" ? 30 : 70) + " BE"; };
      tabA.textContent = inA ? "Teil A · " + be("A") : "Teil A abgegeben";
      tabB.textContent = "Teil B · " + be("B");
      tabA.disabled = !inA;
      tabA.setAttribute("aria-pressed", String(teil === "A"));
      tabB.setAttribute("aria-pressed", String(teil === "B"));
      abgeben.textContent = inA ? "Teil A abgeben" : "Prüfung abgeben";
      const R = window.MatheRechnerApp;
      werkzeuge.replaceChildren.apply(werkzeuge, inA
        ? [el("span", { class: "pa-gesperrt", text: teil === "A" ? "Ohne Hilfsmittel" : "Rechner erst nach Abgabe von Teil A" })]
        : [
          R ? el("button", { type: "button", class: "btn btn--klein", text: "Rechner", onclick: function () { R.oeffnen([]); } }) : null,
          R && R.graphOeffnen ? el("button", { type: "button", class: "btn btn--klein", text: "Graph", onclick: function () { R.graphOeffnen(); } }) : null,
          el("button", { type: "button", class: "btn btn--klein", text: "Formeln", onclick: formelnZeigen })
        ].filter(Boolean));
    }

    function navZeigen() {
      const l = lesen().lauf, liste = aufgaben(l, teil), offen = l.offen[teil] || 0;
      const wahl = liste.some(istWahl);
      const punkt = function (a, i) {
        const n = a.teile.filter(function (t) { return eingegeben(l, t); }).length;
        const gewaehlt = istWahl(a) && l.wahl.indexOf(a.id) >= 0;
        const stand = gewaehlt ? "gewählt" : n === a.teile.length ? "ausgefüllt" : n ? "angefangen" : "offen";
        return el("li", null, [el("button", { type: "button", class: "pa-nav__knopf", "data-gebiet": a.gebiet, "data-stand": n === a.teile.length ? "voll" : n ? "teils" : "leer", "data-gewaehlt": gewaehlt ? "ja" : null,
          "aria-current": i === offen ? "true" : null, "aria-label": "Aufgabe " + a.nr + ", " + a.titel + ", " + stand, onclick: function () { oeffnen(i); } }, [a.nr])]);
      };
      const pflicht = [], wahlListe = [];
      liste.forEach(function (a, i) { (istWahl(a) ? wahlListe : pflicht).push(punkt(a, i)); });
      nav.replaceChildren.apply(nav, [el("ul", { class: "pa-nav__liste" }, pflicht)].concat(wahl ? [
        el("p", { class: "pa-nav__wahl", text: "Wähle 2 von 6 (" + l.wahl.length + " gewählt)" }), el("ul", { class: "pa-nav__liste" }, wahlListe)
      ] : []));
    }

    function teilZeigen(t) {
      if (t === "A" && phase !== "A") return;
      teil = t;
      laufAendern(function (l) { l.teil = t; });
      kopfZeigen(); oeffnen(lesen().lauf.offen[t] || 0);
    }

    function oeffnen(i, ohneScroll) {
      const l = laufAendern(function (x) { x.offen[teil] = i; });
      navZeigen();
      const liste = aufgaben(l, teil), a = liste[i] || liste[0];
      platz.replaceChildren(aufgabeKarte(l, a), el("div", { class: "pa-weiter" }, [
        i > 0 ? el("button", { type: "button", class: "btn", text: "Zurück", onclick: function () { oeffnen(i - 1); } }) : el("span"),
        i < liste.length - 1
          ? el("button", { type: "button", class: "btn", text: "Weiter", onclick: function () { oeffnen(i + 1); } })
          : teil === "A" ? el("button", { type: "button", class: "btn btn--primary", text: "Teil A abgeben", onclick: abgebenFragen })
            : phase === "A" ? el("button", { type: "button", class: "btn", text: "Zu Teil A", onclick: function () { teilZeigen("A"); } })
              : el("button", { type: "button", class: "btn btn--primary", text: "Prüfung abgeben", onclick: abgebenFragen })
      ]));
      if (!ohneScroll) window.scrollTo(0, 0);
    }

    function aufgabeKarte(l, a) {
      const wahl = istWahl(a), gewaehlt = l.wahl.indexOf(a.id) >= 0;
      return el("article", { class: "sheet pa-aufgabe", "data-gebiet": a.gebiet, "aria-labelledby": "pa-a-titel" }, [
        el("header", { class: "pa-aufgabe__kopf" }, [
          el("h2", { id: "pa-a-titel", text: a.nr + " " + a.titel }), el("span", { class: "pa-be", text: beText(beSumme(a)) })
        ]),
        wahl ? el("button", { type: "button", class: "btn btn--klein" + (gewaehlt ? "" : " btn--primary"), "aria-pressed": String(gewaehlt), disabled: !gewaehlt && l.wahl.length >= 2 ? "" : null,
          text: gewaehlt ? "Gewählt, wieder abwählen" : l.wahl.length >= 2 ? "Schon zwei gewählt" : "Diese Aufgabe wählen", onclick: function () {
            const neu = laufAendern(function (x) { const j = x.wahl.indexOf(a.id); if (j >= 0) x.wahl.splice(j, 1); else if (x.wahl.length < 2) x.wahl.push(a.id); });
            oeffnen(neu.offen[teil] || 0, true);
          } }) : null,
        mathe(a.text, "p"),
        el("ol", { class: "pa-teile" }, a.teile.map(function (t) { return teilEingabe(l, t, wahl && !gewaehlt); }))
      ]);
    }

    function merken(t, i, wert, n) {
      laufAendern(function (x) { const an = x.antworten[t.key] || new Array(n).fill(""); an[i] = wert; x.antworten[t.key] = an; });
      navZeigen();
    }

    function teilEingabe(l, t, nurLesen) {
      const an = l.antworten[t.key] || [];
      const eingaben = nurLesen ? [] : t.felder.map(function (f, i) {
        const id = "pa-" + t.key + "-" + i;
        if (f.art === "term") {
          const feld = F().feld({ id: id, beschriftung: mathe(f.l), platzhalter: "Dein Term" });
          if (an[i]) { feld.eingabe.value = an[i]; feld.eingabe.dispatchEvent(new Event("input")); }
          feld.eingabe.addEventListener("input", function () { merken(t, i, feld.eingabe.value, t.felder.length); });
          // Tasten des Felds setzen den Wert ohne input-Ereignis.
          feld.tasten.addEventListener("click", function () { merken(t, i, feld.eingabe.value, t.felder.length); });
          return feld.knoten;
        }
        const hilfe = el("span", { class: "pa-feld__hilfe", id: id + "-h", "aria-live": "polite" });
        const input = el("input", { id: id, type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", value: an[i] || "", "aria-describedby": id + "-h" });
        input.addEventListener("input", function () { hilfe.textContent = ""; merken(t, i, input.value, t.felder.length); });
        input.addEventListener("change", function () { hilfe.textContent = input.value.trim() && !isFinite(zahlLesen(input.value)) ? "Das kann ich nicht lesen. Beispiele: 2,5 oder 27/4 oder sqrt(8)" : ""; });
        return el("div", { class: "pa-feld" }, [el("label", { for: id }, [mathe(f.l)]), input, hilfe]);
      });
      if (!nurLesen && !t.skizze && (!t.felder.length || t.selbst)) {
        const id = "pa-" + t.key + "-n";
        const feld = el("textarea", { id: id, rows: "3" });
        feld.value = l.notiz[t.key] || "";
        feld.addEventListener("input", function () { laufAendern(function (x) { x.notiz[t.key] = feld.value; }); navZeigen(); });
        eingaben.push(el("div", { class: "pa-notiz" }, [el("label", { for: id, text: "Begründung hier oder auf Papier" }), feld]));
      }
      if (!nurLesen && t.skizze) eingaben.push(el("p", { class: "pa-klein", text: "Zeichne auf Papier. Nach der Abgabe vergleichst du mit der Musterlösung." }));
      return el("li", { class: "pa-teil" }, [
        el("div", { class: "pa-teil__text" }, [el("span", { class: "pa-teil__nr", text: t.buchstabe + ")" }), mathe(t.text, "p"), el("span", { class: "pa-be", text: beText(t.be) })]),
        eingaben.length ? el("div", { class: "pa-felder" }, eingaben) : null
      ]);
    }

    function leereZahl(teile) {
      const l = lesen().lauf;
      return gewertet(l).filter(function (a) { return teile.indexOf(a.teil) >= 0; }).reduce(function (s, a) {
        return s + a.teile.filter(function (t) { return !eingegeben(l, t); }).length;
      }, 0);
    }
    function abgebenFragen() {
      const l = laufHolen();
      if (!l || l.phase !== phase) { ansichtPruefung(); return; }
      const inA = phase === "A", leer = leereZahl([inA ? "A" : "B"]);
      const punkteListe = [];
      if (inA && l.art === "voll" && l.wahl.length < 2) punkteListe.push(el("li", { text: "Du hast erst " + l.wahl.length + " von 2 Wahlaufgaben gewählt." }));
      if (leer) punkteListe.push(el("li", { text: leer === 1 ? "Bei einer Teilaufgabe steht noch nichts in der App." : "Bei " + leer + " Teilaufgaben steht noch nichts in der App." }));
      punkteListe.push(el("li", { text: inA ? "Danach kommst du nicht mehr in Teil A, dafür bekommst du Rechner, Graph und Formeln." : "Danach kannst du nichts mehr ändern und korrigierst mit der Musterlösung." }));
      dialog(inA ? "Teil A abgeben?" : "Prüfung abgeben?", [el("ul", { class: "pa-liste" }, punkteListe)], [
        { text: "Weiterschreiben" },
        { text: "Abgeben", klasse: "btn--primary", fn: function () {
          laufAendern(function (x) {
            if (x.phase !== phase) return;
            if (inA) { x.phase = "B"; x.teil = "B"; }
            else { x.dauer = verstrichen(x); x.phase = "korrektur"; korrekturVorbereiten(x); }
          });
          ansichtPruefung();
        } }
      ]);
    }
    function pauseFragen() {
      const jetzt = function () { laufAendern(function (x) { x.pauseSeit = Date.now(); x.pausiert = true; }); ansichtPruefung(); };
      dialog("Pause machen?", [el("p", { text: lesen().lauf.pausiert ? "Die Uhr hält an." : "Die Uhr hält an. Der Versuch zählt dann nicht mehr für die Kurs-Bestenliste, Notenpunkte und XP bekommst du trotzdem." })],
        [{ text: "Weiterschreiben" }, { text: "Pausieren", fn: jetzt }, { text: "Prüfung abbrechen", klasse: "btn--quiet", fn: abbrechenFragen }]);
    }

    function tick() {
      const l = laufHolen();
      if (!l) { stoppen(); return; }
      if (l.phase === "korrektur" || l.pauseSeit) { alleDialogeZu(); ansichtPruefung(); return; }
      if (l.phase !== phase) {
        phase = l.phase; alleDialogeZu(); teilZeigen("B");
        sagen("Die Zeit für Teil A ist um. Teil A ist abgegeben, ab jetzt darfst du den Rechner benutzen.");
      }
      const rest = restGesamt(l);
      zeit.textContent = uhr(rest);
      zeit.setAttribute("aria-label", "Noch " + dauerText(rest));
      zeit.classList.toggle("ist-knapp", rest < 10 * MIN);
      zeitA.textContent = l.phase === "A" ? "Teil A noch " + uhr(restA(l)) : "";
      zeitA.classList.toggle("ist-knapp", l.phase === "A" && restA(l) < 10 * MIN);
    }
    if (l0.teilAZu && !l0.teilAZuGesehen) {
      sagen("Die Zeit für Teil A ist um. Teil A ist abgegeben, ab jetzt darfst du den Rechner benutzen.");
      laufAendern(function (x) { x.teilAZuGesehen = true; });
    }
    kopfZeigen(); oeffnen(l0.offen[teil] || 0); tick();
    timer = setInterval(tick, 1000);
  }
  function alleDialogeZu() { document.querySelectorAll("dialog[open]").forEach(function (d) { d.close(); }); }

  function abbrechenFragen() {
    dialog("Prüfung abbrechen?", [el("p", { text: "Alle Eingaben dieses Versuchs werden gelöscht. Es gibt keine Auswertung und keine XP." })], [
      { text: "Behalten", klasse: "btn--primary" },
      { text: "Abbrechen und löschen", fn: function () { const d = lesen(); d.lauf = null; schreiben(d); location.hash = "#probeabi"; } }
    ]);
  }

  function ansichtPause(l) {
    K().seite([el("div", { class: "pa pa-pause" }, [
      el("h1", { text: "Pause" }),
      el("p", { class: "lead", text: "Noch " + dauerText(restGesamt(l)) + ". Die Uhr steht." }),
      el("div", { class: "aktionen" }, [
        el("button", { type: "button", class: "btn btn--primary", text: "Weiterschreiben", onclick: function () {
          laufAendern(function (x) { if (x.pauseSeit) { x.pauseSumme += Date.now() - x.pauseSeit; x.pauseSeit = null; } });
          ansichtPruefung();
        } }),
        el("a", { class: "btn", href: "#probeabi", text: "Zur Übersicht" }),
        el("button", { type: "button", class: "btn btn--quiet", text: "Prüfung abbrechen", onclick: abbrechenFragen })
      ])
    ])], "Pause");
  }

  // ---------- Musterlösung, Korrektur ----------
  function antwortZeile(l, t) {
    const an = l.antworten[t.key] || [], st = felderStand(l, t);
    const teile = t.felder.map(function (f, i) {
      const roh = String(an[i] || "").trim();
      let inhalt = roh;
      if (roh && f.art === "term") { try { inhalt = texKnoten(F().tex(F().lesen(roh))); } catch (e) { inhalt = roh; } }
      return el("li", { class: st[i] ? "ist-richtig" : roh ? "ist-falsch" : "ist-leer" }, [
        mathe(f.l), " ", el("strong", null, [inhalt || "keine Eingabe"]), el("span", { class: "pa-urteil", text: st[i] ? "richtig" : roh ? "falsch" : "" })
      ]);
    });
    if (l.notiz[t.key]) teile.push(el("li", { class: "pa-antwort__notiz", text: l.notiz[t.key] }));
    return teile.length ? el("ul", { class: "pa-antwort" }, teile) : null;
  }
  function loesung(t) {
    return el("div", { class: "pa-loesung" }, [el("h4", { text: "Musterlösung" })].concat(t.weg.map(function (w) { return mathe(w, "p"); }), t.plot ? [bild(t.plot)] : []));
  }
  // beiAenderung: Kriterien sind anklickbar (Korrektur). Ohne: nur Anzeige (Ergebnis).
  function teilKorrektur(l, a, t, beiAenderung) {
    const fertig = autoTeil(t) && alleFelderRichtig(l, t);
    const stand = el("span", { class: "pa-be" });
    function standZeigen(x) { const p = punkte(x, t); stand.textContent = p + " von " + beText(t.be); stand.dataset.stand = p === t.be ? "voll" : p ? "teils" : "null"; }
    standZeigen(l);
    const kr = l.krit[t.key] || [];
    const kriterien = fertig ? null : el("fieldset", { class: "pa-kriterien" }, [el("legend", { text: beiAenderung ? "Was hast du geschafft?" : "Vergebene Punkte" })].concat(t.kriterien.map(function (kk, i) {
      const box = el("input", { type: "checkbox", disabled: beiAenderung ? null : "" });
      box.checked = !!kr[i];
      box.addEventListener("change", function () {
        const neu = laufAendern(function (x) { x.krit[t.key][i] = box.checked; });
        standZeigen(neu); beiAenderung(neu);
      });
      return el("label", { class: "pa-kriterium" }, [box, mathe(kk[1]), el("span", { class: "pa-be", text: beText(kk[0]) })]);
    })));
    return el("li", { class: "pa-teil pa-korrektur" }, [el("details", { open: beiAenderung && !fertig ? "" : null }, [
      el("summary", null, [el("span", { class: "pa-teil__nr", text: t.buchstabe + ")" }), mathe(t.text), stand]),
      antwortZeile(l, t), loesung(t), kriterien
    ])]);
  }
  function aufgabenKorrektur(l, beiAenderung) {
    return gewertet(l).map(function (a) {
      return el("section", { class: "sheet pa-aufgabe", "data-gebiet": a.gebiet, "aria-label": "Aufgabe " + a.nr }, [
        el("header", { class: "pa-aufgabe__kopf" }, [el("h2", { text: a.nr + " " + a.titel }), el("span", { class: "pa-be", text: beText(beSumme(a)) })]),
        mathe(a.text, "p"),
        el("ol", { class: "pa-teile" }, a.teile.map(function (t) { return teilKorrektur(l, a, t, beiAenderung); }))
      ]);
    });
  }

  function ansichtKorrektur() {
    const k = K(), l = laufHolen();
    k.navMarkieren("start");
    document.body.classList.add("im-fokus");
    const summe = el("strong", { class: "num" });
    const zeigen = function (x) { const b = bilanz(x); summe.textContent = b.be + " von " + b.max + " BE"; };
    zeigen(l);
    k.seite([el("div", { class: "pa pa-korrigieren" }, [
      el("div", { class: "kopf kopf--schmal" }, [
        el("h1", { text: l.zeitUm ? "Die Zeit ist um" : "Abgegeben" }),
        el("p", { class: "lead", text: "Richtige Ergebnisse hat die App schon gezählt. Vergleiche den Rest mit der Musterlösung und hake ab, was du geschafft hast, auch auf Papier." })
      ])
    ].concat(aufgabenKorrektur(l, zeigen), [
      el("div", { class: "pa-fuss" }, [el("p", null, [summe]), el("button", { type: "button", class: "btn btn--primary", text: "Ergebnis ansehen", onclick: abschliessen })])
    ]))], "Korrektur");
  }

  // ---------- Abschluss ----------
  function abschliessen() {
    const d = lesen(), l = d.lauf;
    if (!l || l.phase !== "korrektur") { location.hash = "#probeabi"; return; }
    const b = bilanz(l);
    const v = Object.assign({}, l, b, { id: String(l.start), ende: Date.now(), gespeichert: false, xp: null, inListe: false });
    d.verlauf.push(v);
    d.verlauf = d.verlauf.slice(-20);
    d.lauf = null;
    if (!schreiben(d)) { d.verlauf = d.verlauf.slice(-3); schreiben(d); }

    // Abi-Fitness und Fehlerkiste: nur, was bearbeitet wurde.
    gewertet(l).forEach(function (a) {
      a.teile.forEach(function (t) {
        const p = punkte(l, t);
        if (!eingegeben(l, t) && !p) return;
        const detail = { einheit: t.einheit, format: t.felder.length ? (t.felder[0].art === "term" ? "term" : "zahl") : "begruendung", quelle: "probeabi" };
        detail.richtig = t.felder.length ? alleFelderRichtig(l, t) : p >= t.be / 2;
        if (kisteAufgabe(t.kisteId)) detail.aufgabe = t.kisteId;
        document.dispatchEvent(new CustomEvent("mv:aufgabe", { detail: detail }));
      });
    });
    location.hash = "#probeabi-ergebnis-" + v.id;
  }
  function versuchAendern(id, fn) { const d = lesen(), v = d.verlauf.find(function (x) { return x.id === id; }); if (v) { fn(v, d); schreiben(d); } return v; }

  function melden(v, xp) {
    if (window.MatheSozial && v.be > 0) window.MatheSozial.rundeGespeichert(xp);
    document.dispatchEvent(new CustomEvent("mv:lektion-fertig", { detail: { lektionId: null, quelle: "probeabi", xp: xp, richtige: v.richtig, gesamt: v.gesamt, bestanden: v.np >= 5 } }));
  }
  let speichert = false;
  function speichern(v, xpKnoten, meldung) {
    const k = K();
    if (v.gespeichert || speichert) return;
    function lokal() {
      const d = lesen();
      const gesperrt = d.verlauf.some(function (x) { return x.id !== v.id && x.pruefung === v.pruefung && x.art === v.art && x.xp > 0 && Date.now() - x.ende < XP_SPERRE; });
      const xp = gesperrt ? 0 : XP_PRO_BE * Math.min(v.be, Math.ceil(v.dauer / MIN) * 2);
      versuchAendern(v.id, function (x) { x.gespeichert = true; x.xp = xp; x.sperre = gesperrt; });
      A().xpVerbuchen("probeabi", 0, 0, xp, null);
      xpKnoten.textContent = "+" + xp;
      melden(v, xp);
    }
    if (!k.online) { lokal(); return; }
    speichert = true;
    meldung.className = "feld__hilfe"; meldung.textContent = "Speichert …";
    const start = v.serverId ? Promise.resolve({ data: v.serverId }) : k.sb.rpc("probeabi_starten", { p_pruefung: v.pruefung, p_art: v.art });
    Promise.resolve(start).then(function (a) {
      if (a.error) throw a.error;
      versuchAendern(v.id, function (x) { x.serverId = a.data; });
      v.serverId = a.data;
      return k.sb.rpc("probeabi_beenden", { p_id: a.data, p_be: v.be, p_auto: v.auto, p_auto_max: v.autoMax, p_richtig: v.richtig, p_gesamt: v.gesamt, p_pausiert: !!v.pausiert });
    }).then(function (a) {
      if (a.error) throw a.error;
      const z = Array.isArray(a.data) ? a.data[0] : a.data;
      speichert = false;
      versuchAendern(v.id, function (x) { x.gespeichert = true; x.xp = z.gutschrift; x.sperre = z.sperre; x.listbar = z.listbar; });
      A().xpVerbuchen("probeabi", 0, 0, z.gutschrift, z.xp);
      melden(v, z.gutschrift);
      if (location.hash === "#probeabi-ergebnis-" + v.id) ansichtErgebnis(v.id);
    }).catch(function (f) {
      speichert = false;
      if (istOhneSkript(f)) { ohneSkript = true; xpKnoten.textContent = "0"; meldung.textContent = "XP und Bestenliste brauchen supabase/21-probeabi.sql."; return; }
      meldung.className = "feld__hilfe ist-fehler";
      meldung.replaceChildren(k.fehlerText(f) + " ", el("button", { class: "btn btn--klein", type: "button", text: "Nochmal speichern", onclick: function () { speichern(v, xpKnoten, meldung); } }));
    });
  }

  function listenSchalter(v) {
    const k = K();
    if (!k.online || !v.gespeichert || !v.listbar) return null;
    const meldung = el("p", { class: "feld__hilfe", role: "status" });
    const box = el("input", { type: "checkbox" });
    box.checked = !!v.inListe;
    box.addEventListener("change", function () {
      box.disabled = true;
      k.sb.rpc("probeabi_liste", { p_id: v.serverId, p_an: box.checked }).then(function (a) {
        box.disabled = false;
        if (a.error) { box.checked = !box.checked; meldung.textContent = k.fehlerText(a.error); return; }
        meldung.textContent = box.checked ? "Eingetragen." : "Ausgetragen.";
        versuchAendern(v.id, function (x) { x.inListe = box.checked; });
      });
    });
    return el("section", { class: "pa-eintragen" }, [
      el("label", null, [box, el("span", { text: "In der Kurs-Bestenliste zeigen (" + Math.round(100 * v.auto / v.autoMax) + " % der geprüften Punkte)" })]), meldung
    ]);
  }

  // ---------- Ergebnis ----------
  function ansichtErgebnis(id) {
    const k = K();
    k.navMarkieren("start");
    const v = lesen().verlauf.find(function (x) { return x.id === id; });
    if (!v) { location.replace("#probeabi"); return; }
    const xp = el("dd", { class: "num", text: v.xp != null ? "+" + v.xp : "…" });
    const meldung = el("p", { class: "feld__hilfe", role: "status", text: v.gespeichert && v.sperre ? "XP gibt es für dieselbe Prüfung nur einmal in 7 Tagen." : "" });
    const naechste = D().NOTEN.slice().reverse().find(function (n) { return n[1] === v.np + 1; });
    const fehlt = naechste ? Math.ceil(naechste[0] / 100 * v.max - 1e-9) - v.be : 0;
    k.seite([el("div", { class: "pa" }, [
      el("a", { class: "zurueck", href: "#probeabi", text: "Probeabitur" }),
      el("section", { class: "pa-ergebnis" }, [
        el("div", { class: "pa-note" }, [
          el("h1", { class: "pa-note__titel", text: "Geschätzte Notenpunkte" }),
          el("p", { class: "pa-note__zahl num", text: String(v.np) }),
          el("p", { text: v.be + " von " + v.max + " BE" + (naechste ? ". Bis " + (v.np + 1) + (v.np + 1 === 1 ? " Notenpunkt fehlen " : " Notenpunkte fehlen ") + fehlt + " BE." : ".") })
        ]),
        el("ul", { class: "pa-gebiete" }, GEBIETE.map(function (g) {
          const x = v.gebiete[g], p = x.max ? Math.round(100 * x.be / x.max) : 0;
          return el("li", { "data-gebiet": g }, [
            el("span", { text: D().NAMEN[g] }), el("span", { class: "num", text: x.be + " von " + x.max + " BE" }),
            el("span", { class: "pa-balken", "aria-hidden": "true" }, [el("span", { style: "width:" + p + "%" })])
          ]);
        }))
      ]),
      el("dl", { class: "bilanz pa-bilanz" }, [
        el("div", { class: "bilanz__wert bilanz__wert--xp" }, [el("dt", { text: "XP" }), xp]),
        el("div", { class: "bilanz__wert" }, [el("dt", { text: "Zeit" }), el("dd", { class: "num", text: dauerText(v.dauer) })]),
        el("div", { class: "bilanz__wert" }, [el("dt", { text: "Volle Teilaufgaben" }), el("dd", { class: "num", text: v.richtig + " von " + v.gesamt })])
      ]),
      meldung,
      listenSchalter(v),
      el("div", { class: "aktionen" }, [
        el("a", { class: "btn btn--primary", href: "#fitness", text: "Zur Abi-Fitness" }),
        window.MatheFehlerkiste ? el("a", { class: "btn", href: "#fehlerkiste", text: "Zur Fehlerkiste" }) : null
      ]),
      el("h2", { class: "pa-zwischen", text: "Deine Lösungen" })
    ].concat(aufgabenKorrektur(v, null), [
      el("p", { class: "pa-klein", text: "Notenpunkte nach dem Prozentschlüssel der Kultusministerkonferenz: 5 Punkte ab 45 %, 10 ab 70 %, 15 ab 95 %." })
    ]))], "Ergebnis");
    if (!v.gespeichert) speichern(v, xp, meldung);
  }

  // ---------- Fehlerkiste ----------
  // Teilaufgaben mit genau einem Zahlenfeld lassen sich einzeln wiederholen; der Aufgabentext kommt mit in die Frage.
  function kisteAufgabe(id) {
    let fund = null;
    D().pruefungen.forEach(function (p) {
      p.a.concat(p.wahl, p.b).forEach(function (a) { a.teile.forEach(function (t) { if (t.kisteId === id) fund = { a: a, t: t }; }); });
    });
    if (!fund) return null;
    const t = fund.t, f = t.felder[0];
    if (t.kiste === false || t.felder.length !== 1 || f.art !== "zahl") return null;
    const zusatz = f.l[0] === "$" ? "" : " (" + f.l.replace(/:$/, "") + ")";
    return { typ: "zahl", frage: (typeof t.kiste === "string" ? t.kiste : fund.a.text + " " + t.text) + zusatz, loesung: f.loesung, toleranz: f.tol, weg: t.weg.join(" ") };
  }
  if (window.MatheFehlerkiste && window.MatheFehlerkiste.quelleAnmelden) {
    window.MatheFehlerkiste.quelleAnmelden(function (id) {
      if (!/^probeabi-/.test(id)) return null;
      const auf = kisteAufgabe(id);
      if (!auf) return null;
      let einheit = null;
      D().pruefungen.forEach(function (p) { p.a.concat(p.wahl, p.b).forEach(function (a) { a.teile.forEach(function (t) { if (t.kisteId === id) einheit = t.einheit; }); }); });
      return { aufgabe: auf, einheit: einheit };
    });
  }

  function stoppen() { clearInterval(timer); timer = null; }
  window.addEventListener("hashchange", function () { if (location.hash !== "#probeabi-pruefung") stoppen(); });

  window.MatheProbeabi = {
    route: function (h) {
      if (!D() || !F()) return false;
      if (h === "probeabi") { stoppen(); ansichtStart(); return true; }
      if (h === "probeabi-pruefung") { ansichtPruefung(); return true; }
      const m = h.match(/^probeabi-ergebnis-(\d+)$/);
      if (m) { stoppen(); ansichtErgebnis(m[1]); return true; }
      return false;
    },
    rechnerGesperrt: rechnerGesperrt,
    ansichtGesperrt: function () {
      K().navMarkieren("rechner");
      K().seite([el("h1", { text: "Rechner gesperrt" }), el("p", { class: "lead", text: "Du schreibst gerade Teil A ohne Hilfsmittel. Nach der Abgabe von Teil A ist der Rechner wieder da." }),
        el("div", { class: "aktionen" }, [el("a", { class: "btn btn--primary", href: "#probeabi-pruefung", text: "Zurück zur Prüfung" })])], "Rechner gesperrt");
    },
    // Hinweis auf der Startseite, solange eine Prüfung offen ist.
    startKarte: function () { const l = D() && laufHolen(); return l ? laufKarte(l) : null; },
    // Achievement „Generalprobe“ im lokalen Modus.
    generalproben: function () { return lesen().verlauf.filter(function (v) { return v.art === "voll" && !v.pausiert && v.np >= 5; }).length; },
    kisteAufgabe: kisteAufgabe,
    abgemeldet: function () { ohneSkript = false; stoppen(); }
  };
})();
