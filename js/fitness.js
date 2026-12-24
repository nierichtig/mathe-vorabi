// Abi-Fitness: wie sicher man in jedem Themengebiet (Lernpfad-Einheit) ist, aus Antworten und Fehlerquote je Format.
// Route #fitness, Karte auf der Startseite (js/menue.js ruft MatheFitness.startKarte()).
// Datenbank: supabase/16-fitness.sql (Tabelle aufgaben_protokoll, RPC aufgaben_buchen). Lokal: localStorage.
//
// Antworten buchen, von überall:
//   document.dispatchEvent(new CustomEvent("mv:aufgabe", { detail: { einheit: "ableitung", format: "zahl", quelle: "uebung", richtig: true } }));
//   oder window.MatheFitness.buchen({ ... }) mit denselben Feldern.
// aufgabe (optional) = "<lektionId>:<Nummer>" einer Lernpfad-Aufgabe: falsch gelöst landet sie in der Fehlerkiste (js/fehlerkiste.js).
// einheit = id einer Lernpfad-Einheit (js/lernpfad-daten.js). format und quelle: siehe FORMATE und QUELLEN, neue Werte gehen auch.
(function () {
  "use strict";

  const K = function () { return window.MatheKern; };
  const L = function () { return window.Lernpfad; };
  const LOKAL_KEY = "mathe-vorabi-fitness-v1";
  const OFFEN_KEY = "mathe-vorabi-fitness-offen";
  const MAX_LOKAL = 4000;
  const TAG = 864e5;

  // Aufgabenformat: wie geantwortet wird. Gewicht: Ankreuzen lässt sich raten, Rechnen nicht.
  const FORMATE = {
    mc: { name: "Ankreuzen", gewicht: 0.8 },
    zahl: { name: "Zahl ausrechnen", gewicht: 1.2 },
    term: { name: "Term eingeben", gewicht: 1.3 },
    begruendung: { name: "Begründen und skizzieren", gewicht: 1 },
    gemischt: { name: "Gemischt", gewicht: 1 }
  };
  // Quelle: wo die Aufgabe gelöst wurde.
  const QUELLEN = {
    uebung: { name: "Lernpfad-Übung", gewicht: 1 },
    test: { name: "Einheitstest", gewicht: 1.4 },
    feed: { name: "Feed", gewicht: 0.9 },
    duell: { name: "Duell", gewicht: 0.9 },
    speedrun: { name: "Speedrun", gewicht: 1 },
    fehlerkiste: { name: "Fehlerkiste", gewicht: 1.1 },
    probeabi: { name: "Probeabitur", gewicht: 1.6 },
    iqb: { name: "IQB-Aufgabe", gewicht: 1.6 },
    frueher: { name: "Lernpfad, ältere Runden", gewicht: 1 }
  };
  const STUFEN = [
    { ab: 85, name: "Abi-fit", klasse: "abifit" },
    { ab: 60, name: "Fit", klasse: "fit" },
    { ab: 35, name: "Geht so", klasse: "geht" },
    { ab: 0, name: "Wacklig", klasse: "wacklig" }
  ];

  function lesen(key, leer) {
    try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : leer; } catch (e) { return leer; }
  }
  function schreiben(key, wert) {
    try { localStorage.setItem(key, JSON.stringify(wert)); } catch (e) { /* privater Modus */ }
  }
  function online() { const k = K(); return !!(k && k.online && k.nutzer() && k.nutzer().id); }
  function offenKey() { return OFFEN_KEY + ":" + (online() ? K().nutzer().id : "lokal"); }

  // ---------- Buchen ----------
  let cache = null;          // { zeilen: [...], ohneSkript: bool } für die angemeldete Person
  let laedt = null;
  let sendeTimer = null;
  let sendetGerade = false;
  let ohneSkript = false;

  function zeile(d) {
    if (!d || !d.einheit) return null;
    return {
      e: String(d.einheit).slice(0, 64),
      f: String(d.format || "mc").slice(0, 24),
      q: String(d.quelle || "uebung").slice(0, 24),
      r: d.richtig ? 1 : 0,
      t: Date.now()
    };
  }

  function buchen(d) {
    const z = zeile(d);
    if (!z) return;
    if (cache) cache.zeilen.unshift(z);
    if (!K() || !K().online) {
      const alle = lesen(LOKAL_KEY, []);
      alle.unshift(z);
      schreiben(LOKAL_KEY, alle.slice(0, MAX_LOKAL));
      return;
    }
    if (!online()) return;
    const offen = lesen(offenKey(), []);
    offen.push(z);
    schreiben(offenKey(), offen.slice(-500));
    clearTimeout(sendeTimer);
    sendeTimer = setTimeout(senden, 1500);
  }

  function senden() {
    if (!online() || sendetGerade || ohneSkript) return;
    const key = offenKey();
    const offen = lesen(key, []);
    if (!offen.length) return;
    const paket = offen.slice(0, 50);
    sendetGerade = true;
    K().sb.rpc("aufgaben_buchen", {
      p_eintraege: paket.map(function (z) { return { einheit: z.e, format: z.f, quelle: z.q, richtig: !!z.r }; })
    }).then(function (a) {
      sendetGerade = false;
      if (a.error) {
        if (/aufgaben_buchen|schema cache|Could not find/i.test(a.error.message || "")) ohneSkript = true;
        return;
      }
      // Nur das Gesendete entfernen; was inzwischen dazukam, bleibt.
      const jetzt = lesen(key, []);
      schreiben(key, jetzt.slice(paket.length));
      if (jetzt.length > paket.length) senden();
    }, function () { sendetGerade = false; });
  }

  document.addEventListener("mv:aufgabe", function (e) { buchen(e.detail); });
  window.addEventListener("pagehide", senden);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") senden(); });

  // ---------- Laden ----------
  function laden() {
    if (cache) return Promise.resolve(cache);
    const k = K();
    const lp = L() && L().onlineHolen ? Promise.resolve(L().onlineHolen()).catch(function () {}) : Promise.resolve();
    if (!k || !k.online) {
      return lp.then(function () { cache = { zeilen: lesen(LOKAL_KEY, []), ohneSkript: false }; return cache; });
    }
    if (!online()) return Promise.resolve({ zeilen: [], ohneSkript: false });
    if (laedt) return laedt;
    senden();
    const seit = new Date(Date.now() - 180 * TAG).toISOString();
    const zeilen = [];
    function seiteHolen(nr) {
      return k.sb.from("aufgaben_protokoll").select("einheit, format, quelle, richtig, am")
        .gte("am", seit).order("am", { ascending: false }).range(nr * 1000, nr * 1000 + 999)
        .then(function (a) {
          if (a.error) throw a.error;
          (a.data || []).forEach(function (r) {
            zeilen.push({ e: r.einheit, f: r.format, q: r.quelle, r: r.richtig ? 1 : 0, t: Date.parse(r.am) });
          });
          if ((a.data || []).length === 1000 && nr < 3) return seiteHolen(nr + 1);
        });
    }
    laedt = Promise.all([seiteHolen(0), lp]).then(function () {
      // Noch nicht gesendete Antworten zählen schon mit.
      const offen = lesen(offenKey(), []).slice().reverse();
      cache = { zeilen: offen.concat(zeilen), ohneSkript: false };
      laedt = null;
      return cache;
    }, function (f) {
      laedt = null;
      if (/aufgaben_protokoll|schema cache|does not exist/i.test((f && f.message) || "")) {
        ohneSkript = true;
        return { zeilen: lesen(offenKey(), []).slice().reverse(), ohneSkript: true };
      }
      throw f;
    });
    return laedt;
  }

  // ---------- Rechnen ----------
  function gewicht(z) {
    return (FORMATE[z.f] ? FORMATE[z.f].gewicht : 1) * (QUELLEN[z.q] ? QUELLEN[z.q].gewicht : 1);
  }
  function stufe(wert) {
    for (let i = 0; i < STUFEN.length; i++) if (wert >= STUFEN[i].ab) return STUFEN[i];
    return STUFEN[STUFEN.length - 1];
  }

  // Ältere Runden aus dem Lernpfad (vor dem Protokoll) als Ersatz, wenn es zu einer Einheit noch keine Antworten gibt.
  function frueher(einheit) {
    const st = L() && L().stand ? L().stand() : {};
    const z = [];
    const t = Date.now() - 21 * TAG;
    (einheit.lektionen || []).forEach(function (l) {
      const s = st[l.id];
      if (!s || !s.gesamt) return;
      for (let i = 0; i < s.gesamt; i++) z.push({ e: einheit.id, f: "gemischt", q: "frueher", r: i < s.beste ? 1 : 0, t: t });
    });
    return z;
  }

  function zaehlen(liste, feld, namen) {
    const m = {};
    liste.forEach(function (z) {
      const k = z[feld];
      if (!m[k]) m[k] = { id: k, name: namen[k] ? namen[k].name : k, n: 0, richtig: 0 };
      m[k].n++;
      m[k].richtig += z.r;
    });
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.n - a.n; });
  }

  function einheitWert(x, zeilen) {
    const e = x.einheit;
    let eigene = zeilen.filter(function (z) { return z.e === e.id; });
    if (!eigene.length) eigene = frueher(e);
    eigene.sort(function (a, b) { return b.t - a.t; });
    const anteil = L() && L().anteil ? L().anteil(e) : { fertig: 0, gesamt: 1 };
    const abdeckung = anteil.gesamt ? anteil.fertig / anteil.gesamt : 0;
    const basis = { abschnitt: x.abschnitt, einheit: e, anteil: anteil, n: eigene.length, wert: 0, quote: null, zuletzt: null, formate: [], quellen: [] };
    if (!eigene.length) return basis;

    const jetzt = Date.now();
    const neueste = eigene.slice(0, 60);
    let sw = 0, swr = 0, menge = 0;
    neueste.forEach(function (z, i) {
      const alter = Math.max(0, (jetzt - z.t) / TAG);
      const w = gewicht(z) * Math.pow(0.5, alter / 30) * (i < 20 ? 1 : 0.6);
      sw += w; swr += w * z.r; menge += w;
    });
    // Geglättet: wenige Antworten ziehen Richtung 30 %, damit zwei Glückstreffer nicht "Abi-fit" heißen.
    const treffer = (swr + 0.9) / (sw + 3);
    const vertrauen = 1 - Math.exp(-menge / 8);
    const tageSeit = (jetzt - neueste[0].t) / TAG;
    const frische = tageSeit <= 14 ? 1 : Math.max(0.6, 1 - (tageSeit - 14) / 120);
    const wert = 100 * treffer * (0.35 + 0.65 * vertrauen) * (0.7 + 0.3 * abdeckung) * frische;

    basis.wert = Math.round(Math.min(100, wert));
    basis.quote = neueste.reduce(function (s, z) { return s + z.r; }, 0) / neueste.length;
    basis.zuletzt = neueste[0].t;
    basis.tageSeit = tageSeit;
    basis.formate = zaehlen(neueste, "f", FORMATE);
    basis.quellen = zaehlen(neueste, "q", QUELLEN);
    return basis;
  }

  function berechnen(zeilen) {
    const alle = L() && L().einheiten ? L().einheiten() : [];
    const einheiten = alle.map(function (x) { return einheitWert(x, zeilen); });
    const abschnitte = [];
    einheiten.forEach(function (w) {
      let a = abschnitte.find(function (b) { return b.abschnitt.id === w.abschnitt.id; });
      if (!a) { a = { abschnitt: w.abschnitt, einheiten: [], wert: 0 }; abschnitte.push(a); }
      a.einheiten.push(w);
    });
    abschnitte.forEach(function (a) {
      a.wert = Math.round(a.einheiten.reduce(function (s, w) { return s + w.wert; }, 0) / Math.max(1, a.einheiten.length));
      a.geuebt = a.einheiten.filter(function (w) { return w.n > 0; }).length;
    });
    const gesamt = einheiten.length ? Math.round(einheiten.reduce(function (s, w) { return s + w.wert; }, 0) / einheiten.length) : 0;
    const jetzt = Date.now();
    const echte = zeilen.filter(function (z) { return jetzt - z.t < 90 * TAG; });
    return {
      gesamt: gesamt,
      einheiten: einheiten,
      abschnitte: abschnitte,
      formate: zaehlen(echte, "f", FORMATE),
      quellen: zaehlen(echte, "q", QUELLEN),
      antworten: echte.length
    };
  }

  // ---------- Vorschläge ----------
  // Eine offene Lektion der Einheit zum Üben: die schwächste fertige Übung oder der Test, sonst die aktuelle.
  function uebeLektion(e, art) {
    const lp = L();
    if (!lp || !lp.status) return null;
    const st = lp.status(e);
    const stand = lp.stand ? lp.stand() : {};
    const lek = e.lektionen || [];
    if (art === "weiter" || art === "neu") {
      const i = st.indexOf("aktuell");
      return i >= 0 ? lek[i] : null;
    }
    let beste = null, besteQuote = 2;
    lek.forEach(function (l, i) {
      if (st[i] !== "fertig" || l.typ === "input" || !(l.aufgaben && l.aufgaben.length)) return;
      const s = stand[l.id];
      let q = s && s.gesamt ? s.beste / s.gesamt : 1;
      if (art === "auffrischen") q = l.typ === "test" ? -1 : q;
      if (q < besteQuote) { besteQuote = q; beste = l; }
    });
    if (beste) return beste;
    const i = st.indexOf("aktuell");
    return i >= 0 ? lek[i] : null;
  }

  function prozent(x) { return Math.round(x * 100) + " %"; }

  function vorschlaege(daten, max) {
    const raus = [];
    const genommen = new Set();
    function nimm(w, art, grund, knopf) {
      if (raus.length >= max || genommen.has(w.einheit.id)) return;
      const l = uebeLektion(w.einheit, art);
      if (!l) return;
      genommen.add(w.einheit.id);
      raus.push({ art: art, einheit: w.einheit, abschnitt: w.abschnitt, lektion: l, grund: grund, knopf: knopf, wert: w.wert });
    }
    const E = daten.einheiten;

    // 1. Schwachstellen: viel geübt, viele Fehler. Das schwächste Format nennen.
    E.filter(function (w) { return w.n >= 4 && w.quote < 0.65; })
      .sort(function (a, b) { return a.wert - b.wert; })
      .slice(0, 2)
      .forEach(function (w) {
        const f = w.formate.filter(function (x) { return x.n >= 3; }).sort(function (a, b) { return a.richtig / a.n - b.richtig / b.n; })[0];
        const grund = f && f.id !== "gemischt"
          ? f.name + ": " + f.richtig + " von " + f.n + " richtig"
          : w.n + " Antworten, " + prozent(1 - w.quote) + " falsch";
        nimm(w, "schwach", grund, "Üben");
      });
    // 2. Angefangen, aber nicht fertig: zuletzt geübte zuerst.
    E.filter(function (w) { return w.anteil.fertig > 0 && w.anteil.fertig < w.anteil.gesamt; })
      .sort(function (a, b) { return (b.zuletzt || 0) - (a.zuletzt || 0); })
      .slice(0, 1)
      .forEach(function (w) { nimm(w, "weiter", w.anteil.fertig + " von " + w.anteil.gesamt + " Lektionen geschafft", "Weiter"); });
    // 3. Lange nicht geübt.
    E.filter(function (w) { return w.n > 0 && w.tageSeit > 21; })
      .sort(function (a, b) { return b.tageSeit - a.tageSeit; })
      .slice(0, 1)
      .forEach(function (w) { nimm(w, "auffrischen", "Seit " + Math.floor(w.tageSeit) + " Tagen nicht geübt", "Auffrischen"); });
    // 4. Noch nie geübt: aus dem schwächsten Abschnitt, in Lernpfad-Reihenfolge.
    daten.abschnitte.slice().sort(function (a, b) { return a.wert - b.wert; }).forEach(function (a) {
      const w = a.einheiten.find(function (x) { return x.n === 0 && x.anteil.fertig === 0 && !genommen.has(x.einheit.id); });
      if (w) nimm(w, "neu", "Noch nicht geübt", "Anfangen");
    });
    return raus;
  }

  // ---------- Bausteine ----------
  const SVG = "http://www.w3.org/2000/svg";
  function svg(tag, attrs, kinder) {
    const n = document.createElementNS(SVG, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    (kinder || []).forEach(function (c) { n.append(c); });
    return n;
  }

  // Halbkreis-Tacho für den Gesamtwert.
  function tacho(wert) {
    const r = 80, cx = 100, cy = 100;
    const bogen = "M " + (cx - r) + " " + cy + " A " + r + " " + r + " 0 0 1 " + (cx + r) + " " + cy;
    const s = stufe(wert);
    return svg("svg", { viewBox: "0 0 200 112", class: "fit-tacho fit-stufe--" + s.klasse, "aria-hidden": "true" }, [
      svg("path", { d: bogen, class: "fit-tacho__bahn", pathLength: "100" }),
      svg("path", { d: bogen, class: "fit-tacho__wert", pathLength: "100", style: "stroke-dasharray:" + Math.max(0.5, wert) + " 100" })
    ]);
  }

  function balken(wert, klasse) {
    const k = K();
    const s = stufe(wert);
    return k.el("span", { class: "fit-balken fit-stufe--" + s.klasse + (klasse ? " " + klasse : ""), "aria-hidden": "true" }, [
      k.el("span", { class: "fit-balken__wert", style: "width:" + Math.max(0, Math.min(100, wert)) + "%" })
    ]);
  }

  function datum(t) {
    const tage = Math.floor((Date.now() - t) / TAG);
    if (tage <= 0) return "heute";
    if (tage === 1) return "gestern";
    return "vor " + tage + " Tagen";
  }

  function vorschlagKarte(v) {
    const el = K().el;
    const art = { schwach: "Schwachstelle", weiter: "Weitermachen", auffrischen: "Auffrischen", neu: "Neu" }[v.art];
    return el("li", { class: "fit-vorschlag", "data-abschnitt": v.abschnitt.id, "data-art": v.art }, [
      el("div", { class: "fit-vorschlag__text" }, [
        el("span", { class: "fit-vorschlag__art", text: art }),
        el("h3", { class: "fit-vorschlag__titel", text: v.einheit.titel }),
        el("span", { class: "fit-vorschlag__grund", text: v.grund }),
        el("span", { class: "fit-vorschlag__lektion", text: v.lektion.titel })
      ]),
      el("a", { class: "btn btn--primary fit-vorschlag__knopf", href: "#lektion-" + v.lektion.id, text: v.knopf })
    ]);
  }

  function quoteZeile(x) {
    const el = K().el;
    const falsch = x.n - x.richtig;
    const fq = x.n ? falsch / x.n : 0;
    return el("li", { class: "fit-format" }, [
      el("span", { class: "fit-format__name", text: x.name }),
      el("span", { class: "fit-format__balken", "aria-hidden": "true" }, [
        el("span", { class: "fit-format__richtig", style: "width:" + (100 - Math.round(fq * 100)) + "%" })
      ]),
      el("span", { class: "fit-format__zahl" }, [
        el("span", { class: "fit-format__quote" }, [el("span", { class: "num", text: prozent(fq) }), " Fehler"]),
        el("span", { class: "fit-format__n", text: falsch + " von " + x.n + " falsch" })
      ])
    ]);
  }

  function einheitZeile(w) {
    const el = K().el;
    const s = stufe(w.wert);
    const lp = L();
    const st = lp && lp.status ? lp.status(w.einheit) : [];
    const i = st.indexOf("aktuell");
    const ziel = i >= 0 ? w.einheit.lektionen[i] : uebeLektion(w.einheit, "schwach");
    const inhalt = [];
    inhalt.push(el("dl", { class: "fit-einheit__zahlen" }, [
      el("div", null, [el("dt", { text: "Lernpfad" }), el("dd", { text: w.anteil.fertig + " von " + w.anteil.gesamt + " Lektionen" })]),
      el("div", null, [el("dt", { text: "Antworten" }), el("dd", { text: w.n ? w.n + (w.n >= 60 ? " (die letzten)" : "") : "noch keine" })]),
      w.zuletzt ? el("div", null, [el("dt", { text: "Zuletzt" }), el("dd", { text: datum(w.zuletzt) })]) : null
    ]));
    if (w.formate.length) {
      inhalt.push(el("h4", { text: "Nach Format" }), el("ul", { class: "fit-formate fit-formate--klein" }, w.formate.map(quoteZeile)));
    }
    if (w.quellen.length > 1) {
      inhalt.push(el("h4", { text: "Nach Ort" }), el("ul", { class: "fit-formate fit-formate--klein" }, w.quellen.map(quoteZeile)));
    }
    inhalt.push(el("div", { class: "aktionen" }, [
      ziel ? el("a", { class: "btn btn--primary btn--klein", href: "#lektion-" + ziel.id, text: i >= 0 ? "Weiter im Lernpfad" : "Üben" }) : null,
      el("a", { class: "btn btn--klein", href: "#merkteil-" + w.einheit.id, text: "Merkteil" })
    ]));

    return el("li", { class: "fit-einheit" }, [
      el("details", null, [
        el("summary", { class: "fit-einheit__kopf" }, [
          el("span", { class: "fit-einheit__titel", text: w.einheit.titel }),
          balken(w.n ? w.wert : 0),
          el("span", { class: "fit-einheit__wert" }, w.n
            ? [el("span", { class: "num", text: w.wert + " %" }), el("span", { class: "fit-einheit__stufe fit-stufe--" + s.klasse, text: s.name })]
            : [el("span", { class: "fit-einheit__stufe fit-stufe--offen", text: "Offen" })])
        ]),
        el("div", { class: "fit-einheit__inhalt" }, inhalt)
      ])
    ]);
  }

  // ---------- Ansicht #fitness ----------
  function ansicht() {
    const k = K(), el = k.el;
    k.navMarkieren("start");
    const platz = el("div", { class: "fit-seite__inhalt", "aria-live": "polite" }, [el("p", { class: "laden", role: "status", text: "Wird berechnet." })]);
    k.seite([
      el("div", { class: "fit-seite" }, [
        el("a", { class: "zurueck", href: "#start", text: "Start" }),
        el("h1", { text: "Abi-Fitness" }),
        platz
      ])
    ], "Abi-Fitness");

    laden().then(function (c) {
      if (location.hash !== "#fitness") return;
      const d = berechnen(c.zeilen);
      const s = stufe(d.gesamt);
      const teile = [];
      if (c.ohneSkript) {
        teile.push(el("p", { class: "hinweis", role: "status", text: "Die Datenbank kennt die Abi-Fitness noch nicht. Tristan muss supabase/16-fitness.sql in Supabase ausführen. Bis dahin zählen nur die Lernpfad-Ergebnisse." }));
      }

      teile.push(el("section", { class: "fit-gesamt", "aria-label": "Gesamtwert" }, [
        el("div", { class: "fit-gesamt__tacho" }, [
          tacho(d.gesamt),
          el("p", { class: "fit-gesamt__zahl" }, [el("span", { class: "num", text: String(d.gesamt) }), el("span", { class: "fit-gesamt__prozent", text: "%" })]),
          el("p", { class: "fit-gesamt__stufe fit-stufe--" + s.klasse, text: s.name })
        ]),
        el("ul", { class: "fit-abschnitte" }, d.abschnitte.map(function (a) {
          return el("li", { class: "fit-abschnitt", "data-abschnitt": a.abschnitt.id }, [
            el("button", { type: "button", class: "fit-abschnitt__link", onclick: function () {
              const ziel = document.getElementById("fit-" + a.abschnitt.id);
              if (ziel) ziel.scrollIntoView({ behavior: "smooth", block: "start" });
            } }, [
              el("span", { class: "fit-abschnitt__name", text: a.abschnitt.titel }),
              el("span", { class: "num fit-abschnitt__wert", text: a.wert + " %" })
            ]),
            el("span", { class: "fit-abschnitt__balken", "aria-hidden": "true" }, [el("span", { style: "width:" + a.wert + "%" })]),
            el("span", { class: "fit-abschnitt__meta", text: a.geuebt + " von " + a.einheiten.length + " Themen geübt" })
          ]);
        }))
      ]));

      const vs = vorschlaege(d, 3);
      if (vs.length) {
        teile.push(el("section", { class: "fit-block", "aria-labelledby": "fit-als-naechstes" }, [
          el("h2", { id: "fit-als-naechstes", text: "Als Nächstes" }),
          el("ol", { class: "fit-vorschlaege" }, vs.map(vorschlagKarte))
        ]));
      }

      if (d.formate.length) {
        const formate = d.formate.filter(function (x) { return x.id !== "gemischt"; });
        teile.push(el("section", { class: "fit-block fit-block--formate", "aria-labelledby": "fit-formate-titel" }, [
          el("h2", { id: "fit-formate-titel", text: "Fehlerquote nach Format" }),
          formate.length ? el("ul", { class: "fit-formate" }, formate.map(quoteZeile)) : null,
          d.quellen.length > 1 ? el("h3", { text: "Nach Ort" }) : null,
          d.quellen.length > 1 ? el("ul", { class: "fit-formate" }, d.quellen.map(quoteZeile)) : null
        ]));
      }

      d.abschnitte.forEach(function (a) {
        teile.push(el("section", { class: "fit-block fit-themen", id: "fit-" + a.abschnitt.id, "data-abschnitt": a.abschnitt.id, "aria-labelledby": "fit-t-" + a.abschnitt.id }, [
          el("h2", { id: "fit-t-" + a.abschnitt.id, class: "fit-themen__titel" }, [
            el("span", { text: a.abschnitt.titel }), el("span", { class: "num", text: a.wert + " %" })
          ]),
          el("ul", { class: "fit-einheiten" }, a.einheiten.map(einheitZeile))
        ]));
      });

      teile.push(el("details", { class: "fit-erklaerung" }, [
        el("summary", { text: "So wird gerechnet" }),
        el("ul", null, [
          el("li", { text: "Pro Thema zählen deine letzten 60 Antworten. Neuere zählen mehr als ältere." }),
          el("li", { text: "Zahl ausrechnen und Einheitstests zählen mehr als Ankreuzen, weil man beim Ankreuzen raten kann." }),
          el("li", { text: "Mit wenigen Antworten bleibt der Wert niedrig, auch wenn alles richtig war." }),
          el("li", { text: "Fertige Lektionen im Lernpfad heben den Wert, lange Pausen senken ihn." }),
          el("li", { text: "Der Gesamtwert ist der Durchschnitt aller " + d.einheiten.length + " Themen." })
        ])
      ]));

      platz.replaceChildren.apply(platz, teile);
    }).catch(function (f) {
      if (location.hash !== "#fitness") return;
      platz.replaceChildren(
        el("p", { class: "hinweis hinweis--fehler", role: "alert", text: k.fehlerText(f) }),
        el("div", { class: "aktionen" }, [el("button", { class: "btn btn--primary", type: "button", text: "Nochmal laden", onclick: function () { cache = null; ansicht(); } })])
      );
    });
  }

  // ---------- Karte auf der Startseite ----------
  function startKarte() {
    const k = K(), el = k.el;
    const zahl = el("span", { class: "num fit-mini__zahl", text: "–" });
    const stufeText = el("span", { class: "fit-mini__stufe" });
    const liste = el("ul", { class: "fit-mini__abschnitte" });
    const tipp = el("p", { class: "fit-mini__tipp" });
    const karte = el("section", { class: "start__karte fit-mini", "aria-labelledby": "fit-mini-titel" }, [
      el("div", { class: "fit-mini__kopf" }, [
        el("h2", { id: "fit-mini-titel" }, [el("a", { href: "#fitness", text: "Abi-Fitness" })]),
        el("p", { class: "fit-mini__gesamt" }, [zahl, el("span", { class: "fit-mini__prozent", text: "%" }), stufeText])
      ]),
      liste,
      tipp
    ]);
    laden().then(function (c) {
      const d = berechnen(c.zeilen);
      const s = stufe(d.gesamt);
      zahl.textContent = String(d.gesamt);
      stufeText.textContent = s.name;
      stufeText.className = "fit-mini__stufe fit-stufe--" + s.klasse;
      liste.replaceChildren.apply(liste, d.abschnitte.map(function (a) {
        return el("li", { "data-abschnitt": a.abschnitt.id, title: a.abschnitt.titel + ": " + a.wert + " %" }, [
          el("span", { class: "fit-mini__name", text: a.abschnitt.titel }),
          el("span", { class: "fit-abschnitt__balken", "aria-hidden": "true" }, [el("span", { style: "width:" + a.wert + "%" })]),
          el("span", { class: "num fit-mini__wert", text: a.wert + " %" })
        ]);
      }));
      const v = vorschlaege(d, 1)[0];
      if (v) {
        tipp.replaceChildren(
          el("span", { class: "fit-mini__tipp-art", text: "Als Nächstes: " }),
          el("a", { href: "#lektion-" + v.lektion.id, text: v.einheit.titel }),
          el("span", { class: "fit-mini__tipp-grund", text: v.grund })
        );
      } else tipp.remove();
    }).catch(function () { tipp.textContent = ""; });
    return karte;
  }

  window.MatheFitness = {
    route: function (h) {
      if (h === "fitness") { ansicht(); return true; }
      return false;
    },
    buchen: buchen,
    laden: laden,
    berechnen: berechnen,
    vorschlaege: vorschlaege,
    startKarte: startKarte,
    FORMATE: FORMATE,
    QUELLEN: QUELLEN,
    abgemeldet: function () { cache = null; laedt = null; ohneSkript = false; }
  };
})();
