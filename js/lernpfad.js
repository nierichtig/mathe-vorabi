// Lernpfad: Einheiten als Knotenpfad, Lektionen mit Erklärkarten und Aufgaben, Leben.
// Daten: window.LERNPFAD aus js/lernpfad-daten.js. Kern-Hilfen: window.MatheApp aus js/app.js.
// Streak: window.MV_STREAK.stand() -> { tage, heuteErledigt } (vom Sozial-Strang), Ereignis "mv:status".
(function () {
  "use strict";

  const LP_KEY = "mathe-vorabi-lernpfad-v1";
  const LEBEN_KEY = "mathe-vorabi-leben-v1";
  const LEBEN_MAX = 5;
  const LEBEN_MS = 30 * 60 * 1000;
  const TEST_GRENZE = 0.6;
  const VERSATZ = [0, 1, 2, 1, 0, -1, -2, -1];

  function A() { return window.MatheApp; }

  // ---------- Speicher: Lektionsstand ----------
  let lokal = lesen(LP_KEY, { lektionen: {}, zuletzt: null });
  let onlineStand = null;      // { lektionId: {...} } sobald geladen
  let onlineLaden = null;      // Promise
  let onlineFehler = null;
  let ohneTabelle = false;     // lernpfad.sql noch nicht ausgeführt

  function lesen(key, leer) {
    try { const r = localStorage.getItem(key); return r ? Object.assign(leer, JSON.parse(r)) : leer; }
    catch (e) { return leer; }
  }
  function schreiben(key, wert) {
    try { localStorage.setItem(key, JSON.stringify(wert)); } catch (e) { /* privater Modus */ }
  }

  function stand() {
    if (A().online && A().nutzer() && onlineStand && !ohneTabelle) return onlineStand;
    return lokal.lektionen;
  }

  function onlineHolen() {
    if (!A().online || !A().nutzer() || onlineStand || onlineLaden) return onlineLaden;
    onlineFehler = null;
    onlineLaden = A().sb.from("lektionen_stand").select("*").then(function (a) {
      onlineLaden = null;
      if (a.error) {
        if (/lektionen_stand|does not exist|schema cache/i.test(a.error.message || "")) { ohneTabelle = true; onlineStand = {}; return; }
        onlineFehler = a.error; return;
      }
      onlineStand = {};
      (a.data || []).forEach(function (r) { onlineStand[r.lektion] = { versuche: r.versuche, beste: r.beste, gesamt: r.gesamt, xpAm: r.xp_am ? Date.parse(r.xp_am) : null }; });
    }, function (f) { onlineLaden = null; onlineFehler = f; });
    return onlineLaden;
  }

  // ---------- Leben ----------
  // Unendliche Leben aus einer Truhe (js/truhen.js)
  function unendlich() { return !!(window.MatheTruhen && window.MatheTruhen.lebenUnendlich()); }
  function leben() {
    if (unendlich()) return { anzahl: LEBEN_MAX, naechstesIn: 0, unendlich: true };
    const l = lesen(LEBEN_KEY, { anzahl: LEBEN_MAX, seit: Date.now() });
    if (l.anzahl < LEBEN_MAX) {
      const dazu = Math.floor((Date.now() - l.seit) / LEBEN_MS);
      if (dazu > 0) {
        l.anzahl = Math.min(LEBEN_MAX, l.anzahl + dazu);
        l.seit = l.anzahl === LEBEN_MAX ? Date.now() : l.seit + dazu * LEBEN_MS;
        schreiben(LEBEN_KEY, l);
      }
    }
    return { anzahl: l.anzahl, naechstesIn: l.anzahl < LEBEN_MAX ? Math.max(0, l.seit + LEBEN_MS - Date.now()) : 0 };
  }
  function lebenAbziehen() {
    if (unendlich()) return LEBEN_MAX;
    const jetzt = leben();
    const l = { anzahl: Math.max(0, jetzt.anzahl - 1), seit: jetzt.anzahl === LEBEN_MAX ? Date.now() : lesen(LEBEN_KEY, { seit: Date.now() }).seit };
    schreiben(LEBEN_KEY, l);
    kopfAktualisieren();
    return l.anzahl;
  }
  function minuten(ms) { const m = Math.ceil(ms / 60000); return m === 1 ? "1 Minute" : m + " Minuten"; }

  // ---------- Kopfzeile ----------
  function streak() {
    try { if (window.MV_STREAK && window.MV_STREAK.stand) return window.MV_STREAK.stand() || null; } catch (e) { /* noch nicht bereit */ }
    return null;
  }
  function kopfAktualisieren() {
    const s = streak();
    const t = document.getElementById("streak-tage");
    if (t) {
      t.textContent = s ? String(s.tage || 0) : "0";
      t.closest(".status__eintrag").classList.toggle("ist-aktiv", !!(s && s.heuteErledigt));
    }
    const l = document.getElementById("leben-anzahl");
    if (l) {
      const jetzt = leben();
      l.textContent = jetzt.unendlich ? "∞" : String(jetzt.anzahl);
      l.closest(".status__eintrag").classList.toggle("ist-leer", jetzt.anzahl === 0);
    }
  }
  document.addEventListener("mv:status", kopfAktualisieren);
  document.addEventListener("DOMContentLoaded", kopfAktualisieren);
  setInterval(kopfAktualisieren, 60000);

  // ---------- Struktur ----------
  function abschnitte() { return Array.isArray(window.LERNPFAD) ? window.LERNPFAD : []; }
  function einheiten() {
    const liste = [];
    abschnitte().forEach(function (a) { (a.einheiten || []).forEach(function (e) { liste.push({ abschnitt: a, einheit: e }); }); });
    return liste;
  }
  function finden(lektionId) {
    let treffer = null;
    einheiten().some(function (x) {
      const i = (x.einheit.lektionen || []).findIndex(function (l) { return l.id === lektionId; });
      if (i >= 0) treffer = { abschnitt: x.abschnitt, einheit: x.einheit, lektion: x.einheit.lektionen[i], index: i };
      return !!treffer;
    });
    return treffer;
  }
  function hatInhalt(l) { return (l.karten && l.karten.length) || (l.aufgaben && l.aufgaben.length); }
  function istFertig(l) { return !!stand()[l.id]; }

  // Status jeder Lektion einer Einheit: fertig, aktuell, gesperrt, leer.
  function status(einheit) {
    let offen = true, aktuellGesetzt = false;
    return (einheit.lektionen || []).map(function (l) {
      if (!hatInhalt(l)) return "leer";
      if (istFertig(l)) return "fertig";
      if (offen && !aktuellGesetzt) { aktuellGesetzt = true; offen = false; return "aktuell"; }
      return "gesperrt";
    });
  }
  function anteil(einheit) {
    const mitInhalt = (einheit.lektionen || []).filter(hatInhalt);
    const fertig = mitInhalt.filter(istFertig).length;
    return { fertig: fertig, gesamt: mitInhalt.length };
  }
  function naechsteLektion() {
    const alle = einheiten();
    const zuerst = alle.filter(function (x) { return x.einheit.id === lokal.zuletzt; }).concat(alle);
    for (const x of zuerst) {
      const st = status(x.einheit);
      const i = st.indexOf("aktuell");
      if (i >= 0) return { einheit: x.einheit, lektion: x.einheit.lektionen[i] };
    }
    return null;
  }

  // ---------- Bausteine ----------
  const SVG = "http://www.w3.org/2000/svg";
  const FORMEN = {
    input: "M4 5.5c2.6-.9 5.2-.6 7.6 1v12.4c-2.4-1.4-5-1.7-7.6-.9Zm16 0c-2.6-.9-5.2-.6-7.6 1v12.4c2.4-1.4 5-1.7 7.6-.9Z",
    uebung: "M15.6 3.6l4.8 4.8L9.2 19.6 3.5 20.5l.9-5.7Z",
    test: "M6 3.5h12v3.2c0 3.4-2.4 6-6 6s-6-2.6-6-6Zm4 9.6h4v3.4h3v4H7v-4h3Z",
    fertig: "M4.5 12.6l4.6 4.6L19.6 6.7l-2.2-2.2-8.3 8.3-2.4-2.4Z",
    gesperrt: "M7 10V8a5 5 0 0 1 10 0v2h1.5v10.5h-13V10Zm2.6 0h4.8V8a2.4 2.4 0 0 0-4.8 0Z",
    leer: "M5 13.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Zm7 0a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Zm7 0a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Z",
    schliessen: "M6.3 4.2L12 9.9l5.7-5.7 2.1 2.1-5.7 5.7 5.7 5.7-2.1 2.1-5.7-5.7-5.7 5.7-2.1-2.1 5.7-5.7-5.7-5.7Z",
    herz: "M12 20.6s-8.4-4.9-8.4-11a4.7 4.7 0 0 1 8.4-2.9 4.7 4.7 0 0 1 8.4 2.9c0 6.1-8.4 11-8.4 11Z"
  };
  function form(name, klasse) {
    const s = document.createElementNS(SVG, "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("class", klasse || "form");
    const p = document.createElementNS(SVG, "path");
    p.setAttribute("d", FORMEN[name]);
    s.append(p);
    return s;
  }
  // Fortschrittsring: Kreisbogen um einen Knoten oder eine Zahl.
  function ring(wert, klasse) {
    const s = document.createElementNS(SVG, "svg");
    s.setAttribute("viewBox", "0 0 100 100");
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("class", "ring " + (klasse || ""));
    const bahn = document.createElementNS(SVG, "circle");
    bahn.setAttribute("cx", "50"); bahn.setAttribute("cy", "50"); bahn.setAttribute("r", "44");
    bahn.setAttribute("class", "ring__bahn");
    const bogen = document.createElementNS(SVG, "circle");
    bogen.setAttribute("cx", "50"); bogen.setAttribute("cy", "50"); bogen.setAttribute("r", "44");
    bogen.setAttribute("class", "ring__bogen");
    bogen.setAttribute("pathLength", "100");
    bogen.style.strokeDasharray = Math.round(Math.max(0, Math.min(1, wert)) * 100) + " 100";
    s.append(bahn, bogen);
    return s;
  }
  // Gerissene Unterkante als clip-path, aus der Einheiten-Nummer gesät.
  function riss(saat) {
    const punkte = ["0% 0%", "100% 0%"];
    let x = saat * 9301 + 49297;
    const zufall = function () { x = (x * 9301 + 49297) % 233280; return x / 233280; };
    for (let i = 24; i >= 0; i--) {
      const px = (i / 24) * 100;
      punkte.push(px.toFixed(2) + "% calc(100% - " + (zufall() * 9).toFixed(1) + "px)");
    }
    return "polygon(" + punkte.join(", ") + ")";
  }
  function typName(typ) { return typ === "input" ? "Erklärung" : typ === "test" ? "Einheitstest" : "Übung"; }

  // ---------- Ansicht: Lernpfad ----------
  function ansichtPfad() {
    const M = A(), el = M.el;
    M.navMarkieren("lernen");
    kopfAktualisieren();

    if (!abschnitte().length) {
      M.seite([
        el("h1", { text: "Der Lernpfad fehlt" }),
        el("p", { class: "lead", text: "Die Lektionen konnten nicht geladen werden. Lade die Seite neu." }),
        el("div", { class: "aktionen" }, [el("button", { class: "btn btn--primary", type: "button", text: "Neu laden", onclick: function () { location.reload(); } })])
      ], "Lernpfad");
      return;
    }

    const warten = onlineHolen();
    if (warten && !onlineStand) {
      M.seite([el("div", { class: "pfad-layout" }, [
        el("div", { class: "pfad", "aria-busy": "true" }, [
          el("h1", { class: "visually-hidden", text: "Dein Lernpfad" }),
          el("p", { class: "visually-hidden", role: "status", text: "Lädt" }),
          el("div", { class: "pfad-skelett", "aria-hidden": "true" }, [0, 1, 2, 1, 0].map(function (v) { return el("span", { style: "--versatz:" + v }); }))
        ])
      ])], "Lernpfad");
      warten.then(function () { if (aktuelleRoute() === "lernen") ansichtPfad(); });
      return;
    }

    const naechste = naechsteLektion();
    let einheitNr = 0;
    const pfad = el("div", { class: "pfad" }, [el("h1", { class: "visually-hidden", text: "Dein Lernpfad" })]);

    if (onlineFehler) {
      pfad.append(el("div", { class: "hinweis hinweis--fehler", role: "alert" }, [
        el("p", { text: "Lernstand nicht geladen. " + M.fehlerText(onlineFehler) }),
        el("button", { class: "btn btn--klein", type: "button", text: "Nochmal laden", onclick: function () { onlineFehler = null; ansichtPfad(); } })
      ]));
    }

    abschnitte().forEach(function (a) {
      const bereich = el("section", { class: "abschnitt", "data-abschnitt": a.id, "aria-labelledby": "abschnitt-" + a.id }, [
        el("h2", { class: "abschnitt__titel", id: "abschnitt-" + a.id, text: a.titel })
      ]);
      (a.einheiten || []).forEach(function (e) {
        einheitNr++;
        bereich.append(einheitBlock(a, e, einheitNr, naechste));
      });
      pfad.append(bereich);
    });

    M.seite([el("div", { class: "pfad-layout" }, [pfad, seitenleiste(naechste)])], "Lernpfad");

    const ziel = document.querySelector(".knoten--aktuell.ist-weiter") || document.querySelector(".knoten--aktuell");
    if (ziel && (lokal.zuletzt || Object.keys(stand()).length)) {
      const block = ziel.closest(".einheit");
      const oben = block.getBoundingClientRect().top + window.scrollY;
      const knoten = ziel.getBoundingClientRect().top + window.scrollY;
      // Band der Einheit zeigen, solange der Knoten dann noch im Bild ist; sonst den Knoten mittig.
      if (knoten - oben < window.innerHeight * 0.6) block.scrollIntoView({ block: "start" });
      else ziel.scrollIntoView({ block: "center" });
    }
  }

  function videoForm() {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "form"); s.setAttribute("aria-hidden", "true");
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", "M5 4h14a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Zm5 4.5v7l6-3.5Z");
    s.append(p);
    return s;
  }

  function einheitBlock(a, e, nr, naechste) {
    const el = A().el;
    const st = status(e);
    const an = anteil(e);
    const kopf = el("header", { class: "einheit__kopf", style: "clip-path:" + riss(nr) }, [
      el("div", { class: "einheit__text" }, [
        el("p", { class: "einheit__nr", text: "Einheit " + nr }),
        el("h3", { class: "einheit__titel", text: e.titel }),
        e.ziel ? el("p", { class: "einheit__ziel", text: e.ziel }) : null
      ]),
      el("div", { class: "einheit__links" }, [
        el("a", { class: "einheit__merk", href: "#merkteil-" + e.id, "aria-label": "Merkteil zur Einheit " + e.titel + (e.quelle ? ", " + e.quelle : "") }, [
          form("input", "form"),
          el("span", { text: "Merkteil" })
        ]),
        ((window.VIDEOS || {})[e.id] || (window.SHORTS || []).some(function (s) { return s.einheit === e.id; })) ? el("a", { class: "einheit__merk", href: "#videos-" + e.id, "aria-label": "Videos zur Einheit " + e.titel }, [
          videoForm(),
          el("span", { text: "Videos" })
        ]) : null
      ])
    ]);

    const liste = el("ol", { class: "knoten-liste" });
    (e.lektionen || []).forEach(function (l, i) {
      const s = st[i];
      const istWeiter = naechste && naechste.lektion.id === l.id;
      const label = "Lektion " + (i + 1) + ": " + l.titel + ", " + typName(l.typ) + ", " +
        { fertig: "geschafft", aktuell: "als Nächstes dran", gesperrt: "noch gesperrt", leer: "kommt bald" }[s];
      const glyph = s === "fertig" ? "fertig" : s === "gesperrt" ? "gesperrt" : s === "leer" ? "leer" : l.typ === "test" ? "test" : l.typ === "input" ? "input" : "uebung";
      const knopfInhalt = [form(glyph, "knoten__form")];
      const knopf = (s === "fertig" || s === "aktuell")
        ? el("a", { class: "knoten__knopf", href: "#lektion-" + l.id, "aria-label": label }, knopfInhalt)
        : el("span", { class: "knoten__knopf", role: "img", "aria-label": label }, knopfInhalt);
      const teile = [];
      if (s === "aktuell") teile.push(ring(an.gesamt ? an.fertig / an.gesamt : 0, "knoten__ring"));
      teile.push(knopf);
      if (s === "aktuell") teile.push(el("span", { class: "knoten__blase", "aria-hidden": "true", text: an.fertig ? "Weiter" : "Start" }));
      teile.push(el("span", { class: "knoten__titel", "aria-hidden": "true", text: l.titel }));
      liste.append(el("li", {
        class: "knoten knoten--" + s + " knoten--" + (l.typ || "uebung") + (istWeiter ? " ist-weiter" : ""),
        style: "--versatz:" + VERSATZ[i % VERSATZ.length]
      }, teile));
    });

    return el("section", {
      class: "einheit", id: "einheit-" + e.id, "data-abschnitt": a.id,
      "aria-label": "Einheit " + nr + ": " + e.titel + ", " + an.fertig + " von " + an.gesamt + " Lektionen geschafft"
    }, [kopf, liste]);
  }

  function seitenleiste(naechste) {
    const M = A(), el = M.el;
    const s = M.stand();
    const lv = M.level(s.xp);
    const imLevel = s.xp % M.XP_PRO_LEVEL;
    const st = streak();
    const lb = leben();

    const levelKarte = el("section", { class: "karte karte--level", "aria-labelledby": "karte-level" }, [
      el("div", { class: "level-ring" }, [
        ring(imLevel / M.XP_PRO_LEVEL, "level-ring__svg"),
        el("p", { class: "level-ring__zahl" }, [el("span", { class: "visually-hidden", text: "Level " }), el("span", { class: "num", text: String(lv) })])
      ]),
      el("div", null, [
        el("h2", { id: "karte-level", class: "karte__titel", text: "Level " + lv }),
        el("p", { class: "karte__text" }, [el("span", { class: "num", text: String(M.XP_PRO_LEVEL - imLevel) }), " XP bis Level " + (lv + 1)])
      ])
    ]);

    const weiter = naechste
      ? el("a", { class: "btn btn--primary btn--breit", href: "#lektion-" + naechste.lektion.id }, [
          el("span", { text: "Weiterlernen" })
        ])
      : null;
    const weiterText = naechste
      ? el("p", { class: "karte__text" }, [naechste.einheit.titel + ": " + naechste.lektion.titel])
      : el("p", { class: "karte__text", text: "Alles geschafft" });

    const streakKarte = el("section", { class: "karte karte--streak" + (st && st.heuteErledigt ? " ist-aktiv" : ""), "aria-labelledby": "karte-streak" }, [
      el("h2", { id: "karte-streak", class: "karte__titel" }, [
        el("span", { class: "num", text: String(st ? st.tage || 0 : 0) }), st && st.tage === 1 ? " Tag Streak" : " Tage Streak"
      ]),
      st ? el("p", { class: "karte__text", text: st.heuteErledigt ? "Heute erledigt" : "Heute noch offen" }) : null
    ]);

    const herzen = el("p", { class: "herzen", "aria-label": lb.anzahl + " von " + LEBEN_MAX + " Leben" });
    for (let i = 0; i < LEBEN_MAX; i++) herzen.append(form("herz", "herz" + (i < lb.anzahl ? " ist-voll" : "")));
    const lebenKarte = el("section", { class: "karte karte--leben", "aria-labelledby": "karte-leben" }, [
      el("h2", { id: "karte-leben", class: "karte__titel", text: "Leben" }),
      herzen,
      lb.anzahl < LEBEN_MAX ? el("p", { class: "karte__text", text: "Nächstes in " + minuten(lb.naechstesIn) }) : null
    ]);

    const hinweis = null;

    return el("aside", { class: "seitenleiste", "aria-label": "Dein Stand" }, [
      el("section", { class: "karte karte--weiter", "aria-label": "Als Nächstes" }, [weiterText, weiter]),
      levelKarte, streakKarte, lebenKarte, hinweis
    ]);
  }

  // ---------- Ansicht: Merkteil einer Einheit ----------
  function ansichtMerkteil(einheitId) {
    const M = A(), el = M.el;
    const x = einheiten().find(function (y) { return y.einheit.id === einheitId; });
    if (!x) return false;
    M.navMarkieren("lernen");
    const karten = [];
    (x.einheit.lektionen || []).forEach(function (l) { (l.karten || []).forEach(function (k) { karten.push(k); }); });
    const inhalt = karten.length
      ? el("ol", { class: "merk-liste" }, karten.map(function (k) { return el("li", { class: "merk-karte" }, kartenInhalt(k, "h2")); }))
      : el("div", { class: "leer" }, [
          el("p", { text: "Noch keine Erklärkarten." }),
          el("a", { class: "btn btn--primary", href: "#lernen", text: "Zum Lernpfad" })
        ]);
    M.seite([
      el("div", { class: "merk", "data-abschnitt": x.abschnitt.id }, [
        el("a", { class: "zurueck", href: "#lernen", text: "Lernpfad" }),
        el("h1", { text: x.einheit.titel }),
        el("p", { class: "lead", text: [x.einheit.ziel, x.einheit.quelle].filter(Boolean).map(function (t) { return t.replace(/\.\s*$/, ""); }).join(". ") + "." }),
        inhalt
      ])
    ], "Merkteil " + x.einheit.titel);
    return true;
  }

  // Text mit Aufzählung "1. … 2. … 3. …" in Einleitung und nummerierte Liste zerlegen.
  // Nummern innerhalb von $…$ zählen nicht.
  function aufzaehlung(text) {
    const maske = text.replace(/\$[^$]*\$/g, function (m) { return " ".repeat(m.length); });
    const stellen = [];
    let n = 1, ab = 0;
    for (;;) {
      const re = new RegExp("(^|[\\s:(])" + n + "[.)]\\s", "g");
      re.lastIndex = ab;
      const m = re.exec(maske);
      if (!m) break;
      const start = m.index + m[1].length;
      stellen.push({ start: start, inhalt: start + String(n).length + 2 });
      ab = start + 1; n++;
    }
    if (stellen.length < 2) return null;
    const einleitung = text.slice(0, stellen[0].start).trim();
    const punkte = stellen.map(function (st, i) {
      const ende = i + 1 < stellen.length ? stellen[i + 1].start : text.length;
      return text.slice(st.inhalt, ende).trim().replace(/[,;]$/, "");
    });
    return { einleitung: einleitung, punkte: punkte };
  }

  function textBlock(text, klasse) {
    const M = A(), el = M.el;
    const liste = aufzaehlung(text);
    if (!liste) { const p = M.mathe(text, "p"); if (klasse) p.className = klasse; return [p]; }
    const teile = [];
    if (liste.einleitung) { const p = M.mathe(liste.einleitung, "p"); if (klasse) p.className = klasse; teile.push(p); }
    teile.push(el("ol", { class: "schritte" }, liste.punkte.map(function (t) { return el("li", null, [M.mathe(t, "span")]); })));
    return teile;
  }

  function kartenInhalt(k, kopfTag) {
    const M = A(), el = M.el;
    const teile = [el(kopfTag || "h2", { class: "karte-inhalt__titel", text: k.titel || "" })];
    if (k.text) textBlock(k.text).forEach(function (t) { teile.push(t); });
    if (k.formel) {
      const f = el("div", { class: "merkkasten" });
      if (window.katex) {
        try { window.katex.render(k.formel, f, { displayMode: true, throwOnError: false }); }
        catch (e) { f.textContent = k.formel; }
      } else f.textContent = k.formel;
      teile.push(f);
    }
    return teile;
  }

  // ---------- Aufgabe: Formular und Rückmeldung (auch für js/fehlerkiste.js) ----------
  // Liefert { knoten, pruefen (Knopf für den Fuß), melden(text), beiAntwort(fn(richtig)), fokus() }.
  function aufgabenFormular(a) {
    const M = A(), el = M.el;
    let lesen, fertig = null;
    const form_ = el("form", { class: "aufgabe", id: "aufgabe-form", novalidate: "" });
    const hilfe = el("p", { class: "feld__hilfe", id: "aufgabe-hilfe", "aria-live": "polite" });
    const pruefen = el("button", { class: "btn btn--primary", type: "submit", form: "aufgabe-form", text: "Prüfen" });

    if (a.typ === "mc") {
      const reihenfolge = M.mischen(a.optionen.map(function (_, i) { return i; }));
      form_.append(el("fieldset", { class: "kacheln" }, [el("legend", { class: "visually-hidden", text: "Antwort wählen" })].concat(reihenfolge.map(function (i, p) {
        const r = el("input", { type: "radio", name: "antwort", value: String(i), id: "opt-" + p });
        return el("label", { class: "kachel", for: "opt-" + p }, [r, el("span", { class: "kachel__taste", "aria-hidden": "true", text: String(p + 1) }), M.mathe(a.optionen[i], "span")]);
      }))));
      lesen = function () { const c = form_.querySelector("input:checked"); return c ? Number(c.value) : null; };
    } else {
      const input = el("input", { id: "antwort", name: "antwort", type: "text", inputmode: "decimal", autocomplete: "off", "aria-describedby": "aufgabe-hilfe" });
      // Viele Handy-Zahlentastaturen haben kein Minus: eigene Taste, die das Vorzeichen wechselt.
      const vorzeichen = el("button", { class: "btn btn--klein vorzeichen", type: "button", "aria-label": "Vorzeichen wechseln", text: "±", onclick: function () {
        if (input.disabled) return;
        const v = input.value.trim();
        input.value = /^[-−–]/.test(v) ? v.replace(/^[-−–]\s*/, "") : "-" + v;
        input.focus();
      } });
      form_.append(el("div", { class: "feld" }, [el("label", { for: "antwort", text: "Deine Antwort" }), el("div", { class: "feld__zeile" }, [vorzeichen, input])]));
      lesen = function () {
        const v = input.value.trim().replace(/\s/g, "").replace(/[−–]/g, "-").replace(",", ".");
        if (v === "" || isNaN(Number(v))) return null;
        return Number(v);
      };
    }
    form_.append(hilfe);

    function melden(text) { hilfe.textContent = text; hilfe.classList.add("ist-fehler"); }

    form_.addEventListener("submit", function (e) {
      e.preventDefault();
      if (pruefen.disabled) return;
      const wert = lesen();
      if (wert == null) {
        melden(a.typ === "mc" ? "Wähl eine Antwort aus." : "Gib eine Zahl ein, zum Beispiel 1,61.");
        const erst = form_.querySelector("input"); if (erst) erst.focus();
        return;
      }
      hilfe.textContent = "";
      const richtig = a.typ === "mc" ? wert === a.richtig : Math.abs(wert - a.loesung) <= (a.toleranz || 0.001);
      form_.querySelectorAll("input, .vorzeichen").forEach(function (i) { i.disabled = true; });
      pruefen.disabled = true;
      if (a.typ === "mc") {
        form_.querySelectorAll(".kachel").forEach(function (k) {
          const v = Number(k.querySelector("input").value);
          if (v === a.richtig) k.classList.add("ist-richtig");
          else if (v === wert) k.classList.add("ist-falsch");
        });
      } else {
        form_.querySelector("input").setAttribute("aria-invalid", richtig ? "false" : "true");
      }
      if (fertig) fertig(richtig);
    });

    return {
      knoten: form_, pruefen: pruefen, melden: melden,
      beiAntwort: function (fn) { fertig = fn; },
      fokus: function () { const erst = form_.querySelector("input"); if (erst && a.typ !== "mc") erst.focus({ preventScroll: true }); }
    };
  }

  // Urteil, richtige Lösung, Lösungsweg und Teilen-Knopf als Liste von Knoten.
  function urteilText(a, richtig, urteil, einheit) {
    const M = A(), el = M.el;
    const text = [el("p", { class: "urteil", role: "status", text: urteil })];
    if (!richtig) {
      const loesung = a.typ === "mc" ? a.optionen[a.richtig] : "$" + String(Math.round(a.loesung * 100) / 100).replace(".", ",") + "$";
      text.push(el("p", { class: "urteil__loesung" }, ["Richtig ist ", M.mathe(loesung)]));
    }
    if (a.weg) {
      const det = el("details", { class: "weg" }, [el("summary", { text: "Lösungsweg" })].concat(textBlock(a.weg)));
      if (!richtig) det.open = true;
      text.push(det);
    }
    const teilen = window.MatheSozial && window.MatheSozial.teilenKnopf(a, { titel: einheit.titel, id: einheit.id }, "btn btn--quiet btn--klein lektion__teilen");
    if (teilen) text.push(teilen);
    return text;
  }

  // ---------- Ansicht: Lektion ----------
  function ansichtLektion(id) {
    const M = A(), el = M.el;
    const f = finden(id);
    if (!f) return false;
    const { einheit, lektion, abschnitt } = f;
    const st = status(einheit)[f.index];
    M.navMarkieren("");

    if (st === "leer" || st === "gesperrt") {
      M.seite([
        el("a", { class: "zurueck", href: "#lernen", text: "Lernpfad" }),
        el("h1", { text: lektion.titel }),
        el("p", { class: "lead", text: st === "leer" ? "Kommt bald." : "Noch gesperrt." }),
        el("div", { class: "aktionen" }, [el("a", { class: "btn btn--primary", href: "#lernen", text: "Zum Lernpfad" })])
      ], lektion.titel);
      return true;
    }

    lokal.zuletzt = einheit.id;
    schreiben(LP_KEY, lokal);

    const mitLeben = lektion.typ !== "input";
    const xpSperre = xpGesperrtBis(lektion.id);
    if (mitLeben && leben().anzahl === 0) { ohneLeben(); return true; }

    const schritte = [];
    (lektion.karten || []).forEach(function (k) { schritte.push({ art: "karte", karte: k }); });
    (lektion.aufgaben || []).forEach(function (a, i) { schritte.push({ art: "aufgabe", aufgabe: a, id: lektion.id + ":" + i }); });
    const anzahlAufgaben = (lektion.aufgaben || []).length;
    const ergebnisse = [];
    let pos = 0;

    document.body.classList.add("im-fokus");
    const balken = el("span", { class: "lektion__balken-wert" });
    const lebenZahl = el("span", { class: "num", text: leben().unendlich ? "∞" : String(leben().anzahl) });
    const leiste = el("div", { class: "lektion__leiste" }, [
      el("a", { class: "lektion__schliessen", href: "#lernen", "aria-label": "Lektion beenden, zurück zum Lernpfad" }, [form("schliessen", "form")]),
      el("div", { class: "lektion__balken", role: "progressbar", "aria-label": "Fortschritt in der Lektion", "aria-valuemin": "0", "aria-valuemax": String(schritte.length), "aria-valuenow": "0" }, [balken]),
      mitLeben ? el("p", { class: "lektion__leben", "aria-label": "Leben" }, [form("herz", "form"), lebenZahl]) : null
    ]);
    const buehne = el("div", { class: "lektion__buehne" });
    const fuss = el("div", { class: "lektion__fuss" });
    const wurzel = el("div", { class: "lektion", "data-abschnitt": abschnitt.id, "data-typ": lektion.typ }, [leiste, buehne, fuss]);

    function fortschritt() {
      balken.style.transform = "scaleX(" + (schritte.length ? pos / schritte.length : 1) + ")";
      balken.parentNode.setAttribute("aria-valuenow", String(pos));
    }

    function zeige() {
      fortschritt();
      if (pos >= schritte.length) return abschluss();
      const s = schritte[pos];
      if (s.art === "karte") zeigeKarte(s.karte); else zeigeAufgabe(s.aufgabe, s.id);
      const h = buehne.querySelector("h1");
      if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    }

    function fussSetzen(kinder, art) {
      fuss.className = "lektion__fuss" + (art ? " lektion__fuss--" + art : "");
      fuss.replaceChildren.apply(fuss, kinder);
    }

    function zeigeKarte(k) {
      const nr = schritte.slice(0, pos + 1).filter(function (x) { return x.art === "karte"; }).length;
      const gesamt = (lektion.karten || []).length;
      buehne.replaceChildren(
        el("p", { class: "lektion__art", text: "Erklärung " + nr + " von " + gesamt }),
        el("article", { class: "erklaer-karte" }, kartenInhalt(k, "h1"))
      );
      const knopf = el("button", { class: "btn btn--primary", type: "button", text: "Weiter", onclick: function () { pos++; zeige(); } });
      fussSetzen([el("div", { class: "lektion__fuss-innen" }, [el("span"), knopf])]);
    }

    function ersterSatz(t) {
      let inMathe = false;
      for (let i = 0; i < t.length; i++) {
        if (t[i] === "$") inMathe = !inMathe;
        else if (!inMathe && (t[i] === "." || t[i] === ":") && (i === t.length - 1 || t[i + 1] === " ")) return t.slice(0, i + 1);
      }
      return t;
    }

    function zeigeAufgabe(a, aufgabenId) {
      const nr = ergebnisse.length + 1;
      const f = aufgabenFormular(a);
      const frage = M.mathe(a.frage, "h1");
      frage.className = "aufgabe__frage";
      buehne.replaceChildren(
        el("p", { class: "lektion__art", text: (lektion.typ === "test" ? "Testaufgabe " : "Aufgabe ") + nr + " von " + anzahlAufgaben }),
        frage, f.knoten
      );
      // Tipp für Gedankenstriche (js/shop.js): erster Satz des Lösungswegs.
      const tipp = window.MatheShop && a.weg ? window.MatheShop.tippKnopf(function (fehler) {
        if (fehler) { f.melden(fehler); return; }
        frage.after(el("div", { class: "lektion__tipp", role: "status" }, [el("strong", { text: "Tipp: " }), M.mathe(ersterSatz(a.weg))]));
      }) : el("span");
      fussSetzen([el("div", { class: "lektion__fuss-innen" }, [tipp, f.pruefen])]);

      f.beiAntwort(function (richtig) {
        const xp = richtig ? M.XP[a.typ] || 10 : 0;
        ergebnisse.push({ richtig: richtig, xp: xp });
        document.dispatchEvent(new CustomEvent("mv:aufgabe", { detail: { einheit: einheit.id, aufgabe: aufgabenId, format: a.typ, quelle: lektion.typ === "test" ? "test" : "uebung", richtig: richtig } }));
        if (tipp.disabled === false) tipp.disabled = true;
        let restLeben = leben().anzahl;
        if (!richtig && mitLeben) { restLeben = lebenAbziehen(); lebenZahl.textContent = leben().unendlich ? "∞" : String(restLeben); }
        rueckmeldung(a, richtig, xp, restLeben);
      });
      f.fokus();
    }

    function rueckmeldung(a, richtig, xp, restLeben) {
      const ende = mitLeben && restLeben === 0;
      const knopf = el("button", { class: "btn btn--primary", type: "button", text: ende ? "Lektion beenden" : "Weiter", onclick: function () {
        if (ende) return ohneLeben();
        pos++; zeige();
      } });
      const urteil = richtig ? "Richtig" + (xp && !xpSperre ? ", +" + xp + " XP" : "") : ende ? "Keine Leben mehr" : "Nicht ganz";
      const text = urteilText(a, richtig, urteil, einheit);
      fussSetzen([el("div", { class: "lektion__fuss-innen" }, [el("div", { class: "urteil__text" }, text), knopf])], richtig ? "richtig" : "falsch");
      knopf.focus({ preventScroll: true });
    }

    function abschluss() {
      const richtige = ergebnisse.filter(function (r) { return r.richtig; }).length;
      const xpLektion = ergebnisse.reduce(function (s, r) { return s + r.xp; }, 0);
      const quote = anzahlAufgaben ? richtige / anzahlAufgaben : 1;
      const bestanden = lektion.typ !== "test" || quote >= TEST_GRENZE;
      const meldung = el("p", { class: "feld__hilfe", role: "status" });
      const weiterKnopf = el("a", { class: "btn btn--primary", href: "#lernen", text: "Weiter" });
      const nochmal = el("a", { class: "btn", href: "#lektion-" + lektion.id, text: "Nochmal", onclick: function (e) { e.preventDefault(); ansichtLektion(lektion.id); } });

      const zahlen = el("dl", { class: "bilanz" }, [
        el("div", { class: "bilanz__wert bilanz__wert--xp" }, [el("dt", { text: "XP" }), el("dd", { class: "num", text: "+" + (xpSperre ? 0 : xpLektion) })]),
        anzahlAufgaben ? el("div", { class: "bilanz__wert" }, [el("dt", { text: "Richtig" }), el("dd", { class: "num", text: richtige + " von " + anzahlAufgaben })]) : null,
        anzahlAufgaben ? el("div", { class: "bilanz__wert" }, [el("dt", { text: "Quote" }), el("dd", { class: "num", text: Math.round(quote * 100) + " %" })]) : null
      ]);
      buehne.replaceChildren(
        el("div", { class: "ende" }, [
          el("h1", { class: "ende__titel", text: bestanden ? (lektion.typ === "test" ? "Einheit geschafft" : "Lektion geschafft") : "Fast geschafft" }),
          el("p", { class: "lead", text: bestanden ? lektion.titel : "Bestanden ab " + Math.round(TEST_GRENZE * 100) + " %" }),
          zahlen
        ])
      );
      fussSetzen([el("div", { class: "lektion__fuss-innen" }, [meldung, el("div", { class: "aktionen" }, bestanden ? [weiterKnopf] : [nochmal, weiterKnopf])])]);
      fortschritt();
      const h = buehne.querySelector("h1"); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true });

      speichern(einheit, lektion, richtige, anzahlAufgaben, xpLektion, bestanden).then(function (gut) {
        zahlen.querySelector(".bilanz__wert--xp dd").textContent = "+" + gut;
        if (xpLektion > 0 && gut === 0) {
          const bis = xpGesperrtBis(lektion.id) || xpSperre;
          meldung.textContent = bis ? "XP für diese Lektion wieder ab " + new Date(bis).toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }) : "";
        }
        document.dispatchEvent(new CustomEvent("mv:lektion-fertig", { detail: { lektionId: lektion.id, einheitId: einheit.id, xp: gut, richtige: richtige, gesamt: anzahlAufgaben, bestanden: bestanden } }));
        kopfAktualisieren();
      }, function (f) {
        meldung.classList.add("ist-fehler");
        meldung.replaceChildren(M.fehlerText(f) + " ", el("button", { class: "btn btn--klein", type: "button", text: "Nochmal speichern", onclick: function () { abschluss(); } }));
      });
    }

    M.seite([wurzel], lektion.titel);
    zeige();
    return true;
  }

  // XP gibt es pro Lektion höchstens einmal in 7 Tagen (online prüft das die Datenbank).
  const XP_SPERRE_MS = 7 * 24 * 60 * 60 * 1000;
  function letzteXp(z, id) {
    const zeiten = [z[id], z[id + "-versuch"]].map(function (e) { return e && e.xpAm; }).filter(Boolean);
    return zeiten.length ? Math.max.apply(null, zeiten) : null;
  }
  function xpGesperrtBis(lektionId) {
    const t = letzteXp(stand(), lektionId);
    return t && Date.now() - t < XP_SPERRE_MS ? t + XP_SPERRE_MS : null;
  }

  // Liefert die tatsächlich gutgeschriebenen XP.
  async function speichern(einheit, lektion, richtige, gesamt, xp, bestanden) {
    const M = A();
    const schluessel = bestanden ? lektion.id : lektion.id + "-versuch";
    const eintrag = function (z, gutgeschrieben) {
      const alt = z[schluessel];
      z[schluessel] = {
        versuche: (alt ? alt.versuche : 0) + 1, beste: Math.max(alt ? alt.beste : 0, richtige), gesamt: gesamt,
        xpAm: gutgeschrieben > 0 ? Date.now() : (alt ? alt.xpAm : null)
      };
    };
    if (!M.online || ohneTabelle) {
      const gut = xpGesperrtBis(lektion.id) ? 0 : xp;
      eintrag(lokal.lektionen, gut); schreiben(LP_KEY, lokal);
      if (!M.online) M.xpVerbuchen(einheit.thema, gut ? richtige : 0, gut ? gesamt : 0, gut, null);
      return gut;
    }
    // Ein nicht bestandener Test bringt XP und zählt online als Versuch (eigene ID), im Pfad bleibt er offen.
    const vorher = M.stand().xp;
    const a = await M.sb.rpc("lektion_abschliessen", { p_lektion: schluessel.slice(0, 64), p_thema: einheit.thema, p_richtig: richtige, p_gesamt: gesamt, p_xp: xp });
    if (a.error) {
      if (/lektion_abschliessen|schema cache|Could not find/i.test(a.error.message || "")) {
        ohneTabelle = true;
        return speichern(einheit, lektion, richtige, gesamt, xp, bestanden);
      }
      throw a.error;
    }
    const zeile = Array.isArray(a.data) ? a.data[0] : a.data;
    const nachher = zeile ? zeile.xp : vorher;
    const gut = Math.max(0, nachher - vorher);
    if (onlineStand) eintrag(onlineStand, gut);
    M.xpVerbuchen(einheit.thema, richtige, gesamt, gut, nachher);
    return gut;
  }

  function ohneLeben() {
    const M = A(), el = M.el;
    const lb = leben();
    document.body.classList.add("im-fokus");
    const ersteErklaerung = (function () {
      const n = naechsteLektion();
      if (!n) return null;
      const input = (n.einheit.lektionen || []).find(function (l) { return l.typ === "input" && hatInhalt(l); });
      return input ? "#lektion-" + input.id : null;
    })();
    M.seite([
      el("div", { class: "lektion lektion--leer" }, [
        el("div", { class: "ende" }, [
          el("h1", { class: "ende__titel", text: "Keine Leben mehr" }),
          el("p", { class: "lead", text: "Nächstes Leben in " + minuten(lb.naechstesIn) }),
          el("div", { class: "aktionen" }, [
            ersteErklaerung ? el("a", { class: "btn btn--primary", href: ersteErklaerung, text: "Erklärung wiederholen" }) : null,
            el("a", { class: "btn", href: "#lernen", text: "Zum Lernpfad" })
          ]),
          window.MatheShop ? window.MatheShop.lebenKnopf(function () { A().route(); }) : null
        ])
      ])
    ], "Keine Leben mehr");
  }

  // ---------- Router ----------
  function aktuelleRoute() {
    const h = location.hash.replace(/^#/, "");
    return (h === "" || h === "anmelden" || h === "registrieren") ? "lernen" : h;
  }

  window.Lernpfad = {
    route: function (h) {
      if (!A()) return false;
      if (h === "" || h === "lernen" || h === "anmelden" || h === "registrieren") { ansichtPfad(); return true; }
      let m = h.match(/^lektion-([a-z0-9-]+)$/);
      if (m) return ansichtLektion(m[1]);
      m = h.match(/^merkteil-([a-z0-9-]+)$/);
      if (m) return ansichtMerkteil(m[1]);
      return false;
    },
    status: status,
    leben: leben,
    lebenAuffuellen: function () { schreiben(LEBEN_KEY, { anzahl: LEBEN_MAX, seit: Date.now() }); kopfAktualisieren(); },
    kopfAktualisieren: kopfAktualisieren,
    // Für Hauptmenü und Feed (js/menue.js, js/feed.js)
    einheiten: einheiten,
    anteil: anteil,
    stand: stand,
    kartenInhalt: kartenInhalt,
    finden: finden,
    form: form,
    aufgabenFormular: aufgabenFormular,
    urteilText: urteilText,
    onlineHolen: onlineHolen,
    naechste: function () {
      const n = naechsteLektion();
      return n ? finden(n.lektion.id) : null;
    }
  };
})();
