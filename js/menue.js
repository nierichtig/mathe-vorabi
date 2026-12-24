// Hauptmenü (#start), Kurs-Boss (#boss) und Ligen (#liga).
// Datenbank: supabase/04-boss-liga.sql, Kurs-Aktivität aus supabase/10-profil.sql.
// Braucht window.MatheKern (js/app.js) und window.Lernpfad.
(function () {
  "use strict";

  const K = function () { return window.MatheKern; };
  const WOCHE_KEY = "mathe-vorabi-woche-v1";
  const SVG = "http://www.w3.org/2000/svg";

  // ---------- Leiste: welcher Tab zu welcher Seite gehört ----------
  const TAB_VON = {
    start: "start", duelle: "start", rangliste: "start", liga: "start", boss: "start", fehlerkiste: "start",
    lernen: "lernen", videos: "lernen", feed: "feed", rechner: "rechner", shop: "shop",
    profil: "profil", einstellungen: "profil", statistik: "profil", sammlung: "shop", tausch: "shop", erfolge: "profil"
  };
  function tabMarkieren(name) {
    const tab = TAB_VON[name] || "";
    document.querySelectorAll("[data-tab]").forEach(function (a) {
      if (a.dataset.tab === tab) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  // ---------- Zeit: Wochen nach deutscher Zeit ----------
  function berlinHeute() {
    return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());
  }
  function tagPlus(iso, n) {
    const d = new Date(iso + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function wochenStart() {
    const heute = berlinHeute();
    const wt = new Date(heute + "T12:00:00Z").getUTCDay();
    return tagPlus(heute, -((wt + 6) % 7));
  }
  function tageBisMontag() {
    const heute = berlinHeute();
    const wt = new Date(heute + "T12:00:00Z").getUTCDay();
    return 7 - ((wt + 6) % 7);
  }
  function tageText(n) {
    if (n <= 1) return "Endet heute";
    return "Noch " + n + " Tage";
  }
  function tageZwischen(von, bis) {
    return Math.round((Date.parse(bis + "T12:00:00Z") - Date.parse(von + "T12:00:00Z")) / 86400000);
  }

  // ---------- Lokaler Wochenstand (ohne Supabase) ----------
  function wocheLokal() {
    let w;
    try { w = JSON.parse(localStorage.getItem(WOCHE_KEY) || "null"); } catch (e) { w = null; }
    if (!w || w.woche !== wochenStart()) w = { woche: wochenStart(), treffer: 0, xp: 0, sieg: false };
    return w;
  }
  function wocheLokalPlus(treffer, xp) {
    const w = wocheLokal();
    w.treffer += treffer;
    w.xp += xp;
    try { localStorage.setItem(WOCHE_KEY, JSON.stringify(w)); } catch (e) { /* privater Modus */ }
  }
  document.addEventListener("mv:lektion-fertig", function (e) {
    const d = e.detail || {};
    wocheLokalPlus(d.richtige || 0, d.xp || 0);
    bossCache = null; ligaCache = null;
  });
  document.addEventListener("mv:feed-antwort", function (e) {
    const d = e.detail || {};
    if (!K().online) wocheLokalPlus(d.richtig ? 1 : 0, d.xp || 0);
    bossCache = null; ligaCache = null;
  });

  // ---------- Bosse ----------
  const BOSSE = [
    { name: "Die Polstelle", farbe: "analysis", form: "horn" },
    { name: "Der Integral-Kraken", farbe: "integral", form: "tentakel" },
    { name: "Der Vektor-Golem", farbe: "geometrie", form: "kante" },
    { name: "Die Varianz-Viper", farbe: "stochastik", form: "horn" },
    { name: "Der Wendepunkt-Wurm", farbe: "analysis", form: "tentakel" },
    { name: "Die Sattelpunkt-Sphinx", farbe: "geometrie", form: "ohren" },
    { name: "Das Binomial-Biest", farbe: "stochastik", form: "ohren" },
    { name: "Die Asymptoten-Hydra", farbe: "integral", form: "kante" }
  ];
  const ENDBOSS = { name: "Der Vorabi-Drache", farbe: "stochastik", form: "drache" };
  function bossFuer(woche, endboss) {
    if (endboss) return ENDBOSS;
    const n = Math.round(Date.parse(woche + "T12:00:00Z") / (7 * 86400000));
    return BOSSE[((n % BOSSE.length) + BOSSE.length) % BOSSE.length];
  }

  function svg(tag, attrs, kinder) {
    const n = document.createElementNS(SVG, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    (kinder || []).forEach(function (c) { n.append(c); });
    return n;
  }

  // Ein Monster aus Karton: Körper, Augen, Zähne und eine Kopfform je nach Boss.
  function bossBild(boss, besiegt, klasse) {
    const kopf = {
      horn: "M58 52 44 18 74 44ZM142 52l14-34-30 26Z",
      ohren: "M52 60 40 22l38 22ZM148 60l12-38-38 22Z",
      kante: "M56 46h88l-10-20H66Z",
      tentakel: "M40 150c-20 6-30 22-24 34 8-10 18-14 30-12ZM160 150c20 6 30 22 24 34-8-10-18-14-30-12ZM78 176c-4 12-2 22 6 26 0-10 4-16 10-20ZM122 176c4 12 2 22-6 26 0-10-4-16-10-20Z",
      drache: "M50 56 30 14l40 30ZM150 56l20-42-40 30ZM24 100 0 80l8 34ZM176 100l24-20-8 34Z"
    }[boss.form];
    const augen = besiegt
      ? [svg("path", { d: "M68 86l20 20M88 86l-20 20M112 86l20 20M132 86l-20 20", class: "boss__x" })]
      : [
          svg("ellipse", { cx: "80", cy: "96", rx: "15", ry: "17", class: "boss__auge" }),
          svg("ellipse", { cx: "120", cy: "96", rx: "15", ry: "17", class: "boss__auge" }),
          svg("circle", { cx: "84", cy: "100", r: "7", class: "boss__pupille" }),
          svg("circle", { cx: "116", cy: "100", r: "7", class: "boss__pupille" }),
          svg("path", { d: "M62 74l30 10M138 74l-30 10", class: "boss__braue" })
        ];
    return svg("svg", { viewBox: "0 0 200 210", class: (klasse || "boss__bild") + (besiegt ? " ist-besiegt" : ""), "aria-hidden": "true", "data-abschnitt": boss.farbe }, [
      svg("path", { d: kopf, class: "boss__teil" }),
      svg("path", { d: "M100 34c44 0 72 34 72 82 0 46-30 76-72 76s-72-30-72-76c0-48 28-82 72-82Z", class: "boss__koerper" }),
      svg("path", { d: "M100 120c26 0 42 8 42 20 0 16-18 28-42 28s-42-12-42-28c0-12 16-20 42-20Z", class: "boss__maul" }),
      svg("path", { d: "M70 128l8 14 8-14M114 128l8 14 8-14", class: "boss__zahn" })
    ].concat(augen));
  }

  // ---------- Kleine Symbole für Karten und Leiste ----------
  const SYMBOLE = {
    start: "M4 11 12 4l8 7v9h-5v-6H9v6H4Z",
    lernen: "M12 3a2.6 2.6 0 1 1 0 5.2A2.6 2.6 0 0 1 12 3Zm-6 7a2.6 2.6 0 1 1 0 5.2A2.6 2.6 0 0 1 6 10Zm12 0a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2Zm-6 7a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2Z",
    feed: "M7 2.5h10A2.5 2.5 0 0 1 19.5 5v14a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5Zm3 6v7l6-3.5Z",
    duelle: "M13.5 2 4.5 13.5h6l-1.5 8.5 10-12.5h-6.2Z",
    mehr: "M4 6h16v2.6H4Zm0 5h16v2.6H4Zm0 5h16v2.6H4Z",
    boss: "M12 2.5c4.6 0 7.5 3.4 7.5 8.2 0 3-1.3 5.2-3.5 6.4V21h-2.5v-2h-1v2h-1v-2h-1v2H8v-3.9c-2.2-1.2-3.5-3.4-3.5-6.4 0-4.8 2.9-8.2 7.5-8.2Zm-3 7.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6Zm6 0a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6Z",
    liga: "M12 2.5 20 5.5v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6Z",
    rangliste: "M3 13h5v8H3Zm6.5-6h5v14h-5ZM16 10h5v11h-5Z",
    nachrichten: "M4 4h16a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 20 17H9l-5 4v-4a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 4 4Z",
    profil: "M12 3a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 10.5c4.6 0 8 2.4 8 6V21H4v-1.5c0-3.6 3.4-6 8-6Z",
    themen: "M4 4h7v7H4Zm9 0h7v7h-7ZM4 13h7v7H4Zm9 0h7v7h-7Z",
    rechner: "M7 2h10a2.5 2.5 0 0 1 2.5 2.5v15A2.5 2.5 0 0 1 17 22H7a2.5 2.5 0 0 1-2.5-2.5v-15A2.5 2.5 0 0 1 7 2Zm.5 2.5v4.5h9V4.5Zm0 7.5v2.4h2.4V12Zm3.3 0v2.4h2.4V12Zm3.3 0v2.4h2.4V12Zm-6.6 3.6V18h2.4v-2.4Zm3.3 0V18h2.4v-2.4Zm3.3 0V18h2.4v-2.4Z",
    speedrun: "M9 1.5h6v2H9Zm9.6 3.2 1.4-1.4 1.8 1.8-1.4 1.4ZM12 5a8 8 0 1 1 0 16 8 8 0 0 1 0-16Zm-1.2 3v5.6l4.3 2.6 1.1-1.8-3.2-1.9V8Z",
    probeabi: "M6 2h8.5L19 6.5V22H6Zm7.5 1.8V6.5h3.7ZM8.5 10.5v1.900h8v-1.900Zm0 3.600V16h8v-1.900Zm0 3.600v1.900h5v-1.900Z",
    erfolge: "M7 3h10v6a5 5 0 0 1-10 0Zm0 2H3.5c0 3.4 1.6 5.2 4 5.8M17 5h3.5c0 3.4-1.6 5.2-4 5.8M10.5 14h3v4h-3Zm-3 4h9v3h-9Z",
    fehlerkiste: "M6.5 3h8v2h-6v5h-2Zm3.5 3.5h8V10h-8ZM2.5 11.5h19V21h-19ZM8 14.5v2.2h8v-2.2Z",
    abmelden: "M10 4H5v16h5v-2.5H7.5v-11H10Zm4.5 3 5 5-5 5-1.8-1.8 2-1.9H9v-2.6h5.7l-2-1.9Z"
  };
  function symbol(name, klasse) {
    const attrs = { d: SYMBOLE[name] };
    if (name === "rechner" || name === "speedrun" || name === "probeabi" || name === "fehlerkiste") attrs["fill-rule"] = "evenodd";
    return svg("svg", { viewBox: "0 0 24 24", class: klasse || "symbol", "aria-hidden": "true" }, [svg("path", attrs)]);
  }

  // ---------- Daten laden ----------
  let bossCache = null, ligaCache = null;
  let ohneSkript = false; // 04-boss-liga.sql noch nicht ausgeführt

  function istOhneSkript(f) {
    return /boss_stand|liga_laden|feed_antwort|schema cache|does not exist|Could not find the function/i.test((f && f.message) || "");
  }

  function bossLaden() {
    const k = K();
    if (!k.online) {
      const w = wocheLokal();
      const vorabi = (window.MATHE_CONFIG || {}).vorabiDatum || null;
      const endboss = !!(vorabi && vorabi >= w.woche && vorabi <= tagPlus(w.woche, 6));
      const lp = 40 * (endboss ? 2 : 1);
      const s = k.stand();
      return Promise.resolve({
        woche: w.woche, lp: lp, schaden: w.treffer, besiegt_am: w.treffer >= lp ? "lokal" : null, endboss: endboss,
        vorabi_datum: vorabi, belohnung: 50,
        helfer: w.treffer > 0 ? [{ id: null, name: s.name || "Du", treffer: w.treffer, ich: true }] : []
      });
    }
    if (bossCache && Date.now() - bossCache.zeit < 30000) return Promise.resolve(bossCache.daten);
    return k.sb.rpc("boss_stand").then(function (a) {
      if (a.error) { if (istOhneSkript(a.error)) ohneSkript = true; throw a.error; }
      bossCache = { zeit: Date.now(), daten: a.data };
      return a.data;
    });
  }

  function ligaLaden() {
    const k = K();
    if (!k.online) {
      const s = k.stand();
      return Promise.resolve({ woche: wochenStart(), liga: 0, bewegung: 0, anzahl: { 0: 1, 1: 0, 2: 0 },
        mitglieder: [{ id: null, name: s.name || "Du", xp: wocheLokal().xp, ich: true }] });
    }
    if (ligaCache && Date.now() - ligaCache.zeit < 30000) return Promise.resolve(ligaCache.daten);
    return k.sb.rpc("liga_laden").then(function (a) {
      if (a.error) { if (istOhneSkript(a.error)) ohneSkript = true; throw a.error; }
      ligaCache = { zeit: Date.now(), daten: a.data };
      return a.data;
    });
  }

  function fehlerText(f) {
    if (ohneSkript || istOhneSkript(f)) return "Die Datenbank ist noch nicht auf dem neuesten Stand. Tristan muss supabase/04-boss-liga.sql in Supabase ausführen.";
    return K().fehlerText(f);
  }

  // ---------- Bausteine ----------
  const LIGEN = [
    { name: "Bronze-Liga", kurz: "Bronze", klasse: "bronze" },
    { name: "Silber-Liga", kurz: "Silber", klasse: "silber" },
    { name: "Gold-Liga", kurz: "Gold", klasse: "gold" }
  ];
  function ligaSchild(nr, klein) {
    return svg("svg", { viewBox: "0 0 48 56", class: "liga-schild liga-schild--" + LIGEN[nr].klasse + (klein ? " liga-schild--klein" : ""), "aria-hidden": "true" }, [
      svg("path", { d: "M24 3 44 10v15c0 13-8.6 23-20 28C12.6 48 4 38 4 25V10Z", class: "liga-schild__karton" }),
      svg("path", { d: "M24 10 37 14.6V25c0 8.6-5.4 15.6-13 19.4C16.4 40.6 11 33.6 11 25V14.6Z", class: "liga-schild__innen" }),
      svg("path", { d: "M24 17l2.6 5.4 5.9.7-4.4 4 1.2 5.8-5.3-3-5.3 3 1.2-5.8-4.4-4 5.9-.7Z", class: "liga-schild__stern" })
    ]);
  }

  function balken(wert, max, klasse) {
    const anteil = max > 0 ? Math.max(0, Math.min(1, wert / max)) : 0;
    const b = K().el("div", { class: "lp-balken " + (klasse || ""), role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(max), "aria-valuenow": String(wert) });
    b.append(K().el("span", { class: "lp-balken__wert", style: "--anteil:" + anteil }));
    return b;
  }

  function person(p, groesse) {
    const el = K().el, S = window.MatheSozial;
    const name = p.ich && p.name !== "Du" ? p.name + " (du)" : p.name;
    const inhalt = [S ? S.avatar({ name: p.name, avatarPfad: p.avatar_pfad || p.avatarPfad }, groesse || 32) : null, el("span", { text: name })];
    return p.id && !p.ich ? el("a", { class: "person-zeile", href: "#person-" + p.id }, inhalt) : el("span", { class: "person-zeile" }, inhalt);
  }

  function fehlerBlock(f, nochmal) {
    const el = K().el;
    return el("div", { class: "hinweis hinweis--fehler", role: "alert" }, [
      el("p", { text: fehlerText(f) }),
      el("button", { class: "btn btn--klein", type: "button", text: "Nochmal laden", onclick: nochmal })
    ]);
  }

  // Große Karte wie im Hauptmenü: Bild links, Text rechts.
  function kartenBild() {
    return svg("svg", { viewBox: "0 0 24 24", class: "symbol", "aria-hidden": "true" }, [svg("path", { d: "M8 2h9a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm4.5 4.5-1.1 2.3-2.5.3 1.9 1.7-.5 2.5 2.2-1.2 2.2 1.2-.5-2.5 1.9-1.7-2.5-.3ZM4 6v13a3 3 0 0 0 3 3h9v-1.5H7A1.5 1.5 0 0 1 5.5 19V6Z" })]);
  }
  function menueKarte(o) {
    const el = K().el;
    const bild = o.bild || el("span", { class: "menue-karte__symbol" }, [symbol(o.symbol)]);
    return el("a", { class: "menue-karte" + (o.klasse ? " " + o.klasse : ""), href: o.href, "data-abschnitt": o.abschnitt || null }, [
      el("span", { class: "menue-karte__bild" }, [bild]),
      el("span", { class: "menue-karte__text" }, [
        el("span", { class: "menue-karte__titel", text: o.titel }),
        o.unter ? el("span", { class: "menue-karte__unter", text: o.unter }) : null,
        o.extra || null
      ])
    ]);
  }

  // ---------- Ansicht: Hauptmenü ----------
  const TAGESZIEL_XP = 300;   // wie gs_tagesziel in supabase/08-gedankenstriche.sql
  const FEED_ZIEL_MIN = 5;
  const WT_KURZ = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
  let aktivitaetCache = null;

  // Lerntage ab Montag (für Tagesziele und Wochen-Streak). Online nur die eigenen (RLS).
  function wocheLerntage() {
    const k = K();
    const von = wochenStart();
    if (!k.online) {
      const t = k.stand().lerntage || {};
      const aus = {};
      Object.keys(t).forEach(function (tag) { if (tag >= von) aus[tag] = t[tag]; });
      return Promise.resolve(aus);
    }
    return k.sb.from("lerntage").select("tag, xp, runden").gte("tag", von).then(function (a) {
      if (a.error) throw a.error;
      const aus = {};
      (a.data || []).forEach(function (r) { aus[r.tag] = r; });
      return aus;
    });
  }

  function aktivitaetLaden() {
    const k = K();
    if (!k.online) return Promise.resolve([]);
    if (aktivitaetCache && Date.now() - aktivitaetCache.zeit < 60000) return Promise.resolve(aktivitaetCache.daten);
    return k.sb.rpc("kurs_aktivitaet").then(function (a) {
      if (a.error) throw a.error;
      aktivitaetCache = { zeit: Date.now(), daten: a.data || [] };
      return aktivitaetCache.daten;
    });
  }

  function flammenBild(klasse) {
    return K().el("img", { class: klasse || "flammen-bild", src: "bilder/symbole/flamme.png", alt: "", width: "128", height: "128" });
  }

  // Ein Tagesziel: Haken, Text, Fortschritt
  function zielZeile(o) {
    const el = K().el;
    const anteil = Math.max(0, Math.min(1, o.wert / o.ziel));
    const fertig = anteil >= 1;
    return el("li", { class: "tagesziel" + (fertig ? " ist-fertig" : "") }, [
      el("span", { class: "tagesziel__haken", "aria-hidden": "true" }),
      el("a", { class: "tagesziel__text", href: o.href }, [
        el("span", { class: "tagesziel__titel", text: o.titel }),
        el("span", { class: "tagesziel__stand num", text: o.anzeige }),
        o.belohnung ? el("span", { class: "tagesziel__lohn" }, o.belohnung) : null
      ]),
      el("span", { class: "tagesziel__balken", role: "progressbar", "aria-label": o.titel, "aria-valuemin": "0", "aria-valuemax": String(o.ziel), "aria-valuenow": String(Math.min(o.wert, o.ziel)) }, [
        el("span", { style: "--anteil:" + anteil })
      ]),
      el("span", { class: "visually-hidden", text: fertig ? "geschafft" : "offen" })
    ]);
  }

  // Ein Eintrag der Kurs-Aktivität als Satz
  function aktivitaetSatz(e) {
    const E = window.ERFOLGE;
    if (e.art === "erfolg") {
      const er = E && E.liste.find(function (x) { return x.id === e.erfolg; });
      const stufe = er && er.stufen && E.stufen[e.stufe - 1] ? " " + E.stufen[e.stufe - 1].name : "";
      return [" hat ", el2("strong", (er ? er.name : "ein Achievement") + stufe), " geschafft"];
    }
    if (e.art === "duell") return [" hat ", el2("strong", e.gegner_name || "jemanden"), " im Duell besiegt"];
    if (e.art === "liga") return [" ist in die ", el2("strong", (LIGEN[e.liga] || LIGEN[0]).name), " aufgestiegen"];
    if (e.art === "streak") return [" hat ", el2("strong", e.tage + " Tage"), " Streak"];
    return [];
  }
  function el2(tag, text) { return K().el(tag, { text: text }); }

  function wannText(am) {
    const t = String(am);
    const tag = t.length === 10 ? t : new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date(t));
    const n = tageZwischen(tag, berlinHeute());
    if (n <= 0) return "heute";
    if (n === 1) return "gestern";
    return "vor " + n + " Tagen";
  }

  function aktivitaetListe(liste) {
    const k = K(), el = k.el, S = window.MatheSozial;
    const uid = k.nutzer() && k.nutzer().id;
    return el("ul", { class: "aktivitaet" }, liste.map(function (e) {
      if (e.art === "boss") {
        const boss = bossFuer(e.woche, false);
        return el("li", { class: "aktivitaet__eintrag" }, [
          el("span", { class: "aktivitaet__bild" }, [bossBild(boss, true, "boss__mini")]),
          el("p", { class: "aktivitaet__text" }, ["Der Kurs hat ", el("strong", { text: boss.name }), " besiegt"]),
          el("span", { class: "aktivitaet__wann", text: wannText(e.am) })
        ]);
      }
      const ich = e.person === uid;
      const bild = S ? S.avatar({ name: e.name, avatarPfad: e.avatar_pfad }, 36) : null;
      return el("li", { class: "aktivitaet__eintrag" }, [
        ich || !e.person ? el("span", { class: "aktivitaet__bild" }, [bild]) : el("a", { class: "aktivitaet__bild", href: "#person-" + e.person, "aria-label": "Profil von " + e.name }, [bild]),
        el("p", { class: "aktivitaet__text" }, [el("span", { class: "aktivitaet__name", text: ich ? e.name + " (du)" : e.name })].concat(aktivitaetSatz(e))),
        el("span", { class: "aktivitaet__wann", text: wannText(e.am) })
      ]);
    }));
  }

  function ansichtStart() {
    const k = K(), el = k.el, L = window.Lernpfad, S = window.MatheSozial;
    k.navMarkieren("start");
    const s = k.stand();
    const vorabi = (window.MATHE_CONFIG || {}).vorabiDatum || null;
    const heute = berlinHeute();

    const zaehler = el("span", { class: "start__chip start__chip--vorabi", hidden: "" });
    const st = S ? S.streakStand() : { tage: 0, heuteErledigt: false };
    const streakChip = el("a", { class: "start__chip start__chip--streak" + (st.heuteErledigt ? " ist-aktiv" : ""), href: "#profil-streak" }, [
      flammenBild("start__chip-bild"),
      el("span", null, [el("span", { class: "num", text: String(st.tage) }), st.tage === 1 ? " Tag Streak" : " Tage Streak"]),
      el("span", { class: "start__chip-zusatz", text: st.heuteErledigt ? "heute geschafft" : "heute offen" })
    ]);

    const weiterPlatz = el("div", { class: "start__weiter" });
    const zielePlatz = el("ul", { class: "tagesziele" });
    const wochePlatz = el("ol", { class: "woche-streak", "aria-label": "Lerntage diese Woche" });
    const bossPlatz = el("div", { class: "start__boss" });
    const ligaPlatz = el("div");
    const duellPlatz = el("div");
    const aktivitaetPlatz = el("section", { class: "start__block", "aria-labelledby": "aktivitaet-titel", hidden: k.online ? null : "" }, [
      el("h2", { id: "aktivitaet-titel", text: "Im Kurs" }),
      el("p", { class: "laden", text: "Wird geladen." })
    ]);

    const duellZahl = (function () {
      const b = document.getElementById("duell-badge");
      return b && !b.hidden ? Number(b.textContent) || 0 : 0;
    })();
    const erfolgeZ = window.MatheErfolge && window.MatheErfolge.zusammenfassung();
    const schnell = [
      { href: "#duelle", symbol: "duelle", name: "Duelle", zahl: duellZahl, farbe: "analysis" },
      { href: "#fehlerkiste", symbol: "fehlerkiste", name: "Fehlerkiste", farbe: "stochastik" },
      { href: "#rangliste", symbol: "rangliste", name: "Rangliste", farbe: "geometrie" },
      { href: "#rechner", symbol: "rechner", name: "Rechner", farbe: "akzent" },
      { href: "#probeabi", symbol: "probeabi", name: "Probeabi", farbe: "geometrie" },
      { href: "#speedrun", symbol: "speedrun", name: "Speedrun", farbe: "analysis" },
      { href: "#erfolge", symbol: "erfolge", name: "Achievements", farbe: "integral", titel: erfolgeZ ? erfolgeZ.geschafft + " von " + erfolgeZ.gesamt + " geschafft" : null },
      { href: "#sammlung", bild: kartenBild(), name: "Karten", farbe: "stochastik" }
    ];

    k.seite([
      el("div", { class: "start" }, [
        el("div", { class: "start__kopf" }, [
          el("h1", { text: s.name ? "Hallo, " + s.name : "Hallo" }),
          el("div", { class: "start__chips" }, [zaehler, streakChip])
        ]),
        window.MatheProbeabi ? window.MatheProbeabi.startKarte() : null,
        weiterPlatz,
        window.MatheFehlerkiste ? window.MatheFehlerkiste.startKarte() : null,
        window.MatheTruhen ? window.MatheTruhen.startKarte() : null,
        el("nav", { class: "schnell", "aria-label": "Schnellzugriff" }, [el("ul", null, schnell.map(function (x) {
          return el("li", null, [el("a", { class: "schnell__link", href: x.href, "data-farbe": x.farbe, title: x.titel || x.name }, [
            el("span", { class: "schnell__kreis" }, [x.bild || symbol(x.symbol), x.zahl ? el("span", { class: "badge", text: x.zahl > 9 ? "9+" : String(x.zahl) }) : null]),
            el("span", { class: "schnell__name", text: x.name }),
            x.zahl ? el("span", { class: "visually-hidden", text: ", " + x.zahl + " warten" }) : null
          ])]);
        }))]),
        el("div", { class: "start__heute" }, [
          el("section", { class: "start__karte", "aria-labelledby": "ziele-titel" }, [el("h2", { id: "ziele-titel", text: "Tagesziele" }), zielePlatz]),
          el("section", { class: "start__karte start__karte--woche", "aria-labelledby": "woche-titel" }, [
            el("h2", { id: "woche-titel" }, [el("a", { href: "#profil-streak", text: "Diese Woche" })]),
            wochePlatz
          ])
        ]),
        window.MatheFitness ? window.MatheFitness.startKarte() : null,
        bossPlatz,
        el("div", { class: "start__raster start__raster--zwei" }, [ligaPlatz, duellPlatz]),
        aktivitaetPlatz
      ])
    ], "Start");

    function vorabiZeigen(datum) {
      if (!datum) return;
      const n = tageZwischen(heute, datum);
      if (n < 0) return;
      zaehler.hidden = false;
      zaehler.replaceChildren(n === 0 ? "Heute ist Vorabi" : el("span", null, ["Noch ", el("span", { class: "num", text: String(n) }), n === 1 ? " Tag bis zum Vorabi" : " Tage bis zum Vorabi"]));
    }
    vorabiZeigen(vorabi);

    // Weiterlernen: nächste Lektion im Lernpfad
    function weiterZeigen() {
      const n = L && L.naechste ? L.naechste() : null;
      const ziel = n ? "#lektion-" + n.lektion.id : "#lernen";
      const anteil = n && L.anteil ? L.anteil(n.einheit) : null;
      weiterPlatz.replaceChildren(el("section", { class: "weiter-karte", "data-abschnitt": n ? n.abschnitt.id : "analysis", "aria-labelledby": "weiter-titel" }, [
        el("div", { class: "weiter-karte__text" }, [
          el("p", { class: "weiter-karte__einheit", text: n ? n.abschnitt.titel + " · " + n.einheit.titel : "Lernpfad" }),
          el("h2", { id: "weiter-titel", class: "weiter-karte__titel", text: n ? n.lektion.titel : "Alles geschafft" }),
          anteil ? el("p", { class: "weiter-karte__stand" }, [el("span", { class: "num", text: anteil.fertig + " von " + anteil.gesamt }), " Lektionen dieser Einheit"]) : null
        ]),
        el("a", { class: "btn btn--primary weiter-karte__knopf", href: ziel, text: n ? "Weiterlernen" : "Zum Lernpfad" })
      ]));
    }
    weiterZeigen();
    if (L && L.onlineHolen) { const p = L.onlineHolen(); if (p && p.then) p.then(function () { if (aktuell() === "start") weiterZeigen(); }); }

    // Tagesziele und Woche
    function heuteZeigen(tage) {
      const t = tage[heute] || { xp: 0, runden: 0 };
      const geschafft = (S && S.streakStand().heuteErledigt) || t.runden > 0;
      const feedMin = window.MatheFeed ? Math.floor(window.MatheFeed.heuteSekunden() / 60) : 0;
      const Sh = window.MatheShop, T = window.MatheTruhen;
      // Jedes Tagesziel bringt eine Truhe (js/truhen.js, supabase/18-truhen.sql).
      const truhe = function (stufe) { return T ? [T.truheBild(stufe, "truhe--mini"), T.stufen[stufe].truhe] : []; };
      zielePlatz.replaceChildren(
        zielZeile({ titel: "Eine Lektion lernen", href: "#lernen", wert: geschafft ? 1 : 0, ziel: 1, anzeige: geschafft ? "Streak gesichert" : "Sichert deinen Streak",
          belohnung: T ? ["Belohnung:"].concat(truhe(0)) : null }),
        zielZeile({ titel: FEED_ZIEL_MIN + " Minuten im Feed", href: "#feed", wert: feedMin, ziel: FEED_ZIEL_MIN, anzeige: Math.min(feedMin, FEED_ZIEL_MIN) + " von " + FEED_ZIEL_MIN + " min",
          belohnung: T ? ["Belohnung:"].concat(truhe(0)) : null }),
        zielZeile({ titel: k.zahl(TAGESZIEL_XP) + " XP sammeln", href: "#lernen", wert: t.xp || 0, ziel: TAGESZIEL_XP, anzeige: k.zahl(Math.min(t.xp || 0, TAGESZIEL_XP)) + " von " + k.zahl(TAGESZIEL_XP) + " XP",
          belohnung: Sh ? ["Belohnung: 5", Sh.strich(), "1 Sammelkarte"].concat(T ? [", "].concat(truhe(1)) : []) : null })
      );
      const montag = wochenStart();
      wochePlatz.replaceChildren.apply(wochePlatz, WT_KURZ.map(function (name, i) {
        const tag = tagPlus(montag, i);
        const gelernt = !!(tage[tag] && tage[tag].runden > 0) || (tag === heute && geschafft);
        const zukunft = tag > heute;
        const klasse = "woche-streak__tag" + (gelernt ? " ist-gelernt" : "") + (tag === heute ? " ist-heute" : "") + (zukunft ? " ist-zukunft" : "");
        return el("li", { class: klasse }, [
          el("span", { class: "woche-streak__flamme", "aria-hidden": "true" }, gelernt ? [flammenBild()] : []),
          el("span", { class: "woche-streak__name", text: name }),
          el("span", { class: "visually-hidden", text: gelernt ? ": gelernt" : zukunft ? "" : ": nicht gelernt" })
        ]);
      }));
    }
    heuteZeigen({});
    wocheLerntage().then(function (tage) { if (aktuell() === "start") heuteZeigen(tage); }, function () { /* bleibt leer */ });

    // Kurs-Boss
    bossPlatz.replaceChildren(menueKarte({ href: "#boss", symbol: "boss", titel: "Kurs-Boss", unter: "Wird geladen", klasse: "menue-karte--boss" }));
    bossLaden().then(function (d) {
      if (aktuell() !== "start") return;
      vorabiZeigen(d.vorabi_datum);
      const boss = bossFuer(d.woche, d.endboss);
      const rest = Math.max(0, d.lp - d.schaden);
      bossPlatz.replaceChildren(menueKarte({
        href: "#boss", klasse: "menue-karte--boss", bild: bossBild(boss, !!d.besiegt_am, "boss__mini"),
        titel: boss.name,
        unter: d.besiegt_am ? "Besiegt. Nächster Boss am Montag" : tageText(tageBisMontag()) + " · " + k.zahl(rest) + " von " + k.zahl(d.lp) + " LP",
        extra: balken(rest, d.lp, "lp-balken--boss")
      }));
    }, function () {
      if (aktuell() !== "start") return;
      bossPlatz.replaceChildren(menueKarte({ href: "#boss", symbol: "boss", titel: "Kurs-Boss", unter: "Gemeinsam gegen den Wochenboss", klasse: "menue-karte--boss" }));
    });

    // Liga
    ligaPlatz.replaceChildren(menueKarte({ href: "#liga", symbol: "liga", titel: "Liga", unter: "Wird geladen" }));
    ligaLaden().then(function (d) {
      if (aktuell() !== "start") return;
      const uid = k.nutzer() && k.nutzer().id;
      const liste = d.mitglieder || [];
      const platz = liste.findIndex(function (m) { return m.ich || m.id === uid; }) + 1;
      ligaPlatz.replaceChildren(menueKarte({
        href: "#liga", bild: ligaSchild(d.liga), titel: LIGEN[d.liga].name,
        unter: platz ? "Platz " + platz + " von " + liste.length + " · " + tageText(tageBisMontag()) : tageText(tageBisMontag())
      }));
    }, function () {
      if (aktuell() !== "start") return;
      ligaPlatz.replaceChildren(menueKarte({ href: "#liga", symbol: "liga", titel: "Liga", unter: "Wöchentlich auf- und absteigen" }));
    });

    // Wartende Duelle
    duellPlatz.replaceChildren(menueKarte({
      href: "#duelle", symbol: "duelle", klasse: "menue-karte--duelle" + (duellZahl ? " ist-wartend" : ""),
      titel: duellZahl === 1 ? "1 Duell wartet" : duellZahl > 1 ? duellZahl + " Duelle warten" : "Duelle",
      unter: !k.online ? "Nur mit Anmeldung" : duellZahl ? "Du bist am Zug" : "Fordere jemanden heraus"
    }));

    // Kurs-Aktivität
    if (k.online) {
      aktivitaetLaden().then(function (liste) {
        if (aktuell() !== "start") return;
        aktivitaetPlatz.replaceChildren(el("h2", { id: "aktivitaet-titel", text: "Im Kurs" }),
          liste.length ? aktivitaetListe(liste) : el("p", { class: "leer", text: "In den letzten zwei Wochen ist noch nichts passiert." }));
      }, function (f) {
        if (aktuell() !== "start") return;
        const ohne = /kurs_aktivitaet|schema cache|Could not find the function/i.test((f && f.message) || "");
        aktivitaetPlatz.replaceChildren(el("h2", { id: "aktivitaet-titel", text: "Im Kurs" }),
          el("p", { class: "hinweis hinweis--fehler", text: ohne ? "Die Datenbank ist noch nicht auf dem neuesten Stand. Tristan muss supabase/10-profil.sql in Supabase ausführen." : k.fehlerText(f) }));
      });
    }
  }

  // ---------- Ansicht: Kurs-Boss ----------
  function ansichtBoss() {
    const k = K(), el = k.el;
    k.navMarkieren("boss");
    const blatt = el("div", { class: "boss-seite", "aria-live": "polite" }, [el("p", { class: "laden", role: "status", text: "Der Boss wird geladen." })]);
    k.seite([el("div", { class: "kopf kopf--schmal" }, [el("a", { class: "zurueck", href: "#start", text: "Start" }), el("h1", { text: "Kurs-Boss" })]), blatt], "Kurs-Boss");

    bossLaden().then(function (d) {
      if (aktuell() !== "boss") return;
      const boss = bossFuer(d.woche, d.endboss);
      const rest = Math.max(0, d.lp - d.schaden);
      const besiegt = !!d.besiegt_am;
      const uid = k.nutzer() && k.nutzer().id;
      const helfer = (d.helfer || []).map(function (h) { return Object.assign({}, h, { ich: h.ich || h.id === uid }); });
      const meine = helfer.find(function (h) { return h.ich; });

      const arena = el("section", { class: "boss-arena", "data-abschnitt": boss.farbe, "aria-labelledby": "boss-name" }, [
        el("div", { class: "boss-arena__buehne" }, [bossBild(boss, besiegt)]),
        el("div", { class: "boss-arena__info" }, [
          el("p", { class: "boss-arena__art", text: d.endboss ? "Endboss der Vorabi-Woche" : "Wochenboss" }),
          el("h2", { id: "boss-name", class: "boss-arena__name", text: boss.name }),
          balken(rest, d.lp, "lp-balken--gross"),
          el("p", { class: "boss-arena__lp" }, [
            el("span", { class: "num", text: k.zahl(rest) }), " von ", el("span", { class: "num", text: k.zahl(d.lp) }), " Lebenspunkten"
          ]),
          el("dl", { class: "boss-zahlen" }, [
            el("div", null, [el("dt", { text: besiegt ? "Status" : "Zeit" }), el("dd", { text: besiegt ? "Besiegt" : tageText(tageBisMontag()) })]),
            el("div", null, [el("dt", { text: "Deine Treffer" }), el("dd", { class: "num", text: String(meine ? meine.treffer : 0) })]),
            el("div", null, [el("dt", { text: "Belohnung" }), el("dd", null, [el("span", { class: "num", text: String(d.belohnung) }), " XP"])])
          ]),
          besiegt
            ? el("p", { class: "boss-arena__sieg", text: meine ? "Ihr habt ihn besiegt. Deine " + d.belohnung + " XP sind gutgeschrieben." : "Der Kurs hat ihn besiegt. Am Montag kommt der nächste." })
            : el("div", { class: "aktionen" }, [
                el("a", { class: "btn btn--primary", href: "#lernen", text: "Im Lernpfad angreifen" }),
                el("a", { class: "btn", href: "#feed", text: "Im Feed angreifen" })
              ])
        ])
      ]);

      const regeln = el("section", { class: "sheet boss-regeln", "aria-labelledby": "boss-regeln" }, [
        el("h2", { id: "boss-regeln", text: "So funktioniert's" }),
        el("ul", { class: "regel-liste" }, [
          el("li", { text: "Jede richtige Aufgabe macht 1 Schaden, egal ob im Lernpfad, im Duell oder im Feed." }),
          el("li", { text: "Fällt der Boss bis Sonntag, bekommen alle mit mindestens einem Treffer " + d.belohnung + " XP." }),
          el("li", { text: "Jeden Montag kommt ein neuer Boss." }),
          el("li", { text: "In der Vorabi-Woche wartet der Endboss mit doppelten Lebenspunkten." })
        ])
      ]);

      const helferListe = el("section", { class: "sheet", "aria-labelledby": "boss-helfer" }, [
        el("div", { class: "sheet__kopf" }, [el("h2", { id: "boss-helfer", text: "Treffer diese Woche" })]),
        helfer.length
          ? el("ol", { class: "helfer-liste" }, helfer.map(function (h) {
              return el("li", { class: h.ich ? "ist-ich" : "" }, [person(h, 32), el("span", { class: "num helfer-liste__zahl", text: String(h.treffer) })]);
            }))
          : el("p", { class: "leer", text: "Noch hat niemand getroffen." })
      ]);

      blatt.replaceChildren(arena, el("div", { class: "boss-unten" }, [helferListe, regeln]));
      const bild = arena.querySelector(".boss__bild");
      if (bild && !besiegt && d.schaden > 0) bild.classList.add("ist-getroffen");
    }, function (f) {
      if (aktuell() !== "boss") return;
      blatt.replaceChildren(fehlerBlock(f, function () { bossCache = null; ansichtBoss(); }));
    });
  }

  // ---------- Ansicht: Liga ----------
  function ansichtLiga() {
    const k = K(), el = k.el;
    k.navMarkieren("liga");
    const blatt = el("div", { class: "liga-seite", "aria-live": "polite" }, [el("p", { class: "laden", role: "status", text: "Die Liga wird geladen." })]);
    k.seite([el("div", { class: "kopf kopf--schmal" }, [el("a", { class: "zurueck", href: "#start", text: "Start" }), el("h1", { text: "Liga" })]), blatt], "Liga");

    ligaLaden().then(function (d) {
      if (aktuell() !== "liga") return;
      const uid = k.nutzer() && k.nutzer().id;
      const liste = (d.mitglieder || []).map(function (m) { return Object.assign({}, m, { ich: m.ich || m.id === uid }); });
      const n = liste.length;
      const kZone = Math.min(3, Math.floor(n / 2));
      const auf = d.liga < 2 ? kZone : 0;
      const ab = d.liga > 0 ? kZone : 0;

      const leiter = el("ol", { class: "liga-leiter", "aria-label": "Ligen" }, LIGEN.map(function (l, i) {
        return el("li", { class: "liga-leiter__stufe" + (i === d.liga ? " ist-aktuell" : i < d.liga ? " ist-geschafft" : ""), "aria-current": i === d.liga ? "step" : null }, [
          ligaSchild(i, i !== d.liga), el("span", { class: "liga-leiter__name", text: l.kurz })
        ]);
      }));

      const kopf = el("section", { class: "liga-kopf", "data-liga": LIGEN[d.liga].klasse, "aria-labelledby": "liga-name" }, [
        leiter,
        el("h2", { id: "liga-name", class: "liga-kopf__name", text: LIGEN[d.liga].name }),
        el("p", { class: "liga-kopf__zeit" }, [tageText(tageBisMontag()), ". ", d.liga < 2 ? "Die besten 3 steigen auf" : "Die höchste Liga", d.liga > 0 ? ", die letzten 3 steigen ab." : "."]),
        d.bewegung === 1 ? el("p", { class: "liga-kopf__bewegung ist-auf", text: "Letzte Woche aufgestiegen" }) : null,
        d.bewegung === -1 ? el("p", { class: "liga-kopf__bewegung ist-ab", text: "Letzte Woche abgestiegen" }) : null
      ]);

      const zeilen = [];
      liste.forEach(function (m, i) {
        const platz = i + 1;
        if (ab && platz === n - ab + 1) zeilen.push(el("li", { class: "liga-trenner liga-trenner--ab", "aria-hidden": "true", text: "Abstiegszone" }));
        const zone = platz <= auf && m.xp > 0 ? " ist-auf" : platz > n - ab ? " ist-ab" : "";
        zeilen.push(el("li", { class: "liga-zeile" + zone + (m.ich ? " ist-ich" : "") }, [
          el("span", { class: "liga-zeile__platz num", text: String(platz) }),
          person(m, 36),
          el("span", { class: "liga-zeile__xp" }, [el("span", { class: "num", text: k.zahl(m.xp) }), " XP"])
        ]));
        if (auf && platz === auf && n > auf) zeilen.push(el("li", { class: "liga-trenner liga-trenner--auf", "aria-hidden": "true", text: "Aufstiegszone" }));
      });

      blatt.replaceChildren(
        kopf,
        el("section", { class: "sheet", "aria-label": "Wochen-XP in deiner Liga" }, [el("ol", { class: "liga-liste" }, zeilen)]),
        el("section", { class: "sheet boss-regeln", "aria-labelledby": "liga-regeln" }, [
          el("h2", { id: "liga-regeln", text: "So funktioniert's" }),
          el("ul", { class: "regel-liste" }, [
            el("li", { text: "Gezählt werden alle XP ab Montag, auch aus Duellen, Feed und Kurs-Boss." }),
            el("li", { text: "Jeden Montag steigen die besten 3 einer Liga auf und die letzten 3 ab." }),
            el("li", { text: "Aufsteigen kann nur, wer in der Woche XP gesammelt hat." }),
            el("li", { text: "Alle starten in der Bronze-Liga." })
          ])
        ])
      );
    }, function (f) {
      if (aktuell() !== "liga") return;
      blatt.replaceChildren(fehlerBlock(f, function () { ligaCache = null; ansichtLiga(); }));
    });
  }

  // ---------- Router ----------
  function aktuell() { return location.hash.replace(/^#/, "") || "start"; }

  function route(h) {
    if (h === "" || h === "start" || h === "anmelden" || h === "registrieren") { ansichtStart(); return true; }
    if (h === "mehr") { location.replace("#start"); return true; }
    if (h === "boss") { ansichtBoss(); return true; }
    if (h === "liga") { ansichtLiga(); return true; }
    if (h === "statistik") { location.replace("#profil-statistik"); return true; }
    return false;
  }

  window.MatheMenue = {
    route: route,
    tabMarkieren: tabMarkieren,
    symbol: symbol,
    berlinHeute: berlinHeute,
    tagPlus: tagPlus,
    wochenStart: wochenStart,
    wocheLokal: wocheLokal,
    tageZwischen: tageZwischen,
    bossFuer: bossFuer,
    menueKarte: menueKarte,
    flammenBild: flammenBild,
    ligaSchild: ligaSchild,
    LIGEN: LIGEN,
    abgemeldet: function () { bossCache = null; ligaCache = null; aktivitaetCache = null; }
  };
})();
