// Gedankenstriche: Konto, Shop (#shop), Fraktale (#fraktal-<id>), Sammelkarten (#sammlung), Tausch (#tausch).
// Datenbank: supabase/08-gedankenstriche.sql. Daten: js/shop-daten.js, js/karten-daten.js. Zeichnen: js/fraktale.js.
// Braucht window.MatheKern (js/app.js). Ohne Supabase läuft alles mit einem Konto im Browser.
(function () {
  "use strict";

  const K = function () { return window.MatheKern; };
  const D = function () { return window.SHOP_DATEN; };
  const LOKAL_KEY = "mathe-vorabi-konto-v1";
  const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

  let konto = null;          // { gs, schutz, ausgeruestet, besitz: {id: {stufe, daten}}, karten: [...], buchungen, videos: Set, tauschOffen }
  let laedt = null;
  let ladeFehler = null;
  let ohneSkript = false;    // 08-gedankenstriche.sql noch nicht ausgeführt
  let gezeigt = new Set();   // neue Karten, die schon im Fenster angezeigt wurden

  // ---------- Kleinkram ----------
  function artikel(id) { return D().artikel.find(function (a) { return a.id === id; }) || null; }
  function karte(id) { return (window.KARTEN || []).find(function (k) { return k.id === id; }) || null; }
  function teil(id) { return id.split(":")[1]; }
  function zahl(n) { return K().zahl(n); }
  function online() { return K().online; }

  function istOhneSkript(f) {
    return /konto_laden|kaufen|ausruesten|karten_|tausch_|video_|gs_schenken|fraktal_einstellen|schema cache|Could not find the function|does not exist/i.test((f && f.message) || "");
  }
  function fehlerText(f) {
    if (ohneSkript || istOhneSkript(f)) return "Die Datenbank ist noch nicht auf dem neuesten Stand. Tristan muss supabase/08-gedankenstriche.sql in Supabase ausführen.";
    const m = (f && f.message) || "";
    if (/Nicht genug Gedankenstriche/.test(m)) return "Dafür reichen deine Gedankenstriche nicht.";
    if (/^[A-ZÄÖÜ][^()]{3,120}$/.test(m) && !/fetch|network/i.test(m)) return m.replace(/\.?$/, ".");
    return K().fehlerText(f);
  }

  // Gedankenstrich-Symbol: die Banknote (bilder/symbole/). Große Stellen bekommen die scharfe Fassung.
  function strich(klasse) {
    const k = klasse || "gs-symbol";
    const gross = /gross|(^|\s)symbol(\s|$)/.test(k);
    const img = document.createElement("img");
    img.src = "bilder/symbole/gedankenstrich" + (gross ? "-gross" : "") + ".webp";
    img.alt = "";
    img.width = gross ? 640 : 160; img.height = gross ? 320 : 80;
    img.setAttribute("aria-hidden", "true");
    img.className = k + " gs-note";
    return img;
  }
  function preis(n, klasse) {
    return K().el("span", { class: "gs-preis " + (klasse || "") }, [strich(), K().el("span", { class: "num", text: zahl(n) }), K().el("span", { class: "visually-hidden", text: " Gedankenstriche" })]);
  }

  // ---------- Lokales Konto (ohne Supabase) ----------
  function lokalLesen() {
    let k;
    try { k = JSON.parse(localStorage.getItem(LOKAL_KEY) || "null"); } catch (e) { k = null; }
    return k || { gs: 300, schutz: 0, ausgeruestet: {}, besitz: {}, karten: [], buchungen: [{ betrag: 300, grund: "start", am: new Date().toISOString() }], videos: [], naechsteId: 1 };
  }
  function lokalSchreiben(k) { try { localStorage.setItem(LOKAL_KEY, JSON.stringify(k)); } catch (e) { /* privater Modus */ } }
  function lokalKonto() {
    const k = lokalLesen();
    return { gs: k.gs, schutz: k.schutz, ausgeruestet: k.ausgeruestet, besitz: k.besitz, karten: k.karten, buchungen: k.buchungen, videos: new Set(k.videos), tauschOffen: 0 };
  }
  function lokalAendern(fn) {
    const k = lokalLesen();
    const ergebnis = fn(k);
    lokalSchreiben(k);
    konto = lokalKonto();
    return ergebnis;
  }
  function lokalBuchen(k, betrag, grund) {
    if (betrag < 0 && k.gs + betrag < 0) throw { message: "Nicht genug Gedankenstriche" };
    k.gs += betrag;
    k.buchungen.unshift({ betrag: betrag, grund: grund, am: new Date().toISOString() });
    k.buchungen = k.buchungen.slice(0, 15);
  }
  function ziehenLokal(k, gewichte, quelle) {
    const summe = gewichte.reduce(function (a, b) { return a + b; }, 0);
    let w = Math.random() * summe, stufe = 0;
    while (stufe < 3 && w >= gewichte[stufe]) { w -= gewichte[stufe]; stufe++; }
    const pool = window.KARTEN.filter(function (c) { return c.s === stufe; });
    const c = pool[Math.floor(Math.random() * pool.length)];
    k.karten.unshift({ id: k.naechsteId++, karte: c.id, neu: true, quelle: quelle });
    return c.id;
  }

  // ---------- Laden ----------
  function laden(neu) {
    if (!online()) { konto = lokalKonto(); nachLaden(); return Promise.resolve(konto); }
    if (!K().nutzer() || !K().nutzer().id) return Promise.resolve(null);
    if (konto && !neu) return Promise.resolve(konto);
    if (laedt) return laedt;
    laedt = K().sb.rpc("konto_laden").then(function (a) {
      laedt = null;
      if (a.error) { if (istOhneSkript(a.error)) ohneSkript = true; ladeFehler = a.error; throw a.error; }
      ladeFehler = null;
      const d = a.data, besitz = {};
      (d.besitz || []).forEach(function (b) { besitz[b.artikel] = { stufe: b.stufe, daten: b.daten || {} }; });
      konto = {
        gs: d.gedankenstriche, schutz: d.streak_schutz, ausgeruestet: d.ausgeruestet || {}, besitz: besitz,
        karten: d.karten || [], buchungen: d.buchungen || [], videos: new Set(d.videos || []), tauschOffen: d.tausch_offen || 0
      };
      nachLaden();
      return konto;
    }, function (f) { laedt = null; ladeFehler = f; throw f; });
    return laedt;
  }

  function nachLaden() {
    kopfAktualisieren();
    designAnwenden();
    const s = K().stand();
    if (s && konto) s.streakSchutz = konto.schutz;
  }

  function kopfAktualisieren() {
    const z = document.getElementById("gs-anzahl");
    if (z) z.textContent = konto ? zahl(konto.gs) : "0";
    const b = document.getElementById("tausch-badge");
    if (b) { b.hidden = !(konto && konto.tauschOffen); b.textContent = konto ? String(konto.tauschOffen) : ""; }
  }

  function designAnwenden() {
    const d = konto && konto.ausgeruestet && konto.ausgeruestet.design;
    if (d) document.documentElement.dataset.design = teil(d);
    else delete document.documentElement.dataset.design;
    const f = konto && konto.ausgeruestet && konto.ausgeruestet.appfarbe;
    if (f) document.documentElement.dataset.appfarbe = teil(f);
    else delete document.documentElement.dataset.appfarbe;
  }

  // ---------- Aktionen ----------
  function rpc(name, args) {
    return K().sb.rpc(name, args).then(function (a) {
      if (a.error) { if (istOhneSkript(a.error)) ohneSkript = true; throw a.error; }
      return a.data;
    });
  }

  // Liefert { karten: [ids] } bei Kartenpaketen.
  function kaufen(id, upgrade) {
    const a = artikel(id);
    if (!online()) {
      return Promise.resolve(lokalAendern(function (k) {
        const ergebnis = { karten: [] };
        if (upgrade) {
          const b = k.besitz[id];
          if (!b) throw { message: "Kauf zuerst das Fraktal" };
          if (upgrade === "tiefe") {
            if (b.stufe >= 5) throw { message: "Schon auf höchster Stufe" };
            lokalBuchen(k, -upgradePreis(a, "tiefe", b.stufe), "upgrade");
            b.stufe++;
          } else {
            if (b.daten[upgrade]) throw { message: "Schon gekauft" };
            lokalBuchen(k, -upgradePreis(a, upgrade, 0), "upgrade");
            b.daten[upgrade] = true;
          }
          return ergebnis;
        }
        if (a.art === "verbrauch") {
          if (id === "extra:streak-schutz" && k.schutz >= 2) throw { message: "Du hast schon 2 Streak-Schutz" };
          lokalBuchen(k, -a.preis, "kauf");
          if (id === "extra:streak-schutz") k.schutz++;
          if (id === "extra:kartenpaket") for (let i = 0; i < 3; i++) ergebnis.karten.push(ziehenLokal(k, [70, 22, 7, 1], "paket"));
          return ergebnis;
        }
        if (k.besitz[id]) throw { message: "Schon gekauft" };
        lokalBuchen(k, -a.preis, "kauf");
        k.besitz[id] = { stufe: 1, daten: {} };
        return ergebnis;
      })).then(function (e) { kopfAktualisieren(); return e; });
    }
    return rpc("kaufen", { p_artikel: id, p_upgrade: upgrade || null }).then(function (d) {
      return laden(true).then(function () { return { karten: (d && d.karten) || [] }; });
    });
  }

  function upgradePreis(a, upgrade, stufe) {
    const d = D();
    const fuenf = function (x) { return Math.max(5, Math.round(x / 5) * 5); };
    if (upgrade === "tiefe") return fuenf(a.preis * d.tiefeAnteil[stufe - 1]);
    if (upgrade === "form") return fuenf(a.preis * d.formAnteil);
    if (upgrade === "animation") return d.animationPreis;
    if (upgrade === "gold") return d.goldPreis;
    return 0;
  }

  function einstellen(id, werte) {
    if (!online()) {
      return Promise.resolve(lokalAendern(function (k) {
        const b = k.besitz[id];
        if (werte.wert != null) b.daten.wert = werte.wert;
        if (werte.palette != null) b.daten.palette = werte.palette;
        if (werte.an != null) b.daten.an = werte.an;
      }));
    }
    return rpc("fraktal_einstellen", { p_artikel: id, p_form: werte.wert == null ? null : werte.wert, p_palette: werte.palette || null, p_animation: werte.an == null ? null : werte.an })
      .then(function () { return laden(true); });
  }

  function ausruesten(platz, id) {
    if (!online()) {
      return Promise.resolve(lokalAendern(function (k) { if (id) k.ausgeruestet[platz] = id; else delete k.ausgeruestet[platz]; })).then(nachLaden);
    }
    return rpc("ausruesten", { p_platz: platz, p_artikel: id || null }).then(function (neu) {
      konto.ausgeruestet = neu || {};
      const s = K().stand(); if (s) s.ausgeruestet = konto.ausgeruestet;
      nachLaden();
    });
  }

  // Badge-Plätze im Profil: höchstens drei, verdiente ("erfolg:<id>:<stufe>") und gekaufte ("abzeichen:<id>").
  function badges(aus) {
    const a = aus || (konto && konto.ausgeruestet) || {};
    if (Array.isArray(a.badges)) return a.badges.slice(0, 3);
    return a.abzeichen ? [a.abzeichen] : [];
  }
  function badgesSetzen(ids) {
    ids = ids.slice(0, 3);
    if (!online()) {
      return Promise.resolve(lokalAendern(function (k) { delete k.ausgeruestet.abzeichen; k.ausgeruestet.badges = ids; })).then(nachLaden);
    }
    return rpc("badges_setzen", { p_ids: ids }).then(function (neu) {
      konto.ausgeruestet = neu || {};
      const s = K().stand(); if (s) s.ausgeruestet = konto.ausgeruestet;
      nachLaden();
    });
  }
  // Nur im lokalen Modus: Belohnung für Achievements gutschreiben (online macht das die Datenbank).
  function lokalGutschreiben(betrag, grund) {
    if (online() || !(betrag > 0)) return;
    lokalAendern(function (k) { lokalBuchen(k, betrag, grund); });
    kopfAktualisieren();
  }

  // Truhen im lokalen Modus (js/truhen.js): Kauf abbuchen und Inhalt gutschreiben.
  function lokalTruhe(kosten, inhalt) {
    if (online()) return;
    lokalAendern(function (k) {
      if (kosten) lokalBuchen(k, -kosten, "truhe-kauf");
      let gs = 0;
      (inhalt || []).forEach(function (x) {
        if (x.art === "gs") gs += x.menge;
        else if (x.art === "karte") k.karten.unshift({ id: k.naechsteId++, karte: x.id, neu: false, quelle: "truhe" });
        else if (x.art === "schutz") k.schutz = Math.min(2, k.schutz + x.menge);
        else if (x.art === "badge") k.besitz[x.id] = { stufe: 1, daten: {} };
      });
      if (gs) lokalBuchen(k, gs, "truhe");
    });
    kopfAktualisieren();
  }

  function verkaufen(ids) {
    if (!online()) {
      return Promise.resolve(lokalAendern(function (k) {
        let summe = 0;
        k.karten = k.karten.filter(function (c) {
          if (ids.indexOf(c.id) < 0) return true;
          summe += D().kartenWert[karte(c.karte).s];
          return false;
        });
        lokalBuchen(k, summe, "karten-verkauf");
      })).then(kopfAktualisieren);
    }
    return rpc("karten_verkaufen", { p_ids: ids }).then(function () { return laden(true); });
  }

  function kartenGesehen() {
    if (!konto) return Promise.resolve();
    konto.karten.forEach(function (c) { c.neu = false; });
    if (!online()) { lokalAendern(function (k) { k.karten.forEach(function (c) { c.neu = false; }); }); return Promise.resolve(); }
    return rpc("karten_gesehen", {}).catch(function () { /* nicht schlimm */ });
  }

  // ---------- Fraktal-Bild ----------
  function fraktalBild(id, eintrag, px, vorschau) {
    const c = K().el("canvas", { class: "fraktal-bild", width: String(px), height: String(px), style: "width:" + px + "px;height:" + px + "px", role: "img", "aria-label": (artikel(id) || { name: "Fraktal" }).name });
    const d = (eintrag && eintrag.daten) || {};
    const opt = vorschau ? { tiefe: 3 } : {
      tiefe: eintrag ? eintrag.stufe : 1,
      wert: d.form && d.wert != null ? d.wert : null,
      palette: d.palette || "karton",
      an: !!(d.animation && d.an)
    };
    if (window.Fraktale) window.Fraktale.zeichnen(c, teil(id), opt);
    return c;
  }

  // ---------- Deko für Namen anderer (Rangliste, Profile) ----------
  // p: Profilzeile mit ausgeruestet. Liefert { farbe, badges, titel, rahmen } (Klassen und Texte).
  function deko(p) {
    const a = (p && (p.ausgeruestet || p.ausgeruestetDaten)) || {};
    const ti = a.titel ? artikel(a.titel) : null;
    return {
      farbe: a.farbe ? "name--" + teil(a.farbe) : "",
      badges: badges(a),
      titel: ti ? ti.name : "",
      rahmen: a.rahmen ? "rahmen--" + teil(a.rahmen) : ""
    };
  }
  // Name mit Farbe, Abzeichen und Titel als Knoten.
  function nameKnoten(p, text) {
    const el = K().el, d = deko(p);
    return el("span", { class: "deko-name" }, [
      el("span", { class: "deko-name__name " + d.farbe, text: text }),
      d.badges.length && window.MatheErfolge ? el("span", { class: "deko-name__badges" }, d.badges.map(function (b) { return window.MatheErfolge.badgeKnoten(b, "klein"); })) : null,
      d.titel ? el("span", { class: "deko-name__titel", text: d.titel }) : null
    ]);
  }
  function rahmen(p, knoten) {
    const d = deko(p);
    return d.rahmen ? K().el("span", { class: "rahmen " + d.rahmen }, [knoten]) : knoten;
  }

  // ---------- Sammelkarte ----------
  function kartenKnoten(id, o) {
    const el = K().el, c = karte(id);
    o = o || {};
    if (!c) return el("div", { class: "sk sk--fehlt" });
    const sel = D().seltenheiten[c.s];
    const mitte = el("div", { class: "sk__mitte" });
    if (c.art === "kopf") {
      const initialen = c.name.split(" ").filter(function (w) { return /^[A-ZÄÖÜ]/.test(w); }).map(function (w) { return w[0]; }).slice(-2).join("");
      mitte.append(el("span", { class: "sk__kopf", "aria-hidden": "true", text: initialen }));
      if (c.zeichen) { const f = el("span", { class: "sk__zeichen" }); tex(c.zeichen, f); mitte.append(f); }
    } else {
      const f = el("span", { class: "sk__formel" }); tex(c.formel, f, true); mitte.append(f);
    }
    return el(o.knopf ? "button" : "div", { class: "sk sk--" + sel.klasse + (o.klein ? " sk--klein" : "") + (o.neu ? " ist-neu" : ""), type: o.knopf ? "button" : null, onclick: o.onclick || null, "aria-label": o.knopf ? c.name + ", " + sel.name + (o.anzahl > 1 ? ", " + o.anzahl + " Stück" : "") : null }, [
      el("span", { class: "sk__kopfzeile" }, [el("span", { class: "sk__seltenheit", text: sel.name }), o.anzahl > 1 ? el("span", { class: "sk__anzahl num", text: "×" + o.anzahl }) : null]),
      mitte,
      el("span", { class: "sk__name", text: c.name }),
      c.jahre ? el("span", { class: "sk__jahre", text: c.jahre }) : null,
      o.klein ? null : el("span", { class: "sk__text", text: c.text })
    ]);
  }
  function tex(t, ziel, gross) {
    if (window.katex) { try { window.katex.render(t, ziel, { throwOnError: false, displayMode: false }); return; } catch (e) { /* unten */ } }
    ziel.textContent = t;
    if (gross) ziel.classList.add("ist-roh");
  }

  // ---------- Fenster ----------
  function fenster(titel, inhalt, knoepfe, klasse) {
    const el = K().el;
    const dlg = el("dialog", { class: "dialog " + (klasse || ""), "aria-labelledby": "fenster-titel" }, [
      el("div", { class: "dialog__form" }, [el("h2", { id: "fenster-titel", text: titel })].concat(inhalt).concat([el("div", { class: "aktionen" }, knoepfe)]))
    ]);
    dlg.addEventListener("close", function () { dlg.remove(); });
    document.body.append(dlg);
    dlg.showModal();
    return dlg;
  }
  function bestaetigen(titel, text, jaText) {
    return new Promise(function (ok) {
      const el = K().el;
      let antwort = false;
      const ja = el("button", { class: "btn btn--primary", type: "button", text: jaText, onclick: function () { antwort = true; dlg.close(); } });
      const nein = el("button", { class: "btn btn--quiet", type: "button", text: "Abbrechen", onclick: function () { dlg.close(); } });
      const dlg = fenster(titel, [el("p", { text: text })], [ja, nein]);
      dlg.addEventListener("close", function () { ok(antwort); });
      ja.focus();
    });
  }
  function kartenFenster(titel, ids) {
    const el = K().el;
    const weiter = el("button", { class: "btn btn--primary", type: "button", text: "Weiter", onclick: function () { dlg.close(); } });
    const zur = el("a", { class: "btn btn--quiet", href: "#sammlung", text: "Zur Sammlung", onclick: function () { dlg.close(); } });
    const dlg = fenster(titel, [el("div", { class: "sk-reihe" }, ids.map(function (id) { return kartenKnoten(id); }))], [weiter, zur], "dialog--karten");
    dlg.addEventListener("close", kartenGesehen);
    weiter.focus();
  }

  // Nach Lektion, Feed-Antwort oder Duell: neue Karten zeigen.
  let pruefTimer = null;
  function nachAktion() {
    clearTimeout(pruefTimer);
    pruefTimer = setTimeout(function () {
      if (online() && !(K().nutzer() && K().nutzer().id)) return;
      laden(true).then(function (k) {
        if (!k) return;
        const neu = k.karten.filter(function (c) { return c.neu && !gezeigt.has(c.id); });
        if (!neu.length || document.querySelector("dialog[open]")) return;
        neu.forEach(function (c) { gezeigt.add(c.id); });
        const quellen = { fund: "Seltener Fund", tagesziel: "Tagesziel geschafft", meilenstein: "XP-Meilenstein", tausch: "Tausch angenommen", paket: "Kartenpaket" };
        kartenFenster(neu.length === 1 ? (quellen[neu[0].quelle] || "Neue Karte") : neu.length + " neue Karten", neu.map(function (c) { return c.karte; }));
      }).catch(function () { /* still */ });
    }, 1200);
  }
  document.addEventListener("mv:lektion-fertig", nachAktion);
  document.addEventListener("mv:feed-antwort", nachAktion);
  document.addEventListener("mv:video-fertig", nachAktion);

  // ---------- Gemeinsame Bausteine der Seiten ----------
  function kopf(titel, zurueck) {
    const el = K().el;
    return el("div", { class: "shop-kopf" }, [
      el("div", null, [zurueck ? el("a", { class: "zurueck", href: zurueck[0], text: zurueck[1] }) : null, el("h1", { text: titel })]),
      el("a", { class: "gs-konto", href: "#shop", "aria-label": "Dein Guthaben" }, [strich("gs-symbol gs-symbol--gross"), el("span", { class: "num", text: konto ? zahl(konto.gs) : "–" }), el("span", { class: "gs-konto__wort", text: "Gedankenstriche" })])
    ]);
  }
  function tabs(aktiv) {
    const el = K().el;
    const eintraege = [["#shop", "Shop", "shop"], ["#sammlung", "Sammelkarten", "sammlung"]];
    if (online()) eintraege.push(["#tausch", "Tauschen", "tausch"]);
    return el("nav", { class: "start-tabs shop-tabs", "aria-label": "Gedankenstriche" }, eintraege.map(function (e) {
      return el("a", { href: e[0], "aria-current": aktiv === e[2] ? "page" : null }, [e[1], e[2] === "tausch" && konto && konto.tauschOffen ? el("span", { class: "badge badge--inline", text: String(konto.tauschOffen) }) : null]);
    }));
  }
  function ladeSeite(titel, nav, zeichnen) {
    const k = K(), el = k.el;
    k.navMarkieren(nav);
    const huelle = el("div", { class: "shop-seite", "aria-live": "polite" }, [el("p", { class: "laden", role: "status", text: "Wird geladen." })]);
    k.seite([huelle], titel);
    laden().then(function () {
      if (!huelle.isConnected) return;
      zeichnen(huelle);
    }, function (f) {
      if (!huelle.isConnected) return;
      huelle.replaceChildren(el("div", { class: "hinweis hinweis--fehler", role: "alert" }, [el("p", { text: fehlerText(f) }), el("button", { class: "btn btn--klein", type: "button", text: "Nochmal laden", onclick: function () { laedt = null; k.route(); } })]));
    });
  }
  function meldungZeigen(ziel, text, fehler) {
    ziel.textContent = text;
    ziel.classList.toggle("ist-fehler", !!fehler);
  }

  // ---------- Ansicht: Shop ----------
  function ansichtShop(kat) {
    ladeSeite("Shop", "shop", function (huelle) {
      const el = K().el;
      const aktiv = D().kategorien.find(function (c) { return c.id === kat; }) ? kat : "fraktale";
      const meldung = el("p", { class: "feld__hilfe", role: "status", "aria-live": "polite" });
      const katNav = el("nav", { class: "shop-kat", "aria-label": "Kategorien" }, D().kategorien.map(function (c) {
        return el("a", { href: "#shop-" + c.id, class: "shop-kat__link", "aria-current": c.id === aktiv ? "page" : null }, [el("span", { class: "shop-kat__name", text: c.name }), el("span", { class: "shop-kat__unter", text: c.unter })]);
      }));
      const liste = D().artikel.filter(function (a) { return a.kat === aktiv && !a.versteckt; });
      const raster = aktiv === "truhen" && window.MatheTruhen ? window.MatheTruhen.shopBlock() : el("ul", { class: "shop-raster" + (aktiv === "fraktale" ? " shop-raster--fraktale" : "") }, liste.map(function (a) { return el("li", null, [artikelKarte(a, meldung)]); }));
      huelle.replaceChildren.apply(huelle, [kopf("Shop"), tabs("shop"), katNav, meldung, raster, aktiv === "extras" ? verdienenBlock() : null].filter(Boolean));
    });
  }

  function besitzt(id) { return !!(konto && konto.besitz[id]); }
  function ausgeruestetIn(a) {
    if (!konto) return false;
    if (a.art === "abzeichen") return badges().indexOf(a.id) >= 0;
    return konto.ausgeruestet[a.art] === a.id;
  }

  function vorschauFuer(a) {
    const el = K().el, s = K().stand();
    if (a.art === "fraktal") return fraktalBild(a.id, konto.besitz[a.id], 132, !besitzt(a.id));
    if (a.art === "palette") {
      const p = D().paletten[teil(a.id)];
      return el("span", { class: "palette-vorschau", style: "background:" + p.bg }, p.farben.map(function (f) { return el("span", { style: "background:" + f }); }));
    }
    if (a.art === "titel") return el("span", { class: "titel-vorschau" }, [el("span", { class: "deko-name__titel", text: a.name })]);
    if (a.art === "farbe") return el("span", { class: "farbe-vorschau name--" + teil(a.id), text: (s && s.name) || "Dein Name" });
    if (a.art === "abzeichen") return el("span", { class: "abzeichen-vorschau", "aria-hidden": "true", text: a.zeichen });
    if (a.art === "rahmen") {
      const av = window.MatheSozial ? window.MatheSozial.avatar({ name: (s && s.name) || "Du", avatarPfad: s && s.avatarPfad, avatarDaten: s && s.avatarDaten }, 72) : el("span");
      return el("span", { class: "rahmen rahmen--" + teil(a.id) }, [av]);
    }
    if (a.art === "design") return el("span", { class: "design-vorschau design-vorschau--" + teil(a.id), "aria-hidden": "true" }, [el("span"), el("span"), el("span")]);
    if (a.art === "appfarbe") {
      const f = (D().appfarben || {})[teil(a.id)] || { p: "#fff", a: "#ccc", s: [] };
      return el("span", { class: "appfarbe-vorschau", style: "--v-p:" + f.p, "aria-hidden": "true" }, [el("span", { style: "background:" + f.a })].concat(f.s.map(function (c) { return el("span", { style: "background:" + c }); })));
    }
    const symbole = { "extra:streak-schutz": "M12 2.5 20 5.5v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6Z", "extra:leben": "M12 20.6s-8.4-4.9-8.4-11a4.7 4.7 0 0 1 8.4-2.9 4.7 4.7 0 0 1 8.4 2.9c0 6.1-8.4 11-8.4 11Z", "extra:kartenpaket": "M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm5 5-1.3 2.7-3 .4 2.2 2-.6 3L12 14.7l2.7 1.4-.6-3 2.2-2-3-.4Z" };
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("class", "extra-vorschau extra-vorschau--" + teil(a.id)); svg.setAttribute("aria-hidden", "true");
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", symbole[a.id] || ""); svg.append(p);
    return svg;
  }

  function artikelKarte(a, meldung) {
    const el = K().el;
    const hat = besitzt(a.id), an = ausgeruestetIn(a);
    const knoepfe = [];
    if (a.art === "fraktal") {
      knoepfe.push(el("a", { class: "btn btn--klein" + (hat ? "" : " btn--primary"), href: "#fraktal-" + teil(a.id) }, hat ? ["Ansehen"] : ["Ansehen · ", preis(a.preis)]));
    } else if (a.art === "verbrauch") {
      const extra = a.id === "extra:streak-schutz" && konto ? el("span", { class: "shop-karte__vorrat", text: konto.schutz + " von 2 auf Vorrat" }) : null;
      if (extra) knoepfe.push(extra);
      knoepfe.push(kaufKnopf(a, meldung));
    } else if (!hat) {
      knoepfe.push(kaufKnopf(a, meldung));
    } else if (a.art === "palette") {
      knoepfe.push(el("span", { class: "shop-karte__status", text: "Gekauft. Einstellen beim Fraktal" }));
    } else if (a.art === "abzeichen") {
      knoepfe.push(el("button", { class: "btn btn--klein" + (an ? " btn--quiet" : " btn--primary"), type: "button", text: an ? "Ablegen" : "Ins Profil", onclick: function () {
        const jetzt = badges();
        if (!an && jetzt.length >= 3) { meldungZeigen(meldung, "Alle drei Badge-Plätze sind belegt. Leg im Profil zuerst eins ab.", true); return; }
        badgesSetzen(an ? jetzt.filter(function (b) { return b !== a.id; }) : jetzt.concat([a.id])).then(function () { K().route(); }, function (f) { meldungZeigen(meldung, fehlerText(f), true); });
      } }));
    } else {
      knoepfe.push(el("button", { class: "btn btn--klein" + (an ? " btn--quiet" : " btn--primary"), type: "button", text: an ? "Ablegen" : "Ausrüsten", onclick: function () {
        ausruesten(a.art, an ? null : a.id).then(function () { K().route(); }, function (f) { meldungZeigen(meldung, fehlerText(f), true); });
      } }));
    }
    const inhalt = [
      el(a.art === "fraktal" ? "a" : "span", { class: "shop-karte__bild", href: a.art === "fraktal" ? "#fraktal-" + teil(a.id) : null, tabindex: a.art === "fraktal" ? "-1" : null, "aria-hidden": a.art === "fraktal" ? "true" : null }, [vorschauFuer(a)]),
      el("div", { class: "shop-karte__text" }, [
        el("h3", { class: "shop-karte__name", text: a.name }),
        a.text ? el("p", { class: "shop-karte__info", text: a.text }) : null,
        hat && a.art !== "verbrauch" ? el("p", { class: "shop-karte__status", text: an ? "Ausgerüstet" : a.art === "fraktal" ? "Stufe " + konto.besitz[a.id].stufe + " von 5" : "Gekauft" }) : null
      ]),
      el("div", { class: "shop-karte__knoepfe" }, knoepfe)
    ];
    return el("article", { class: "shop-karte" + (an ? " ist-aktiv" : "") + (hat ? " ist-besessen" : "") }, inhalt);
  }

  function kaufKnopf(a, meldung, upgrade, betrag, beschriftung) {
    const el = K().el;
    const kosten = betrag != null ? betrag : a.preis;
    const reicht = konto && konto.gs >= kosten;
    const b = el("button", { class: "btn btn--klein btn--primary", type: "button", "aria-disabled": reicht ? null : "true" }, [beschriftung || "Kaufen", " · ", preis(kosten)]);
    b.addEventListener("click", function () {
      if (!reicht) { meldungZeigen(meldung, "Dafür reichen deine Gedankenstriche nicht. Dir fehlen " + zahl(kosten - (konto ? konto.gs : 0)) + ".", true); return; }
      bestaetigen((beschriftung || a.name) + " kaufen?", (upgrade ? a.name + ": " + beschriftung : a.name) + " für " + zahl(kosten) + " Gedankenstriche.", "Kaufen").then(function (ja) {
        if (!ja) return;
        b.disabled = true; b.setAttribute("aria-busy", "true");
        kaufen(a.id, upgrade).then(function (e) {
          if (a.id === "extra:leben" && window.Lernpfad && window.Lernpfad.lebenAuffuellen) window.Lernpfad.lebenAuffuellen();
          if (e.karten && e.karten.length) {
            e.karten.forEach(function () { /* gezeigt über Fenster */ });
            konto.karten.forEach(function (c) { if (c.neu) gezeigt.add(c.id); });
            kartenFenster("Dein Kartenpaket", e.karten);
          }
          K().route();
        }, function (f) { b.disabled = false; b.removeAttribute("aria-busy"); meldungZeigen(meldung, fehlerText(f), true); });
      });
    });
    return b;
  }

  function verdienenBlock() {
    const el = K().el;
    const zeilen = [
      ["Tagesziel: 300 XP an einem Tag", "5 + 1 Karte"],
      ["Alle 2.500 XP", "10 + 1 Karte"],
      ["Kurs-Boss besiegt", "30"],
      ["Wochenrangliste (ab 100 Wochen-XP)", "10 + 2 pro Platz"],
      ["Liga-Aufstieg", "15"],
      ["Duell gewonnen (bis 3 pro Tag)", "5"],
      ["Streak 3 / 7 / 14 / 30 Tage", "10 / 20 / 30 / 50"],
      ["Karte verkaufen", "2 bis 80"]
    ];
    const verlauf = konto && konto.buchungen.length ? el("ol", { class: "buchungen" }, konto.buchungen.slice(0, 8).map(function (b) {
      return el("li", null, [el("span", { text: grundText(b.grund) }), el("span", { class: "num " + (b.betrag > 0 ? "text-richtig" : ""), text: (b.betrag > 0 ? "+" : "−") + zahl(Math.abs(b.betrag)) })]);
    })) : null;
    return el("section", { class: "sheet shop-verdienen", "aria-labelledby": "verdienen-titel" }, [
      el("h2", { id: "verdienen-titel", text: "Gedankenstriche verdienen" }),
      el("dl", { class: "verdienen-liste" }, zeilen.map(function (z) { return el("div", null, [el("dt", { text: z[0] }), el("dd", { class: "num", text: z[1] })]); })),
      verlauf ? el("h3", { class: "shop-verdienen__unter", text: "Zuletzt" }) : null,
      verlauf
    ]);
  }
  function grundText(g) {
    return { start: "Startguthaben", tagesziel: "Tagesziel", "xp-meilenstein": "XP-Meilenstein", boss: "Kurs-Boss", woche: "Wochenrangliste", "liga-aufstieg": "Liga-Aufstieg",
      duell: "Duell gewonnen", streak: "Streak", truhe: "Truhe", "truhe-kauf": "Truhe gekauft", "karten-verkauf": "Karten verkauft", kauf: "Kauf", upgrade: "Upgrade", geschenk: "Geschenk bekommen", "geschenk-weg": "Verschenkt" }[g] || g;
  }

  // ---------- Ansicht: ein Fraktal ----------
  function ansichtFraktal(kurz) {
    const id = "fraktal:" + kurz, a = artikel(id);
    if (!a) return false;
    ladeSeite(a.name, "shop", function (huelle) {
      const el = K().el;
      const b = konto.besitz[id];
      const meldung = el("p", { class: "feld__hilfe", role: "status", "aria-live": "polite" });
      const buehne = el("div", { class: "fraktal-buehne" }, [fraktalBild(id, b, 320, !b)]);
      const teile = [kopf(a.name, ["#shop-fraktale", "Shop"])];
      const infos = el("div", { class: "fraktal-infos" }, [el("p", { class: "lead", text: a.text })]);

      if (!b) {
        infos.append(el("p", { class: "sheet__meta", text: "Vorschau auf Stufe 3. Gekauft startest du auf Stufe 1 und baust mit Upgrades aus." }), el("div", { class: "aktionen" }, [kaufKnopf(a, meldung)]), meldung);
        huelle.replaceChildren.apply(huelle, teile.concat([el("section", { class: "sheet fraktal-seite" }, [buehne, infos])]));
        return;
      }

      const an = ausgeruestetIn(a);
      const d = b.daten || {};
      const upgrades = el("ul", { class: "upgrade-liste" }, [
        upgradeZeile(a, "tiefe", "Tiefe", b.stufe >= 5 ? "Stufe 5 von 5" : "Stufe " + b.stufe + " → " + (b.stufe + 1), b.stufe >= 5, upgradePreis(a, "tiefe", b.stufe), meldung),
        a.ohneForm ? null : upgradeZeile(a, "form", "Form", formText(kurz), !!d.form, upgradePreis(a, "form", 0), meldung),
        upgradeZeile(a, "animation", "Animation", "Bewegt sich im Profil", !!d.animation, upgradePreis(a, "animation", 0), meldung),
        upgradeZeile(a, "gold", "Gold", "Goldene Palette", !!d.gold, upgradePreis(a, "gold", 0), meldung)
      ]);

      // Einstellungen
      const regler = [];
      if (d.form) {
        const r = el("input", { type: "range", id: "form-regler", min: "0", max: "1", step: "0.01", value: String(d.wert != null ? d.wert : 0.5) });
        let zeit = null;
        r.addEventListener("input", function () {
          buehne.replaceChildren(fraktalBild(id, { stufe: b.stufe, daten: Object.assign({}, d, { wert: Number(r.value) }) }, 320));
          clearTimeout(zeit);
          zeit = setTimeout(function () { einstellen(id, { wert: Number(r.value) }).catch(function (f) { meldungZeigen(meldung, fehlerText(f), true); }); }, 500);
        });
        regler.push(el("div", { class: "feld" }, [el("label", { for: "form-regler", text: "Form" }), r]));
      }
      const paletten = ["karton"].concat(Object.keys(D().paletten).filter(function (p) { return p !== "karton" && p !== "gold" && besitzt("palette:" + p); }));
      if (d.gold) paletten.push("gold");
      const wahl = el("div", { class: "paletten-wahl", role: "radiogroup", "aria-label": "Palette" }, paletten.map(function (p) {
        const pal = D().paletten[p];
        const aktiv = (d.palette || "karton") === p;
        return el("button", { class: "paletten-wahl__knopf" + (aktiv ? " ist-aktiv" : ""), type: "button", role: "radio", "aria-checked": aktiv ? "true" : "false", title: pal.name, onclick: function () {
          einstellen(id, { palette: p }).then(function () { K().route(); }, function (f) { meldungZeigen(meldung, fehlerText(f), true); });
        } }, [el("span", { class: "palette-vorschau palette-vorschau--klein", style: "background:" + pal.bg }, pal.farben.map(function (f) { return el("span", { style: "background:" + f }); })), el("span", { text: pal.name })]);
      }));
      regler.push(el("div", { class: "feld" }, [el("span", { class: "feld__label", text: "Palette" }), wahl]));
      if (d.animation) {
        const box = el("input", { type: "checkbox", id: "anim-an" });
        box.checked = !!d.an;
        box.addEventListener("change", function () { einstellen(id, { an: box.checked }).then(function () { K().route(); }, function (f) { meldungZeigen(meldung, fehlerText(f), true); }); });
        regler.push(el("label", { class: "schalter", for: "anim-an" }, [box, el("span", { text: "Animation an" })]));
      }

      infos.append(
        el("div", { class: "aktionen" }, [el("button", { class: "btn" + (an ? " btn--quiet" : " btn--primary"), type: "button", text: an ? "Vom Profil nehmen" : "Ins Profil stellen", onclick: function () {
          ausruesten("fraktal", an ? null : id).then(function () { K().route(); }, function (f) { meldungZeigen(meldung, fehlerText(f), true); });
        } })]),
        meldung,
        el("h2", { class: "fraktal-unter", text: "Upgrades" }), upgrades,
        el("h2", { class: "fraktal-unter", text: "Einstellen" }), el("div", { class: "fraktal-regler" }, regler)
      );
      huelle.replaceChildren.apply(huelle, teile.concat([el("section", { class: "sheet fraktal-seite" }, [buehne, infos])]));
    });
    return true;
  }
  function formText(kurz) {
    return { cantor: "Lückengröße", sierpinski: "Spitze verschieben", koch: "Zackenwinkel", pythagoras: "Astwinkel", drachen: "Faltwinkel", teppich: "Lochgröße",
      barnsley: "Krümmung", apollonius: "Kreisgrößen", newton: "Grad: z³ bis z⁶", julia: "Dein eigenes c", mandelbrot: "Zoom-Ziel", lorenz: "Parameter ρ" }[kurz] || "Form ändern";
  }
  function upgradeZeile(a, upgrade, name, text, fertig, kosten, meldung) {
    const el = K().el;
    return el("li", { class: "upgrade" + (fertig ? " ist-fertig" : "") }, [
      el("div", null, [el("span", { class: "upgrade__name", text: name }), el("span", { class: "upgrade__text", text: text })]),
      fertig ? el("span", { class: "upgrade__haken", text: "Gekauft" }) : kaufKnopf(a, meldung, upgrade, kosten, name)
    ]);
  }

  // ---------- Ansicht: Sammelkarten ----------
  function ansichtSammlung() {
    ladeSeite("Sammelkarten", "sammlung", function (huelle) {
      const el = K().el;
      const meldung = el("p", { class: "feld__hilfe", role: "status", "aria-live": "polite" });
      const anzahl = {};
      konto.karten.forEach(function (c) { (anzahl[c.karte] = anzahl[c.karte] || []).push(c); });
      const alle = window.KARTEN || [];
      const gesammelt = alle.filter(function (c) { return anzahl[c.id]; }).length;
      const doppelte = [];
      Object.keys(anzahl).forEach(function (id) { anzahl[id].slice(1).forEach(function (c) { doppelte.push(c); }); });
      const wert = doppelte.reduce(function (s, c) { return s + D().kartenWert[karte(c.karte).s]; }, 0);

      const gruppen = D().seltenheiten.slice().reverse().map(function (sel) {
        const karten = alle.filter(function (c) { return c.s === sel.id; });
        return el("section", { class: "album-gruppe", "aria-labelledby": "album-" + sel.klasse }, [
          el("h2", { id: "album-" + sel.klasse, class: "album-gruppe__titel" }, [sel.name, el("span", { class: "num album-gruppe__zahl", text: karten.filter(function (c) { return anzahl[c.id]; }).length + " / " + karten.length })]),
          el("ul", { class: "album" }, karten.map(function (c) {
            const meine = anzahl[c.id];
            if (!meine) return el("li", null, [el("div", { class: "sk sk--leer sk--" + sel.klasse, "aria-label": "Noch nicht gefunden" }, [el("span", { class: "sk__fragezeichen", text: "?" })])]);
            return el("li", null, [kartenKnoten(c.id, { klein: true, knopf: true, anzahl: meine.length, neu: meine.some(function (x) { return x.neu; }), onclick: function () { karteOeffnen(c.id, meine, meldung); } })]);
          }))
        ]);
      });

      const verkaufenKnopf = doppelte.length ? el("button", { class: "btn btn--klein", type: "button" }, ["Doppelte verkaufen · ", preis(wert)]) : null;
      if (verkaufenKnopf) verkaufenKnopf.addEventListener("click", function () {
        bestaetigen("Doppelte verkaufen?", doppelte.length + (doppelte.length === 1 ? " Karte" : " Karten") + " für " + zahl(wert) + " Gedankenstriche. Von jeder Karte behältst du eine.", "Verkaufen").then(function (ja) {
          if (!ja) return;
          verkaufen(doppelte.map(function (c) { return c.id; })).then(function () { K().route(); }, function (f) { meldungZeigen(meldung, fehlerText(f), true); });
        });
      });

      huelle.replaceChildren(
        kopf("Sammelkarten"), tabs("sammlung"),
        el("div", { class: "album-kopf" }, [
          el("p", { class: "album-kopf__stand" }, [el("span", { class: "num", text: gesammelt + " von " + alle.length }), " gesammelt"]),
          el("div", { class: "aktionen" }, [verkaufenKnopf, el("a", { class: "btn btn--klein btn--primary", href: "#shop-extras", text: "Kartenpaket kaufen" })])
        ]),
        meldung
      );
      gruppen.forEach(function (g) { huelle.append(g); });
      if (konto.karten.some(function (c) { return c.neu; })) kartenGesehen();
    });
  }

  function karteOeffnen(id, meine, meldung) {
    const el = K().el, c = karte(id);
    const w = D().kartenWert[c.s];
    const schliessen = el("button", { class: "btn btn--quiet", type: "button", text: "Schließen", onclick: function () { dlg.close(); } });
    const verk = el("button", { class: "btn", type: "button" }, [meine.length > 1 ? "Eine verkaufen · " : "Verkaufen · ", preis(w)]);
    verk.addEventListener("click", function () {
      dlg.close();
      const weiter = meine.length > 1 ? Promise.resolve(true) : bestaetigen("Letzte Karte verkaufen?", "Das ist deine einzige " + c.name + ". Danach fehlt sie im Album.", "Verkaufen");
      weiter.then(function (ja) {
        if (!ja) return;
        verkaufen([meine[meine.length - 1].id]).then(function () { K().route(); }, function (f) { meldungZeigen(meldung, fehlerText(f), true); });
      });
    });
    const dlg = fenster(c.name, [kartenKnoten(id, { anzahl: meine.length })], [schliessen, verk], "dialog--karte");
  }

  // ---------- Ansicht: Tauschen ----------
  function personen() {
    return K().sb.from("profile").select("id, name, avatar_pfad, ausgeruestet").order("name").then(function (a) {
      if (a.error) throw a.error;
      return a.data;
    });
  }

  function ansichtTausch() {
    if (!online()) { location.hash = "#sammlung"; return; }
    ladeSeite("Tauschen", "tausch", function (huelle) {
      const k = K(), el = k.el, uid = k.nutzer().id;
      const meldung = el("p", { class: "feld__hilfe", role: "status", "aria-live": "polite" });
      const liste = el("div", { class: "tausch-liste" }, [el("p", { class: "laden", text: "Angebote werden geladen." })]);
      const wahl = el("select", { id: "tausch-person" }, [el("option", { value: "", text: "Person wählen" })]);
      const los = el("button", { class: "btn btn--primary btn--klein", type: "button", text: "Karten auswählen", onclick: function () { if (wahl.value) location.hash = "#tausch-mit-" + wahl.value; else wahl.focus(); } });
      huelle.replaceChildren(kopf("Tauschen"), tabs("tausch"),
        el("section", { class: "sheet tausch-neu", "aria-labelledby": "tausch-neu-titel" }, [
          el("h2", { id: "tausch-neu-titel", text: "Neues Angebot" }),
          el("div", { class: "feld__zeile" }, [el("label", { class: "visually-hidden", for: "tausch-person", text: "Mit wem tauschen" }), wahl, los])
        ]),
        meldung, liste);
      Promise.all([
        personen(),
        k.sb.from("tausch_angebote").select("*").order("erstellt_am", { ascending: false }).limit(30)
      ]).then(function (r) {
        const leute = new Map(r[0].map(function (p) { return [p.id, p]; }));
        r[0].filter(function (p) { return p.id !== uid; }).forEach(function (p) { wahl.append(el("option", { value: p.id, text: p.name })); });
        if (r[1].error) throw r[1].error;
        const angebote = r[1].data || [];
        const ids = [];
        angebote.forEach(function (t) { ids.push.apply(ids, t.gebe.concat(t.will)); });
        return (ids.length ? k.sb.from("karten_besitz").select("id, karte").in("id", ids) : Promise.resolve({ data: [] })).then(function (kb) {
          const welche = new Map((kb.data || []).map(function (x) { return [x.id, x.karte]; }));
          zeichneAngebote(liste, angebote, leute, welche, uid, meldung);
        });
      }).catch(function (f) { liste.replaceChildren(el("p", { class: "hinweis hinweis--fehler", text: fehlerText(f) })); });
    });
  }

  function zeichneAngebote(liste, angebote, leute, welche, uid, meldung) {
    const el = K().el;
    const offen = angebote.filter(function (t) { return t.status === "offen"; });
    const fertig = angebote.filter(function (t) { return t.status !== "offen"; }).slice(0, 8);
    function kartenReihe(ids) {
      if (!ids.length) return el("p", { class: "sheet__meta", text: "nichts" });
      return el("div", { class: "sk-reihe sk-reihe--klein" }, ids.map(function (i) { return welche.has(i) ? kartenKnoten(welche.get(i), { klein: true }) : el("div", { class: "sk sk--klein sk--leer" }, [el("span", { class: "sk__fragezeichen", text: "?" })]); }));
    }
    function angebot(t) {
      const ichGebe = t.von === uid;
      const andere = leute.get(ichGebe ? t.an : t.von) || { name: "?" };
      const knoepfe = [];
      if (t.status === "offen" && !ichGebe) {
        knoepfe.push(el("button", { class: "btn btn--primary btn--klein", type: "button", text: "Annehmen", onclick: function () { antworten(t.id, "annehmen", meldung); } }));
        knoepfe.push(el("button", { class: "btn btn--quiet btn--klein", type: "button", text: "Ablehnen", onclick: function () { antworten(t.id, "ablehnen", meldung); } }));
      } else if (t.status === "offen") {
        knoepfe.push(el("button", { class: "btn btn--quiet btn--klein", type: "button", text: "Zurückziehen", onclick: function () { antworten(t.id, "zurueckziehen", meldung); } }));
      }
      const status = { offen: ichGebe ? "Wartet auf " + andere.name : "Von " + andere.name, angenommen: "Angenommen", abgelehnt: "Abgelehnt", zurueckgezogen: "Zurückgezogen", ungueltig: "Ungültig" }[t.status];
      return el("article", { class: "tausch" + (t.status === "offen" ? " ist-offen" : "") }, [
        el("p", { class: "tausch__status", text: status }),
        el("div", { class: "tausch__seiten" }, [
          el("div", null, [el("h3", { class: "tausch__seite", text: ichGebe ? "Du gibst" : andere.name + " gibt" }), kartenReihe(ichGebe ? t.gebe : t.gebe)]),
          el("div", null, [el("h3", { class: "tausch__seite", text: ichGebe ? "Du bekommst" : "Du gibst" }), kartenReihe(t.will)])
        ]),
        knoepfe.length ? el("div", { class: "aktionen" }, knoepfe) : null
      ]);
    }
    liste.replaceChildren(
      el("h2", { class: "tausch-liste__titel", text: "Offene Angebote" }),
      offen.length ? el("div", { class: "tausch-stapel" }, offen.map(angebot)) : el("p", { class: "sheet__meta", text: "Keine offenen Angebote." }),
      fertig.length ? el("h2", { class: "tausch-liste__titel", text: "Erledigt" }) : null,
      fertig.length ? el("div", { class: "tausch-stapel" }, fertig.map(angebot)) : null
    );
  }

  function antworten(id, aktion, meldung) {
    rpc("tausch_antworten", { p_id: id, p_aktion: aktion }).then(function (s) {
      if (s === "angenommen") nachAktion();
      return laden(true);
    }).then(function () { K().route(); }, function (f) { meldungZeigen(meldung, fehlerText(f), true); });
  }

  function ansichtTauschMit(andereId) {
    if (!online()) { location.hash = "#sammlung"; return; }
    ladeSeite("Tauschen", "tausch", function (huelle) {
      const k = K(), el = k.el, uid = k.nutzer().id;
      if (andereId === uid) { location.hash = "#tausch"; return; }
      const meldung = el("p", { class: "feld__hilfe", role: "status", "aria-live": "polite" });
      const gebe = new Set(), will = new Set();
      const links = el("div", { class: "tausch-wahl" }, [el("p", { class: "laden", text: "Wird geladen." })]);
      const rechts = el("div", { class: "tausch-wahl" }, [el("p", { class: "laden", text: "Wird geladen." })]);
      const titel = el("h2", { class: "tausch-wahl__titel", text: "Deren Karten" });
      const senden = el("button", { class: "btn btn--primary", type: "button", text: "Angebot schicken" });
      huelle.replaceChildren(kopf("Tauschen", ["#tausch", "Tauschen"]),
        el("div", { class: "tausch-baukasten" }, [
          el("section", { class: "sheet" }, [el("h2", { class: "tausch-wahl__titel", text: "Du gibst" }), links]),
          el("section", { class: "sheet" }, [titel, rechts])
        ]),
        el("div", { class: "aktionen tausch-fuss" }, [senden, el("a", { class: "btn btn--quiet", href: "#tausch", text: "Abbrechen" })]), meldung);

      function raster(ziel, karten, auswahl, max) {
        if (!karten.length) { ziel.replaceChildren(el("p", { class: "sheet__meta", text: "Keine Karten." })); return; }
        ziel.replaceChildren(el("ul", { class: "album album--wahl" }, karten.map(function (c) {
          const knopf = kartenKnoten(c.karte, { klein: true, knopf: true, onclick: function () {
            if (auswahl.has(c.id)) auswahl.delete(c.id);
            else if (auswahl.size < max) auswahl.add(c.id);
            else { meldungZeigen(meldung, "Höchstens 5 Karten pro Seite.", true); return; }
            knopf.setAttribute("aria-pressed", auswahl.has(c.id) ? "true" : "false");
          } });
          knopf.setAttribute("aria-pressed", "false");
          return el("li", null, [knopf]);
        })));
      }
      Promise.all([
        k.sb.from("profile").select("id, name").eq("id", andereId).maybeSingle(),
        k.sb.from("karten_besitz").select("id, karte").eq("user_id", andereId).order("karte")
      ]).then(function (r) {
        if (!r[0].data) { meldungZeigen(meldung, "Diese Person gibt es im Kurs nicht.", true); return; }
        titel.textContent = r[0].data.name + " gibt";
        raster(links, konto.karten.slice().sort(function (a, b) { return a.karte < b.karte ? -1 : 1; }), gebe, 5);
        raster(rechts, r[1].data || [], will, 5);
      }).catch(function (f) { meldungZeigen(meldung, fehlerText(f), true); });

      senden.addEventListener("click", function () {
        if (!gebe.size && !will.size) { meldungZeigen(meldung, "Wähle mindestens eine Karte.", true); return; }
        senden.disabled = true;
        rpc("tausch_anbieten", { p_an: andereId, p_gebe: Array.from(gebe), p_will: Array.from(will) }).then(function () {
          location.hash = "#tausch";
        }, function (f) { senden.disabled = false; meldungZeigen(meldung, fehlerText(f), true); });
      });
    });
  }

  // ---------- Profil: eigenes und fremdes ----------
  // Für js/sozial.js. p = Profilzeile (bei anderen), ich = true fürs eigene Profil.
  function profilSektion(personId, p, ich) {
    const el = K().el;
    const sek = el("section", { class: "sheet profil-sammlung", "aria-labelledby": "sammlung-titel" }, [el("p", { class: "laden", text: "Wird geladen." })]);
    function zeichnen(aus, fraktalEintrag, kartenZahl, gs, schutz) {
      const f = aus.fraktal;
      const d = deko({ ausgeruestet: aus });
      const titel = el("div", { class: "profil-sammlung__text" }, [
        el("h2", { id: "sammlung-titel", text: ich ? "Dein Statussymbol" : "Statussymbol" }),
        d.titel ? el("p", { class: "deko-name__titel", text: d.titel }) : null,
        el("dl", { class: "stand profil-sammlung__zahlen" }, [
          ich ? el("div", null, [el("dt", { text: "Gedankenstriche" }), el("dd", { class: "num" }, [strich(), zahl(gs)])]) : null,
          el("div", null, [el("dt", { text: "Sammelkarten" }), el("dd", { class: "num", text: kartenZahl + " / " + (window.KARTEN || []).length })]),
          ich ? el("div", null, [el("dt", { text: "Streak-Schutz" }), el("dd", { class: "num", text: schutz + " / 2" })]) : null
        ]),
        el("div", { class: "aktionen" }, ich
          ? [el("a", { class: "btn btn--primary btn--klein", href: f ? "#fraktal-" + teil(f) : "#shop", text: f ? "Fraktal bearbeiten" : "Fraktal kaufen" }), el("a", { class: "btn btn--klein", href: "#sammlung", text: "Sammlung" })]
          : online() ? [el("a", { class: "btn btn--klein", href: "#tausch-mit-" + personId, text: "Karten tauschen" }), el("button", { class: "btn btn--quiet btn--klein", type: "button", text: "Gedankenstriche schenken", onclick: function () { schenkenFenster(personId, p && p.name); } })] : [])
      ]);
      sek.replaceChildren(
        el("div", { class: "profil-sammlung__bild" }, [f ? fraktalBild(f, fraktalEintrag, 200) : el("div", { class: "profil-sammlung__leer", text: ich ? "Noch kein Fraktal" : "Kein Fraktal" })]),
        titel
      );
    }
    if (ich) {
      laden().then(function () {
        const f = konto.ausgeruestet.fraktal;
        zeichnen(konto.ausgeruestet, f ? konto.besitz[f] : null, new Set(konto.karten.map(function (c) { return c.karte; })).size, konto.gs, konto.schutz);
      }, function (f) { sek.replaceChildren(el("p", { class: "hinweis hinweis--fehler", text: fehlerText(f) })); });
    } else {
      const aus = (p && p.ausgeruestet) || {};
      const sb = K().sb;
      Promise.all([
        aus.fraktal ? sb.from("besitz").select("stufe, daten").eq("user_id", personId).eq("artikel", aus.fraktal).maybeSingle() : Promise.resolve({ data: null }),
        sb.from("karten_besitz").select("karte").eq("user_id", personId)
      ]).then(function (r) {
        if (r[1].error) throw r[1].error;
        zeichnen(aus, r[0].data, new Set((r[1].data || []).map(function (x) { return x.karte; })).size, 0, 0);
      }).catch(function (f) { sek.replaceChildren(el("p", { class: "hinweis hinweis--fehler", text: fehlerText(f) })); });
    }
    return sek;
  }

  function schenkenFenster(an, name) {
    const el = K().el;
    const eingabe = el("input", { id: "schenken-betrag", type: "number", min: "1", max: "100", step: "1", value: "10", inputmode: "numeric" });
    const meldung = el("p", { class: "feld__hilfe", "aria-live": "polite" });
    const ok = el("button", { class: "btn btn--primary", type: "button", text: "Schenken" });
    const ab = el("button", { class: "btn btn--quiet", type: "button", text: "Abbrechen", onclick: function () { dlg.close(); } });
    const dlg = fenster("An " + (name || "diese Person") + " schenken", [
      el("div", { class: "feld" }, [el("label", { for: "schenken-betrag", text: "Gedankenstriche (1 bis 100, höchstens 100 pro Tag)" }), eingabe]), meldung
    ], [ok, ab]);
    ok.addEventListener("click", function () {
      const n = Math.round(Number(eingabe.value));
      if (!(n >= 1 && n <= 100)) { meldungZeigen(meldung, "Gib eine Zahl zwischen 1 und 100 ein.", true); return; }
      ok.disabled = true;
      rpc("gs_schenken", { p_an: an, p_betrag: n }).then(function () { return laden(true); }).then(function () {
        meldungZeigen(meldung, "Geschenkt.", false);
        setTimeout(function () { if (dlg.open) dlg.close(); }, 800);
      }, function (f) { ok.disabled = false; meldungZeigen(meldung, fehlerText(f), true); });
    });
    eingabe.focus();
  }

  // ---------- Lernpfad: Tipp und Leben ----------
  // Knopf "Tipp" für eine Aufgabe. zeigen() wird nach dem Kauf aufgerufen.
  function tippKnopf(zeigen) {
    const el = K().el;
    const a = artikel("extra:tipp");
    const b = el("button", { class: "btn btn--quiet btn--klein tipp-knopf", type: "button" }, ["Tipp · ", preis(a.preis)]);
    b.addEventListener("click", function () {
      b.disabled = true;
      kaufen(a.id).then(function () { b.remove(); zeigen(); }, function (f) {
        b.disabled = false;
        zeigen(fehlerText(f));
      });
    });
    return b;
  }
  function lebenKnopf(fertig) {
    const el = K().el, a = artikel("extra:leben");
    const meldung = el("p", { class: "feld__hilfe", role: "status" });
    const b = el("button", { class: "btn btn--primary", type: "button" }, ["Leben auffüllen · ", preis(a.preis)]);
    b.addEventListener("click", function () {
      b.disabled = true;
      kaufen(a.id).then(function () {
        if (window.Lernpfad && window.Lernpfad.lebenAuffuellen) window.Lernpfad.lebenAuffuellen();
        if (fertig) fertig();
      }, function (f) { b.disabled = false; meldungZeigen(meldung, fehlerText(f), true); });
    });
    return el("div", { class: "leben-kauf" }, [b, meldung]);
  }

  // ---------- Videos (für js/videos.js) ----------
  function videoGesehen(id) { return !!(konto && konto.videos.has(id)); }
  function videoStarten(id) {
    if (!online()) return Promise.resolve();
    return rpc("video_starten", { p_video: id });
  }
  function videoAbschliessen(id, thema) {
    if (!online()) {
      if (konto && konto.videos.has(id)) return Promise.reject({ message: "Für dieses Video hast du die XP schon" });
      lokalAendern(function (k) { k.videos.push(id); });
      const M = window.MatheApp;
      if (M) M.xpVerbuchen(thema, 1, 1, 20, null);
      document.dispatchEvent(new CustomEvent("mv:lektion-fertig", { detail: { xp: 20, richtige: 1, gesamt: 1 } }));
      return Promise.resolve(20);
    }
    const vorher = K().stand().xp;
    return K().sb.rpc("video_abschliessen", { p_video: id }).then(function (a) {
      if (a.error) { if (istOhneSkript(a.error)) ohneSkript = true; throw a.error; }
      const zeile = Array.isArray(a.data) ? a.data[0] : a.data;
      const nachher = zeile ? zeile.xp : vorher + 20;
      if (window.MatheApp) window.MatheApp.xpVerbuchen(thema, 1, 1, nachher - vorher, nachher);
      if (konto) konto.videos.add(id);
      if (window.MatheSozial) window.MatheSozial.rundeGespeichert(nachher - vorher);
      document.dispatchEvent(new CustomEvent("mv:video-fertig", { detail: { video: id } }));
      return nachher - vorher;
    });
  }

  // ---------- Router ----------
  function route(h) {
    let m;
    if (h === "shop") { ansichtShop(null); return true; }
    if ((m = h.match(/^shop-([a-z]+)$/))) { ansichtShop(m[1]); return true; }
    if ((m = h.match(/^fraktal-([a-z]+)$/))) return ansichtFraktal(m[1]);
    if (h === "sammlung") { ansichtSammlung(); return true; }
    if (h === "tausch") { ansichtTausch(); return true; }
    if ((m = h.match(new RegExp("^tausch-mit-(" + UUID + ")$")))) { ansichtTauschMit(m[1]); return true; }
    return false;
  }

  let angemeldetFuer = null;
  function angemeldet() {
    const id = online() ? (K().nutzer() && K().nutzer().id) : "lokal";
    if (!id || angemeldetFuer === id) return;
    angemeldetFuer = id;
    laden(true).catch(function () { /* Hinweis erscheint im Shop */ });
  }
  function abgemeldet() {
    konto = null; angemeldetFuer = null; laedt = null; gezeigt = new Set();
    kopfAktualisieren(); designAnwenden();
  }

  window.MatheShop = {
    route: route, angemeldet: angemeldet, abgemeldet: abgemeldet, laden: laden,
    konto: function () { return konto; },
    deko: deko, nameKnoten: nameKnoten, rahmen: rahmen, fraktalBild: fraktalBild, kartenKnoten: kartenKnoten,
    badges: badges, badgesSetzen: badgesSetzen, lokalGutschreiben: lokalGutschreiben, lokalTruhe: lokalTruhe, artikel: artikel, fenster: fenster,
    profilSektion: profilSektion, tippKnopf: tippKnopf, lebenKnopf: lebenKnopf, preis: preis, strich: strich,
    videoGesehen: videoGesehen, videoStarten: videoStarten, videoAbschliessen: videoAbschliessen, fehlerText: fehlerText
  };
})();
