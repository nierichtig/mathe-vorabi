// Statistik-Tab der Startseite (#statistik): Profilkopf, XP der letzten 7 Tage als Linie
// und vier Kacheln (Streak, Gesamt-XP, Liga mit Wochen, Top-3-Platzierungen).
// Datenbank: supabase/07-statistik.sql (RPC statistik_laden). Braucht window.MatheKern und window.MatheMenue.
(function () {
  "use strict";

  const K = function () { return window.MatheKern; };
  const M = function () { return window.MatheMenue; };
  const SVG = "http://www.w3.org/2000/svg";
  const WT = ["S", "M", "D", "M", "D", "F", "S"]; // Sonntag zuerst, wie getUTCDay()
  const WT_LANG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
  const monatFormat = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric", timeZone: "Europe/Berlin" });

  let cache = null;
  document.addEventListener("mv:lektion-fertig", function () { cache = null; });
  document.addEventListener("mv:feed-antwort", function () { cache = null; });

  function svg(tag, attrs, kinder) {
    const n = document.createElementNS(SVG, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    (kinder || []).forEach(function (c) { n.append(c); });
    return n;
  }

  function ohneSkript(f) {
    return /statistik_laden|liga_verlauf|schema cache|does not exist|Could not find the function/i.test((f && f.message) || "");
  }

  // ---------- Daten ----------
  function letzteSiebenTage(nachTag) {
    const heute = M().berlinHeute();
    const tage = [];
    for (let i = 6; i >= 0; i--) {
      const t = M().tagPlus(heute, -i);
      tage.push({ tag: t, xp: nachTag[t] || 0 });
    }
    return tage;
  }

  function laden() {
    const k = K();
    if (!k.online) {
      const s = k.stand();
      const nachTag = {};
      Object.keys(s.lerntage || {}).forEach(function (t) { nachTag[t] = s.lerntage[t].xp || 0; });
      const S = window.MatheSozial;
      return Promise.resolve({
        tage: letzteSiebenTage(nachTag), xp: s.xp || 0,
        streak: S ? S.streakStand().tage : 0,
        erstellt_am: null, liga: 0, liga_wochen: 1, top3: 0
      });
    }
    if (cache && Date.now() - cache.zeit < 30000) return Promise.resolve(cache.daten);
    return k.sb.rpc("statistik_laden").then(function (a) {
      if (a.error) throw a.error;
      const d = a.data || {};
      const nachTag = {};
      (d.tage || []).forEach(function (r) { nachTag[r.tag] = Number(r.xp) || 0; });
      const S = window.MatheSozial;
      const daten = {
        tage: letzteSiebenTage(nachTag), xp: d.xp || 0,
        streak: S && S.effektiveStreak ? S.effektiveStreak(d.streak, d.letzter_lerntag, d.streak_schutz) : d.streak || 0,
        erstellt_am: d.erstellt_am, liga: d.liga || 0, liga_wochen: d.liga_wochen || 1, top3: d.top3 || 0
      };
      cache = { zeit: Date.now(), daten: daten };
      return daten;
    });
  }

  // ---------- Diagramm: XP pro Tag ----------
  // Runde Schrittweite, damit drei Abstände über dem Maximum liegen.
  function schritt(max) {
    const roh = Math.max(max, 30) / 3;
    const basis = Math.pow(10, Math.floor(Math.log10(roh)));
    const stufen = [1, 2, 2.5, 4, 5, 8, 10];
    for (let i = 0; i < stufen.length; i++) if (stufen[i] * basis >= roh) return stufen[i] * basis;
    return 10 * basis;
  }

  function diagramm(tage) {
    const B = 360, H = 200, links = 44, rechts = 14, oben = 14, unten = 34;
    const max = Math.max.apply(null, tage.map(function (t) { return t.xp; }));
    const st = schritt(max);
    const top = st * 3;
    const breite = B - links - rechts, hoehe = H - oben - unten;
    const x = function (i) { return links + (breite * i) / (tage.length - 1); };
    const y = function (v) { return oben + hoehe - (hoehe * v) / top; };

    const teile = [];
    for (let g = 0; g <= 3; g++) {
      const v = st * g, gy = y(v);
      teile.push(svg("line", { x1: links, x2: B - rechts, y1: gy, y2: gy, class: "xp-diagramm__linie" }));
      const text = svg("text", { x: links - 10, y: gy + 5, class: "xp-diagramm__achse", "text-anchor": "end" });
      text.textContent = K().zahl(v);
      teile.push(text);
    }
    tage.forEach(function (t, i) {
      const text = svg("text", { x: x(i), y: H - 8, class: "xp-diagramm__achse" + (i === tage.length - 1 ? " ist-heute" : ""), "text-anchor": "middle" });
      text.textContent = WT[new Date(t.tag + "T12:00:00Z").getUTCDay()];
      teile.push(text);
    });
    teile.push(svg("polyline", { points: tage.map(function (t, i) { return x(i) + "," + y(t.xp); }).join(" "), class: "xp-diagramm__verlauf" }));
    tage.forEach(function (t, i) {
      const punkt = svg("circle", { cx: x(i), cy: y(t.xp), r: 6, class: "xp-diagramm__punkt" });
      const titel = svg("title");
      titel.textContent = WT_LANG[new Date(t.tag + "T12:00:00Z").getUTCDay()] + ": " + K().zahl(t.xp) + " XP";
      punkt.append(titel);
      teile.push(punkt);
    });

    const beschreibung = tage.map(function (t) {
      return WT_LANG[new Date(t.tag + "T12:00:00Z").getUTCDay()] + " " + t.xp + " XP";
    }).join(", ");
    return svg("svg", { viewBox: "0 0 " + B + " " + H, class: "xp-diagramm", role: "img", "aria-label": "XP der letzten 7 Tage: " + beschreibung }, teile);
  }

  // ---------- Symbole der Kacheln ----------
  function flamme() {
    return svg("svg", { viewBox: "0 0 24 24", class: "stat-kachel__symbol stat-kachel__symbol--flamme", "aria-hidden": "true" }, [
      svg("path", { d: "M12.6 2.2c.4 3-1.6 4.6-3 6.4C8.2 10.3 7 12 7 14.6 7 18.2 9.4 21 12.3 21c3.1 0 5.7-2.6 5.7-6.2 0-2.5-1.1-4.2-2.2-5.4-.2 1.6-.9 2.6-1.9 3 .5-3.9-.4-7.6-1.3-10.2Z", class: "aussen" }),
      svg("path", { d: "M12.2 13c1.6 1.4 2.8 2.7 2.8 4.3a2.8 2.8 0 0 1-5.6 0c0-1.2.7-2 1.4-2.6.2.8.6 1.2 1.1 1.3-.2-1-.1-2 .3-3Z", class: "innen" })
    ]);
  }
  function blitz() {
    return svg("svg", { viewBox: "0 0 24 24", class: "stat-kachel__symbol stat-kachel__symbol--blitz", "aria-hidden": "true" }, [
      svg("path", { d: "M13.5 2 4.5 13.5h6l-1.5 8.5 10-12.5h-6.2Z" })
    ]);
  }
  function medaille() {
    return svg("svg", { viewBox: "0 0 24 24", class: "stat-kachel__symbol stat-kachel__symbol--medaille", "aria-hidden": "true" }, [
      svg("path", { d: "M7 13.5 5 22l4-2 1.5 3 1.5-8ZM17 13.5l2 8.5-4-2-1.5 3-1.5-8Z", class: "band" }),
      svg("circle", { cx: "12", cy: "9.5", r: "7.5", class: "aussen" }),
      svg("circle", { cx: "12", cy: "9.5", r: "4.6", class: "innen" })
    ]);
  }

  function kachel(symbol, wert, name, badge, klasse) {
    const el = K().el;
    return el("li", { class: "stat-kachel" + (klasse ? " " + klasse : "") }, [
      badge ? el("span", { class: "stat-kachel__badge", text: badge }) : null,
      symbol,
      el("span", { class: "stat-kachel__text" }, [
        el("span", { class: "stat-kachel__wert num", text: wert }),
        el("span", { class: "stat-kachel__name", text: name })
      ])
    ]);
  }

  // ---------- Ansicht ----------
  function ansicht() {
    const k = K(), el = k.el, m = M();
    k.navMarkieren("statistik");
    const s = k.stand();
    const blatt = el("div", { class: "statistik", "aria-live": "polite" }, [el("p", { class: "laden", role: "status", text: "Deine Statistik wird geladen." })]);
    k.seite([
      el("div", { class: "start" }, [
        el("div", { class: "start__kopf" }, [el("h1", { text: s.name ? "Hallo, " + s.name : "Hallo" })]),
        m.startTabs("statistik"),
        blatt
      ])
    ], "Statistik");

    laden().then(function (d) {
      if (location.hash !== "#statistik") return;
      const S = window.MatheSozial;
      const liga = m.LIGEN[d.liga] || m.LIGEN[0];
      const summe = d.tage.reduce(function (a, t) { return a + t.xp; }, 0);

      const kopf = el("section", { class: "stat-profil", "aria-label": "Profil" }, [
        el("div", { class: "stat-profil__text" }, [
          el("h2", { class: "stat-profil__name", text: s.name || "Du" }),
          d.erstellt_am ? el("p", { class: "stat-profil__seit", text: "Dabei seit " + monatFormat.format(new Date(d.erstellt_am)) }) : null
        ]),
        el("a", { class: "stat-profil__bild", href: "#profil", "aria-label": "Profil bearbeiten" }, [
          S ? S.avatar({ name: s.name || "Du", avatarPfad: s.avatarPfad, avatarDaten: s.avatarDaten }, 72) : null
        ])
      ]);

      const woche = el("section", { class: "stat-block", "aria-labelledby": "stat-woche" }, [
        el("h2", { id: "stat-woche", text: "XP diese Woche" }),
        el("div", { class: "xp-karte" }, [
          el("div", { class: "xp-karte__kopf" }, [
            el("span", { class: "xp-karte__du" }, [el("span", { class: "xp-karte__punkt", "aria-hidden": "true" }), "Du"]),
            el("span", { class: "xp-karte__summe" }, [el("span", { class: "num", text: k.zahl(summe) }), " XP"])
          ]),
          diagramm(d.tage)
        ])
      ]);

      const zahlen = el("section", { class: "stat-block", "aria-labelledby": "stat-zahlen" }, [
        el("h2", { id: "stat-zahlen", text: "Statistik" }),
        el("ul", { class: "stat-raster" }, [
          kachel(flamme(), k.zahl(d.streak), d.streak === 1 ? "Tag Streak" : "Tage Streak"),
          kachel(blitz(), k.zahl(d.xp), "Gesamt-XP"),
          kachel(m.ligaSchild(d.liga, true), liga.kurz, "Aktuelle Liga", "Woche " + d.liga_wochen, "stat-kachel--liga"),
          kachel(medaille(), k.zahl(d.top3), "Top-3-Plätze")
        ])
      ]);

      blatt.replaceChildren(kopf, woche, zahlen);
    }, function (f) {
      if (location.hash !== "#statistik") return;
      blatt.replaceChildren(el("div", { class: "hinweis hinweis--fehler", role: "alert" }, [
        el("p", { text: ohneSkript(f) ? "Die Datenbank ist noch nicht auf dem neuesten Stand. Tristan muss supabase/07-statistik.sql in Supabase ausführen." : k.fehlerText(f) }),
        el("button", { class: "btn btn--klein", type: "button", text: "Nochmal laden", onclick: function () { cache = null; ansicht(); } })
      ]));
    });
  }

  window.MatheStatistik = {
    ansicht: ansicht,
    abgemeldet: function () { cache = null; }
  };
})();
