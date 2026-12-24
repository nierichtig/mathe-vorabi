// Achievements (#erfolge), Badges und die drei Badge-Plätze im Profil.
// Datenbank: supabase/09-erfolge.sql (RPC erfolge_pruefen, badges_setzen). Daten: js/erfolge-daten.js.
// Braucht window.MatheKern (js/app.js) und window.MatheShop (Konto, Ausrüstung).
// Ohne Supabase rechnet die Seite die Werte aus dem Browser-Speicher aus.
(function () {
  "use strict";

  const K = function () { return window.MatheKern; };
  const E = function () { return window.ERFOLGE; };
  const Sh = function () { return window.MatheShop; };
  const LOKAL_KEY = "mathe-vorabi-erfolge-v1";
  const SVG = "http://www.w3.org/2000/svg";
  const SCHWER_NAME = { leicht: "Leicht", mittel: "Mittel", schwer: "Schwer" };

  let stand = null;          // { metriken: {}, frei: { "id:stufe": am } }
  let laedt = null;
  let ohneSkript = false;    // 09-erfolge.sql noch nicht ausgeführt
  let letztePruefung = 0;
  let filter = "alle";
  const warteschlange = [];

  // ---------- Kleinkram ----------
  function erfolg(id) { return E().liste.find(function (e) { return e.id === id; }) || null; }
  function online() { return K().online; }
  function istOhneSkript(f) {
    return /erfolge_pruefen|badges_setzen|erfolge_katalog|schema cache|Could not find the function|does not exist/i.test((f && f.message) || "");
  }
  function fehlerText(f) {
    if (ohneSkript || istOhneSkript(f)) return "Die Datenbank ist noch nicht auf dem neuesten Stand. Tristan muss supabase/09-erfolge.sql in Supabase ausführen.";
    const m = (f && f.message) || "";
    if (/^[A-ZÄÖÜ][^()]{3,120}$/.test(m) && !/fetch|network/i.test(m)) return m.replace(/\.?$/, ".");
    return K().fehlerText(f);
  }
  function stufenZahl(e) { return e.stufen ? e.stufen.length : 1; }
  function schwelle(e, stufe) { return e.stufen ? e.stufen[stufe - 1] : e.schwelle; }
  function belohnung(e, stufe) { return e.stufen ? E().stufen[stufe - 1].belohnung : E().belohnung[e.schwer]; }
  function gibtBadge(e, stufe) { return e.stufen ? stufe - 1 >= e.badgeAb : e.schwer === "schwer"; }
  function text(e, stufe) { return e.text.replace("{n}", K().zahl(schwelle(e, Math.min(stufe, stufenZahl(e))))); }
  // Höchste freigeschaltete Stufe (0 = noch nichts).
  function erreicht(e) {
    if (!stand) return 0;
    let s = 0;
    for (let i = 1; i <= stufenZahl(e); i++) if (stand.frei[e.id + ":" + i]) s = i;
    return s;
  }
  function wert(e) { return stand ? Number(stand.metriken[e.metrik]) || 0 : 0; }
  // Klasse für den Ring: Stufenfarbe, sonst Schwierigkeit.
  function ringKlasse(e, stufe) {
    if (e.stufen) return stufe ? E().stufen[stufe - 1].klasse : "gesperrt";
    return stufe ? e.schwer : "gesperrt";
  }

  // ---------- Medaille (Symbol im Kreis) ----------
  function icon(name) {
    const s = document.createElementNS(SVG, "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("aria-hidden", "true");
    const p = document.createElementNS(SVG, "path");
    p.setAttribute("d", E().icons[name] || E().icons.stern);
    s.append(p);
    return s;
  }
  function medaille(iconName, klasse, groesse, titel) {
    return K().el("span", { class: "medaille medaille--" + klasse + " medaille--g-" + (groesse || "mittel"), title: titel || null, role: titel ? "img" : null, "aria-label": titel || null, "aria-hidden": titel ? null : "true" }, [icon(iconName)]);
  }
  // Badge aus einem Badge-Platz: "erfolg:<id>:<stufe>" oder "abzeichen:<id>" (Shop).
  function badgeInfo(id) {
    const t = String(id).split(":");
    if (t[0] === "erfolg") {
      const e = erfolg(t[1]), st = Number(t[2]) || 1;
      if (!e) return null;
      return { id: id, name: e.name + (e.stufen ? " " + E().stufen[st - 1].name : ""), icon: e.icon, klasse: e.stufen ? E().stufen[st - 1].klasse : "selten", art: "erfolg", text: text(e, st) };
    }
    if (t[0] === "abzeichen") {
      const a = Sh() && Sh().artikel(id);
      if (!a) return null;
      return { id: id, name: a.name, zeichen: a.zeichen, klasse: a.klasse || "gekauft", art: "abzeichen", text: a.text || "Aus dem Shop" };
    }
    return null;
  }
  function badgeKnoten(id, groesse) {
    const el = K().el, b = badgeInfo(id);
    if (!b) return null;
    if (b.art === "abzeichen") return el("span", { class: "medaille medaille--" + b.klasse + " medaille--g-" + (groesse || "mittel"), title: b.name, role: "img", "aria-label": b.name }, [el("span", { class: "medaille__zeichen", "aria-hidden": "true", text: b.zeichen })]);
    return medaille(b.icon, b.klasse, groesse, b.name);
  }
  // Alle Badges, die ich gerade auswählen kann.
  function meineBadges() {
    const liste = [];
    E().liste.forEach(function (e) {
      const st = erreicht(e);
      for (let i = st; i >= 1; i--) if (gibtBadge(e, i)) { liste.push("erfolg:" + e.id + ":" + i); break; }
    });
    const ko = Sh() && Sh().konto();
    if (ko) Object.keys(ko.besitz).forEach(function (id) { if (id.indexOf("abzeichen:") === 0) liste.push(id); });
    return liste;
  }

  // ---------- Werte im lokalen Modus ----------
  function lesen(key, leer) {
    try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : leer; } catch (e) { return leer; }
  }
  function lokaleMetriken() {
    const s = K().stand() || {};
    const m = {};
    m.xp = s.xp || 0;
    const st = window.MatheSozial ? window.MatheSozial.streakStand() : { tage: 0, laengste: 0 };
    m.streak = Math.max(st.tage || 0, st.laengste || 0);
    const tage = s.lerntage || {};
    const tagListe = Object.keys(tage);
    m.lerntage = tagListe.length;
    m.tag_xp = tagListe.reduce(function (a, t) { return Math.max(a, tage[t].xp || 0); }, 0);
    m.tag_314 = tagListe.filter(function (t) { return tage[t].xp === 314; }).length;
    m.neujahr = tagListe.filter(function (t) { return t.slice(5) === "01-01"; }).length;
    m.wochenende = tagListe.filter(function (t) {
      const d = new Date(t + "T12:00:00Z");
      if (d.getUTCDay() !== 6) return false;
      d.setUTCDate(d.getUTCDate() + 1);
      return !!tage[d.toISOString().slice(0, 10)];
    }).length;
    m.aufgaben = Object.keys(s.themen || {}).reduce(function (a, t) { return a + (s.themen[t].richtig || 0); }, 0);

    const lp = lesen("mathe-vorabi-lernpfad-v1", { lektionen: {} }).lektionen || {};
    let lektionen = 0, testsPerfekt = 0, versuche = 0, einheiten = 0;
    const testAbschnitte = new Set(), abschnitt = {};
    (window.LERNPFAD || []).forEach(function (a) {
      abschnitt[a.id] = 0;
      a.einheiten.forEach(function (ein) {
        let alle = true;
        ein.lektionen.forEach(function (l) {
          const x = lp[l.id];
          if (!x) { alle = false; return; }
          lektionen++;
          if (l.typ === "test") { testAbschnitte.add(a.id); if (x.gesamt > 0 && x.beste >= x.gesamt) testsPerfekt++; }
        });
        if (alle && ein.lektionen.length) { einheiten++; abschnitt[a.id]++; }
      });
    });
    Object.keys(lp).forEach(function (k) { versuche = Math.max(versuche, lp[k].versuche || 0); });
    m.lektionen = lektionen; m.tests_perfekt = testsPerfekt; m.test_abschnitte = testAbschnitte.size;
    m.einheiten = einheiten; m.lektion_versuche = versuche;
    Object.keys(abschnitt).forEach(function (a) { m["abschnitt_" + a] = abschnitt[a]; });

    const ko = Sh() && Sh().konto();
    if (ko) {
      const karten = new Set(ko.karten.map(function (c) { return c.karte; }));
      m.karten = karten.size;
      m.karten_legendaer = (window.KARTEN || []).filter(function (c) { return c.s === 3 && karten.has(c.id); }).length;
      const besitz = Object.keys(ko.besitz);
      m.kaeufe = besitz.length;
      m.fraktal_stufe = besitz.filter(function (id) { return id.indexOf("fraktal:") === 0; }).reduce(function (a, id) { return Math.max(a, ko.besitz[id].stufe || 0); }, 0);
      m.fraktal_gold = besitz.filter(function (id) { return id.indexOf("fraktal:") === 0 && ko.besitz[id].daten && ko.besitz[id].daten.gold; }).length;
      const aus = ko.ausgeruestet || {};
      m.ausgeruestet = Object.keys(aus).some(function (k) { return k === "badges" ? aus.badges.length > 0 : !!aus[k]; }) ? 1 : 0;
      m.videos = ko.videos ? ko.videos.size : 0;
    }
    const shorts = lesen("mathe-vorabi-shorts-v1", {});
    m.shorts = Object.keys(shorts).filter(function (id) { return shorts[id] && shorts[id].fertig; }).length;
    m.shorts_alle = (window.SHORTS || []).length && (window.SHORTS || []).every(function (x) { return shorts[x.id] && shorts[x.id].fertig; }) ? 1 : 0;
    m.probeabi = window.MatheProbeabi ? window.MatheProbeabi.generalproben() : 0;
    m.profilbild = s.avatarDaten || s.avatarPfad ? 1 : 0;
    return m;
  }

  // ---------- Laden und Prüfen ----------
  // Rechnet nach und schaltet frei. Gibt die neu freigeschalteten zurück.
  function pruefen() {
    if (online() && !(K().nutzer() && K().nutzer().id)) return Promise.resolve([]);
    if (laedt) return laedt;
    letztePruefung = Date.now();
    if (!online()) {
      const ladenShop = Sh() ? Sh().laden().catch(function () { return null; }) : Promise.resolve(null);
      laedt = ladenShop.then(function () {
        laedt = null;
        const l = lesen(LOKAL_KEY, { frei: {} });
        const m = lokaleMetriken();
        const neu = [];
        E().liste.forEach(function (e) {
          for (let i = 1; i <= stufenZahl(e); i++) {
            const key = e.id + ":" + i;
            if (!l.frei[key] && (Number(m[e.metrik]) || 0) >= schwelle(e, i)) {
              l.frei[key] = new Date().toISOString();
              neu.push({ erfolg: e.id, stufe: i, belohnung: belohnung(e, i), badge: gibtBadge(e, i) });
            }
          }
        });
        try { localStorage.setItem(LOKAL_KEY, JSON.stringify(l)); } catch (f) { /* privater Modus */ }
        neu.forEach(function (n) { if (Sh()) Sh().lokalGutschreiben(n.belohnung, "erfolg"); });
        stand = { metriken: m, frei: l.frei };
        return neu;
      });
      return laedt;
    }
    laedt = K().sb.rpc("erfolge_pruefen").then(function (a) {
      laedt = null;
      if (a.error) { if (istOhneSkript(a.error)) ohneSkript = true; throw a.error; }
      const d = a.data || {}, frei = {};
      (d.erfolge || []).forEach(function (r) { frei[r.erfolg + ":" + r.stufe] = r.am; });
      stand = { metriken: d.metriken || {}, frei: frei };
      const neu = d.neu || [];
      if (neu.length && Sh()) Sh().laden(true).catch(function () { /* still */ });
      return neu;
    }, function (f) { laedt = null; throw f; });
    return laedt;
  }

  // Im Hintergrund prüfen und neue Achievements als Meldung zeigen.
  let pruefTimer = null;
  function spaeterPruefen(ms) {
    clearTimeout(pruefTimer);
    pruefTimer = setTimeout(function () {
      pruefen().then(function (neu) {
        neu.forEach(function (n) { warteschlange.push(n); });
        meldungZeigen();
        if (location.hash === "#erfolge" && neu.length) ansichtErfolge();
      }).catch(function () { /* Hinweis erscheint auf der Seite */ });
    }, ms == null ? 1500 : ms);
  }
  ["mv:lektion-fertig", "mv:feed-antwort", "mv:video-fertig"].forEach(function (ev) {
    document.addEventListener(ev, function () { spaeterPruefen(); });
  });
  // Duelle, Käufe, Nachrichten: beim Seitenwechsel höchstens alle 30 Sekunden nachrechnen.
  window.addEventListener("hashchange", function () {
    if (Date.now() - letztePruefung > 30000 && location.hash !== "#erfolge") spaeterPruefen(800);
  });

  // ---------- Meldung "Achievement freigeschaltet" ----------
  let meldungAktiv = false;
  function meldungZeigen() {
    if (meldungAktiv || !warteschlange.length) return;
    const n = warteschlange.shift(), e = erfolg(n.erfolg);
    if (!e) { meldungZeigen(); return; }
    meldungAktiv = true;
    const el = K().el;
    const name = e.name + (e.stufen ? " · " + E().stufen[n.stufe - 1].name : "");
    const knoten = el("a", { class: "erfolg-meldung", href: "#erfolge", role: "status" }, [
      medaille(e.icon, ringKlasse(e, n.stufe), "mittel"),
      el("span", { class: "erfolg-meldung__text" }, [
        el("span", { class: "erfolg-meldung__ueber", text: n.badge ? "Neues Badge" : "Achievement freigeschaltet" }),
        el("span", { class: "erfolg-meldung__name", text: name })
      ]),
      Sh() ? Sh().preis(n.belohnung, "erfolg-meldung__preis") : null
    ]);
    document.body.append(knoten);
    requestAnimationFrame(function () { knoten.classList.add("ist-da"); });
    setTimeout(function () {
      knoten.classList.remove("ist-da");
      setTimeout(function () { knoten.remove(); meldungAktiv = false; meldungZeigen(); }, 300);
    }, 3800);
  }

  // ---------- Ansicht: Achievements ----------
  function zeile(e) {
    const el = K().el;
    const st = erreicht(e), n = stufenZahl(e), fertig = st >= n;
    const verdeckt = e.geheim && !st;
    const naechste = Math.min(st + 1, n);
    const ziel = schwelle(e, naechste), w = wert(e);
    const anteil = fertig ? 1 : Math.max(0, Math.min(1, w / ziel));
    const meta = [];
    if (e.stufen) meta.push(el("span", { class: "erfolg__marke erfolg__marke--" + (st ? E().stufen[st - 1].klasse : "gesperrt"), text: st ? E().stufen[st - 1].name : "Noch keine Stufe" }));
    else if (!verdeckt) meta.push(el("span", { class: "erfolg__marke erfolg__marke--" + e.schwer, text: SCHWER_NAME[e.schwer] }));
    if (!fertig && !verdeckt) {
      meta.push(el("span", { class: "erfolg__lohn" }, ["+", Sh() ? Sh().preis(belohnung(e, naechste)) : String(belohnung(e, naechste))]));
      if (gibtBadge(e, naechste)) meta.push(el("span", { class: "erfolg__badge-hinweis", text: "mit Badge" }));
    }
    if (fertig && e.stufen) meta.push(el("span", { class: "erfolg__lohn", text: "Alle Stufen geschafft" }));

    return el("li", { class: "erfolg" + (st ? " ist-frei" : "") + (fertig ? " ist-fertig" : "") }, [
      verdeckt ? medaille("schloss", "gesperrt", "gross") : medaille(e.icon, ringKlasse(e, st), "gross"),
      el("div", { class: "erfolg__text" }, [
        el("h3", { class: "erfolg__name", text: verdeckt ? "Geheimes Achievement" : e.name }),
        el("p", { class: "erfolg__wie", text: verdeckt ? "Was du dafür tun musst, siehst du erst, wenn du es geschafft hast." : text(e, naechste) }),
        !verdeckt && !(fertig && !e.stufen) && !(!e.stufen && ziel === 1) ? el("div", { class: "erfolg__fortschritt" }, [
          el("span", { class: "balken", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(ziel), "aria-valuenow": String(Math.min(w, ziel)), "aria-label": "Fortschritt" }, [el("span", { class: "balken__fuellung", style: "width:" + Math.round(anteil * 100) + "%" })]),
          el("span", { class: "erfolg__zahl num", text: fertig ? K().zahl(w) : K().zahl(Math.min(w, ziel)) + " / " + K().zahl(ziel) })
        ]) : null,
        e.stufen ? el("ol", { class: "erfolg__stufen", "aria-label": "Stufen" }, E().stufen.map(function (s, i) {
          return el("li", { class: "erfolg__stufe erfolg__stufe--" + s.klasse + (i < st ? " ist-frei" : ""), title: s.name + ": " + K().zahl(e.stufen[i]) }, [el("span", { class: "visually-hidden", text: s.name + (i < st ? " geschafft" : " offen") })]);
        })) : null,
        el("div", { class: "erfolg__meta" }, meta)
      ])
    ]);
  }

  function ansichtErfolge() {
    const k = K(), el = k.el;
    k.navMarkieren("erfolge");
    const huelle = el("div", { class: "erfolge-seite", "aria-live": "polite" }, [el("p", { class: "laden", role: "status", text: "Achievements werden geladen." })]);
    k.seite([el("div", { class: "kopf kopf--schmal" }, [el("a", { class: "zurueck", href: "#profil", text: "Profil" }), el("h1", { text: "Achievements" })]), huelle], "Achievements");

    pruefen().then(function (neu) {
      if (!huelle.isConnected) return;
      neu.forEach(function (n) { warteschlange.push(n); });
      meldungZeigen();
      zeichnen();
    }, function (f) {
      if (!huelle.isConnected) return;
      huelle.replaceChildren(el("div", { class: "hinweis hinweis--fehler", role: "alert" }, [el("p", { text: fehlerText(f) }), el("button", { class: "btn btn--klein", type: "button", text: "Nochmal laden", onclick: ansichtErfolge })]));
    });

    function zeichnen() {
      const liste = E().liste;
      const geschafft = liste.filter(function (e) { return erreicht(e) > 0; }).length;
      const stufenGesamt = liste.reduce(function (a, e) { return a + stufenZahl(e); }, 0);
      const stufenFrei = liste.reduce(function (a, e) { return a + erreicht(e); }, 0);
      const badges = meineBadges().filter(function (b) { return b.indexOf("erfolg:") === 0; }).length;
      const gezeigt = Sh() ? Sh().badges() : [];

      const kopf = el("section", { class: "sheet erfolge-kopf", "aria-label": "Überblick" }, [
        el("dl", { class: "stand erfolge-kopf__zahlen" }, [
          el("div", null, [el("dt", { text: "Geschafft" }), el("dd", { class: "num", text: geschafft + " / " + liste.length })]),
          el("div", null, [el("dt", { text: "Stufen" }), el("dd", { class: "num", text: stufenFrei + " / " + stufenGesamt })]),
          el("div", null, [el("dt", { text: "Badges" }), el("dd", { class: "num", text: String(badges) })])
        ]),
        el("span", { class: "balken balken--gross", "aria-hidden": "true" }, [el("span", { class: "balken__fuellung", style: "width:" + Math.round(stufenFrei / stufenGesamt * 100) + "%" })]),
        el("div", { class: "erfolge-kopf__badges" }, [
          el("div", { class: "badge-plaetze badge-plaetze--klein" }, [0, 1, 2].map(function (i) { return gezeigt[i] ? badgeKnoten(gezeigt[i], "mittel") : el("span", { class: "badge-platz", "aria-hidden": "true" }); })),
          el("button", { class: "btn btn--klein", type: "button", text: "Badges im Profil wählen", onclick: badgesWaehlen })
        ])
      ]);

      const tabs = el("div", { class: "start-tabs erfolge-filter", role: "group", "aria-label": "Filter" }, [["alle", "Alle"], ["offen", "Offen"], ["geschafft", "Geschafft"]].map(function (f) {
        return el("button", { type: "button", "aria-pressed": String(filter === f[0]), text: f[1], onclick: function () { filter = f[0]; zeichnen(); } });
      }));

      const abschnitte = E().kategorien.map(function (kat) {
        const teil = liste.filter(function (e) {
          if (e.kat !== kat.id) return false;
          const st = erreicht(e);
          if (filter === "offen") return st < stufenZahl(e);
          if (filter === "geschafft") return st > 0;
          return true;
        });
        if (!teil.length) return null;
        // Geschaffte nach oben, danach nach Fortschritt.
        teil.sort(function (a, b) {
          const fa = erreicht(a) >= stufenZahl(a) ? 1 : 0, fb = erreicht(b) >= stufenZahl(b) ? 1 : 0;
          if (fa !== fb) return fa - fb;
          return (wert(b) / schwelle(b, Math.min(erreicht(b) + 1, stufenZahl(b)))) - (wert(a) / schwelle(a, Math.min(erreicht(a) + 1, stufenZahl(a))));
        });
        const frei = liste.filter(function (e) { return e.kat === kat.id && erreicht(e) > 0; }).length;
        const gesamt = liste.filter(function (e) { return e.kat === kat.id; }).length;
        return el("section", { class: "erfolge-gruppe", "aria-labelledby": "kat-" + kat.id }, [
          el("div", { class: "erfolge-gruppe__kopf" }, [el("h2", { id: "kat-" + kat.id, text: kat.name }), el("span", { class: "sheet__meta num", text: frei + " / " + gesamt })]),
          el("ul", { class: "erfolge-liste" }, teil.map(zeile))
        ]);
      });
      const leer = abschnitte.every(function (a) { return !a; }) ? el("p", { class: "leer", text: filter === "geschafft" ? "Noch nichts geschafft. Die ersten kommen schnell." : "Alles geschafft." }) : null;
      huelle.replaceChildren.apply(huelle, [kopf, tabs, leer].concat(abschnitte).filter(Boolean));
    }
  }

  // ---------- Badges wählen (Fenster) ----------
  function badgesWaehlen() {
    const el = K().el;
    if (!Sh()) return;
    const bereit = (stand ? Promise.resolve() : pruefen()).then(function () { return Sh().laden(); });
    bereit.then(function () {
      let auswahl = Sh().badges().slice();
      const alle = meineBadges();
      auswahl = auswahl.filter(function (b) { return alle.indexOf(b) >= 0; });
      const meldung = el("p", { class: "feld__hilfe", role: "status", "aria-live": "polite" });
      const plaetze = el("div", { class: "badge-plaetze" });
      const raster = el("ul", { class: "badge-auswahl" });
      function malen() {
        plaetze.replaceChildren.apply(plaetze, [0, 1, 2].map(function (i) {
          const b = auswahl[i];
          return b ? el("button", { type: "button", class: "badge-platz badge-platz--voll", "aria-label": "Platz " + (i + 1) + ": " + badgeInfo(b).name + ", entfernen", onclick: function () { auswahl.splice(i, 1); malen(); } }, [badgeKnoten(b, "gross")])
            : el("span", { class: "badge-platz", text: String(i + 1) });
        }));
        raster.replaceChildren.apply(raster, alle.map(function (b) {
          const info = badgeInfo(b), an = auswahl.indexOf(b) >= 0;
          return el("li", null, [el("button", { type: "button", class: "badge-wahl" + (an ? " ist-an" : ""), "aria-pressed": String(an), onclick: function () {
            if (an) auswahl = auswahl.filter(function (x) { return x !== b; });
            else if (auswahl.length >= 3) { meldung.textContent = "Höchstens drei. Tipp oben auf ein Badge, um es zu entfernen."; meldung.classList.add("ist-fehler"); return; }
            else auswahl.push(b);
            meldung.textContent = ""; meldung.classList.remove("ist-fehler");
            malen();
          } }, [badgeKnoten(b, "mittel"), el("span", { class: "badge-wahl__name", text: info.name }), el("span", { class: "badge-wahl__art", text: info.klasse === "chrom" ? "Admin" : /^truhe-/.test(info.klasse) ? "Truhe" : info.art === "abzeichen" ? "Shop" : "Verdient" })])]);
        }));
      }
      malen();
      const inhalt = alle.length
        ? [el("p", { class: "sheet__meta", text: "Alle im Kurs sehen diese drei neben deinem Namen und in deinem Profil." }), plaetze, raster, meldung]
        : [el("p", { text: "Du hast noch keine Badges. Schwere Achievements und hohe Stufen geben welche, Abzeichen gibt es auch im Shop." }), meldung];
      const speichern = el("button", { class: "btn btn--primary", type: "button", text: "Speichern" });
      const ab = el("button", { class: "btn btn--quiet", type: "button", text: alle.length ? "Abbrechen" : "Schließen", onclick: function () { dlg.close(); } });
      const dlg = Sh().fenster("Deine drei Badges", inhalt, alle.length ? [speichern, ab] : [ab], "dialog--badges");
      speichern.addEventListener("click", function () {
        speichern.disabled = true;
        Sh().badgesSetzen(auswahl).then(function () { dlg.close(); K().route(); }, function (f) {
          speichern.disabled = false; meldung.classList.add("ist-fehler"); meldung.textContent = fehlerText(f);
        });
      });
    }, function (f) { console.warn(f); });
  }

  // ---------- Profil: Badge-Sektion (eigenes und fremdes) ----------
  function profilSektion(personId, p, ich) {
    const el = K().el;
    const sek = el("section", { class: "sheet profil-badges", "aria-labelledby": "badges-titel" }, [el("p", { class: "laden", text: "Wird geladen." })]);
    function zeichnen(badges, anzahl) {
      sek.replaceChildren(
        el("div", { class: "sheet__kopf" }, [
          el("h2", { id: "badges-titel", text: "Badges" }),
          el("a", { class: "sheet__meta", href: ich ? "#erfolge" : null, text: anzahl == null ? "" : anzahl + " von " + E().liste.length + " Achievements" })
        ]),
        el("div", { class: "badge-plaetze" }, [0, 1, 2].map(function (i) {
          const b = badges[i] && badgeInfo(badges[i]);
          return b ? el("figure", { class: "badge-gezeigt" }, [badgeKnoten(badges[i], "gross"), el("figcaption", { text: b.name })])
            : el("span", { class: "badge-platz", "aria-hidden": "true" });
        })),
        ich ? el("div", { class: "aktionen" }, [
          el("button", { class: "btn btn--primary btn--klein", type: "button", text: "Badges wählen", onclick: badgesWaehlen }),
          el("a", { class: "btn btn--klein", href: "#erfolge", text: "Alle Achievements" })
        ]) : null
      );
    }
    if (ich) {
      Promise.all([pruefen().catch(function () { return []; }), Sh() ? Sh().laden().catch(function () { return null; }) : null]).then(function () {
        const anzahl = stand ? E().liste.filter(function (e) { return erreicht(e) > 0; }).length : null;
        zeichnen(Sh() ? Sh().badges() : [], anzahl);
      });
    } else {
      const badges = Sh() ? Sh().badges((p && p.ausgeruestet) || {}) : [];
      zeichnen(badges, null);
      if (online()) {
        K().sb.from("erfolge").select("erfolg").eq("user_id", personId).then(function (a) {
          if (a.error || !sek.isConnected) return;
          zeichnen(badges, new Set((a.data || []).map(function (r) { return r.erfolg; })).size);
        });
      }
    }
    return sek;
  }

  // ---------- Router und Anmeldung ----------
  function route(h) {
    if (h === "erfolge") { ansichtErfolge(); return true; }
    return false;
  }
  let angemeldetFuer = null;
  function angemeldet() {
    const id = online() ? (K().nutzer() && K().nutzer().id) : "lokal";
    if (!id || angemeldetFuer === id) return;
    angemeldetFuer = id;
    spaeterPruefen(2500);
  }
  function abgemeldet() {
    stand = null; laedt = null; angemeldetFuer = null; warteschlange.length = 0;
  }

  window.MatheErfolge = {
    route: route, angemeldet: angemeldet, abgemeldet: abgemeldet, pruefen: pruefen,
    badgeKnoten: badgeKnoten, badgeInfo: badgeInfo, profilSektion: profilSektion, badgesWaehlen: badgesWaehlen,
    zusammenfassung: function () {
      if (!stand) return null;
      return { geschafft: E().liste.filter(function (e) { return erreicht(e) > 0; }).length, gesamt: E().liste.length };
    }
  };
})();
