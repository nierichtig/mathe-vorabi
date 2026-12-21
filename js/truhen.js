// Truhen: Belohnung für tägliche Aufgaben und aus dem Shop. Vor dem Öffnen bis zu 3 Kopfrechenaufgaben
// mit je 5 Sekunden; jede richtige Antwort macht die Truhe eine Stufe besser.
// Routen: #truhen (Übersicht), #truhe-<id> (Truhe öffnen). Shop-Kategorie #shop-truhen.
// Datenbank: supabase/16-truhen.sql. Ohne Supabase läuft alles im Browser (lokaler Modus).
(function () {
  "use strict";

  const K = function () { return window.MatheKern; };
  const Sh = function () { return window.MatheShop; };
  const LOKAL_KEY = "mathe-vorabi-truhen-v1";
  const ZEIT_MS = 5000;
  const PUFFER_MS = 1500;
  const KAEUFE_PRO_TAG = 2;

  // Wie in supabase/16-truhen.sql
  const STUFEN = [
    { name: "Gewöhnlich", truhe: "Gewöhnliche Truhe", klasse: "gewoehnlich", preis: 40, gs: [3, 6], karten: 1, extras: 1, boost: 10, leben: 10, badge: 0.05, gewichte: [70, 22, 7, 1] },
    { name: "Selten", truhe: "Seltene Truhe", klasse: "selten", preis: 90, gs: [6, 12], karten: 1, extras: 2, boost: 15, leben: 20, badge: 0.05, gewichte: [45, 40, 13, 2] },
    { name: "Episch", truhe: "Epische Truhe", klasse: "episch", preis: 200, gs: [12, 25], karten: 2, extras: 2, boost: 30, leben: 40, badge: 0.25, gewichte: [15, 50, 30, 5] },
    { name: "Legendär", truhe: "Legendäre Truhe", klasse: "legendaer", preis: 450, gs: [30, 50], karten: 2, extras: 3, boost: 60, leben: 60, badge: 0.6, gewichte: [0, 45, 40, 15] }
  ];
  const BADGES_EPISCH = ["abzeichen:truhe-nabla", "abzeichen:truhe-partiell", "abzeichen:truhe-senkrecht"];
  const BADGES_LEGENDAER = ["abzeichen:truhe-aleph", "abzeichen:truhe-ringintegral", "abzeichen:truhe-zeta"];
  const QUELLEN = {
    "tag-lektion": "Tagesaufgabe: eine Lektion",
    "tag-feed": "Tagesaufgabe: 5 Minuten Feed",
    "tag-xp": "Tagesaufgabe: 300 XP",
    shop: "Aus dem Shop",
    geschenk: "Geschenk"
  };
  const TAGESAUFGABEN = [
    { quelle: "tag-lektion", titel: "Eine Lektion lernen", stufe: 0, href: "#lernen" },
    { quelle: "tag-feed", titel: "5 Minuten im Feed", stufe: 0, href: "#feed" },
    { quelle: "tag-xp", titel: "300 XP an einem Tag", stufe: 1, href: "#lernen" }
  ];

  let stand = null;         // { truhen, verlauf, heute, gekauftHeute, boostBis, lebenBis }
  let fuer = null;          // für wen stand geladen ist
  let laedt = null;
  let ohneSkript = false;

  // ---------- Kleinkram ----------
  function online() { return K().online; }
  function wer() { return online() ? (K().nutzer() && K().nutzer().id) || null : "lokal"; }
  function el(t, a, k) { return K().el(t, a, k); }
  function zahl(n) { return K().zahl(n); }
  function berlinHeute() { return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date()); }
  function zufall(von, bis) { return von + Math.floor(Math.random() * (bis - von + 1)); }
  function minutenText(ms) { const m = Math.max(1, Math.ceil(ms / 60000)); return m === 1 ? "1 Minute" : m + " Minuten"; }

  function istOhneSkript(f) { return /truhe|schema cache|Could not find the function|does not exist/i.test((f && f.message) || ""); }
  function fehlerText(f) {
    if (ohneSkript || istOhneSkript(f)) { ohneSkript = true; return "Die Datenbank kennt noch keine Truhen. Tristan muss supabase/16-truhen.sql in Supabase ausführen."; }
    return Sh() ? Sh().fehlerText(f) : K().fehlerText(f);
  }
  function rpc(name, args) {
    return K().sb.rpc(name, args).then(function (a) {
      if (a.error) { if (istOhneSkript(a.error)) ohneSkript = true; throw a.error; }
      return a.data;
    });
  }

  // ---------- Kopfrechenaufgaben (lokal; online würfelt die Datenbank) ----------
  function aufgabe(schritt) {
    let a, b;
    if (schritt === 1) {
      a = zufall(23, 79); b = zufall(12, 49);
      if (Math.random() < 0.5 && a > b) return { aufgabe: a + " − " + b, loesung: a - b };
      return { aufgabe: a + " + " + b, loesung: a + b };
    }
    if (schritt === 2) {
      a = zufall(3, 9); b = zufall(12, 19);
      return { aufgabe: Math.random() < 0.5 ? a + " · " + b : b + " · " + a, loesung: a * b };
    }
    if (Math.random() < 0.4) { a = zufall(11, 19); return { aufgabe: a + "²", loesung: a * a }; }
    a = zufall(21, 49); b = zufall(3, 9);
    return { aufgabe: a + " · " + b, loesung: a * b };
  }

  // ---------- Lokaler Speicher ----------
  function lokalLesen() {
    let s;
    try { s = JSON.parse(localStorage.getItem(LOKAL_KEY) || "null"); } catch (e) { s = null; }
    return s || { truhen: [], verlauf: [], naechsteId: 1, boostBis: 0, lebenBis: 0 };
  }
  function lokalSchreiben(s) { try { localStorage.setItem(LOKAL_KEY, JSON.stringify(s)); } catch (e) { /* privater Modus */ } }
  function lokalGeben(s, stufe, quelle, ref) {
    if (ref && s.truhen.concat(s.verlauf).some(function (t) { return t.quelle === quelle && t.ref === ref; })) return null;
    const t = { id: s.naechsteId++, stufe: stufe, start_stufe: stufe, bonus: 0, quelle: quelle, ref: ref || null, erhalten_am: new Date().toISOString(), schritt: 0 };
    s.truhen.push(t);
    return t;
  }
  function lokalNachreichen(s) {
    const heute = berlinHeute();
    const ks = K().stand() || {};
    const t = (ks.lerntage || {})[heute] || { xp: 0, runden: 0 };
    if (t.runden > 0) lokalGeben(s, 0, "tag-lektion", heute);
    if (t.xp >= 300) lokalGeben(s, 1, "tag-xp", heute);
    const feed = window.MatheFeed && window.MatheFeed.heuteSekunden ? window.MatheFeed.heuteSekunden() : 0;
    if (feed >= 300) lokalGeben(s, 0, "tag-feed", heute);
  }
  function lokalStand() {
    const s = lokalLesen();
    lokalNachreichen(s);
    s.verlauf = s.verlauf.slice(0, 30);
    lokalSchreiben(s);
    const heute = berlinHeute(), h = {};
    s.truhen.concat(s.verlauf).forEach(function (t) { if (t.ref === heute && /^tag-/.test(t.quelle)) h[t.quelle] = true; });
    return {
      truhen: s.truhen.map(function (t) { return { id: t.id, stufe: t.stufe, quelle: t.quelle, erhalten_am: t.erhalten_am, schritt: t.schritt }; }),
      verlauf: s.verlauf.slice(0, 8),
      heute: h,
      gekauftHeute: s.truhen.concat(s.verlauf).filter(function (t) { return t.quelle === "shop" && berlinHeute() === tagVon(t.erhalten_am); }).length,
      boostBis: s.boostBis > Date.now() ? s.boostBis : 0,
      lebenBis: s.lebenBis > Date.now() ? s.lebenBis : 0
    };
  }
  function tagVon(iso) { return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date(iso)); }

  // Inhalt würfeln wie truhe_inhalt in der Datenbank
  function lokalInhalt(s, t) {
    const st = STUFEN[t.stufe], gekauft = t.quelle === "shop";
    const inhalt = [];
    let karten = st.karten, extras = st.extras + t.bonus + (gekauft ? 1 : 0);
    if (!gekauft) inhalt.push({ art: "gs", menge: zufall(st.gs[0], st.gs[1]) });
    const ko = Sh() && Sh().konto();
    if (Math.random() < st.badge) {
      const pool = t.stufe === 3 ? BADGES_LEGENDAER : BADGES_EPISCH;
      const frei = pool.filter(function (id) { return !(ko && ko.besitz[id]); });
      if (frei.length) inhalt.push({ art: "badge", id: frei[Math.floor(Math.random() * frei.length)] });
      else inhalt.push({ art: "gs", menge: t.stufe === 3 ? 50 : 20, statt: "badge" });
      extras--;
    }
    let schutz = ko ? ko.schutz : 0;
    for (let i = 0; i < extras; i++) {
      const w = Math.random() * 100;
      if (w < 35) { s.boostBis = Math.max(s.boostBis || 0, Date.now()) + st.boost * 60000; inhalt.push({ art: "boost", minuten: st.boost }); }
      else if (w < 70) { s.lebenBis = Math.max(s.lebenBis || 0, Date.now()) + st.leben * 60000; inhalt.push({ art: "leben", minuten: st.leben }); }
      else if (w < 85) {
        if (schutz < 2) { schutz++; inhalt.push({ art: "schutz", menge: 1 }); }
        else inhalt.push({ art: "gs", menge: 15, statt: "schutz" });
      } else karten++;
    }
    for (let i = 0; i < karten; i++) {
      const g = st.gewichte, summe = g[0] + g[1] + g[2] + g[3];
      let w = Math.random() * summe, sel = 0;
      while (sel < 3 && w >= g[sel]) { w -= g[sel]; sel++; }
      const pool = (window.KARTEN || []).filter(function (c) { return c.s === sel; });
      if (pool.length) inhalt.push({ art: "karte", id: pool[Math.floor(Math.random() * pool.length)].id });
    }
    return inhalt;
  }

  function lokalOeffnen(s, t) {
    if (!t.geoeffnet_am) {
      t.inhalt = lokalInhalt(s, t);
      t.geoeffnet_am = new Date().toISOString();
      delete t.loesung; delete t.frist; delete t.aufgabe;
      s.truhen = s.truhen.filter(function (x) { return x.id !== t.id; });
      s.verlauf.unshift(t);
      if (Sh() && Sh().lokalTruhe) Sh().lokalTruhe(0, t.inhalt);
    }
    return { offen: true, stufe: t.stufe, start_stufe: t.start_stufe, bonus: t.bonus, inhalt: t.inhalt };
  }
  function lokalFinden(s, id) {
    const t = s.truhen.find(function (x) { return x.id === id; }) || s.verlauf.find(function (x) { return x.id === id; });
    if (!t) throw { message: "Diese Truhe gehört dir nicht" };
    return t;
  }

  const lokal = {
    starten: function (id) {
      const s = lokalLesen(), t = lokalFinden(s, id);
      let aus;
      if (t.geoeffnet_am) aus = lokalOeffnen(s, t);
      else if (t.schritt > 0) {
        if (!t.frist || Date.now() > t.frist + PUFFER_MS) aus = lokalOeffnen(s, t);
        else aus = { offen: false, schritt: t.schritt, stufe: t.stufe, bonus: t.bonus, aufgabe: t.aufgabe, stellen: String(t.loesung).length, ms: Math.max(0, t.frist - Date.now()) };
      } else {
        const a = aufgabe(1);
        Object.assign(t, { schritt: 1, aufgabe: a.aufgabe, loesung: a.loesung, frist: Date.now() + ZEIT_MS, versuche: 0 });
        aus = { offen: false, schritt: 1, stufe: t.stufe, bonus: t.bonus, aufgabe: a.aufgabe, stellen: String(a.loesung).length, ms: ZEIT_MS };
      }
      lokalSchreiben(s);
      return aus;
    },
    antworten: function (id, n) {
      const s = lokalLesen(), t = lokalFinden(s, id);
      let aus;
      if (t.geoeffnet_am || !t.schritt || !t.frist) aus = lokalOeffnen(s, t);
      else if (Date.now() > t.frist + PUFFER_MS) aus = Object.assign({ zu_spaet: true }, lokalOeffnen(s, t));
      else if (n !== t.loesung) {
        t.versuche = (t.versuche || 0) + 1;
        aus = t.versuche >= 8 ? Object.assign({ richtig: false }, lokalOeffnen(s, t)) : { offen: false, richtig: false, schritt: t.schritt, stufe: t.stufe, bonus: t.bonus };
      } else {
        if (t.stufe === 3) t.bonus++;
        t.stufe = Math.min(3, t.stufe + 1);
        if (t.schritt >= 3) aus = Object.assign({ richtig: true }, lokalOeffnen(s, t));
        else {
          const a = aufgabe(t.schritt + 1);
          Object.assign(t, { schritt: t.schritt + 1, aufgabe: a.aufgabe, loesung: a.loesung, frist: Date.now() + ZEIT_MS, versuche: 0 });
          aus = { offen: false, richtig: true, schritt: t.schritt, stufe: t.stufe, bonus: t.bonus, aufgabe: a.aufgabe, stellen: String(a.loesung).length, ms: ZEIT_MS };
        }
      }
      lokalSchreiben(s);
      return aus;
    },
    oeffnen: function (id) {
      const s = lokalLesen(), aus = lokalOeffnen(s, lokalFinden(s, id));
      lokalSchreiben(s);
      return aus;
    },
    kaufen: function (stufe) {
      const st = lokalStand();
      if (st.gekauftHeute >= KAEUFE_PRO_TAG) throw { message: "Du hast heute schon 2 Truhen gekauft. Morgen geht es weiter" };
      const ko = Sh() && Sh().konto();
      if (!ko || ko.gs < STUFEN[stufe].preis) throw { message: "Nicht genug Gedankenstriche" };
      Sh().lokalTruhe(STUFEN[stufe].preis, []);
      const s = lokalLesen(), t = lokalGeben(s, stufe, "shop", null);
      lokalSchreiben(s);
      return { id: t.id };
    }
  };

  // ---------- Schnittstelle (online oder lokal) ----------
  const api = {
    starten: function (id) { return online() ? rpc("truhe_starten", { p_id: id }) : Promise.resolve().then(function () { return lokal.starten(id); }); },
    antworten: function (id, n) { return online() ? rpc("truhe_antworten", { p_id: id, p_antwort: n }) : Promise.resolve().then(function () { return lokal.antworten(id, n); }); },
    oeffnen: function (id) { return online() ? rpc("truhe_oeffnen", { p_id: id }) : Promise.resolve().then(function () { return lokal.oeffnen(id); }); },
    kaufen: function (stufe) { return online() ? rpc("truhe_kaufen", { p_stufe: stufe }) : Promise.resolve().then(function () { return lokal.kaufen(stufe); }); }
  };

  function laden(neu) {
    const w = wer();
    if (!w) return Promise.resolve(null);
    if (fuer !== w) { stand = null; laedt = null; fuer = w; }
    if (stand && !neu) return Promise.resolve(stand);
    if (!online()) {
      const kontoBereit = Sh() ? Sh().laden() : Promise.resolve();
      return Promise.resolve(kontoBereit).catch(function () { /* egal */ }).then(function () { stand = lokalStand(); nachLaden(); return stand; });
    }
    if (laedt) return laedt;
    laedt = rpc("truhen_laden").then(function (d) {
      laedt = null;
      stand = {
        truhen: d.truhen || [], verlauf: d.verlauf || [], heute: d.heute || {}, gekauftHeute: d.gekauft_heute || 0,
        boostBis: d.xp_boost_bis ? Date.parse(d.xp_boost_bis) : 0, lebenBis: d.leben_bis ? Date.parse(d.leben_bis) : 0
      };
      nachLaden();
      return stand;
    }, function (f) { laedt = null; throw f; });
    return laedt;
  }

  // ---------- Effekte: XP-Boost und unendliche Leben ----------
  function boostRest() { return stand && stand.boostBis > Date.now() ? stand.boostBis - Date.now() : 0; }
  function lebenRest() { return stand && stand.lebenBis > Date.now() ? stand.lebenBis - Date.now() : 0; }
  let letzteXp = null;
  function effekteZeigen() {
    const xp = document.querySelector(".status--xp");
    const b = boostRest();
    if (xp) {
      xp.classList.toggle("ist-boost", b > 0);
      const link = xp.querySelector(".status__link");
      if (link) link.title = b > 0 ? "XP-Boost: doppelte XP, noch " + minutenText(b) : "Erfahrungspunkte. Zur Statistik";
    }
    const herz = document.querySelector(".status--leben");
    if (herz) herz.classList.toggle("ist-unendlich", lebenRest() > 0);
    if (window.Lernpfad && window.Lernpfad.kopfAktualisieren) window.Lernpfad.kopfAktualisieren();
    // Lokaler Modus: XP während des Boosts verdoppeln (online macht das die Datenbank).
    const ks = K() && K().stand();
    if (!online() && ks) {
      if (letzteXp != null && b > 0 && ks.xp > letzteXp) {
        ks.xp += ks.xp - letzteXp; K().sichern();
        const z = document.getElementById("xp-gesamt"); if (z) z.textContent = zahl(ks.xp);
      }
      letzteXp = ks.xp;
    }
  }
  function nachLaden() { effekteZeigen(); startKarteAktualisieren(); }

  // ---------- Zeichnung: Truhe als SVG ----------
  const SVG = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs) {
    const n = document.createElementNS(SVG, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  function truheBild(stufe, klasse) {
    const svg = svgEl("svg", { viewBox: "0 0 160 140", class: "truhe-svg", "aria-hidden": "true" });
    const korpus = svgEl("g", { class: "truhe-svg__korpus" });
    korpus.append(
      svgEl("rect", { class: "truhe-svg__holz", x: 18, y: 64, width: 124, height: 62, rx: 9 }),
      svgEl("path", { class: "truhe-svg__fuge", d: "M22 84h116M22 104h116" }),
      svgEl("rect", { class: "truhe-svg__band", x: 38, y: 64, width: 12, height: 62 }),
      svgEl("rect", { class: "truhe-svg__band", x: 110, y: 64, width: 12, height: 62 }),
      svgEl("rect", { class: "truhe-svg__rand", x: 18, y: 64, width: 124, height: 62, rx: 9 })
    );
    const deckel = svgEl("g", { class: "truhe-svg__deckel" });
    deckel.append(
      svgEl("path", { class: "truhe-svg__holz", d: "M18 66V48c0-18 22-28 62-28s62 10 62 28v18Z" }),
      svgEl("path", { class: "truhe-svg__band", d: "M38 66V29.5c3.8-1.4 7.8-2.5 12-3.4V66ZM110 66V26.1c4.2.9 8.2 2 12 3.4V66Z" }),
      svgEl("path", { class: "truhe-svg__glanz", d: "M30 44c6-10 22-15 40-16" }),
      svgEl("path", { class: "truhe-svg__rand", d: "M18 66V48c0-18 22-28 62-28s62 10 62 28v18Z" })
    );
    const schloss = svgEl("g", { class: "truhe-svg__schloss" });
    schloss.append(
      svgEl("rect", { class: "truhe-svg__platte", x: 68, y: 56, width: 24, height: 26, rx: 6 }),
      svgEl("path", { class: "truhe-svg__loch", d: "M80 63.5a3.5 3.5 0 0 1 2 6.4V75h-4v-5.1a3.5 3.5 0 0 1 2-6.4Z" })
    );
    svg.append(svgEl("ellipse", { class: "truhe-svg__schatten", cx: 80, cy: 130, rx: 62, ry: 6 }), korpus, deckel, schloss);
    const huelle = el("span", { class: "truhe truhe--" + STUFEN[stufe].klasse + (klasse ? " " + klasse : "") });
    huelle.append(svg);
    return huelle;
  }
  function stufeSetzen(knoten, stufe) {
    STUFEN.forEach(function (s) { knoten.classList.remove("truhe--" + s.klasse); });
    knoten.classList.add("truhe--" + STUFEN[stufe].klasse);
  }

  // ---------- Inhalt anzeigen ----------
  function symbolBild(datei, klasse) {
    return el("img", { class: "beute__symbol " + (klasse || ""), src: "bilder/symbole/" + datei, alt: "", width: "128", height: "128" });
  }
  function beuteKnoten(x) {
    const statt = x.statt === "schutz" ? "statt Streak-Freeze, dein Vorrat ist voll" : x.statt === "badge" ? "statt Badge, du hast alle" : null;
    if (x.art === "gs") return beuteKarte("gs", [Sh() ? Sh().strich("beute__note") : null], "+" + zahl(x.menge), "Gedankenstriche", statt);
    if (x.art === "karte") return el("li", { class: "beute beute--karte" }, [Sh() ? Sh().kartenKnoten(x.id, { klein: true }) : el("span", { text: x.id })]);
    if (x.art === "boost") return beuteKarte("boost", [symbolBild("xp.png"), el("span", { class: "beute__mal", text: "×2" })], x.minuten + " min", "XP-Boost", "doppelte XP");
    if (x.art === "leben") return beuteKarte("leben", [symbolBild("herz.png"), el("span", { class: "beute__mal", text: "∞" })], x.minuten + " min", "Unendliche Leben");
    if (x.art === "schutz") return beuteKarte("schutz", [symbolBild("flamme.png", "beute__symbol--eis")], "+1", "Streak-Freeze", "schützt einen verpassten Tag");
    if (x.art === "badge") {
      const E = window.MatheErfolge, info = E && E.badgeInfo(x.id);
      return beuteKarte("badge", [E ? E.badgeKnoten(x.id, "gross") : null], "Badge", info ? info.name : "Neues Badge", "nur aus Truhen");
    }
    return null;
  }
  function beuteKarte(art, bild, wert, name, unter) {
    return el("li", { class: "beute beute--" + art }, [
      el("span", { class: "beute__bild" }, bild),
      el("span", { class: "beute__wert num", text: wert }),
      el("span", { class: "beute__name", text: name }),
      unter ? el("span", { class: "beute__unter", text: unter }) : null
    ]);
  }
  function inhaltKurz(inhalt) {
    const n = { gs: 0, karte: 0 }, rest = [];
    (inhalt || []).forEach(function (x) {
      if (x.art === "gs") n.gs += x.menge;
      else if (x.art === "karte") n.karte++;
      else if (x.art === "boost") rest.push(x.minuten + " min XP-Boost");
      else if (x.art === "leben") rest.push(x.minuten + " min unendliche Leben");
      else if (x.art === "schutz") rest.push("Streak-Freeze");
      else if (x.art === "badge") rest.push("Badge");
    });
    const teile = [];
    if (n.gs) teile.push(n.gs + " Gedankenstriche");
    if (n.karte) teile.push(n.karte === 1 ? "1 Karte" : n.karte + " Karten");
    return teile.concat(rest).join(", ");
  }

  // ---------- Ansicht: Übersicht ----------
  function kopf(titel) {
    return el("header", { class: "truhen-kopf" }, [el("h1", { text: titel })]);
  }
  function effektChips() {
    const chips = [];
    const b = boostRest(), l = lebenRest();
    if (b) chips.push(el("li", { class: "effekt effekt--boost" }, [symbolBild("xp.png", "effekt__bild"), el("span", null, [el("strong", { text: "XP-Boost ×2" }), " noch " + minutenText(b)])]));
    if (l) chips.push(el("li", { class: "effekt effekt--leben" }, [symbolBild("herz.png", "effekt__bild"), el("span", null, [el("strong", { text: "Unendliche Leben" }), " noch " + minutenText(l)])]));
    return chips.length ? el("ul", { class: "effekte", "aria-label": "Laufende Effekte" }, chips) : null;
  }

  function ansichtTruhen() {
    K().navMarkieren("start");
    K().seite([kopf("Truhen"), el("p", { class: "laden", role: "status", text: "Truhen werden geladen." })], "Truhen");
    laden(true).then(function (s) {
      if (location.hash !== "#truhen") return;
      if (!s) return;
      const app = document.getElementById("app");
      const teile = [kopf("Truhen"), effektChips()];

      if (s.truhen.length) {
        teile.push(el("section", { class: "truhen-block", "aria-labelledby": "truhen-meine" }, [
          el("h2", { id: "truhen-meine", text: s.truhen.length === 1 ? "1 Truhe wartet" : s.truhen.length + " Truhen warten" }),
          el("ul", { class: "truhen-raster" }, s.truhen.slice().sort(function (a, b) { return b.stufe - a.stufe; }).map(function (t) {
            return el("li", null, [el("a", { class: "truhen-kachel", href: "#truhe-" + t.id }, [
              truheBild(t.stufe, "truhe--schwebt"),
              el("span", { class: "truhen-kachel__name", text: STUFEN[t.stufe].truhe }),
              el("span", { class: "truhen-kachel__quelle", text: QUELLEN[t.quelle] || "" })
            ])]);
          }))
        ]));
      } else {
        teile.push(el("p", { class: "truhen-leer", text: "Gerade wartet keine Truhe. Tägliche Aufgaben und der Shop bringen neue." }));
      }

      teile.push(el("section", { class: "truhen-block truhen-zweispaltig" }, [
        el("div", { class: "sheet truhen-tag", "aria-labelledby": "truhen-tag" }, [
          el("h2", { id: "truhen-tag", text: "Tägliche Aufgaben" }),
          el("ul", { class: "truhen-aufgaben" }, TAGESAUFGABEN.map(function (a) {
            const fertig = !!(s.heute && s.heute[a.quelle]);
            return el("li", { class: "truhen-aufgabe" + (fertig ? " ist-fertig" : "") }, [
              el("span", { class: "truhen-aufgabe__haken", "aria-hidden": "true" }),
              el("a", { href: a.href, class: "truhen-aufgabe__titel", text: a.titel }),
              el("span", { class: "truhen-aufgabe__lohn" }, [truheBild(a.stufe, "truhe--mini"), STUFEN[a.stufe].truhe]),
              el("span", { class: "visually-hidden", text: fertig ? ", heute geschafft" : ", offen" })
            ]);
          }))
        ]),
        el("div", { class: "sheet truhen-shop" }, [
          el("h2", { text: "Im Shop" }),
          el("p", { text: "Jede Stufe gibt es auch im Shop, bis zu 2 Truhen pro Tag." }),
          el("a", { class: "btn btn--primary", href: "#shop-truhen", text: "Truhen kaufen" })
        ])
      ]));

      teile.push(inhaltTabelle());

      if (s.verlauf.length) {
        teile.push(el("section", { class: "truhen-block", "aria-labelledby": "truhen-verlauf" }, [
          el("h2", { id: "truhen-verlauf", text: "Zuletzt geöffnet" }),
          el("ol", { class: "truhen-verlauf" }, s.verlauf.map(function (t) {
            return el("li", null, [
              truheBild(t.stufe, "truhe--mini truhe--offen"),
              el("span", { class: "truhen-verlauf__text" }, [
                el("strong", { text: STUFEN[t.stufe].truhe + (t.stufe > t.start_stufe ? " (aufgewertet)" : "") }),
                el("span", { text: inhaltKurz(t.inhalt) })
              ])
            ]);
          }))
        ]));
      }
      app.replaceChildren.apply(app, teile.filter(Boolean));
    }, function (f) {
      const app = document.getElementById("app");
      app.replaceChildren(kopf("Truhen"), el("p", { class: "hinweis", role: "alert", text: fehlerText(f) }));
    });
  }

  function inhaltTabelle() {
    const zeilen = [
      ["Gedankenstriche", function (s, i) { return s.gs[0] + "–" + s.gs[1]; }],
      ["Sammelkarten", function (s) { return String(s.karten); }],
      ["Extras", function (s) { return String(s.extras); }],
      ["XP-Boost", function (s) { return s.boost + " min"; }],
      ["Unendliche Leben", function (s) { return s.leben + " min"; }],
      ["Badge-Chance", function (s) { return Math.round(s.badge * 100) + " %"; }]
    ];
    return el("section", { class: "truhen-block", "aria-labelledby": "truhen-inhalt" }, [
      el("h2", { id: "truhen-inhalt", text: "Was drin ist" }),
      el("p", { class: "truhen-erklaerung", text: "Vor dem Öffnen kommen 3 Kopfrechenaufgaben mit je 5 Sekunden. Jede richtige Antwort macht die Truhe eine Stufe besser. Ein Extra ist XP-Boost, unendliche Leben, Streak-Freeze oder eine Karte mehr. Gekaufte Truhen haben statt Gedankenstrichen ein Extra mehr." }),
      el("div", { class: "truhen-tabelle-huelle" }, [el("table", { class: "truhen-tabelle" }, [
        el("thead", null, [el("tr", null, [el("th", { scope: "col" }, [el("span", { class: "visually-hidden", text: "Inhalt" })])].concat(STUFEN.map(function (s, i) {
          return el("th", { scope: "col" }, [truheBild(i, "truhe--mini"), el("span", { text: s.name })]);
        })))]),
        el("tbody", null, zeilen.map(function (z) {
          return el("tr", null, [el("th", { scope: "row", text: z[0] })].concat(STUFEN.map(function (s, i) { return el("td", { class: "num", text: z[1](s, i) }); })));
        }))
      ])])
    ]);
  }

  // ---------- Ansicht: eine Truhe öffnen ----------
  let laufend = null;   // aktuelle Bühne (zum Aufräumen)

  function ansichtTruhe(id) {
    K().navMarkieren("start");
    if (laufend) laufend.stop();
    const reduziert = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const buehne = el("section", { class: "truhe-buehne", "aria-labelledby": "truhe-titel" });
    K().seite([buehne], "Truhe");
    buehne.append(el("p", { class: "laden", role: "status", text: "Truhe wird geholt." }));

    laden().then(function (s) {
      const eintrag = s && s.truhen.find(function (t) { return t.id === id; });
      const vorher = s && s.verlauf.find(function (t) { return t.id === id; });
      if (!eintrag && !vorher) {
        buehne.replaceChildren(el("h1", { id: "truhe-titel", text: "Truhe nicht gefunden" }), el("p", { text: "Diese Truhe ist schon offen oder gehört dir nicht." }), el("a", { class: "btn btn--primary", href: "#truhen", text: "Zu den Truhen" }));
        return;
      }
      aufbauen(eintrag || vorher, !eintrag);
    }, function (f) {
      buehne.replaceChildren(el("h1", { id: "truhe-titel", text: "Truhe" }), el("p", { class: "hinweis", role: "alert", text: fehlerText(f) }));
    });

    function aufbauen(t, schonOffen) {
      let stufe = t.stufe, bonus = t.bonus || 0, schritt = 0, ende = 0, raf = 0, sendet = false, fertig = false, timer = 0;
      const ergebnisse = [null, null, null];

      const titel = el("h1", { id: "truhe-titel", class: "truhe-buehne__titel", text: STUFEN[stufe].truhe });
      const quelle = el("p", { class: "truhe-buehne__quelle", text: QUELLEN[t.quelle] || "" });
      const schritte = el("ol", { class: "truhe-schritte", "aria-label": "Kopfrechenaufgaben" }, [0, 1, 2].map(function (i) {
        return el("li", { class: "truhe-schritte__punkt" }, [el("span", { class: "visually-hidden", text: "Aufgabe " + (i + 1) })]);
      }));
      const bild = truheBild(stufe, "truhe--gross truhe--schwebt");
      const strahlen = el("span", { class: "truhe-strahlen", "aria-hidden": "true" });
      const funken = el("span", { class: "truhe-funken", "aria-hidden": "true" });
      const bildPlatz = el("div", { class: "truhe-buehne__bild" }, [strahlen, bild, funken]);
      const bonusZeile = el("p", { class: "truhe-buehne__bonus", hidden: "" });
      const ansage = el("p", { class: "visually-hidden", role: "status", "aria-live": "assertive" });
      const feld = el("input", { class: "kopfrechnen__feld num", type: "text", inputmode: "numeric", pattern: "[0-9]*", autocomplete: "off", "aria-label": "Ergebnis", maxlength: "4" });
      const aufgabeText = el("span", { class: "kopfrechnen__aufgabe num" });
      const zeitBalken = el("span", { class: "kopfrechnen__zeit-balken" });
      const zeitText = el("span", { class: "kopfrechnen__zeit-text num" });
      const rechnen = el("form", { class: "kopfrechnen", hidden: "", novalidate: "" }, [
        el("p", { class: "kopfrechnen__zeile" }, [aufgabeText, el("span", { class: "kopfrechnen__gleich", text: "=" }), feld]),
        el("span", { class: "kopfrechnen__zeit", "aria-hidden": "true" }, [zeitBalken]),
        zeitText
      ]);
      const los = el("button", { class: "btn btn--primary btn--gross", type: "button", text: "Los" });
      const intro = el("div", { class: "truhe-buehne__intro" }, [
        el("p", { class: "truhe-buehne__regel", text: "3 Kopfrechenaufgaben, je 5 Sekunden. Jede richtige Antwort macht die Truhe besser. Wenn die Zeit um ist, geht sie auf." }),
        los
      ]);
      const beute = el("div", { class: "truhe-beute", hidden: "" });

      buehne.replaceChildren(titel, quelle, schritte, rechnen, intro, bildPlatz, bonusZeile, ansage, beute);
      buehne.dataset.stufe = STUFEN[stufe].klasse;

      laufend = { stop: function () { fertig = true; cancelAnimationFrame(raf); clearTimeout(timer); window.removeEventListener("hashchange", weg); } };
      function weg() { if (laufend) laufend.stop(); }
      window.addEventListener("hashchange", weg);

      if (schonOffen || t.schritt > 0) {
        intro.hidden = true;
        api.starten(t.id).then(weiter, fehler);
      }
      los.addEventListener("click", function () {
        los.disabled = true;
        api.starten(t.id).then(weiter, fehler);
      });
      los.focus();

      function fehler(f) {
        los.disabled = false;
        sendet = false;
        bonusZeile.hidden = false;
        bonusZeile.className = "hinweis";
        bonusZeile.textContent = fehlerText(f);
      }

      function punkteZeigen() {
        Array.prototype.forEach.call(schritte.children, function (p, i) {
          p.className = "truhe-schritte__punkt" + (ergebnisse[i] === true ? " ist-richtig" : ergebnisse[i] === false ? " ist-verpasst" : "") + (i === schritt - 1 && !fertig ? " ist-aktuell" : "");
        });
      }

      function aufwerten(neu, neuBonus) {
        const vorher = stufe;
        stufe = neu;
        if (neuBonus > bonus) {
          bonus = neuBonus;
          bonusZeile.hidden = false;
          bonusZeile.className = "truhe-buehne__bonus";
          bonusZeile.textContent = bonus === 1 ? "Bonusfach: 1 Extra mehr" : "Bonusfächer: " + bonus + " Extras mehr";
        }
        titel.textContent = STUFEN[stufe].truhe;
        buehne.dataset.stufe = STUFEN[stufe].klasse;
        stufeSetzen(bild, stufe);
        ansage.textContent = stufe > vorher ? "Richtig. Jetzt " + STUFEN[stufe].truhe + "." : "Richtig. Bonusfach dazu.";
        if (!reduziert) {
          bild.classList.remove("ist-aufwertung"); void bild.offsetWidth; bild.classList.add("ist-aufwertung");
          funkenSpruehen(funken, 12);
        }
      }

      function weiter(r) {
        if (fertig && !r.offen) return;
        if (typeof r.richtig === "boolean" && schritt > 0) {
          if (r.richtig) { ergebnisse[schritt - 1] = true; aufwerten(r.stufe, r.bonus || 0); }
          else if (!r.offen) { falsch(); sendet = false; return; }
        }
        if (r.offen) return oeffnen(r);
        intro.hidden = true;
        rechnen.hidden = false;
        schritt = r.schritt;
        ergebnisse.forEach(function (x, i) { if (i < schritt - 1 && x == null) ergebnisse[i] = true; });
        if (r.stufe !== stufe) { stufe = r.stufe; titel.textContent = STUFEN[stufe].truhe; stufeSetzen(bild, stufe); buehne.dataset.stufe = STUFEN[stufe].klasse; }
        aufgabeText.textContent = r.aufgabe;
        feld.value = "";
        feld.dataset.stellen = String(r.stellen);
        feld.classList.remove("ist-falsch");
        rechnen.classList.remove("ist-neu"); void rechnen.offsetWidth; rechnen.classList.add("ist-neu");
        ansage.textContent = (ansage.textContent ? ansage.textContent + " " : "") + "Aufgabe " + schritt + ": " + r.aufgabe.replace("·", "mal").replace("−", "minus").replace("²", " zum Quadrat");
        sendet = false;
        ende = performance.now() + (r.ms != null ? r.ms : ZEIT_MS);
        punkteZeigen();
        feld.focus();
        uhr();
      }

      function uhr() {
        cancelAnimationFrame(raf);
        const rest = Math.max(0, ende - performance.now());
        zeitBalken.style.transform = "scaleX(" + (rest / ZEIT_MS) + ")";
        zeitText.textContent = (rest / 1000).toFixed(1).replace(".", ",") + " s";
        rechnen.classList.toggle("ist-knapp", rest < 1500);
        bild.classList.toggle("ist-ungeduldig", rest < 1500 && !reduziert);
        if (rest <= 0) return zeitUm();
        raf = requestAnimationFrame(uhr);
      }

      function zeitUm() {
        if (fertig) return;
        if (sendet) { timer = setTimeout(zeitUm, 120); return; }
        ergebnisse[schritt - 1] = false;
        sendet = true;
        feld.disabled = true;
        api.oeffnen(t.id).then(oeffnen, fehler);
      }

      function falsch() {
        feld.classList.remove("ist-falsch"); void feld.offsetWidth; feld.classList.add("ist-falsch");
        feld.value = "";
        feld.focus();
      }

      function senden() {
        const roh = feld.value.replace(/\D/g, "");
        if (!roh || sendet || fertig) return;
        if (performance.now() > ende) return;
        sendet = true;
        api.antworten(t.id, Number(roh)).then(weiter, fehler);
      }
      feld.addEventListener("input", function () {
        feld.value = feld.value.replace(/\D/g, "").slice(0, 4);
        if (feld.value.length >= Number(feld.dataset.stellen || 99)) senden();
      });
      rechnen.addEventListener("submit", function (e) { e.preventDefault(); senden(); });

      function oeffnen(r) {
        fertig = true;
        cancelAnimationFrame(raf);
        clearTimeout(timer);
        punkteZeigen();
        rechnen.hidden = true;
        intro.hidden = true;
        bild.classList.remove("ist-ungeduldig", "truhe--schwebt");
        if (r.stufe != null && r.stufe !== stufe) { stufe = r.stufe; titel.textContent = STUFEN[stufe].truhe; stufeSetzen(bild, stufe); buehne.dataset.stufe = STUFEN[stufe].klasse; }
        ansage.textContent = STUFEN[stufe].truhe + " geht auf.";
        const zeigen = function () {
          bild.classList.add("truhe--offen");
          strahlen.classList.add("ist-an");
          if (!reduziert) funkenSpruehen(funken, 22);
          beuteZeigen(r);
        };
        if (reduziert) zeigen();
        else { bild.classList.add("ist-oeffnen"); timer = setTimeout(zeigen, 650); }
        // Kopfleiste, Shop-Konto und Effekte nachziehen
        if (Sh()) Sh().laden(true).catch(function () { /* still */ });
        laden(true).catch(function () { /* still */ });
      }

      function beuteZeigen(r) {
        const liste = (r.inhalt || []).map(beuteKnoten).filter(Boolean);
        liste.forEach(function (li, i) { li.style.setProperty("--i", String(i)); });
        const naechste = stand && stand.truhen.filter(function (x) { return x.id !== t.id; })[0];
        const knoepfe = [];
        if (naechste) knoepfe.push(el("a", { class: "btn btn--primary", href: "#truhe-" + naechste.id, text: "Nächste Truhe" }));
        knoepfe.push(el("a", { class: "btn " + (naechste ? "btn--quiet" : "btn--primary"), href: "#truhen", text: "Zu den Truhen" }));
        beute.replaceChildren(
          el("h2", { class: "truhe-beute__titel", text: "Inhalt" }),
          el("ul", { class: "truhe-beute__liste" }, liste),
          el("div", { class: "aktionen truhe-beute__knoepfe" }, knoepfe)
        );
        beute.hidden = false;
        ansage.textContent = "Inhalt: " + inhaltKurz(r.inhalt) + ".";
        const k = beute.querySelector(".btn");
        if (k) k.focus({ preventScroll: true });
      }
    }
  }

  function funkenSpruehen(platz, n) {
    for (let i = 0; i < n; i++) {
      const f = document.createElement("span");
      f.className = "funke";
      f.style.setProperty("--w", (i / n * 360 + Math.random() * 20) + "deg");
      f.style.setProperty("--d", (70 + Math.random() * 70) + "px");
      f.style.setProperty("--v", (Math.random() * 120) + "ms");
      platz.append(f);
      setTimeout(function () { f.remove(); }, 1100);
    }
  }

  // ---------- Shop-Kategorie ----------
  function shopBlock() {
    const huelle = el("div", { class: "truhen-shopblock" }, [el("p", { class: "laden", text: "Wird geladen." })]);
    laden(true).then(function (s) {
      if (!s) return;
      const meldung = el("p", { class: "feld__hilfe", role: "status", "aria-live": "polite" });
      const rest = Math.max(0, KAEUFE_PRO_TAG - s.gekauftHeute);
      const ko = Sh() && Sh().konto();
      huelle.replaceChildren(
        el("p", { class: "truhen-shopblock__info" }, [
          "Heute noch ", el("strong", { class: "num", text: String(rest) }), rest === 1 ? " Kauf. " : " Käufe. ",
          el("a", { href: "#truhen", text: s.truhen.length ? "Deine Truhen (" + s.truhen.length + ")" : "Deine Truhen" })
        ]),
        meldung,
        el("ul", { class: "shop-raster truhen-shopraster" }, STUFEN.map(function (st, i) {
          const reicht = ko && ko.gs >= st.preis;
          const knopf = el("button", { class: "btn btn--klein btn--primary", type: "button", "aria-disabled": reicht && rest ? null : "true" }, ["Kaufen · ", Sh().preis(st.preis)]);
          knopf.addEventListener("click", function () {
            if (!rest) { meldung.textContent = "Du hast heute schon 2 Truhen gekauft. Morgen geht es weiter."; meldung.classList.add("text-falsch"); return; }
            if (!reicht) { meldung.textContent = "Dafür reichen deine Gedankenstriche nicht. Dir fehlen " + zahl(st.preis - (ko ? ko.gs : 0)) + "."; meldung.classList.add("text-falsch"); return; }
            kaufFrage(st).then(function (ja) {
              if (!ja) return;
              knopf.disabled = true; knopf.setAttribute("aria-busy", "true");
              api.kaufen(i).then(function (e) {
                if (Sh()) Sh().laden(true).catch(function () { /* still */ });
                return laden(true).then(function () { location.hash = "#truhe-" + e.id; });
              }).catch(function (f) {
                knopf.disabled = false; knopf.removeAttribute("aria-busy");
                meldung.textContent = fehlerText(f); meldung.classList.add("text-falsch");
              });
            });
          });
          return el("li", null, [el("article", { class: "shop-karte truhen-shopkarte", "data-stufe": st.klasse }, [
            el("span", { class: "shop-karte__bild" }, [truheBild(i, "truhe--schwebt")]),
            el("div", { class: "shop-karte__text" }, [
              el("h3", { class: "shop-karte__name", text: st.truhe }),
              el("p", { class: "shop-karte__info", text: (st.karten === 1 ? "1 Karte" : st.karten + " Karten") + " und " + (st.extras + 1) + " Extras. Mit Kopfrechnen aufwerten." })
            ]),
            el("div", { class: "shop-karte__knoepfe" }, [knopf])
          ])]);
        }))
      );
    }, function (f) { huelle.replaceChildren(el("p", { class: "hinweis", role: "alert", text: fehlerText(f) })); });
    return huelle;
  }
  function kaufFrage(st) {
    return new Promise(function (ok) {
      let antwort = false;
      const ja = el("button", { class: "btn btn--primary", type: "button", text: "Kaufen", onclick: function () { antwort = true; dlg.close(); } });
      const nein = el("button", { class: "btn btn--quiet", type: "button", text: "Abbrechen", onclick: function () { dlg.close(); } });
      const dlg = Sh().fenster(st.truhe + " kaufen?", [el("p", { text: st.truhe + " für " + zahl(st.preis) + " Gedankenstriche. Danach geht es gleich ans Kopfrechnen." })], [ja, nein]);
      dlg.addEventListener("close", function () { ok(antwort); });
      ja.focus();
    });
  }

  // ---------- Startseite ----------
  let startPlatz = null;
  function startKarte() {
    startPlatz = el("div", { class: "start__truhen" });
    startKarteAktualisieren();
    laden().catch(function () { /* still */ });
    return startPlatz;
  }
  function startKarteAktualisieren() {
    if (!startPlatz) return;
    const n = stand ? stand.truhen.length : 0;
    if (!n) { startPlatz.replaceChildren(); return; }
    const beste = stand.truhen.reduce(function (a, b) { return b.stufe > a.stufe ? b : a; });
    startPlatz.replaceChildren(el("a", { class: "truhen-banner", href: "#truhe-" + beste.id, "data-stufe": STUFEN[beste.stufe].klasse }, [
      truheBild(beste.stufe, "truhe--schwebt"),
      el("span", { class: "truhen-banner__text" }, [
        el("strong", { text: n === 1 ? "Eine Truhe wartet" : n + " Truhen warten" }),
        el("span", { text: STUFEN[beste.stufe].truhe + ". Rechne schnell, dann wird sie besser." })
      ]),
      el("span", { class: "btn btn--primary btn--klein truhen-banner__knopf", text: "Öffnen" })
    ]));
  }

  // ---------- Route und Anmeldung ----------
  function route(h) {
    let m;
    if (h === "truhen") { ansichtTruhen(); return true; }
    if ((m = h.match(/^truhe-(\d{1,12})$/))) { ansichtTruhe(Number(m[1])); return true; }
    return false;
  }

  // Wechsel der Anmeldung erkennen und Effekte frisch halten.
  let zuletztWer = null;
  setInterval(function () {
    if (!K()) return;
    const w = wer();
    if (w !== zuletztWer) {
      zuletztWer = w;
      if (w) laden(true).catch(function () { /* Hinweis erscheint auf der Seite */ });
      else { stand = null; fuer = null; effekteZeigen(); }
    } else effekteZeigen();
  }, 2000);
  document.addEventListener("mv:lektion-fertig", function () { setTimeout(function () { laden(true).catch(function () { /* still */ }); }, 1500); });

  window.MatheTruhen = {
    route: route,
    laden: laden,
    shopBlock: shopBlock,
    startKarte: startKarte,
    truheBild: truheBild,
    stufen: STUFEN,
    anzahl: function () { return stand ? stand.truhen.length : 0; },
    lebenUnendlich: function () { return lebenRest() > 0; },
    boostAktiv: function () { return boostRest() > 0; }
  };
})();
