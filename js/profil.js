// Profil: Fraktal als Banner, Streak-Kalender mit Flammen, Kacheln in Fibonacci-Anordnung.
// Routen: #profil, #profil-streak, #profil-statistik, #person-<uuid>, #einstellungen.
// Datenbank: supabase/10-profil.sql (RPC profil_laden, Spalte profile.statistik_privat).
// Braucht window.MatheKern, MatheMenue, MatheSozial, MatheShop, MatheErfolge, MatheStatistik.
(function () {
  "use strict";

  const K = function () { return window.MatheKern; };
  const M = function () { return window.MatheMenue; };
  const S = function () { return window.MatheSozial; };
  const Sh = function () { return window.MatheShop; };
  const Er = function () { return window.MatheErfolge; };
  const St = function () { return window.MatheStatistik; };
  const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
  const VIDEO_3B1B = "https://www.youtube.com/watch?v=gB9n2gHsHN4";
  const WT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
  const monatName = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric", timeZone: "UTC" });
  const tagName = new Intl.DateTimeFormat("de-DE", { day: "numeric", month: "long", timeZone: "UTC" });
  const ruhig = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  // ---------- Fakten zu den Fraktalen (Info-Knopf im Banner) ----------
  const FAKTEN = {
    cantor: { dim: "log 2 / log 3 ≈ 0,631", wer: "Georg Cantor, 1883", fakten: [
      "Am Ende ist die Gesamtlänge null, und trotzdem bleiben überabzählbar viele Punkte übrig, genauso viele wie auf der ganzen Strecke.",
      "Alle übrigen Punkte sind genau die Zahlen zwischen 0 und 1, die man im Dreiersystem ohne die Ziffer 1 schreiben kann.",
      "Mit dem Form-Upgrade änderst du, wie viel aus der Mitte fällt. Damit ändert sich auch die Dimension."] },
    sierpinski: { dim: "log 3 / log 2 ≈ 1,585", wer: "Wacław Sierpiński, 1915", fakten: [
      "Jede Stufe behält drei Viertel der Fläche. Nach unendlich vielen Stufen bleibt Fläche null übrig.",
      "Beim Chaos-Spiel springt man immer auf halbem Weg zu einer zufälligen Ecke. Die Punkte ergeben dieses Dreieck.",
      "Im Pascal-Dreieck markieren die ungeraden Zahlen genau dieses Muster."] },
    koch: { dim: "log 4 / log 3 ≈ 1,262", wer: "Helge von Koch, 1904", fakten: [
      "Jede Stufe macht den Rand um den Faktor 4/3 länger. Der Umfang wird unendlich groß.",
      "Die Fläche bleibt endlich: genau 8/5 der Fläche des Startdreiecks.",
      "Die Randkurve ist überall stetig, hat aber nirgends eine Tangente. Ableiten geht an keiner Stelle."] },
    pythagoras: { dim: "2 (die Fläche füllt sich)", wer: "Albert E. Bosman, 1942", fakten: [
      "Auf jedes Quadrat kommen zwei kleinere, deren Seiten mit ihm ein rechtwinkliges Dreieck bilden.",
      "Wegen a² + b² = c² haben die Quadrate jeder neuen Stufe zusammen genau die Fläche des Stamms.",
      "Ändert man den Winkel, wird der Baum schief und sieht aus wie im Wind."] },
    hilbert: { dim: "2", wer: "David Hilbert, 1891", fakten: [
      "Im Grenzfall geht die Linie durch jeden Punkt eines Quadrats. Sie füllt eine Fläche, obwohl sie eine Kurve ist.",
      "Nahe Punkte auf der Kurve liegen auch im Quadrat nahe beieinander. Datenbanken nutzen das, um Kartendaten zu sortieren.",
      "Jede Stufe macht die Kurve doppelt so fein und viermal so lang."] },
    drachen: { dim: "2 (Rand ≈ 1,524)", wer: "John Heighway, Bruce Banks, William Harter, 1966", fakten: [
      "Die drei NASA-Physiker entdeckten sie beim Falten von Papierstreifen.",
      "Vier Drachenkurven passen lückenlos um einen Punkt zusammen und füllen die Ebene.",
      "Im Roman Jurassic Park steht vor jedem Kapitel eine Stufe der Drachenkurve."] },
    teppich: { dim: "log 8 / log 3 ≈ 1,893", wer: "Wacław Sierpiński, 1916", fakten: [
      "Aus jedem Quadrat fällt das mittlere Neuntel. Die Fläche geht gegen null.",
      "Jede Kurve, die man in die Ebene zeichnen kann, steckt irgendwo im Teppich. Er ist universell.",
      "In 3D heißt er Menger-Schwamm: Oberfläche unendlich, Volumen null."] },
    barnsley: { dim: "≈ 1,7 (geschätzt)", wer: "Michael Barnsley, 1988", fakten: [
      "Vier affine Abbildungen genügen: Stiel 1 %, kleinere Kopie 85 %, linkes und rechtes Blatt je 7 %.",
      "Jede Abbildung ist eine Matrix mal Vektor plus Verschiebung, also Stoff aus der Vektorrechnung.",
      "Barnsley nutzte solche Abbildungen, um Bilder stark zu komprimieren."] },
    apollonius: { dim: "≈ 1,3057", wer: "Apollonios von Perge, um 200 v. Chr.", fakten: [
      "Apollonios fragte: Welcher Kreis berührt drei gegebene Kreise? Es gibt immer zwei Lösungen.",
      "Für die Krümmungen k = 1/r von vier sich berührenden Kreisen gilt der Satz von Descartes: (k₁+k₂+k₃+k₄)² = 2(k₁²+k₂²+k₃²+k₄²).",
      "Startet man mit ganzen Krümmungen, sind alle Kreise im Fenster ganzzahlig gekrümmt."] },
    newton: { dim: "Rand ≈ 1,4 (je nach Funktion)", wer: "Arthur Cayley stellte die Frage 1879", fakten: [
      "Das Newton-Verfahren x₁ = x₀ − f(x₀)/f′(x₀) aus der Analysis, hier für komplexe Zahlen.",
      "Jede Farbe gehört zu einer Nullstelle von z³ − 1. Gefärbt wird, wohin ein Startpunkt läuft.",
      "An jedem Randpunkt treffen alle drei Farben zusammen. Zwischen zwei Farben liegt immer auch die dritte."] },
    julia: { dim: "zwischen 1 und 2, je nach c", wer: "Gaston Julia, 1918", fakten: [
      "Julia war 25 und schrieb die Arbeit im Lazarett. Er hatte im Ersten Weltkrieg die Nase verloren.",
      "Liegt c in der Mandelbrot-Menge, hängt die Julia-Menge zusammen. Sonst zerfällt sie in Staub.",
      "Jedes c gibt eine andere Menge, deshalb ist deine mit dem Form-Upgrade ein Unikat."] },
    mandelbrot: { dim: "Rand genau 2", wer: "Benoît Mandelbrot, Bilder ab 1980", fakten: [
      "Gerechnet wird nur z ↦ z² + c, immer wieder. Bleibt z beschränkt, gehört c dazu.",
      "Die Menge hängt zusammen (Douady und Hubbard, 1982), und ihr Rand hat Dimension 2 (Shishikura, 1998).",
      "Beim Hineinzoomen tauchen überall kleine Kopien auf, aber nie ganz gleich."] },
    lorenz: { dim: "≈ 2,06", wer: "Edward Lorenz, 1963", fakten: [
      "Drei Differentialgleichungen aus einem Wettermodell mit σ = 10, ρ = 28, β = 8/3.",
      "Zwei Bahnen mit fast gleichem Start laufen nach kurzer Zeit völlig auseinander.",
      "Daher kommt der Schmetterlingseffekt, nach Lorenz' Vortrag von 1972."] }
  };

  // ---------- Datum ----------
  function heute() { return M().berlinHeute(); }
  function tagPlus(t, n) { return M().tagPlus(t, n); }
  function monatsAnfang(t) { return t.slice(0, 8) + "01"; }
  function monatPlus(anfang, n) {
    const d = new Date(anfang + "T12:00:00Z");
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() + n);
    return d.toISOString().slice(0, 10);
  }
  function monatsEnde(anfang) { return tagPlus(monatPlus(anfang, 1), -1); }
  function wochentag(t) { return (new Date(t + "T12:00:00Z").getUTCDay() + 6) % 7; } // Mo = 0
  function datum(t) { return new Date(t + "T12:00:00Z"); }

  // ---------- Daten ----------
  function istOhneSkript(f) {
    return /profil_laden|statistik_privat|schema cache|Could not find the function|does not exist/i.test((f && f.message) || "");
  }

  // Längste Serie aus einer Liste von Tagen (lokaler Modus)
  function rekordAus(tage) {
    const liste = tage.slice().sort();
    let best = null, von = null, vorher = null;
    liste.forEach(function (t) {
      if (vorher && tagPlus(vorher, 1) === t) { /* Serie läuft */ } else von = t;
      vorher = t;
      const laenge = M().tageZwischen(von, t) + 1;
      if (!best || laenge >= best.laenge) best = { von: von, bis: t, laenge: laenge };
    });
    return best;
  }

  function lokalDaten(von, bis) {
    const k = K(), s = k.stand();
    const lt = s.lerntage || {};
    const tage = Object.keys(lt).filter(function (t) { return (lt[t].runden || 0) > 0 || (lt[t].xp || 0) > 0; });
    if (s.letzterTag && tage.indexOf(s.letzterTag) < 0) tage.push(s.letzterTag);
    const rekord = rekordAus(tage);
    const nachTag = {};
    Object.keys(lt).forEach(function (t) { nachTag[t] = lt[t].xp || 0; });
    const ko = Sh() && Sh().konto();
    const z = Er() && Er().zusammenfassung();
    return Promise.resolve({
      privat: false, statistikPrivat: false,
      woche: St().letzteSiebenTage(nachTag),
      monat: tage.filter(function (t) { return t >= von && t <= bis; }),
      schutzTage: [],
      rekordVon: rekord ? rekord.von : null, rekordBis: rekord ? rekord.bis : null,
      xp: s.xp || 0, elo: null, streak: S() ? S().streakStand().tage : 0, laengste: Math.max(s.laengsteStreak || 0, s.streak || 0),
      letzterTag: s.letzterTag || null, erstelltAm: null,
      liga: 0, ligaWochen: 1, top3: 0,
      karten: ko ? new Set(ko.karten.map(function (c) { return c.karte; })).size : 0,
      erfolge: z ? z.geschafft : 0
    });
  }

  function ausRpc(d) {
    const tage = (d.monat || []).map(function (r) { return r.tag; });
    const nachTag = {};
    (d.woche || []).forEach(function (r) { nachTag[r.tag] = Number(r.xp) || 0; });
    return {
      privat: !!d.privat, statistikPrivat: !!d.statistik_privat,
      woche: St().letzteSiebenTage(nachTag),
      monat: tage, schutzTage: d.schutz_tage || [],
      rekordVon: d.rekord_von, rekordBis: d.rekord_bis,
      xp: d.xp || 0, elo: d.elo, streak: S().effektiveStreak(d.streak, d.letzter_lerntag, d.streak_schutz),
      laengste: Math.max(d.laengste_streak || 0, d.streak || 0), letzterTag: d.letzter_lerntag, erstelltAm: d.erstellt_am,
      liga: d.liga || 0, ligaWochen: d.liga_wochen, top3: d.top3,
      karten: d.karten || 0, erfolge: d.erfolge || 0
    };
  }

  // Ersatz für das eigene Profil, solange 10-profil.sql fehlt.
  function eigeneOhneSkript(von, bis) {
    const k = K();
    return Promise.all([
      St().laden(),
      k.sb.from("lerntage").select("tag").gte("tag", von).lte("tag", bis),
      k.sb.from("profile").select("elo, laengste_streak, streak, letzter_lerntag").eq("id", k.nutzer().id).maybeSingle()
    ]).then(function (r) {
      const st = r[0], p = (r[2] && r[2].data) || {};
      const ko = Sh() && Sh().konto();
      const z = Er() && Er().zusammenfassung();
      return {
        privat: false, statistikPrivat: false, ohneSkript: true,
        woche: st.tage, monat: ((r[1] && r[1].data) || []).map(function (x) { return x.tag; }), schutzTage: [],
        rekordVon: null, rekordBis: null,
        xp: st.xp, elo: p.elo, streak: st.streak, laengste: Math.max(p.laengste_streak || 0, st.streak || 0),
        letzterTag: p.letzter_lerntag, erstelltAm: st.erstellt_am, liga: st.liga, ligaWochen: st.liga_wochen, top3: st.top3,
        karten: ko ? new Set(ko.karten.map(function (c) { return c.karte; })).size : 0, erfolge: z ? z.geschafft : 0
      };
    });
  }

  function datenLaden(personId, monat) {
    const k = K();
    const von = monat, bis = monatsEnde(monat);
    if (!k.online) return lokalDaten(von, bis);
    return k.sb.rpc("profil_laden", { p_person: personId || null, p_von: von, p_bis: bis }).then(function (a) {
      if (a.error) throw a.error;
      return ausRpc(a.data || {});
    }).catch(function (f) {
      if (!personId && istOhneSkript(f)) return eigeneOhneSkript(von, bis);
      throw f;
    });
  }

  // ---------- Banner mit Fraktal ----------
  function fenster(titel, inhalt, klasse) {
    const el = K().el;
    const zu = el("button", { class: "btn btn--quiet", type: "button", text: "Schließen" });
    const dlg = Sh().fenster(titel, inhalt, [zu], klasse);
    zu.addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    return dlg;
  }

  function infoFenster(fraktalId) {
    const el = K().el;
    const id = fraktalId ? fraktalId.split(":")[1] : null;
    const art = fraktalId && Sh().artikel(fraktalId);
    const f = id && FAKTEN[id];
    const inhalt = [];
    if (art && art.text) inhalt.push(el("p", { class: "fraktal-info__lead", text: art.text }));
    if (f) {
      inhalt.push(el("dl", { class: "fraktal-info__daten" }, [
        el("div", null, [el("dt", { text: "Entdeckt von" }), el("dd", { text: f.wer })]),
        el("div", null, [el("dt", { text: "Fraktale Dimension" }), el("dd", { text: f.dim })])
      ]));
      inhalt.push(el("ul", { class: "fraktal-info__fakten" }, f.fakten.map(function (t) { return el("li", { text: t }); })));
    } else {
      inhalt.push(el("p", { text: "Ein Fraktal sieht im Kleinen ähnlich aus wie im Großen. Im Shop gibt es 13 zum Sammeln, jedes mit eigener Geschichte." }));
    }
    inhalt.push(el("a", { class: "fraktal-info__video", href: VIDEO_3B1B, target: "_blank", rel: "noopener" }, [
      el("span", { class: "fraktal-info__play", "aria-hidden": "true" }),
      el("span", null, [el("strong", { text: "Fraktale sind meist nicht selbstähnlich" }), el("span", { text: "Video von 3Blue1Brown, Englisch, 21 min" })])
    ]));
    fenster(art ? art.name : "Was ist ein Fraktal?", inhalt, "dialog--fraktal-info");
  }

  function vollbild(fraktalId, eintrag) {
    const el = K().el;
    const px = Math.min(window.innerWidth - 48, window.innerHeight - 200, 900);
    const c = Sh().fraktalBild(fraktalId, eintrag, Math.max(240, px));
    c.classList.add("fraktal-vollbild__bild");
    fenster((Sh().artikel(fraktalId) || { name: "Fraktal" }).name, [c], "dialog--fraktal-vollbild");
  }

  // Leichte Bewegung mit Maus oder Finger: das Fraktal folgt dem Zeiger ein Stück.
  function bewegen(buehne, bild) {
    if (ruhig.matches) return;
    let rahmen = 0, ziel = { x: 0, y: 0 };
    function setzen() {
      rahmen = 0;
      bild.style.transform = "translate(" + (ziel.x * -14).toFixed(1) + "px," + (ziel.y * -14).toFixed(1) + "px) scale(1.08) rotate(" + (ziel.x * 1.5).toFixed(2) + "deg)";
    }
    buehne.addEventListener("pointermove", function (e) {
      const r = buehne.getBoundingClientRect();
      ziel = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 };
      if (!rahmen) rahmen = requestAnimationFrame(setzen);
    });
    buehne.addEventListener("pointerleave", function () { ziel = { x: 0, y: 0 }; if (!rahmen) rahmen = requestAnimationFrame(setzen); });
  }

  function banner(aus, eintrag, ich) {
    const el = K().el;
    const f = aus.fraktal;
    const d = (eintrag && eintrag.daten) || {};
    const P = window.Fraktale ? window.Fraktale.palette(d.palette || "karton") : { bg: "#f7f2e6" };
    const info = el("button", { class: "profil-banner__info", type: "button", "aria-label": "Infos zum Fraktal", onclick: function (e) { e.stopPropagation(); infoFenster(f); } }, [el("span", { "aria-hidden": "true", text: "i" })]);
    if (!f) {
      // Ohne Fraktal: schlichte einfarbige Fläche wie ein leeres Titelbild.
      return el("section", { class: "profil-banner profil-banner--leer", "aria-label": "Profilbanner" }, [
        ich ? el("a", { class: "btn btn--klein profil-banner__waehlen", href: "#shop-fraktale", text: "Fraktal aussuchen" }) : null
      ]);
    }
    const bild = Sh().fraktalBild(f, eintrag, 720);
    bild.classList.add("profil-banner__bild");
    // Hintergrund: dieselbe Grafik groß und unscharf, damit die Seiten nicht leer bleiben.
    const hinten = el("canvas", { class: "profil-banner__hinten", width: "64", height: "64", "aria-hidden": "true" });
    function abmalen() {
      if (!bild.isConnected || !bild.width) return;
      try { hinten.getContext("2d").drawImage(bild, 0, 0, 64, 64); } catch (e) { /* egal */ }
    }
    setTimeout(abmalen, 250);
    setTimeout(abmalen, 1500);
    const buehne = el("button", { class: "profil-banner__buehne", type: "button", "aria-label": (Sh().artikel(f) || { name: "Fraktal" }).name + " im Vollbild ansehen", onclick: function () { vollbild(f, eintrag); } }, [bild]);
    bewegen(buehne, bild);
    return el("section", { class: "profil-banner", style: "--banner-bg:" + P.bg, "aria-label": "Fraktal" }, [hinten, buehne, info]);
  }

  // ---------- Kopf: Profilbild, Name, Zahnrad ----------
  function zahnrad() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const p = document.createElementNS(ns, "path");
    p.setAttribute("fill-rule", "evenodd");
    p.setAttribute("d", "M10.3 2h3.4l.5 2.6c.6.2 1.2.5 1.7.9l2.5-.9 1.7 2.9-2 1.8a7 7 0 0 1 0 1.9l2 1.8-1.7 2.9-2.5-.9c-.5.4-1.1.7-1.7.9l-.5 2.6h-3.4l-.5-2.6c-.6-.2-1.2-.5-1.7-.9l-2.5.9-1.7-2.9 2-1.8a7 7 0 0 1 0-1.9l-2-1.8 1.7-2.9 2.5.9c.5-.4 1.1-.7 1.7-.9ZM12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Z");
    svg.append(p);
    return svg;
  }

  function kopf(p, ich, daten) {
    const k = K(), el = k.el;
    const bildchen = S().avatar({ name: p.name || "Du", avatarPfad: p.avatarPfad, avatarDaten: p.avatarDaten }, 112);
    const d = Sh() ? Sh().deko(p) : { titel: "" };
    const seit = daten && daten.erstelltAm ? "Dabei seit " + St().monatFormat.format(new Date(daten.erstelltAm)) : null;
    return el("section", { class: "profil-kopf", "aria-label": "Name und Profilbild" }, [
      el("div", { class: "profil-kopf__bild" }, [Sh() ? Sh().rahmen(p, bildchen) : bildchen]),
      el("div", { class: "profil-kopf__text" }, [
        el("div", { class: "profil-kopf__zeile" }, [
          el("h1", { class: "profil-kopf__name" }, [Sh() ? Sh().nameKnoten({ ausgeruestet: p.ausgeruestet }, p.name || "Du") : (p.name || "Du")]),
          ich ? el("a", { class: "profil-kopf__zahnrad", href: "#einstellungen", "aria-label": "Einstellungen", title: "Einstellungen" }, [zahnrad()]) : null
        ]),
        el("p", { class: "profil-kopf__meta" }, [d.titel ? el("span", { class: "profil-kopf__titel", text: d.titel }) : null, seit ? el("span", { text: seit }) : null])
      ]),
      ich ? null : el("div", { class: "profil-kopf__aktionen" }, [
        el("a", { class: "btn btn--primary btn--klein", href: "#chat-" + p.id, text: "Nachricht" }),
        window.MatheDuell ? el("a", { class: "btn btn--klein", href: "#duell-neu-" + p.id, text: "Duell" }) : null,
        el("a", { class: "btn btn--quiet btn--klein", href: "#tausch-mit-" + p.id, text: "Karten tauschen" })
      ])
    ]);
  }

  // ---------- Streak-Kalender ----------
  function flammenSvg(klasse) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", klasse);
    const a = document.createElementNS(ns, "path");
    a.setAttribute("class", "aussen");
    a.setAttribute("d", "M12.6 2.2c.4 3-1.6 4.6-3 6.4C8.2 10.3 7 12 7 14.6 7 18.2 9.4 21 12.3 21c3.1 0 5.7-2.6 5.7-6.2 0-2.5-1.1-4.2-2.2-5.4-.2 1.6-.9 2.6-1.9 3 .5-3.9-.4-7.6-1.3-10.2Z");
    const i = document.createElementNS(ns, "path");
    i.setAttribute("class", "innen");
    i.setAttribute("d", "M12.2 13c1.6 1.4 2.8 2.7 2.8 4.3a2.8 2.8 0 0 1-5.6 0c0-1.2.7-2 1.4-2.6.2.8.6 1.2 1.1 1.3-.2-1-.1-2 .3-3Z");
    svg.append(a, i);
    return svg;
  }

  function kalender(daten, monat, steuerung) {
    const k = K(), el = k.el;
    const h = heute();
    const ende = monatsEnde(monat);
    const gelernt = new Set(daten.monat);
    const eis = new Set(daten.schutzTage);
    const aktiv = function (t) { return gelernt.has(t) || eis.has(t); };
    const tageImMonat = Number(ende.slice(8, 10));
    let alle = 0;
    for (let i = 0; i < tageImMonat; i++) if (aktiv(tagPlus(monat, i))) alle++;
    const gold = alle === tageImMonat && ende < h;
    const streakLebt = daten.streak > 0;

    const zellen = [];
    WT.forEach(function (w) { zellen.push(el("span", { class: "kalender__wt", "aria-hidden": "true", text: w })); });
    for (let i = 0; i < wochentag(monat); i++) zellen.push(el("span", { class: "kalender__leer", "aria-hidden": "true" }));
    let rekordBeschriftet = false;
    for (let i = 0; i < tageImMonat; i++) {
      const t = tagPlus(monat, i);
      const wt = wochentag(t);
      const an = aktiv(t);
      const offen = t === h && !an && streakLebt;
      const rekord = an && daten.rekordVon && t >= daten.rekordVon && t <= daten.rekordBis && M().tageZwischen(daten.rekordVon, daten.rekordBis) >= 1;
      const klassen = ["kalender__tag"];
      if (an) klassen.push(eis.has(t) && !gelernt.has(t) ? "ist-eis" : "ist-an");
      if (an && wt > 0 && aktiv(tagPlus(t, -1)) && i > 0) klassen.push("kette-links");
      if (an && wt < 6 && aktiv(tagPlus(t, 1)) && i < tageImMonat - 1) klassen.push("kette-rechts");
      if (offen) klassen.push("ist-offen");
      if (t === h) klassen.push("ist-heute");
      if (t > h) klassen.push("ist-zukunft");
      if (rekord) klassen.push("ist-rekord");
      const zustand = gelernt.has(t) ? "gelernt" : eis.has(t) ? "Streak-Schutz" : offen ? "heute noch offen" : t > h ? "" : "nicht gelernt";
      zellen.push(el("span", { class: klassen.join(" "), role: "gridcell", "aria-label": tagName.format(datum(t)) + (zustand ? ": " + zustand : "") + (rekord ? ", Teil der längsten Serie" : "") }, [
        an || offen ? flammenSvg("kalender__flamme") : null,
        el("span", { class: "kalender__zahl", "aria-hidden": "true", text: String(i + 1) }),
        rekord && !rekordBeschriftet && t === (daten.rekordVon > monat ? daten.rekordVon : monat) ? el("span", { class: "kalender__krone", "aria-hidden": "true", text: "Rekord" }) : null
      ]));
      if (rekord && !rekordBeschriftet && t === (daten.rekordVon > monat ? daten.rekordVon : monat)) rekordBeschriftet = true;
    }

    const titel = monatName.format(datum(monat));
    const zurueck = el("button", { class: "kalender__blaettern", type: "button", "aria-label": "Vorheriger Monat", disabled: steuerung.frueher ? null : "", onclick: function () { steuerung.gehe(-1); } }, ["‹"]);
    const vor = el("button", { class: "kalender__blaettern", type: "button", "aria-label": "Nächster Monat", disabled: steuerung.spaeter ? null : "", onclick: function () { steuerung.gehe(1); } }, ["›"]);

    return el("div", { class: "kalender" + (gold ? " ist-gold" : "") }, [
      el("div", { class: "kalender__kopf" }, [
        zurueck,
        el("p", { class: "kalender__monat", "aria-live": "polite", text: titel }),
        vor
      ]),
      el("div", { class: "kalender__raster", role: "grid", "aria-label": "Lerntage im " + titel }, zellen)
    ]);
  }

  function legende(gold) {
    const el = K().el;
    return el("ul", { class: "kalender__legende" }, [
        el("li", null, [el("span", { class: "legende legende--an", "aria-hidden": "true" }), "Gelernt"]),
        el("li", null, [el("span", { class: "legende legende--eis", "aria-hidden": "true" }), "Streak-Schutz"]),
        el("li", null, [el("span", { class: "legende legende--rekord", "aria-hidden": "true" }), "Längste Serie"]),
        el("li", null, [el("span", { class: "legende legende--gold", "aria-hidden": "true" }), "Ganzer Monat geschafft"])
      ]);
  }

  function streakSektion(daten, monat, steuerung) {
    const k = K(), el = k.el;
    const zahlen = el("div", { class: "profil-streak__seite" }, [
      el("h2", { id: "streak-titel", text: "Streak" }),
      el("dl", { class: "profil-streak__zahlen" }, [
        el("div", { class: "ist-aktuell" }, [el("dt", { text: "Aktuell" }), el("dd", null, [el("img", { src: "bilder/symbole/flamme.png", alt: "", width: "128", height: "128" }), el("span", { class: "num", text: k.zahl(daten.streak) }), el("span", { class: "profil-streak__einheit", text: daten.streak === 1 ? "Tag" : "Tage" })])]),
        el("div", null, [el("dt", { text: "Längste" }), el("dd", null, [el("span", { class: "num", text: k.zahl(daten.laengste) }), el("span", { class: "profil-streak__einheit", text: daten.laengste === 1 ? "Tag" : "Tage" })])])
      ]),
      daten.privat ? null : legende()
    ]);
    return el("section", { class: "profil-block profil-streak", id: "kalender", "aria-labelledby": "streak-titel" }, [
      zahlen,
      daten.privat ? el("p", { class: "profil-privat", text: "Der Kalender ist privat." }) : kalender(daten, monat, steuerung)
    ]);
  }

  // ---------- Kacheln (Fibonacci-Anordnung) ----------
  function kachel(groesse, titel, inhalt, href, klasse) {
    const el = K().el;
    const kopfZeile = el("h3", { class: "pkachel__titel", text: titel });
    const kinder = [kopfZeile].concat(inhalt);
    return href
      ? el("a", { class: "pkachel pkachel--" + groesse + (klasse ? " " + klasse : ""), href: href }, kinder)
      : el("div", { class: "pkachel pkachel--" + groesse + (klasse ? " " + klasse : "") }, kinder);
  }
  function gross(text, zusatz) {
    const el = K().el;
    return el("p", { class: "pkachel__wert" }, [el("span", { class: "num", text: text }), zusatz ? el("span", { class: "pkachel__einheit", text: zusatz }) : null]);
  }
  function klein(text) { return K().el("p", { class: "pkachel__unter", text: text }); }

  function kacheln(p, daten, ich) {
    const k = K(), el = k.el, m = M();
    const liste = [];

    // 2 x 2: XP der Woche
    if (daten.privat) {
      liste.push(kachel("gross", "XP diese Woche", [el("p", { class: "profil-privat", text: "Die Statistik ist privat." })], null, "pkachel--xp"));
    } else {
      const summe = daten.woche.reduce(function (a, t) { return a + t.xp; }, 0);
      liste.push(kachel("gross", "XP diese Woche", [gross(k.zahl(summe), "XP"), St().diagramm(daten.woche)], null, "pkachel--xp"));
    }

    // 1 x 1: Level
    const lv = k.level(daten.xp);
    const proLevel = (window.MatheApp && window.MatheApp.XP_PRO_LEVEL) || 100;
    const imLevel = daten.xp % proLevel;
    liste.push(kachel("klein", "Level", [gross(String(lv)), el("span", { class: "pkachel__balken", style: "--anteil:" + (imLevel / proLevel) }), klein(k.zahl(daten.xp) + " XP gesamt")], null, "pkachel--level"));

    // 1 x 1: Liga
    const liga = m.LIGEN[daten.liga] || m.LIGEN[0];
    liste.push(kachel("klein", "Liga", [
      el("div", { class: "pkachel__reihe" }, [m.ligaSchild(daten.liga, true), gross(liga.kurz)]),
      klein(daten.privat ? " " : "Woche " + (daten.ligaWochen || 1) + " · " + (daten.top3 || 0) + "× Top 3")
    ], ich ? "#liga" : null, "pkachel--liga"));

    // 1 x 1: Elo
    liste.push(kachel("klein", "Elo", [gross(daten.elo != null ? String(daten.elo) : "1000"), klein("Duell-Wertung")], ich ? "#rangliste-elo" : null, "pkachel--elo"));

    // 1 x 1: Achievements
    const gesamt = window.ERFOLGE ? window.ERFOLGE.liste.length : 0;
    liste.push(kachel("klein", "Achievements", [gross(String(daten.erfolge), "von " + gesamt),
      el("span", { class: "pkachel__balken", style: "--anteil:" + (gesamt ? daten.erfolge / gesamt : 0) })], ich ? "#erfolge" : null, "pkachel--erfolge"));

    // 2 x 1: Badges
    const badges = Sh() ? Sh().badges((p.ausgeruestet) || {}) : [];
    const E = Er();
    const plaetze = el("div", { class: "pkachel__badges" }, [0, 1, 2].map(function (i) {
      const b = badges[i] && E && E.badgeInfo(badges[i]);
      return b ? el("figure", { class: "badge-gezeigt" }, [E.badgeKnoten(badges[i], "gross"), el("figcaption", { text: b.name })])
        : el("span", { class: "badge-platz", "aria-hidden": "true" });
    }));
    liste.push(kachel("breit", "Badges", [plaetze].concat(ich && E ? [el("button", { class: "btn btn--klein pkachel__knopf", type: "button", text: "Badges wählen", onclick: E.badgesWaehlen })] : []), null, "pkachel--badges"));

    // 1 x 1: Sammelkarten
    const kartenGesamt = (window.KARTEN || []).length;
    liste.push(kachel("klein", "Sammelkarten", [gross(String(daten.karten), "von " + kartenGesamt), klein(ich ? "Zur Sammlung" : "Tauschen")], ich ? "#sammlung" : "#tausch-mit-" + p.id, "pkachel--karten"));

    // 1 x 1: Gedankenstriche (nur eigene)
    if (ich) {
      const ko = Sh() && Sh().konto();
      liste.push(kachel("klein", "Gedankenstriche", [
        el("p", { class: "pkachel__wert" }, [Sh() ? Sh().strich() : null, el("span", { class: "num", text: ko ? k.zahl(ko.gs) : "0" })]),
        klein(ko ? "Streak-Schutz " + ko.schutz + " / 2" : "Zum Shop")
      ], "#shop", "pkachel--gs"));
    }

    return el("section", { class: "profil-block", id: "statistik", "aria-labelledby": "kacheln-titel" }, [
      el("h2", { id: "kacheln-titel", class: "visually-hidden", text: "Statistik" }),
      el("div", { class: "pkacheln" + (ich ? "" : " pkacheln--fremd") }, liste)
    ]);
  }

  // ---------- Ansicht: Profil ----------
  let monatGewaehlt = null;

  function ansicht(personId, ziel) {
    const k = K(), el = k.el;
    const uid = k.online && k.nutzer() ? k.nutzer().id : null;
    if (personId && (!k.online || personId === uid)) { location.replace("#profil"); return; }
    const ich = !personId;
    k.navMarkieren(ich ? "profil" : "person");
    const huelle = el("div", { class: "profil-seite", "aria-live": "polite" }, [el("p", { class: "laden", role: "status", text: "Profil wird geladen." })]);
    k.seite([huelle], ich ? "Profil" : "Profil");
    const aktuell = location.hash;
    const monat = monatGewaehlt && monatGewaehlt.person === (personId || "ich") ? monatGewaehlt.monat : monatsAnfang(heute());

    const personP = ich
      ? (Sh() ? Sh().laden().catch(function () { return null; }) : Promise.resolve(null)).then(function (ko) {
          const s = k.stand();
          return { id: uid, name: s.name || "Du", avatarPfad: s.avatarPfad, avatarDaten: s.avatarDaten, ausgeruestet: ko ? ko.ausgeruestet : {}, eintrag: ko && ko.ausgeruestet.fraktal ? ko.besitz[ko.ausgeruestet.fraktal] : null };
        })
      : k.sb.from("profile").select("*").eq("id", personId).maybeSingle().then(function (a) {
          if (a.error) throw a.error;
          if (!a.data) throw { message: "Diese Person gibt es im Kurs nicht." };
          const r = a.data, aus = r.ausgeruestet || {};
          const p = { id: r.id, name: r.name, avatarPfad: r.avatar_pfad, ausgeruestet: aus, eintrag: null };
          if (!aus.fraktal) return p;
          return k.sb.from("besitz").select("stufe, daten").eq("user_id", r.id).eq("artikel", aus.fraktal).maybeSingle().then(function (b) { p.eintrag = b.data || null; return p; });
        });
    if (ich && Er()) Er().pruefen().catch(function () { /* egal */ });

    Promise.all([personP, datenLaden(personId, monat)]).then(function (r) {
      if (location.hash !== aktuell) return;
      const p = r[0], daten = r[1];
      document.title = (ich ? "Profil" : p.name) + " – Mathe-Vorabi";
      const frueheste = monatsAnfang(daten.erstelltAm ? new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date(daten.erstelltAm)) : tagPlus(heute(), k.online ? -365 : -60));
      const steuerung = {
        frueher: monat > frueheste,
        spaeter: monat < monatsAnfang(heute()),
        gehe: function (n) {
          monatGewaehlt = { person: personId || "ich", monat: monatPlus(monat, n) };
          const alt = huelle.querySelector("#kalender");
          datenLaden(personId, monatGewaehlt.monat).then(function (neu) {
            if (location.hash !== aktuell || !alt || !alt.isConnected) return;
            const st = { frueher: monatGewaehlt.monat > frueheste, spaeter: monatGewaehlt.monat < monatsAnfang(heute()), gehe: steuerung.gehe };
            const ersatz = streakSektion(neu, monatGewaehlt.monat, st);
            alt.replaceWith(ersatz);
            const knopf = ersatz.querySelector(n < 0 ? '[aria-label="Vorheriger Monat"]' : '[aria-label="Nächster Monat"]');
            if (knopf && !knopf.disabled) knopf.focus();
            else { const anderer = ersatz.querySelector(".kalender__blaettern:not([disabled])"); if (anderer) anderer.focus(); }
          }, function (f) { alt.append(el("p", { class: "hinweis hinweis--fehler", text: k.fehlerText(f) })); });
        }
      };
      huelle.replaceChildren.apply(huelle, [
        ich ? null : el("a", { class: "zurueck", href: "#rangliste", text: "Rangliste" }),
        banner(p.ausgeruestet || {}, p.eintrag, ich),
        kopf(p, ich, daten),
        streakSektion(daten, monat, steuerung),
        kacheln(p, daten, ich),
        daten.ohneSkript ? el("p", { class: "hinweis", text: "Für Eisflammen, die längste Serie und Profile der anderen muss Tristan supabase/10-profil.sql in Supabase ausführen." }) : null
      ].filter(Boolean));
      const h1 = huelle.querySelector("h1");
      if (h1) { h1.setAttribute("tabindex", "-1"); if (!ziel) h1.focus({ preventScroll: true }); }
      if (ziel) {
        const z = huelle.querySelector(ziel);
        if (z) { z.setAttribute("tabindex", "-1"); z.scrollIntoView({ block: "start", behavior: ruhig.matches ? "auto" : "smooth" }); z.focus({ preventScroll: true }); }
      }
    }).catch(function (f) {
      if (location.hash !== aktuell) return;
      huelle.replaceChildren(el("div", { class: "hinweis hinweis--fehler", role: "alert" }, [
        el("p", { text: istOhneSkript(f) ? "Die Datenbank ist noch nicht auf dem neuesten Stand. Tristan muss supabase/10-profil.sql in Supabase ausführen." : (f && f.message && !/[a-z]_[a-z]/.test(f.message) ? f.message : k.fehlerText(f)) }),
        el("button", { class: "btn btn--klein", type: "button", text: "Nochmal laden", onclick: function () { ansicht(personId, ziel); } })
      ]));
    });
  }

  // ---------- Ansicht: Einstellungen ----------
  function ansichtEinstellungen() {
    const k = K(), el = k.el;
    k.navMarkieren("einstellungen");
    const s = k.stand();

    // Profilbild
    const bildHuelle = el("div", { class: "einstellung__bild" });
    const datei = el("input", { type: "file", accept: "image/jpeg,image/png,image/webp,image/heic,image/*", id: "profilbild-datei", class: "visually-hidden" });
    const waehlen = el("label", { class: "btn btn--primary btn--klein", for: "profilbild-datei", text: "Bild wählen" });
    const entfernen = el("button", { class: "btn btn--quiet btn--klein", type: "button", text: "Bild entfernen" });
    const bildMeldung = el("p", { class: "feld__hilfe", "aria-live": "polite" });
    function bildZeichnen() {
      const bildchen = S().avatar({ name: s.name || "Du", avatarPfad: s.avatarPfad, avatarDaten: s.avatarDaten }, 88);
      const ko = Sh() && Sh().konto();
      bildHuelle.replaceChildren(ko ? Sh().rahmen({ ausgeruestet: ko.ausgeruestet }, bildchen) : bildchen);
      entfernen.hidden = !(s.avatarPfad || s.avatarDaten);
      S().kopfProfil();
    }
    datei.addEventListener("change", async function () {
      const f = datei.files && datei.files[0];
      datei.value = "";
      if (!f) return;
      bildMeldung.classList.remove("ist-fehler");
      bildMeldung.textContent = "Bild wird hochgeladen.";
      try { await S().profilbildSetzen(f); bildMeldung.textContent = "Neues Profilbild gespeichert."; bildZeichnen(); }
      catch (fehler) { bildMeldung.classList.add("ist-fehler"); bildMeldung.textContent = k.fehlerText(fehler); }
    });
    entfernen.addEventListener("click", async function () {
      entfernen.disabled = true;
      try { await S().profilbildEntfernen(); bildMeldung.textContent = "Profilbild entfernt."; bildZeichnen(); }
      catch (fehler) { bildMeldung.classList.add("ist-fehler"); bildMeldung.textContent = k.fehlerText(fehler); }
      entfernen.disabled = false;
    });

    // Name
    const nameInput = el("input", { id: "profil-name", type: "text", maxlength: "24", autocomplete: "nickname", value: s.name || "" });
    const nameMeldung = el("p", { class: "feld__hilfe", "aria-live": "polite" });
    const nameForm = el("form", { class: "name-form name-form--profil", novalidate: "" }, [
      el("div", { class: "feld__zeile" }, [nameInput, el("button", { class: "btn btn--quiet", type: "submit", text: "Speichern" })]),
      nameMeldung
    ]);
    nameForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      const v = nameInput.value.trim();
      nameMeldung.classList.add("ist-fehler");
      if (!v) { nameMeldung.textContent = "Der Name darf nicht leer sein."; nameInput.focus(); return; }
      if (k.online) {
        const a = await k.sb.from("profile").update({ name: v }).eq("id", k.nutzer().id);
        if (a.error) { nameMeldung.textContent = k.fehlerText(a.error); return; }
        S().personenNeu();
      }
      s.name = v;
      k.sichern();
      nameMeldung.classList.remove("ist-fehler");
      nameMeldung.textContent = "Gespeichert.";
      bildZeichnen();
    });

    // Badges und Fraktal
    const badgeHuelle = el("div", { class: "pkachel__badges pkachel__badges--klein" });
    const fraktalLink = el("a", { class: "btn btn--klein", href: "#shop-fraktale", text: "Fraktal aussuchen" });
    function sammlungZeichnen() {
      const ko = Sh() && Sh().konto();
      const E = Er();
      const badges = Sh() ? Sh().badges() : [];
      badgeHuelle.replaceChildren.apply(badgeHuelle, [0, 1, 2].map(function (i) {
        return badges[i] && E ? E.badgeKnoten(badges[i], "mittel") : el("span", { class: "badge-platz badge-platz--klein", "aria-hidden": "true" });
      }));
      const f = ko && ko.ausgeruestet.fraktal;
      if (f) { fraktalLink.href = "#fraktal-" + f.split(":")[1]; fraktalLink.textContent = "Fraktal bearbeiten"; }
    }

    // Statistik privat
    const privat = el("input", { type: "checkbox", id: "statistik-privat", class: "schalter__eingabe" });
    const privatMeldung = el("p", { class: "feld__hilfe", "aria-live": "polite" });
    privat.disabled = true;
    privat.addEventListener("change", async function () {
      privat.disabled = true;
      privatMeldung.classList.remove("ist-fehler");
      const a = await k.sb.from("profile").update({ statistik_privat: privat.checked }).eq("id", k.nutzer().id);
      privat.disabled = false;
      if (a.error) {
        privat.checked = !privat.checked;
        privatMeldung.classList.add("ist-fehler");
        privatMeldung.textContent = istOhneSkript(a.error) ? "Dafür muss Tristan supabase/10-profil.sql in Supabase ausführen." : k.fehlerText(a.error);
        return;
      }
      privatMeldung.textContent = privat.checked ? "Nur du siehst jetzt deinen Kalender und deine Statistik." : "Alle im Kurs sehen deinen Kalender und deine Statistik.";
    });

    // Nachrichten: wer darf mir schreiben (supabase/11-erklaeren-dm.sql)
    const dmMeldung = el("p", { class: "feld__hilfe", "aria-live": "polite" });
    const dmModi = [["alle", "Alle aus dem Kurs"], ["ausgewaehlte", "Alle außer ausgewählten Personen"], ["niemand", "Niemand"]];
    const dmRadios = dmModi.map(function (m) { return el("input", { type: "radio", name: "dm-modus", id: "dm-" + m[0], value: m[0], disabled: "" }); });
    const dmListe = el("ul", { class: "dm-sperrliste", "aria-label": "Personen, die dir nicht schreiben dürfen" });
    const dmListeHuelle = el("div", { class: "dm-sperren", hidden: "" }, [el("p", { class: "dm-sperren__titel", text: "Diese Personen dürfen dir nicht schreiben:" }), dmListe]);
    const dmAnonym = el("input", { type: "checkbox", id: "dm-anonym", class: "schalter__eingabe", disabled: "" });
    function dmFehler(f) {
      dmMeldung.classList.add("ist-fehler");
      dmMeldung.textContent = istOhneSkript(f) || /dm_modus|dm_anonym|dm_sperren/.test((f && f.message) || "") ? "Dafür muss Tristan supabase/11-erklaeren-dm.sql in Supabase ausführen." : k.fehlerText(f);
    }
    function dmModusSetzen(modus) { dmListeHuelle.hidden = modus !== "ausgewaehlte"; }
    dmRadios.forEach(function (r) {
      r.addEventListener("change", async function () {
        if (!r.checked) return;
        dmMeldung.classList.remove("ist-fehler");
        dmModusSetzen(r.value);
        const a = await k.sb.from("profile").update({ dm_modus: r.value }).eq("id", k.nutzer().id);
        if (a.error) return dmFehler(a.error);
        S().personenNeu();
        dmMeldung.textContent = r.value === "alle" ? "Alle aus dem Kurs können dir schreiben." : r.value === "niemand" ? "Niemand kann dir jetzt neue Nachrichten schicken." : "Hake an, wer dir nicht schreiben darf.";
      });
    });
    dmAnonym.addEventListener("change", async function () {
      dmMeldung.classList.remove("ist-fehler");
      const a = await k.sb.from("profile").update({ dm_anonym: dmAnonym.checked }).eq("id", k.nutzer().id);
      if (a.error) { dmAnonym.checked = !dmAnonym.checked; return dmFehler(a.error); }
      S().personenNeu();
      dmMeldung.textContent = dmAnonym.checked ? "Andere können dir anonyme Fragen schicken." : "Anonyme Fragen sind jetzt aus.";
    });
    function dmLaden() {
      Promise.all([
        k.sb.from("profile").select("dm_modus, dm_anonym").eq("id", k.nutzer().id).maybeSingle(),
        k.sb.from("dm_sperren").select("gesperrt"),
        S().personenLaden ? S().personenLaden(true) : Promise.resolve(new Map())
      ]).then(function (r) {
        if (r[0].error) return dmFehler(r[0].error);
        if (r[1].error) return dmFehler(r[1].error);
        const modus = (r[0].data && r[0].data.dm_modus) || "alle";
        dmRadios.forEach(function (x) { x.disabled = false; x.checked = x.value === modus; });
        dmAnonym.disabled = false;
        dmAnonym.checked = !(r[0].data && r[0].data.dm_anonym === false);
        dmModusSetzen(modus);
        const gesperrt = new Set(r[1].data.map(function (x) { return x.gesperrt; }));
        const andere = Array.from(r[2].values()).filter(function (x) { return x.id !== k.nutzer().id; });
        dmListe.replaceChildren.apply(dmListe, andere.length ? andere.map(function (x) {
          const box = el("input", { type: "checkbox", id: "dm-sperre-" + x.id });
          box.checked = gesperrt.has(x.id);
          box.addEventListener("change", async function () {
            box.disabled = true;
            dmMeldung.classList.remove("ist-fehler");
            const a = box.checked
              ? await k.sb.from("dm_sperren").insert({ gesperrt: x.id })
              : await k.sb.from("dm_sperren").delete().eq("gesperrt", x.id);
            box.disabled = false;
            if (a.error) { box.checked = !box.checked; return dmFehler(a.error); }
            dmMeldung.textContent = box.checked ? x.name + " kann dir nicht mehr schreiben." : x.name + " kann dir wieder schreiben.";
          });
          return el("li", null, [el("label", { class: "dm-sperre", for: "dm-sperre-" + x.id }, [box, S().avatar(x, 32), el("span", { text: x.name })])]);
        }) : [el("li", { class: "feld__hilfe", text: "Noch niemand sonst im Kurs." })]);
      }).catch(dmFehler);
    }

    function abschnitt(titel, inhalt, id) {
      return el("section", { class: "einstellung", "aria-labelledby": id }, [el("h2", { id: id, class: "einstellung__titel", text: titel })].concat(inhalt));
    }
    const abmelden = document.getElementById("abmelden");
    k.seite([
      el("div", { class: "kopf kopf--schmal" }, [el("a", { class: "zurueck", href: "#profil", text: "Profil" }), el("h1", { text: "Einstellungen" })]),
      el("div", { class: "einstellungen" }, [
        abschnitt("Profilbild", [el("div", { class: "einstellung__reihe" }, [bildHuelle, el("div", { class: "aktionen" }, [datei, waehlen, entfernen])]), bildMeldung], "e-bild"),
        abschnitt("Name in der Rangliste", [el("label", { class: "visually-hidden", for: "profil-name", text: "Name in der Rangliste" }), nameForm], "e-name"),
        abschnitt("Badges im Profil", [el("div", { class: "einstellung__reihe" }, [badgeHuelle, Er() ? el("button", { class: "btn btn--klein", type: "button", text: "Badges wählen", onclick: Er().badgesWaehlen }) : null])], "e-badges"),
        abschnitt("Fraktal", [el("div", { class: "aktionen" }, [fraktalLink])], "e-fraktal"),
        k.online ? abschnitt("Sichtbarkeit", [
          el("label", { class: "schalter", for: "statistik-privat" }, [privat, el("span", { class: "schalter__bahn", "aria-hidden": "true" }), el("span", { text: "Kalender und Statistik vor anderen verbergen" })]),
          privatMeldung
        ], "e-sicht") : null,
        k.online ? abschnitt("Nachrichten", [
          el("fieldset", { class: "dm-modus" }, [el("legend", { text: "Wer darf dir schreiben?" })].concat(dmModi.map(function (m, i) {
            return el("label", { class: "dm-modus__wahl", for: "dm-" + m[0] }, [dmRadios[i], el("span", { text: m[1] })]);
          }))),
          dmListeHuelle,
          el("label", { class: "schalter", for: "dm-anonym" }, [dmAnonym, el("span", { class: "schalter__bahn", "aria-hidden": "true" }), el("span", { text: "Anonyme Fragen erlauben" })]),
          dmMeldung
        ], "e-dm") : null,
        k.online && k.nutzer() && abmelden ? abschnitt("Konto", [el("button", { class: "btn btn--quiet", type: "button", text: "Abmelden", onclick: function () { abmelden.click(); } })], "e-konto") : null
      ])
    ], "Einstellungen");
    bildZeichnen();
    sammlungZeichnen();
    if (Sh()) Sh().laden().then(function () { if (location.hash === "#einstellungen") { sammlungZeichnen(); bildZeichnen(); } }, function () { /* egal */ });
    if (k.online) dmLaden();
    if (k.online) {
      k.sb.from("profile").select("statistik_privat").eq("id", k.nutzer().id).maybeSingle().then(function (a) {
        if (a.error) { privatMeldung.textContent = istOhneSkript(a.error) ? "Dafür muss Tristan supabase/10-profil.sql in Supabase ausführen." : k.fehlerText(a.error); return; }
        privat.checked = !!(a.data && a.data.statistik_privat);
        privat.disabled = false;
      });
    }
  }

  // ---------- Herz in der Kopfleiste: Leben erklären ----------
  function lebenFenster() {
    const el = K().el, L = window.Lernpfad;
    const l = L && L.leben ? L.leben() : { anzahl: 5, naechstesIn: 0 };
    const min = Math.ceil(l.naechstesIn / 60000);
    let dlg = null;
    const inhalt = [
      el("p", { class: "leben-info__zahl" }, [el("img", { src: "bilder/symbole/herz.png", alt: "", width: "128", height: "128" }), el("span", { class: "num", text: String(l.anzahl) }), " von 5 Leben"]),
      el("ul", { class: "regel-liste" }, [
        el("li", { text: "Jeder Fehler in einer Übung oder einem Test im Lernpfad kostet ein Leben." }),
        el("li", { text: "Alle 30 Minuten kommt eins zurück." }),
        l.anzahl < 5 && min > 0 ? el("li", { text: "Das nächste kommt in " + (min === 1 ? "1 Minute" : min + " Minuten") + "." }) : null
      ])
    ];
    if (l.anzahl < 5 && Sh() && Sh().lebenKnopf) inhalt.push(Sh().lebenKnopf(function () { if (dlg) dlg.close(); }));
    dlg = fenster("Leben", inhalt, "dialog--leben");
  }
  const lebenKnopf = document.getElementById("leben-knopf");
  if (lebenKnopf) lebenKnopf.addEventListener("click", function () { if (K() && Sh()) lebenFenster(); });

  // ---------- Router ----------
  function route(h) {
    let m;
    if (h === "profil") { ansicht(null, null); return true; }
    if (h === "profil-streak") { ansicht(null, "#kalender"); return true; }
    if (h === "profil-statistik") { ansicht(null, "#statistik"); return true; }
    if (h === "einstellungen") { ansichtEinstellungen(); return true; }
    if ((m = h.match(new RegExp("^person-(" + UUID + ")$")))) { ansicht(m[1], null); return true; }
    return false;
  }

  window.MatheProfil = { route: route, FAKTEN: FAKTEN };
})();
