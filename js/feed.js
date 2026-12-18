// Feed (#feed): endlos scrollen durch Slideshows aus den Erklärkarten, kurze Aufgaben
// und interaktive Seiten mit Schiebereglern. Datenbank: supabase/04-boss-liga.sql
// (feed_antwort: 2 XP pro richtiger Aufgabe, einmal pro Tag; feed_zeit_melden: Scrollzeit).
(function () {
  "use strict";

  const K = function () { return window.MatheKern; };
  const A = function () { return window.MatheApp; };
  const SVG = "http://www.w3.org/2000/svg";
  const XP_FEED = 2;
  const ZEIT_KEY = "mathe-vorabi-feed-zeit-v1";
  const GELOEST_KEY = "mathe-vorabi-feed-geloest-v1";
  const PAKET = 6;

  function heute() { return window.MatheMenue ? window.MatheMenue.berlinHeute() : new Date().toISOString().slice(0, 10); }
  function lesen(key) { try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { return null; } }
  function schreiben(key, wert) { try { localStorage.setItem(key, JSON.stringify(wert)); } catch (e) { /* privater Modus */ } }
  function komma(x, stellen) {
    const n = Number(x.toFixed(stellen == null ? 2 : stellen));
    return (Object.is(n, -0) ? 0 : n).toLocaleString("de-DE", { maximumFractionDigits: stellen == null ? 2 : stellen });
  }
  function texZahl(x, stellen) { return komma(x, stellen).replace(",", "{,}"); }

  // ---------- Scrollzeit ----------
  let zeitStart = null, zeitOffen = 0, zeitTimer = null;
  function zeitLokal() {
    const z = lesen(ZEIT_KEY);
    return z && z.tag === heute() ? z : { tag: heute(), sekunden: 0 };
  }
  function heuteSekunden() { return zeitLokal().sekunden + zeitOffen + (zeitStart ? Math.round((Date.now() - zeitStart) / 1000) : 0); }
  function zeitAnhalten() {
    if (zeitStart) { zeitOffen += Math.round((Date.now() - zeitStart) / 1000); zeitStart = null; }
  }
  function zeitMelden() {
    zeitAnhalten();
    const sek = Math.min(120, zeitOffen);
    zeitOffen -= sek;
    if (sek <= 0) return;
    const z = zeitLokal();
    z.sekunden += sek;
    schreiben(ZEIT_KEY, z);
    const k = K();
    if (k && k.online && k.nutzer()) k.sb.rpc("feed_zeit_melden", { p_sekunden: sek }).then(function () {}, function () {});
  }
  function zeitLaeuft() {
    if (!zeitStart && document.visibilityState === "visible") zeitStart = Date.now();
    if (!zeitTimer) zeitTimer = setInterval(function () {
      if (!imFeed()) return;
      zeitMelden();
      if (document.visibilityState === "visible") zeitStart = Date.now();
    }, 30000);
  }
  function zeitStopp() {
    if (zeitTimer) { clearInterval(zeitTimer); zeitTimer = null; }
    zeitMelden();
  }
  document.addEventListener("visibilitychange", function () {
    if (!imFeed()) return;
    if (document.visibilityState === "visible") zeitStart = Date.now();
    else zeitMelden();
  });
  function imFeed() { return location.hash === "#feed"; }

  // ---------- Inhalte sammeln ----------
  function mischen(a) { return A().mischen(a); }
  function pools() {
    const L = window.Lernpfad;
    const slides = [], aufgaben = {}, alleAufgaben = [];
    (L && L.einheiten ? L.einheiten() : []).forEach(function (x) {
      aufgaben[x.einheit.id] = [];
      (x.einheit.lektionen || []).forEach(function (l) {
        if (l.typ === "input" && l.karten && l.karten.length) slides.push({ art: "slides", abschnitt: x.abschnitt, einheit: x.einheit, lektion: l });
        (l.aufgaben || []).forEach(function (a, i) {
          if (a.typ !== "mc" && a.typ !== "zahl") return;
          const eintrag = { art: "aufgabe", abschnitt: x.abschnitt, einheit: x.einheit, lektion: l, aufgabe: a, id: l.id + ":" + i };
          aufgaben[x.einheit.id].push(eintrag);
          alleAufgaben.push(eintrag);
        });
      });
    });
    return { slides: slides, aufgaben: aufgaben, alle: alleAufgaben };
  }

  // Reihenfolge: Slideshow, eine Aufgabe zur selben Einheit, eine beliebige Aufgabe; jede zweite Runde eine interaktive Seite.
  function quelle() {
    const p = pools();
    let slides = [], alle = [], inter = [], runde = 0;
    const benutzt = new Set();
    function naechsteSlide() { if (!slides.length) slides = mischen(p.slides); return slides.pop(); }
    function naechsteAufgabe(einheitId) {
      const passend = (p.aufgaben[einheitId] || []).filter(function (a) { return !benutzt.has(a.id); });
      let a = passend.length ? passend[Math.floor(Math.random() * passend.length)] : null;
      for (let runde = 0; !a && runde < 2; runde++) {
        while (alle.length && !a) { const c = alle.pop(); if (!benutzt.has(c.id)) a = c; }
        if (!a) { alle = mischen(p.alle); if (runde > 0 || alle.every(function (c) { return benutzt.has(c.id); })) benutzt.clear(); }
      }
      if (a) benutzt.add(a.id);
      return a;
    }
    function naechsteInteraktiv() { if (!inter.length) inter = mischen(Object.keys(INTERAKTIV)); return { art: "interaktiv", typ: inter.pop() }; }
    return function () {
      const block = [];
      const s = naechsteSlide();
      if (runde === 0) block.push(naechsteInteraktiv());
      if (s) block.push(s);
      const a1 = naechsteAufgabe(s ? s.einheit.id : null);
      if (a1) block.push(a1);
      if (runde % 2 === 1) block.push(naechsteInteraktiv());
      const a2 = naechsteAufgabe(null);
      if (a2) block.push(a2);
      runde++;
      return block;
    };
  }

  // ---------- Karten-Kopf ----------
  function kopf(abschnittId, oben, titel, rechts) {
    const el = K().el;
    return el("header", { class: "feed-karte__kopf" }, [
      el("div", { class: "feed-karte__marke" }, [
        el("p", { class: "feed-karte__oben", text: oben }),
        el("h2", { class: "feed-karte__titel", text: titel })
      ]),
      rechts || null
    ]);
  }

  // ---------- Slideshow ----------
  function slideshow(x) {
    const el = K().el, L = window.Lernpfad;
    const karten = x.lektion.karten;
    const zaehler = el("p", { class: "feed-zaehler num", "aria-live": "polite", text: "1 / " + karten.length });
    const spur = el("div", { class: "feed-slides", tabindex: "0", "aria-label": "Erklärkarten, zum Blättern wischen" },
      karten.map(function (k, i) {
        return el("section", { class: "feed-slide", "aria-label": "Karte " + (i + 1) + " von " + karten.length }, L.kartenInhalt(k, "h3"));
      }));
    const punkte = el("div", { class: "feed-punkte", "aria-hidden": "true" }, karten.map(function (_, i) { return el("span", { class: i === 0 ? "ist-aktiv" : "" }); }));
    const zurueck = el("button", { class: "feed-pfeil feed-pfeil--zurueck", type: "button", "aria-label": "Vorherige Karte", disabled: "" }, [pfeil()]);
    const weiter = el("button", { class: "feed-pfeil feed-pfeil--weiter", type: "button", "aria-label": "Nächste Karte" }, [pfeil()]);
    if (karten.length < 2) weiter.disabled = true;
    function index() { return Math.round(spur.scrollLeft / Math.max(1, spur.clientWidth)); }
    function gehe(i) { spur.scrollTo({ left: i * spur.clientWidth, behavior: "smooth" }); }
    zurueck.addEventListener("click", function () { gehe(index() - 1); });
    weiter.addEventListener("click", function () { gehe(index() + 1); });
    spur.addEventListener("scroll", function () {
      const i = Math.max(0, Math.min(karten.length - 1, index()));
      zaehler.textContent = (i + 1) + " / " + karten.length;
      punkte.querySelectorAll("span").forEach(function (p, j) { p.classList.toggle("ist-aktiv", j === i); });
      zurueck.disabled = i === 0;
      weiter.disabled = i === karten.length - 1;
    }, { passive: true });
    spur.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); gehe(index() + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); gehe(index() - 1); }
    });
    return el("article", { class: "feed-karte feed-karte--slides", "data-abschnitt": x.abschnitt.id }, [
      kopf(x.abschnitt.id, x.einheit.titel, x.lektion.titel, zaehler),
      el("div", { class: "feed-slides-rahmen" }, [spur, zurueck, weiter]),
      el("footer", { class: "feed-karte__fuss" }, [
        punkte,
        el("a", { class: "btn btn--klein", href: "#lektion-" + x.lektion.id, text: "Lektion öffnen" })
      ])
    ]);
  }
  function pfeil() {
    const s = document.createElementNS(SVG, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
    const p = document.createElementNS(SVG, "path");
    p.setAttribute("d", "M9 4.5 16.5 12 9 19.5l-2.1-2.1 5.4-5.4-5.4-5.4Z");
    s.append(p);
    return s;
  }

  // ---------- Aufgabe ----------
  let feedNr = 0;
  function geloestHeute() {
    const g = lesen(GELOEST_KEY);
    return g && g.tag === heute() ? g : { tag: heute(), ids: [] };
  }

  function aufgabe(x) {
    const k = K(), el = k.el, M = A();
    const a = x.aufgabe;
    const nr = ++feedNr;
    const form = el("form", { class: "feed-aufgabe", novalidate: "" });
    const hilfe = el("p", { class: "feld__hilfe", "aria-live": "polite" });
    const frage = M.mathe(a.frage, "p");
    frage.className = "feed-aufgabe__frage";
    let lesenAntwort;
    if (a.typ === "mc") {
      const reihenfolge = M.mischen(a.optionen.map(function (_, i) { return i; }));
      form.append(el("fieldset", { class: "kacheln feed-kacheln" }, [el("legend", { class: "visually-hidden", text: "Antwort wählen" })].concat(reihenfolge.map(function (i, p) {
        const id = "feed-" + nr + "-" + p;
        return el("label", { class: "kachel", for: id }, [
          el("input", { type: "radio", name: "antwort", value: String(i), id: id }),
          el("span", { class: "kachel__taste", "aria-hidden": "true", text: String(p + 1) }),
          M.mathe(a.optionen[i], "span")
        ]);
      }))));
      lesenAntwort = function () { const c = form.querySelector("input:checked"); return c ? Number(c.value) : null; };
    } else {
      const id = "feed-" + nr + "-zahl";
      const input = el("input", { id: id, name: "antwort", type: "text", inputmode: "decimal", autocomplete: "off" });
      const vorzeichen = el("button", { class: "btn btn--klein vorzeichen", type: "button", "aria-label": "Vorzeichen wechseln", text: "±", onclick: function () {
        if (input.disabled) return;
        const v = input.value.trim();
        input.value = /^[-−–]/.test(v) ? v.replace(/^[-−–]\s*/, "") : "-" + v;
        input.focus();
      } });
      form.append(el("div", { class: "feld" }, [el("label", { for: id, text: "Deine Antwort" }), el("div", { class: "feld__zeile" }, [vorzeichen, input])]));
      lesenAntwort = function () {
        const v = input.value.trim().replace(/\s/g, "").replace(/[−–]/g, "-").replace(",", ".");
        return v === "" || isNaN(Number(v)) ? null : Number(v);
      };
    }
    const pruefen = el("button", { class: "btn btn--primary", type: "submit", text: "Prüfen" });
    const ergebnis = el("div", { class: "feed-ergebnis", "aria-live": "polite" });
    form.append(hilfe, el("div", { class: "feed-aufgabe__aktion" }, [pruefen]), ergebnis);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (pruefen.disabled) return;
      const wert = lesenAntwort();
      if (wert == null) {
        hilfe.textContent = a.typ === "mc" ? "Wähl eine Antwort aus." : "Gib eine Zahl ein, zum Beispiel 1,61.";
        hilfe.classList.add("ist-fehler");
        return;
      }
      hilfe.textContent = "";
      const richtig = a.typ === "mc" ? wert === a.richtig : Math.abs(wert - a.loesung) <= (a.toleranz || 0.001);
      form.querySelectorAll("input, .vorzeichen").forEach(function (i) { i.disabled = true; });
      pruefen.disabled = true;
      pruefen.hidden = true;
      if (a.typ === "mc") {
        form.querySelectorAll(".kachel").forEach(function (kk) {
          const v = Number(kk.querySelector("input").value);
          if (v === a.richtig) kk.classList.add("ist-richtig");
          else if (v === wert) kk.classList.add("ist-falsch");
        });
      } else form.querySelector("input[type=text]").setAttribute("aria-invalid", richtig ? "false" : "true");

      const xpText = el("span", { class: "feed-ergebnis__xp" });
      ergebnis.className = "feed-ergebnis " + (richtig ? "ist-richtig" : "ist-falsch");
      const loesung = a.typ === "zahl" && !richtig ? " Lösung: " + komma(a.loesung, 4) + "." : "";
      ergebnis.replaceChildren(
        el("p", { class: "feed-ergebnis__urteil" }, [richtig ? "Richtig!" : "Leider falsch." + loesung, " ", xpText]),
        a.weg ? M.mathe(a.weg, "p") : null
      );
      verbuchen(x.id, richtig, xpText);
    });

    return el("article", { class: "feed-karte feed-karte--aufgabe", "data-abschnitt": x.abschnitt.id, "data-aufgabe": x.id }, [
      kopf(x.abschnitt.id, x.einheit.titel, "Kurze Aufgabe", el("span", { class: "feed-chip", text: "+" + XP_FEED + " XP" })),
      el("div", { class: "feed-karte__inhalt" }, [frage, form])
    ]);
  }

  function verbuchen(id, richtig, xpText) {
    const k = K(), M = A();
    const g = geloestHeute();
    if (!k.online) {
      const neu = g.ids.indexOf(id) < 0;
      const xp = richtig && neu ? XP_FEED : 0;
      if (neu) { g.ids.push(id); schreiben(GELOEST_KEY, g); }
      if (xp) M.xpVerbuchen(null, 0, 0, xp);
      xpText.textContent = richtig ? (xp ? "+" + xp + " XP" : "Heute schon gelöst") : "";
      document.dispatchEvent(new CustomEvent("mv:feed-antwort", { detail: { richtig: richtig && neu, xp: xp } }));
      return;
    }
    k.sb.rpc("feed_antwort", { p_aufgabe: id, p_richtig: richtig }).then(function (antwort) {
      if (antwort.error) throw antwort.error;
      const z = Array.isArray(antwort.data) ? antwort.data[0] : antwort.data;
      const xp = z && z.neu && richtig ? XP_FEED : 0;
      if (z) M.xpVerbuchen(null, 0, 0, xp, z.xp);
      xpText.textContent = richtig ? (xp ? "+" + xp + " XP" : "Heute schon gelöst") : "";
      document.dispatchEvent(new CustomEvent("mv:feed-antwort", { detail: { richtig: richtig && z && z.neu, xp: xp } }));
    }).catch(function (f) {
      const m = (f && f.message) || "";
      xpText.textContent = /Zu schnell/.test(m) ? "Zu schnell, keine XP" : /feed_antwort|schema cache|Could not find/i.test(m) ? "XP folgen, sobald die Datenbank aktualisiert ist" : "XP nicht gespeichert";
    });
  }

  // ---------- Interaktive Seiten: Plot-Helfer ----------
  function plot(b) {
    const B = 320, H = 220, R = 12;
    const s = document.createElementNS(SVG, "svg");
    s.setAttribute("viewBox", "0 0 " + B + " " + H);
    s.setAttribute("class", "feed-plot");
    s.setAttribute("role", "img");
    const X = function (x) { return R + (x - b.x0) / (b.x1 - b.x0) * (B - 2 * R); };
    const Y = function (y) { return H - R - (y - b.y0) / (b.y1 - b.y0) * (H - 2 * R); };
    function neu(tag, attrs) { const n = document.createElementNS(SVG, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); s.append(n); return n; }
    // Gitter und Achsen
    for (let x = Math.ceil(b.x0); x <= b.x1; x++) neu("line", { x1: X(x), x2: X(x), y1: Y(b.y0), y2: Y(b.y1), class: x === 0 ? "achse" : "gitter" });
    const yStep = b.yStep || 1;
    for (let y = Math.ceil(b.y0 / yStep) * yStep; y <= b.y1 + 1e-9; y += yStep) neu("line", { x1: X(b.x0), x2: X(b.x1), y1: Y(y), y2: Y(y), class: Math.abs(y) < 1e-9 ? "achse" : "gitter" });
    function pfad(f, von, bis) {
      von = von == null ? b.x0 : von; bis = bis == null ? b.x1 : bis;
      let d = "", offen = false;
      const n = 240;
      for (let i = 0; i <= n; i++) {
        const x = von + (bis - von) * i / n, y = f(x);
        if (!isFinite(y) || y > b.y1 + (b.y1 - b.y0) || y < b.y0 - (b.y1 - b.y0)) { offen = false; continue; }
        d += (offen ? "L" : "M") + X(x).toFixed(1) + " " + Y(Math.max(b.y0 - 5, Math.min(b.y1 + 5, y))).toFixed(1);
        offen = true;
      }
      return d;
    }
    function flaeche(f, von, bis) {
      let d = "M" + X(von).toFixed(1) + " " + Y(0).toFixed(1);
      const n = 120;
      for (let i = 0; i <= n; i++) {
        const x = von + (bis - von) * i / n;
        d += "L" + X(x).toFixed(1) + " " + Y(Math.max(b.y0, Math.min(b.y1, f(x)))).toFixed(1);
      }
      return d + "L" + X(bis).toFixed(1) + " " + Y(0).toFixed(1) + "Z";
    }
    return { svg: s, X: X, Y: Y, neu: neu, pfad: pfad, flaeche: flaeche, b: b };
  }

  function regler(name, tex, min, max, schritt, wert, beiAenderung) {
    const el = K().el, M = A();
    const id = "regler-" + (++feedNr);
    const input = el("input", { type: "range", id: id, min: String(min), max: String(max), step: String(schritt), value: String(wert) });
    const anzeige = el("output", { for: id, class: "regler__wert num" });
    function zeigen() { anzeige.textContent = komma(Number(input.value), 2); }
    input.addEventListener("input", function () { zeigen(); beiAenderung(); });
    zeigen();
    return { knoten: el("div", { class: "regler" }, [el("label", { for: id, class: "regler__name" }, [M.mathe("$" + tex + "$", "span"), el("span", { class: "visually-hidden", text: " " + name })]), input, anzeige]), wert: function () { return Number(input.value); } };
  }

  function texSetzen(knoten, tex) {
    if (window.katex) { try { window.katex.render(tex, knoten, { displayMode: true, throwOnError: false }); return; } catch (e) { /* unten */ } }
    knoten.textContent = tex;
  }

  // Normalverteilung: Fehlerfunktion nach Abramowitz/Stegun 7.1.26
  function erf(x) {
    const t = 1 / (1 + 0.3275911 * Math.abs(x));
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return x >= 0 ? y : -y;
  }
  function Phi(z) { return 0.5 * (1 + erf(z / Math.SQRT2)); }

  const INTERAKTIV = {
    gauss: {
      abschnitt: "stochastik", oben: "Normalverteilung", titel: "Die Gaußsche Glockenkurve",
      text: "Verschieb den Erwartungswert und ändere die Streuung. Die Fläche zwischen a und b ist die Wahrscheinlichkeit.",
      bauen: function (buehne, formel, werte) {
        const p = plot({ x0: -6, x1: 6, y0: 0, y1: 1.05, yStep: 0.25 });
        const flaeche = p.neu("path", { class: "flaeche flaeche--plus" });
        const kurve = p.neu("path", { class: "kurve" });
        const mitte = p.neu("line", { class: "hilfslinie" });
        const r = [
          regler("Erwartungswert", "\\mu", -3, 3, 0.1, 0, zeichnen),
          regler("Standardabweichung", "\\sigma", 0.4, 2.5, 0.1, 1, zeichnen),
          regler("untere Grenze", "a", -6, 6, 0.1, -1, zeichnen),
          regler("obere Grenze", "b", -6, 6, 0.1, 1, zeichnen)
        ];
        function zeichnen() {
          const mu = r[0].wert(), sg = r[1].wert();
          let a = r[2].wert(), b = r[3].wert();
          if (a > b) { const t = a; a = b; b = t; }
          const f = function (x) { return Math.exp(-((x - mu) * (x - mu)) / (2 * sg * sg)) / (sg * Math.sqrt(2 * Math.PI)); };
          kurve.setAttribute("d", p.pfad(f));
          flaeche.setAttribute("d", p.flaeche(f, a, b));
          mitte.setAttribute("x1", p.X(mu)); mitte.setAttribute("x2", p.X(mu)); mitte.setAttribute("y1", p.Y(0)); mitte.setAttribute("y2", p.Y(f(mu)));
          const P = Phi((b - mu) / sg) - Phi((a - mu) / sg);
          p.svg.setAttribute("aria-label", "Glockenkurve mit μ = " + komma(mu) + " und σ = " + komma(sg) + ", Fläche von " + komma(a) + " bis " + komma(b));
          texSetzen(formel, "P(" + texZahl(a) + "\\le X\\le " + texZahl(b) + ")\\approx " + texZahl(P * 100, 1) + "\\,\\%");
          werte.replaceChildren(
            zeile("Höhe des Gipfels", komma(f(mu), 3)),
            zeile("Wendestellen", komma(mu - sg) + " und " + komma(mu + sg))
          );
        }
        buehne.append(p.svg);
        return { regler: r, zeichnen: zeichnen };
      }
    },
    integral: {
      abschnitt: "integral", oben: "Integralrechnung", titel: "Fläche unter einer Kurve",
      text: "Zieh die Grenzen. Oberhalb der x-Achse zählt die Fläche positiv, unterhalb negativ.",
      bauen: function (buehne, formel, werte) {
        const f = function (x) { return -0.5 * x * x + 2; };
        const F = function (x) { return -x * x * x / 6 + 2 * x; };
        const p = plot({ x0: -4, x1: 4, y0: -4, y1: 3 });
        const plus = p.neu("path", { class: "flaeche flaeche--plus" });
        const minus = p.neu("path", { class: "flaeche flaeche--minus" });
        p.neu("path", { class: "kurve", d: p.pfad(f) });
        const r = [
          regler("untere Grenze", "a", -4, 4, 0.1, -1, zeichnen),
          regler("obere Grenze", "b", -4, 4, 0.1, 2, zeichnen)
        ];
        function zeichnen() {
          const a = r[0].wert(), b = r[1].wert();
          const lo = Math.min(a, b), hi = Math.max(a, b);
          plus.setAttribute("d", p.flaeche(function (x) { return Math.max(0, f(x)); }, lo, hi));
          minus.setAttribute("d", p.flaeche(function (x) { return Math.min(0, f(x)); }, lo, hi));
          const I = F(b) - F(a);
          // Fläche: Beträge zwischen den Nullstellen -2 und 2 aufsummieren
          const punkte = [lo, -2, 2, hi].filter(function (x) { return x >= lo && x <= hi; }).sort(function (u, v) { return u - v; });
          let A_ = 0;
          for (let i = 0; i < punkte.length - 1; i++) A_ += Math.abs(F(punkte[i + 1]) - F(punkte[i]));
          p.svg.setAttribute("aria-label", "Parabel f(x) = −0,5x² + 2 mit markierter Fläche von " + komma(a) + " bis " + komma(b));
          texSetzen(formel, "\\int_{" + texZahl(a, 1) + "}^{" + texZahl(b, 1) + "}\\left(-\\tfrac12x^2+2\\right)dx=F(" + texZahl(b, 1) + ")-F(" + texZahl(a, 1) + ")\\approx " + texZahl(I));
          werte.replaceChildren(
            zeile("Stammfunktion", null, "F(x)=-\\tfrac16x^3+2x"),
            zeile("Fläche zur x-Achse", komma(A_) + " FE")
          );
        }
        buehne.append(p.svg);
        return { regler: r, zeichnen: zeichnen };
      }
    },
    tangente: {
      abschnitt: "analysis", oben: "Ableitung", titel: "Tangente an einem Punkt",
      text: "Verschieb den Berührpunkt. Die Steigung der Tangente ist die Ableitung an dieser Stelle.",
      bauen: function (buehne, formel, werte) {
        const f = function (x) { return 0.25 * x * x * x - 1.5 * x; };
        const fs = function (x) { return 0.75 * x * x - 1.5; };
        const p = plot({ x0: -4, x1: 4, y0: -4, y1: 4 });
        p.neu("path", { class: "kurve", d: p.pfad(f) });
        const tangente = p.neu("path", { class: "kurve kurve--zwei" });
        const punkt = p.neu("circle", { r: "6", class: "punkt" });
        const r = [regler("Berührstelle", "x_0", -3.5, 3.5, 0.1, 1, zeichnen)];
        function zeichnen() {
          const x0 = r[0].wert(), m = fs(x0), y0 = f(x0), n = y0 - m * x0;
          tangente.setAttribute("d", p.pfad(function (x) { return m * (x - x0) + y0; }));
          punkt.setAttribute("cx", p.X(x0)); punkt.setAttribute("cy", p.Y(y0));
          p.svg.setAttribute("aria-label", "Graph von f(x) = 0,25x³ − 1,5x mit Tangente an der Stelle " + komma(x0));
          const nTex = Math.abs(n) < 0.005 ? "" : (n < 0 ? "-" : "+") + texZahl(Math.abs(n));
          texSetzen(formel, "t(x)=" + texZahl(m) + "x" + nTex);
          werte.replaceChildren(
            zeile("Funktion", null, "f(x)=\\tfrac14x^3-\\tfrac32x"),
            zeile("Steigung", null, "f'(" + texZahl(x0, 1) + ")=" + texZahl(m)),
            zeile(Math.abs(m) < 0.05 ? "Waagrechte Tangente" : m > 0 ? "f steigt hier" : "f fällt hier", "")
          );
        }
        buehne.append(p.svg);
        return { regler: r, zeichnen: zeichnen };
      }
    },
    efunktion: {
      abschnitt: "analysis", oben: "e-Funktion", titel: "e-Funktion mit Parametern",
      text: "Streck, spiegle und verschieb die e-Funktion. Die gestrichelte Linie ist die waagrechte Asymptote.",
      bauen: function (buehne, formel, werte) {
        const p = plot({ x0: -4, x1: 4, y0: -5, y1: 5 });
        const asymptote = p.neu("line", { class: "hilfslinie hilfslinie--asymptote" });
        const kurve = p.neu("path", { class: "kurve" });
        const r = [
          regler("Streckfaktor", "a", -3, 3, 0.1, 1, zeichnen),
          regler("Faktor im Exponenten", "b", -2, 2, 0.1, 1, zeichnen),
          regler("Verschiebung", "c", -3, 3, 0.1, 0, zeichnen)
        ];
        function zeichnen() {
          const a = r[0].wert(), b = r[1].wert(), c = r[2].wert();
          kurve.setAttribute("d", p.pfad(function (x) { return a * Math.exp(b * x) + c; }));
          asymptote.setAttribute("x1", p.X(-4)); asymptote.setAttribute("x2", p.X(4));
          asymptote.setAttribute("y1", p.Y(c)); asymptote.setAttribute("y2", p.Y(c));
          p.svg.setAttribute("aria-label", "Graph von f(x) = a·e^(bx) + c mit a = " + komma(a) + ", b = " + komma(b) + ", c = " + komma(c));
          const cTex = Math.abs(c) < 0.005 ? "" : (c < 0 ? "-" : "+") + texZahl(Math.abs(c));
          const aTex = Math.abs(a - 1) < 0.005 ? "" : Math.abs(a + 1) < 0.005 ? "-" : texZahl(a) + "\\cdot ";
          const bTex = Math.abs(b) < 0.005 ? "0" : Math.abs(b - 1) < 0.005 ? "x" : Math.abs(b + 1) < 0.005 ? "-x" : texZahl(b) + "x";
          texSetzen(formel, Math.abs(a) < 0.005 ? "f(x)=" + texZahl(c) : "f(x)=" + aTex + "e^{" + bTex + "}" + cTex);
          const nullstelle = (-c / a) > 0 && Math.abs(b) > 0.001 ? Math.log(-c / a) / b : null;
          werte.replaceChildren(
            zeile("y-Achsenabschnitt", komma(a + c)),
            zeile("Asymptote", null, "y=" + texZahl(c)),
            zeile("Nullstelle", nullstelle == null ? "keine" : komma(nullstelle))
          );
        }
        buehne.append(p.svg);
        return { regler: r, zeichnen: zeichnen };
      }
    }
  };

  function zeile(name, wert, tex) {
    const el = K().el;
    const dd = el("dd");
    if (tex) dd.append(A().mathe("$" + tex + "$", "span")); else dd.textContent = wert;
    return el("div", null, [el("dt", { text: name }), wert === "" ? null : dd]);
  }

  function interaktiv(x) {
    const el = K().el;
    const def = INTERAKTIV[x.typ];
    const buehne = el("div", { class: "feed-buehne" });
    const formel = el("div", { class: "feed-formel", "aria-live": "polite" });
    const werte = el("dl", { class: "feed-werte" });
    const teil = def.bauen(buehne, formel, werte);
    const karte = el("article", { class: "feed-karte feed-karte--interaktiv", "data-abschnitt": def.abschnitt }, [
      kopf(def.abschnitt, def.oben, def.titel, el("span", { class: "feed-chip", text: "Interaktiv" })),
      el("div", { class: "feed-karte__inhalt" }, [
        el("p", { class: "feed-karte__text", text: def.text }),
        buehne, formel,
        el("div", { class: "feed-regler" }, teil.regler.map(function (r) { return r.knoten; })),
        werte
      ])
    ]);
    teil.zeichnen();
    return karte;
  }

  // ---------- Ansicht ----------
  function ansicht() {
    const k = K(), el = k.el;
    k.navMarkieren("feed");
    document.body.classList.add("im-feed");
    const naechster = quelle();
    const liste = el("div", { class: "feed", tabindex: "-1" });
    let beobachter = null;

    function anhaengen() {
      const neu = [];
      while (neu.length < PAKET) {
        const block = naechster();
        if (!block.length) break;
        block.forEach(function (x) { neu.push(x); });
      }
      neu.forEach(function (x) {
        let karte;
        try {
          karte = x.art === "slides" ? slideshow(x) : x.art === "aufgabe" ? aufgabe(x) : interaktiv(x);
        } catch (e) { return; }
        liste.append(el("div", { class: "feed-platz" }, [karte]));
      });
      const plaetze = liste.querySelectorAll(".feed-platz");
      const marke = plaetze[Math.max(0, plaetze.length - 3)];
      if (beobachter && marke) { beobachter.disconnect(); beobachter.observe(marke); }
    }

    if ("IntersectionObserver" in window) {
      beobachter = new IntersectionObserver(function (eintraege) {
        if (eintraege.some(function (e) { return e.isIntersecting; })) anhaengen();
      }, { root: liste, rootMargin: "0px 0px 200% 0px" });
    }

    k.seite([el("h1", { class: "visually-hidden", text: "Feed" }), liste], "Feed");
    anhaengen();
    if (!beobachter) liste.addEventListener("scroll", function () {
      if (liste.scrollTop + liste.clientHeight * 3 > liste.scrollHeight) anhaengen();
    }, { passive: true });
    zeitLaeuft();
  }

  // Feed verlassen: Klasse weg, Zeit melden.
  window.addEventListener("hashchange", function () {
    if (!imFeed()) { document.body.classList.remove("im-feed"); zeitStopp(); }
  });
  window.addEventListener("pagehide", zeitMelden);

  window.MatheFeed = {
    route: function (h) {
      if (h === "feed") { ansicht(); return true; }
      return false;
    },
    heuteSekunden: heuteSekunden
  };
})();
