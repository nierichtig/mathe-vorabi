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
  function imFeed() { return /^#(feed|beitrag-)/.test(location.hash); }

  // ---------- Inhalte sammeln ----------
  function mischen(a) { return A().mischen(a); }
  function pools() {
    const L = window.Lernpfad;
    const slides = [], aufgaben = {}, alleAufgaben = [];
    (L && L.einheiten ? L.einheiten() : []).forEach(function (x) {
      aufgaben[x.einheit.id] = [];
      (x.einheit.lektionen || []).forEach(function (l) {
        if (l.typ === "input" && l.karten && l.karten.length) slides.push({ art: "slides", key: "s:" + l.id, abschnitt: x.abschnitt, einheit: x.einheit, lektion: l });
        (l.aufgaben || []).forEach(function (a, i) {
          if (a.typ !== "mc" && a.typ !== "zahl") return;
          const eintrag = { art: "aufgabe", key: "a:" + l.id + ":" + i, abschnitt: x.abschnitt, einheit: x.einheit, lektion: l, aufgabe: a, id: l.id + ":" + i };
          aufgaben[x.einheit.id].push(eintrag);
          alleAufgaben.push(eintrag);
        });
      });
    });
    return { slides: slides, aufgaben: aufgaben, alle: alleAufgaben };
  }

  function interaktivEintrag(typ) {
    const d = INTERAKTIV[typ];
    return { art: "interaktiv", key: "i:" + typ, typ: typ, abschnitt: { id: d.abschnitt, titel: d.oben }, titel: d.titel };
  }
  function memes() { return window.MEMES || []; }
  function shortEintrag(sh) {
    const L = window.Lernpfad;
    let ort = null;
    (L && L.einheiten ? L.einheiten() : []).forEach(function (x) { if (x.einheit.id === sh.einheit) ort = x; });
    return { art: "short", key: "v:" + sh.id, short: sh, abschnitt: ort ? ort.abschnitt : { id: sh.thema, titel: sh.kicker.split(" · ")[0] }, einheit: ort ? ort.einheit : null, titel: sh.titel };
  }
  function shorts() { return window.SHORTS || []; }
  function memeEintrag(m) {
    return { art: "meme", key: "m:" + m.id, meme: m, abschnitt: { id: m.abschnitt, titel: "Meme" }, titel: m.titel };
  }
  // Beitrag zu einem Schlüssel wiederfinden (für die Liste "Gelikt").
  function nachKey(key) {
    if (/^m:/.test(key)) { const m = memes().find(function (x) { return "m:" + x.id === key; }); return m ? memeEintrag(m) : null; }
    if (/^v:/.test(key)) { const sh = shorts().find(function (x) { return "v:" + x.id === key; }); return sh ? shortEintrag(sh) : null; }
    if (/^i:/.test(key)) return INTERAKTIV[key.slice(2)] ? interaktivEintrag(key.slice(2)) : null;
    const p = pools();
    if (/^s:/.test(key)) return p.slides.find(function (x) { return x.key === key; }) || null;
    return p.alle.find(function (x) { return x.key === key; }) || null;
  }

  // Reihenfolge: Slideshow, eine Aufgabe zur selben Einheit, ein Short, ein Meme, eine beliebige Aufgabe;
  // jede zweite Runde eine interaktive Seite. Noch nicht gesehene Shorts kommen zuerst.
  function quelle() {
    const p = pools();
    let slides = [], alle = [], inter = [], mem = [], sho = [], runde = 0;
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
    function naechsteInteraktiv() { if (!inter.length) inter = mischen(Object.keys(INTERAKTIV)); return interaktivEintrag(inter.pop()); }
    function naechstesMeme() { if (!mem.length) mem = mischen(memes().slice()); const m = mem.pop(); return m ? memeEintrag(m) : null; }
    function naechstesShort() {
      if (!sho.length) {
        const S = window.MatheShorts;
        const gemischt = mischen(shorts().slice());
        // pop() nimmt von hinten: gesehene nach vorn, ungesehene nach hinten.
        sho = gemischt.filter(function (x) { return S && S.gesehen(x.id); }).concat(gemischt.filter(function (x) { return !(S && S.gesehen(x.id)); }));
      }
      const sh = sho.pop();
      return sh ? shortEintrag(sh) : null;
    }
    return function () {
      const block = [];
      const s = naechsteSlide();
      if (runde === 0) block.push(naechsteInteraktiv());
      if (s) block.push(s);
      const a1 = naechsteAufgabe(s ? s.einheit.id : null);
      if (a1) block.push(a1);
      const v = naechstesShort();
      if (v) block.push(v);
      const m = naechstesMeme();
      if (m) block.push(m);
      if (runde % 2 === 1) block.push(naechsteInteraktiv());
      const a2 = naechsteAufgabe(null);
      if (a2) block.push(a2);
      runde++;
      return block;
    };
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
    return { klasse: "slides", inhalt: el("div", { class: "feed-slides-rahmen" }, [spur, zurueck, weiter]), unten: [punkte, zaehler] };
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
        a.weg ? M.mathe(a.weg, "p") : null,
        window.MatheSozial ? window.MatheSozial.teilenKnopf(a, x.einheit ? { titel: x.einheit.titel, id: x.einheit.id } : null) : null
      );
      verbuchen(x.id, richtig, xpText);
      if (x.einheit) document.dispatchEvent(new CustomEvent("mv:aufgabe", { detail: { einheit: x.einheit.id, aufgabe: x.id, format: a.typ, quelle: "feed", richtig: richtig } }));
    });

    return { klasse: "aufgabe", inhalt: el("div", { class: "feed-aufgabe-rahmen", "data-aufgabe": x.id }, [frage, form]), chip: "+" + XP_FEED + " XP" };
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
    const xStep = b.xStep || 1;
    for (let x = Math.ceil(b.x0 / xStep) * xStep; x <= b.x1 + 1e-9; x += xStep) neu("line", { x1: X(x), x2: X(x), y1: Y(b.y0), y2: Y(b.y1), class: Math.abs(x) < 1e-9 ? "achse" : "gitter" });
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
    },
    sinus: {
      abschnitt: "analysis", oben: "Sinus und Kosinus", titel: "Sinusfunktion mit Parametern",
      text: "Amplitude, Periode und Verschiebungen: Schieb die Regler und beobachte, was jeder Parameter macht.",
      bauen: function (buehne, formel, werte) {
        const p = plot({ x0: -7, x1: 7, y0: -4, y1: 4 });
        const mittel = p.neu("line", { class: "hilfslinie hilfslinie--asymptote" });
        p.neu("path", { class: "kurve kurve--zwei", d: p.pfad(Math.sin) });
        const kurve = p.neu("path", { class: "kurve" });
        const r = [
          regler("Amplitude", "a", -3, 3, 0.1, 2, zeichnen),
          regler("Frequenzfaktor", "b", 0.2, 3, 0.1, 1, zeichnen),
          regler("Verschiebung nach rechts", "d", -3, 3, 0.1, 0, zeichnen),
          regler("Verschiebung nach oben", "c", -2, 2, 0.1, 0, zeichnen)
        ];
        function zeichnen() {
          const a = r[0].wert(), b = r[1].wert(), d = r[2].wert(), c = r[3].wert();
          kurve.setAttribute("d", p.pfad(function (x) { return a * Math.sin(b * (x - d)) + c; }));
          mittel.setAttribute("x1", p.X(-7)); mittel.setAttribute("x2", p.X(7));
          mittel.setAttribute("y1", p.Y(c)); mittel.setAttribute("y2", p.Y(c));
          p.svg.setAttribute("aria-label", "Graph von f(x) = a·sin(b(x − d)) + c mit a = " + komma(a) + ", b = " + komma(b) + ", d = " + komma(d) + ", c = " + komma(c) + ". Grau: sin(x)");
          const innen = (Math.abs(b - 1) < 0.005 ? "" : texZahl(b)) + (Math.abs(d) < 0.005 ? "x" : "(x" + (d > 0 ? "-" : "+") + texZahl(Math.abs(d)) + ")");
          const aTex = Math.abs(a - 1) < 0.005 ? "" : Math.abs(a + 1) < 0.005 ? "-" : texZahl(a) + "\\cdot ";
          const cTex = Math.abs(c) < 0.005 ? "" : (c < 0 ? "-" : "+") + texZahl(Math.abs(c));
          texSetzen(formel, "f(x)=" + aTex + "\\sin\\left(" + innen + "\\right)" + cTex);
          werte.replaceChildren(
            zeile("Amplitude", komma(Math.abs(a))),
            zeile("Periode", null, "p=\\tfrac{2\\pi}{" + texZahl(b) + "}\\approx " + texZahl(2 * Math.PI / b)),
            zeile("Wertebereich", null, "[" + texZahl(c - Math.abs(a)) + ";\\," + texZahl(c + Math.abs(a)) + "]")
          );
        }
        buehne.append(p.svg);
        return { regler: r, zeichnen: zeichnen };
      }
    },
    trichter: {
      abschnitt: "stochastik", oben: "Prognoseintervalle", titel: "Der Wurzeltrichter",
      text: "Das 95-%-Prognoseintervall für die relative Häufigkeit wird mit wachsendem n enger. Vierfaches n heißt halbe Länge.",
      bauen: function (buehne, formel, werte) {
        const p = plot({ x0: 0, x1: 1000, y0: 0, y1: 1, xStep: 100, yStep: 0.1 });
        const oben = p.neu("path", { class: "kurve" });
        const unten = p.neu("path", { class: "kurve" });
        const mitte = p.neu("line", { class: "hilfslinie hilfslinie--asymptote" });
        const balken = p.neu("line", { class: "kurve kurve--zwei" });
        const r = [
          regler("Trefferwahrscheinlichkeit", "p", 0.05, 0.95, 0.05, 0.3, zeichnen),
          regler("Stichprobenumfang", "n", 20, 1000, 10, 100, zeichnen)
        ];
        function zeichnen() {
          const pw = r[0].wert(), n = r[1].wert();
          const rand = function (k) { return 1.96 * Math.sqrt(pw * (1 - pw) / k); };
          oben.setAttribute("d", p.pfad(function (k) { return k < 5 ? NaN : pw + rand(k); }, 5, 1000));
          unten.setAttribute("d", p.pfad(function (k) { return k < 5 ? NaN : pw - rand(k); }, 5, 1000));
          mitte.setAttribute("x1", p.X(0)); mitte.setAttribute("x2", p.X(1000)); mitte.setAttribute("y1", p.Y(pw)); mitte.setAttribute("y2", p.Y(pw));
          const lo = Math.max(0, pw - rand(n)), hi = Math.min(1, pw + rand(n));
          balken.setAttribute("x1", p.X(n)); balken.setAttribute("x2", p.X(n)); balken.setAttribute("y1", p.Y(lo)); balken.setAttribute("y2", p.Y(hi));
          p.svg.setAttribute("aria-label", "Wurzeltrichter für p = " + komma(pw) + ", markiert bei n = " + n);
          texSetzen(formel, "\\left[" + texZahl(pw) + "-1{,}96\\sqrt{\\tfrac{" + texZahl(pw) + "\\cdot" + texZahl(1 - pw) + "}{" + n + "}};\\;" + texZahl(pw) + "+1{,}96\\sqrt{\\tfrac{" + texZahl(pw) + "\\cdot" + texZahl(1 - pw) + "}{" + n + "}}\\right]");
          werte.replaceChildren(
            zeile("Prognoseintervall", "[" + komma(lo, 3) + "; " + komma(hi, 3) + "]"),
            zeile("Länge", komma(hi - lo, 3)),
            zeile("Länge bei 4n", komma(2 * rand(4 * n), 3))
          );
        }
        buehne.append(p.svg);
        return { regler: r, zeichnen: zeichnen };
      }
    },
    konfidenz: {
      abschnitt: "stochastik", oben: "Konfidenzintervalle", titel: "Konfidenzintervall in der Ellipse",
      text: "Die Ellipse zeigt für jedes p das 95-%-Prognoseintervall. Die waagrechte Linie bei h schneidet sie genau an den Grenzen des Konfidenzintervalls.",
      bauen: function (buehne, formel, werte) {
        const p = plot({ x0: 0, x1: 1, y0: 0, y1: 1, xStep: 0.1, yStep: 0.1 });
        const oben = p.neu("path", { class: "kurve" });
        const unten = p.neu("path", { class: "kurve" });
        const linie = p.neu("line", { class: "hilfslinie hilfslinie--asymptote" });
        const ki = p.neu("line", { class: "kurve kurve--zwei" });
        const r = [
          regler("Stichprobenumfang", "n", 20, 1000, 10, 100, zeichnen),
          regler("relative Häufigkeit", "h", 0.05, 0.95, 0.01, 0.36, zeichnen)
        ];
        function zeichnen() {
          const n = r[0].wert(), h = r[1].wert(), c = 1.96;
          const rand = function (q) { return c * Math.sqrt(q * (1 - q) / n); };
          oben.setAttribute("d", p.pfad(function (q) { return q + rand(q); }, 0, 1));
          unten.setAttribute("d", p.pfad(function (q) { return q - rand(q); }, 0, 1));
          linie.setAttribute("x1", p.X(0)); linie.setAttribute("x2", p.X(1)); linie.setAttribute("y1", p.Y(h)); linie.setAttribute("y2", p.Y(h));
          const c2 = c * c, w = c * Math.sqrt(h * (1 - h) / n + c2 / (4 * n * n)), nenner = 1 + c2 / n, m = h + c2 / (2 * n);
          const lo = (m - w) / nenner, hi = (m + w) / nenner;
          ki.setAttribute("x1", p.X(lo)); ki.setAttribute("x2", p.X(hi)); ki.setAttribute("y1", p.Y(h)); ki.setAttribute("y2", p.Y(h));
          p.svg.setAttribute("aria-label", "Ellipsendiagramm für n = " + n + " mit waagrechter Linie bei h = " + komma(h));
          texSetzen(formel, "|" + texZahl(h) + "-p|=1{,}96\\sqrt{\\tfrac{p(1-p)}{" + n + "}}");
          werte.replaceChildren(
            zeile("Konfidenzintervall", "[" + komma(lo, 3) + "; " + komma(hi, 3) + "]"),
            zeile("Breite", komma(hi - lo, 3))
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
    teil.zeichnen();
    return { klasse: "interaktiv", inhalt: el("div", { class: "feed-interaktiv" }, [
      el("p", { class: "feed-karte__text", text: def.text }),
      buehne, formel,
      el("div", { class: "feed-regler" }, teil.regler.map(function (r) { return r.knoten; })),
      werte
    ]), chip: "Interaktiv" };
  }

  // ---------- Likes und Kommentare ----------
  const LIKES_KEY = "mathe-vorabi-feed-likes-v1";
  const KOMM_KEY = "mathe-vorabi-feed-kommentare-v1";
  let meineLikes = null;      // Map: Beitrag -> Zeitpunkt
  const zahlen = {};          // Beitrag -> { likes, kommentare }
  let ohneTabellen = false;   // 05-feed-sozial.sql noch nicht ausgeführt
  let ohneGeteilt = false;    // 13-shorts-teilen.sql noch nicht ausgeführt

  function uid() { const n = K().nutzer(); return n && n.id; }
  function online() { return K().online && !!uid() && !ohneTabellen; }
  function fehltTabelle(f) { return /feed_likes|feed_kommentare|schema cache|does not exist|relation/i.test((f && f.message) || ""); }
  function lokaleLikes() { return new Map(Object.entries(lesen(LIKES_KEY) || {})); }
  function lokaleLikesSichern() { const o = {}; meineLikes.forEach(function (v, k) { o[k] = v; }); schreiben(LIKES_KEY, o); }
  function lokaleKommentare() { return lesen(KOMM_KEY) || {}; }

  function likesLaden() {
    if (meineLikes) return Promise.resolve(meineLikes);
    if (!online()) { meineLikes = lokaleLikes(); return Promise.resolve(meineLikes); }
    return K().sb.from("feed_likes").select("beitrag, erstellt_am").eq("user_id", uid()).then(function (a) {
      if (a.error) { if (fehltTabelle(a.error)) ohneTabellen = true; meineLikes = lokaleLikes(); return meineLikes; }
      meineLikes = new Map((a.data || []).map(function (r) { return [r.beitrag, Date.parse(r.erstellt_am)]; }));
      return meineLikes;
    }, function () { meineLikes = lokaleLikes(); return meineLikes; });
  }

  function zahlenLaden(keys) {
    keys = keys.filter(function (k, i) { return keys.indexOf(k) === i; });
    if (!keys.length) return;
    if (!online()) {
      const komm = lokaleKommentare();
      keys.forEach(function (k) { zahlen[k] = { likes: meineLikes && meineLikes.has(k) ? 1 : 0, kommentare: (komm[k] || []).length, geteilt: 0 }; anzeigen(k); });
      return;
    }
    const sb = K().sb;
    Promise.all([
      sb.from("feed_likes").select("beitrag").in("beitrag", keys),
      sb.from("feed_kommentare").select("beitrag").in("beitrag", keys),
      ohneGeteilt ? Promise.resolve({ data: [] }) : sb.from("feed_geteilt").select("beitrag").in("beitrag", keys)
    ]).then(function (r) {
      if (r[0].error || r[1].error) return;
      if (r[2].error) { ohneGeteilt = true; r[2] = { data: [] }; }
      keys.forEach(function (k) { zahlen[k] = { likes: 0, kommentare: 0, geteilt: 0 }; });
      r[0].data.forEach(function (z) { zahlen[z.beitrag].likes++; });
      r[1].data.forEach(function (z) { zahlen[z.beitrag].kommentare++; });
      r[2].data.forEach(function (z) { zahlen[z.beitrag].geteilt++; });
      keys.forEach(anzeigen);
    });
  }

  function kurzZahl(n) { return n >= 1000 ? komma(n / 1000, 1) + "K" : String(n); }
  function anzeigen(key) {
    const z = zahlen[key] || { likes: 0, kommentare: 0 };
    const geliked = !!(meineLikes && meineLikes.has(key));
    document.querySelectorAll('.feed-karte[data-key="' + key + '"]').forEach(function (k) {
      const like = k.querySelector(".feed-aktion--like");
      like.setAttribute("aria-pressed", geliked ? "true" : "false");
      like.querySelector(".feed-aktion__zahl").textContent = kurzZahl(z.likes);
      k.querySelector(".feed-aktion--kommentar .feed-aktion__zahl").textContent = kurzZahl(z.kommentare);
      k.querySelector(".feed-aktion--teilen .feed-aktion__zahl").textContent = kurzZahl(z.geteilt || 0);
    });
  }

  function likeUmschalten(key) {
    if (!meineLikes) return;
    const an = !meineLikes.has(key);
    const z = zahlen[key] || (zahlen[key] = { likes: 0, kommentare: 0 });
    if (an) { meineLikes.set(key, Date.now()); z.likes++; } else { meineLikes.delete(key); z.likes = Math.max(0, z.likes - 1); }
    anzeigen(key);
    if (!online()) { lokaleLikesSichern(); return; }
    const sb = K().sb;
    const anfrage = an ? sb.from("feed_likes").insert({ beitrag: key }) : sb.from("feed_likes").delete().eq("user_id", uid()).eq("beitrag", key);
    anfrage.then(function (a) {
      if (!a.error || (an && /duplicate|23505/.test(a.error.message + a.error.code))) return;
      // Zurückdrehen, wenn der Server ablehnt.
      if (an) { meineLikes.delete(key); z.likes = Math.max(0, z.likes - 1); } else { meineLikes.set(key, Date.now()); z.likes++; }
      anzeigen(key);
    });
  }

  function kommentareLaden(key) {
    if (!online()) {
      const s = K().stand();
      return Promise.resolve((lokaleKommentare()[key] || []).map(function (c) { return { id: c.id, ich: true, name: s.name || "Du", text: c.text, zeit: c.zeit }; }));
    }
    return K().sb.from("feed_kommentare").select("id, user_id, text, erstellt_am, profile(name, avatar_pfad)").eq("beitrag", key).order("erstellt_am").then(function (a) {
      if (a.error) throw a.error;
      return (a.data || []).map(function (r) {
        return { id: r.id, ich: r.user_id === uid(), personId: r.user_id, name: r.profile ? r.profile.name : "?", avatarPfad: r.profile ? r.profile.avatar_pfad : null, text: r.text, zeit: Date.parse(r.erstellt_am) };
      });
    });
  }
  function kommentarSenden(key, text) {
    if (!online()) {
      const alle = lokaleKommentare();
      (alle[key] = alle[key] || []).push({ id: Date.now(), text: text, zeit: Date.now() });
      schreiben(KOMM_KEY, alle);
      return Promise.resolve();
    }
    return K().sb.from("feed_kommentare").insert({ beitrag: key, text: text }).then(function (a) { if (a.error) throw a.error; });
  }
  function kommentarLoeschen(key, id) {
    if (!online()) {
      const alle = lokaleKommentare();
      alle[key] = (alle[key] || []).filter(function (c) { return c.id !== id; });
      schreiben(KOMM_KEY, alle);
      return Promise.resolve();
    }
    return K().sb.from("feed_kommentare").delete().eq("id", id).then(function (a) { if (a.error) throw a.error; });
  }

  function wannText(t) {
    const s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 60) return "gerade eben";
    if (s < 3600) return "vor " + Math.floor(s / 60) + " min";
    if (s < 86400) return "vor " + Math.floor(s / 3600) + " h";
    const d = Math.floor(s / 86400);
    return d === 1 ? "vor 1 Tag" : "vor " + d + " Tagen";
  }

  // ---------- Kommentar-Blatt (von unten) ----------
  let offenesBlatt = null;
  function kommentarBlatt(x, ausloeser) {
    const k = K(), el = k.el, S = window.MatheSozial;
    if (offenesBlatt) offenesBlatt.schliessen();
    const titel = el("h2", { id: "kommentare-titel", class: "feed-blatt__titel", text: "Kommentare" });
    const liste = el("ol", { class: "feed-kommentare", "aria-live": "polite" }, [el("li", { class: "laden", text: "Wird geladen." })]);
    const eingabe = el("input", { type: "text", maxlength: "500", autocomplete: "off", placeholder: "Kommentar schreiben", "aria-label": "Kommentar schreiben" });
    const senden = el("button", { class: "btn btn--primary btn--klein", type: "submit", text: "Senden" });
    const meldung = el("p", { class: "feld__hilfe", "aria-live": "polite" });
    const form = el("form", { class: "feed-blatt__form" }, [eingabe, senden]);
    const zu = el("button", { class: "feed-blatt__zu", type: "button", "aria-label": "Kommentare schließen" }, [symbolPfad("M6.3 4.2L12 9.9l5.7-5.7 2.1 2.1-5.7 5.7 5.7 5.7-2.1 2.1-5.7-5.7-5.7 5.7-2.1-2.1 5.7-5.7-5.7-5.7Z")]);
    const blatt = el("section", { class: "feed-blatt", role: "dialog", "aria-modal": "true", "aria-labelledby": "kommentare-titel" }, [
      el("header", { class: "feed-blatt__kopf" }, [titel, zu]), liste, el("div", { class: "feed-blatt__fuss" }, [meldung, form])
    ]);
    const huelle = el("div", { class: "feed-blatt-huelle" }, [blatt]);

    function zeichnen(eintraege) {
      titel.textContent = eintraege.length === 1 ? "1 Kommentar" : eintraege.length + " Kommentare";
      const z = zahlen[x.key] || (zahlen[x.key] = { likes: 0, kommentare: 0 });
      z.kommentare = eintraege.length; anzeigen(x.key);
      if (!eintraege.length) { liste.replaceChildren(el("li", { class: "feed-kommentare__leer", text: "Noch keine Kommentare. Schreib den ersten." })); return; }
      liste.replaceChildren.apply(liste, eintraege.map(function (c) {
        const name = el("span", { class: "feed-kommentar__name", text: c.ich ? c.name + " (du)" : c.name });
        return el("li", { class: "feed-kommentar" }, [
          S ? S.avatar({ name: c.name, avatarPfad: c.avatarPfad }, 32) : null,
          el("div", { class: "feed-kommentar__inhalt" }, [
            el("p", { class: "feed-kommentar__kopf" }, [name, el("span", { class: "feed-kommentar__zeit", text: wannText(c.zeit) })]),
            el("p", { class: "feed-kommentar__text", text: c.text })
          ]),
          c.ich ? el("button", { class: "feed-kommentar__weg", type: "button", "aria-label": "Kommentar löschen", onclick: function () {
            kommentarLoeschen(x.key, c.id).then(laden, function (f) { meldung.textContent = k.fehlerText(f); });
          } }, [symbolPfad("M9 3h6l1 2h4v2H4V5h4Zm-3 6h12l-1 12H7Z")]) : null
        ]);
      }));
      liste.scrollTop = liste.scrollHeight;
    }
    function laden() {
      return kommentareLaden(x.key).then(zeichnen, function (f) {
        liste.replaceChildren(el("li", { class: "hinweis hinweis--fehler", text: fehltTabelle(f) ? "Die Datenbank ist noch nicht auf dem neuesten Stand. Tristan muss supabase/05-feed-sozial.sql in Supabase ausführen." : k.fehlerText(f) }));
      });
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const t = eingabe.value.trim();
      if (!t) return;
      senden.disabled = true; meldung.textContent = "";
      kommentarSenden(x.key, t).then(function () { eingabe.value = ""; return laden(); }, function (f) {
        meldung.textContent = /Zu viele Kommentare/.test((f && f.message) || "") ? "Du hast gerade sehr viele Kommentare geschrieben. Warte eine Minute." : k.fehlerText(f);
      }).then(function () { senden.disabled = false; });
    });
    function schliessen() {
      huelle.remove();
      document.removeEventListener("keydown", taste, true);
      offenesBlatt = null;
      if (ausloeser && ausloeser.isConnected) ausloeser.focus({ preventScroll: true });
    }
    function taste(e) { if (e.key === "Escape") { e.preventDefault(); schliessen(); } }
    huelle.addEventListener("click", function (e) { if (e.target === huelle) schliessen(); });
    zu.addEventListener("click", schliessen);
    document.addEventListener("keydown", taste, true);
    document.body.append(huelle);
    offenesBlatt = { schliessen: schliessen };
    eingabe.focus({ preventScroll: true });
    laden();
  }

  function symbolPfad(d) {
    const s = document.createElementNS(SVG, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
    const p = document.createElementNS(SVG, "path"); p.setAttribute("d", d); s.append(p);
    return s;
  }
  const HERZ = "M12 20.6s-8.4-4.9-8.4-11a4.7 4.7 0 0 1 8.4-2.9 4.7 4.7 0 0 1 8.4 2.9c0 6.1-8.4 11-8.4 11Z";
  const BLASE = "M12 3.5c5 0 9 3.3 9 7.6s-4 7.6-9 7.6c-.9 0-1.8-.1-2.6-.3L4.5 20.5l1.4-4c-1.8-1.4-2.9-3.3-2.9-5.4 0-4.3 4-7.6 9-7.6Z";
  const TEILEN = "M13.2 4.2 21.5 11.6 13.2 19v-4.3c-4.9 0-8.1 1.5-10.7 5 .9-5.6 4.1-10.2 10.7-11.1Z";
  const PLUS = "M10.75 5h2.5v5.75H19v2.5h-5.75V19h-2.5v-5.75H5v-2.5h5.75Z";
  const PLAY = "M8 5.2v13.6c0 .8.9 1.3 1.6.9l10.9-6.8c.6-.4.6-1.4 0-1.8L9.6 4.3C8.9 3.9 8 4.4 8 5.2Z";
  const NOTE = "M9 17.2V6.4l11-2.2v11.1a2.7 2.7 0 1 1-1.8-2.5V7.4L10.8 8.9v8.9A2.7 2.7 0 1 1 9 17.2Z";
  // Sprechblase mit drei Punkten (Punkte ausgespart).
  function blaseSymbol() {
    const s = symbolPfad(BLASE);
    [8, 12, 16].forEach(function (cx) {
      const c = document.createElementNS(SVG, "circle");
      c.setAttribute("cx", String(cx)); c.setAttribute("cy", "11.1"); c.setAttribute("r", "1.35"); c.setAttribute("class", "loch");
      s.append(c);
    });
    return s;
  }

  // ---------- Meme ----------
  function meme(x) {
    const el = K().el, m = x.meme;
    const bild = el("img", { class: "feed-meme__bild", src: "bilder/memes/" + m.datei, alt: m.alt, loading: "lazy", decoding: "async", draggable: "false" });
    return { klasse: "meme", inhalt: el("figure", { class: "feed-meme" }, [bild]) };
  }

  // ---------- Short ----------
  // Die 1080×1920-Bühne wird auf die Karte skaliert. Tippen hält an oder spielt weiter.
  function shortTeil(x) {
    const el = K().el, S = window.MatheShorts;
    const buehne = el("div", { class: "feed-short__buehne" });
    const play = el("span", { class: "feed-short__play", "aria-hidden": "true" }, [symbolPfad(PLAY)]);
    const fuellung = el("span");
    const balken = el("div", { class: "feed-short__balken", "aria-hidden": "true" }, [fuellung]);
    const huelle = el("div", { class: "feed-short", role: "button", tabindex: "0", "aria-label": x.titel + ": abspielen oder anhalten" }, [buehne, play, balken]);
    if (!S) return { klasse: "short", inhalt: huelle };
    const P = S.abspieler(x.short.id, buehne, {
      ohneTonAnhalten: true,
      beiZustand: function (s) { huelle.classList.toggle("spielt", s); },
      beiZeit: function (t, g) { fuellung.style.transform = "scaleX(" + (g ? t / g : 0) + ")"; },
      beiXp: function (xp) { S.xpHinweis(huelle, xp); }
    });
    function passe() {
      const w = huelle.clientWidth, h = huelle.clientHeight;
      if (!w || !h) return;
      const s = Math.min(w / 1080, h / 1920);
      buehne.style.transform = "translate(" + Math.round((w - 1080 * s) / 2) + "px, 0) scale(" + s + ")";
    }
    if (window.ResizeObserver) new ResizeObserver(passe).observe(huelle);
    huelle.addEventListener("click", function () { P.umschalten(); });
    huelle.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); P.umschalten(); }
    });
    return {
      klasse: "short", inhalt: huelle, ueberlagert: true,
      aktiv: function (an) {
        if (an) { passe(); P.spiele(); }
        else { P.zuruecksetzen(); }
      },
      weg: function () { P.stopp(); }
    };
  }

  // ---------- Teilen per DM ----------
  function teilenZahlHoch(key) {
    const z = zahlen[key] || (zahlen[key] = { likes: 0, kommentare: 0, geteilt: 0 });
    z.geteilt = (z.geteilt || 0) + 1;
    anzeigen(key);
    if (online() && !ohneGeteilt) K().sb.from("feed_geteilt").insert({ beitrag: key }).then(function () {}, function () {});
  }
  function schnappschuss(x) {
    const art = x.art === "slides" ? "Slideshow" : x.art === "aufgabe" ? "Aufgabe" : x.art === "meme" ? "Meme" : x.art === "short" ? "Short" : "Interaktiv";
    const titel = x.art === "slides" ? x.lektion.titel : x.art === "aufgabe" ? x.aufgabe.frage : x.titel;
    return { typ: "beitrag", key: x.key, art: art, titel: String(titel).slice(0, 300), oben: oberzeile(x), abschnitt: x.abschnitt.id };
  }
  function beitragTeilen(x) {
    const S = window.MatheSozial, k = K();
    if (!S || !k.online || !k.nutzer() || !k.nutzer().id) {
      hinweisZeigen("Teilen geht, wenn du angemeldet bist.");
      return;
    }
    S.frageDialog({ beitrag: schnappschuss(x), geteilt: function () { teilenZahlHoch(x.key); } });
  }
  function hinweisZeigen(text) {
    const el = K().el;
    const alt = document.querySelector(".feed-toast");
    if (alt) alt.remove();
    const t = el("p", { class: "feed-toast", role: "status", text: text });
    document.body.append(t);
    setTimeout(function () { t.remove(); }, 2800);
  }

  // ---------- Karte im Vollbild ----------
  function oberzeile(x) {
    return x.einheit ? x.einheit.titel : x.art === "meme" ? x.meme.thema : x.abschnitt.titel;
  }
  function kuerzel(text) {
    const w = String(text).replace(/[^A-Za-zÄÖÜäöüß0-9 -]/g, " ").split(/[\s-]+/).filter(Boolean);
    return ((w[0] || "?")[0] + (w[1] ? w[1][0] : (w[0] || "")[1] || "")).toUpperCase();
  }
  function hashtags(x) {
    const t = ["#" + x.abschnitt.id];
    if (x.einheit) t.push("#" + x.einheit.id);
    if (x.art === "meme") t.push("#meme");
    if (x.art === "short") t.push("#short");
    return t.join(" ");
  }
  function aktionKnopf(klasse, label, symbol, zahl, beiKlick) {
    const el = K().el;
    return el("button", { class: "feed-aktion feed-aktion--" + klasse, type: "button", "aria-label": label, onclick: beiKlick },
      [el("span", { class: "feed-aktion__knopf" }, [symbol]), el("span", { class: "feed-aktion__zahl num", text: zahl })]);
  }

  function karte(x) {
    const el = K().el;
    const teil = x.art === "slides" ? slideshow(x) : x.art === "aufgabe" ? aufgabe(x) : x.art === "meme" ? meme(x)
      : x.art === "short" ? shortTeil(x) : interaktiv(x);
    const titel = x.art === "slides" ? x.lektion.titel : x.art === "aufgabe" ? "Kurze Aufgabe" : x.titel;
    const name = oberzeile(x);

    // Rund oben: Einheit als Profilbild, das Plus öffnet Lektion oder Videos.
    const ziel = x.lektion ? "#lektion-" + x.lektion.id : x.art === "short" ? "#videos-" + x.short.einheit : null;
    const zielText = x.lektion ? "Lektion öffnen" : "Alle Videos zu " + name;
    const profilInhalt = [el("span", { class: "feed-profil__bild", text: kuerzel(name) }), ziel ? el("span", { class: "feed-profil__plus" }, [symbolPfad(PLUS)]) : null];
    const profil = ziel ? el("a", { class: "feed-profil", href: ziel, "aria-label": zielText, title: zielText }, profilInhalt)
      : el("span", { class: "feed-profil", "aria-hidden": "true" }, profilInhalt);

    const like = aktionKnopf("like", "Gefällt mir", symbolPfad(HERZ), "0", function () {
      likeUmschalten(x.key);
      if (like.getAttribute("aria-pressed") === "true") { like.classList.remove("ist-neu"); void like.offsetWidth; like.classList.add("ist-neu"); }
    });
    like.setAttribute("aria-pressed", "false");
    const komm = aktionKnopf("kommentar", "Kommentare", blaseSymbol(), "0", function () { kommentarBlatt(x, komm); });
    const teilen = aktionKnopf("teilen", "Per Nachricht teilen", symbolPfad(TEILEN), "0", function () { beitragTeilen(x); });
    const scheibe = x.art === "short" ? el("span", { class: "feed-scheibe", "aria-hidden": "true" }, [el("span", { class: "feed-scheibe__mitte" })]) : null;

    const musik = x.art === "short" && x.short.musik ? el("p", { class: "feed-karte__ton" }, [symbolPfad(NOTE), el("span", { text: x.short.musik })]) : null;

    const artikel = el("article", { class: "feed-karte feed-karte--" + teil.klasse + (teil.ueberlagert ? " feed-karte--ueberlagert" : ""), "data-abschnitt": x.abschnitt.id, "data-key": x.key, "aria-label": titel }, [
      el("div", { class: "feed-karte__flaeche" }, [
        el("div", { class: "feed-karte__buehne" }, [teil.inhalt]),
        el("div", { class: "feed-karte__unten" }, [
          el("div", { class: "feed-karte__text" }, [
            el("p", { class: "feed-karte__name", text: name }),
            el("h2", { class: "feed-karte__titel" }, [titel + " ", el("span", { class: "feed-karte__tags", text: hashtags(x) })]),
            teil.unten ? el("div", { class: "feed-karte__extra" }, teil.unten) : teil.chip ? el("span", { class: "feed-chip", text: teil.chip }) : null,
            musik
          ])
        ])
      ]),
      el("div", { class: "feed-aktionen" }, [profil, like, komm, teilen, scheibe])
    ]);
    artikel._aktiv = teil.aktiv || null;
    artikel._weg = teil.weg || null;
    return artikel;
  }

  // ---------- Blättern: Wischen, Pfeiltasten, Mausrad ----------
  // Wie weit man wischen muss (Pixel). Höher = unempfindlicher.
  const WISCH_SCHWELLE = 80;
  const WISCH_SCHNELL = 0.6; // px pro ms: ein schneller kurzer Wisch reicht auch
  let blaettern = null; // aktueller Blätterer der offenen Ansicht

  function kannScrollen(ziel, wurzel, richtung) {
    for (let n = ziel; n && n !== wurzel; n = n.parentElement) {
      if (n.scrollHeight > n.clientHeight + 1) {
        const st = getComputedStyle(n).overflowY;
        if (st === "auto" || st === "scroll") {
          if (richtung > 0 && n.scrollTop + n.clientHeight < n.scrollHeight - 1) return true;
          if (richtung < 0 && n.scrollTop > 0) return true;
        }
      }
    }
    return false;
  }

  function blaetterer(fenster, spur, beiWechsel) {
    let index = 0;
    function plaetze() { return spur.children; }
    function setzen(sofort) {
      spur.classList.toggle("ohne-uebergang", !!sofort);
      spur.style.transform = "translate3d(0," + (-index * fenster.clientHeight) + "px,0)";
      Array.prototype.forEach.call(plaetze(), function (p, i) {
        const aktiv = i === index;
        p.classList.toggle("ist-aktiv", aktiv);
        if (aktiv) p.removeAttribute("inert"); else p.setAttribute("inert", "");
      });
    }
    function gehe(i) {
      const n = plaetze().length;
      const neu = Math.max(0, Math.min(n - 1, i));
      const wechsel = neu !== index;
      index = neu;
      setzen(false);
      if (wechsel) beiWechsel(index);
      return wechsel;
    }

    // Touch
    let start = null;
    fenster.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1 || offenesBlatt) { start = null; return; }
      const t = e.touches[0];
      start = { x: t.clientX, y: t.clientY, zeit: Date.now(), achse: null, ziel: e.target, dy: 0 };
      if (e.target.closest('input[type="range"]')) start = null;
    }, { passive: true });
    fenster.addEventListener("touchmove", function (e) {
      if (!start) return;
      const t = e.touches[0];
      const dx = t.clientX - start.x, dy = t.clientY - start.y;
      if (!start.achse) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        start.achse = Math.abs(dx) > Math.abs(dy) ? "x" : (kannScrollen(start.ziel, fenster, -dy) ? "innen" : "y");
      }
      if (start.achse !== "y") return;
      e.preventDefault();
      start.dy = dy;
      const n = plaetze().length;
      const bremse = (index === 0 && dy > 0) || (index === n - 1 && dy < 0) ? 0.25 : 0.6;
      spur.classList.add("ohne-uebergang");
      spur.style.transform = "translate3d(0," + (-index * fenster.clientHeight + dy * bremse) + "px,0)";
    }, { passive: false });
    fenster.addEventListener("touchend", function () {
      if (!start) return;
      const s = start; start = null;
      if (s.achse !== "y") return;
      const tempo = Math.abs(s.dy) / Math.max(1, Date.now() - s.zeit);
      if (Math.abs(s.dy) > WISCH_SCHWELLE || (Math.abs(s.dy) > 30 && tempo > WISCH_SCHNELL)) gehe(index + (s.dy < 0 ? 1 : -1));
      else setzen(false);
    });
    fenster.addEventListener("touchcancel", function () { start = null; setzen(false); });

    // Mausrad / Touchpad: eine Karte pro Geste
    let rad = 0, radSperre = 0;
    fenster.addEventListener("wheel", function (e) {
      if (offenesBlatt) return;
      if (kannScrollen(e.target, fenster, e.deltaY)) return;
      e.preventDefault();
      if (Date.now() < radSperre) return;
      rad += e.deltaY;
      if (Math.abs(rad) > 60) { gehe(index + (rad > 0 ? 1 : -1)); rad = 0; radSperre = Date.now() + 650; }
    }, { passive: false });

    window.addEventListener("resize", function () { setzen(true); });
    setzen(true);
    return { gehe: gehe, index: function () { return index; }, neu: function () { setzen(true); } };
  }

  document.addEventListener("keydown", function (e) {
    if (!blaettern || !imFeed() || offenesBlatt || e.altKey || e.ctrlKey || e.metaKey) return;
    const z = e.target;
    const tippt = z && (z.tagName === "TEXTAREA" || (z.tagName === "INPUT" && z.type !== "range" && z.type !== "radio"));
    if (tippt) return;
    if (e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); blaettern.gehe(blaettern.index() + 1); }
    else if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); blaettern.gehe(blaettern.index() - 1); }
  });

  // ---------- Ansicht: Feed ----------
  function tabs(aktiv) {
    const el = K().el;
    return el("nav", { class: "feed-tabs", "aria-label": "Feed" }, [
      el("a", { href: "#feed", "aria-current": aktiv === "alle" ? "page" : null, text: "Für dich", onclick: function () { if (location.hash === "#feed") ansicht(); } }),
      el("a", { href: "#feed-likes", "aria-current": aktiv === "likes" ? "page" : null, text: "Gelikt", onclick: function () { if (location.hash === "#feed-likes") ansichtLikes(); } }),
      el("a", { href: "#erklaeren", text: "Erklären" })
    ]);
  }

  function pfeilKnopf(richtung, beiKlick) {
    const el = K().el;
    const b = el("button", { class: "feed-navi__knopf feed-navi__knopf--" + richtung, type: "button", "aria-label": richtung === "hoch" ? "Vorheriger Beitrag" : "Nächster Beitrag", onclick: beiKlick }, [pfeil()]);
    return b;
  }

  // Laufende Shorts anhalten, wenn die Ansicht wechselt.
  let spurJetzt = null;
  function alleAnhalten() {
    if (!spurJetzt) return;
    Array.prototype.forEach.call(spurJetzt.children, function (p) { const a = p.firstChild; if (a && a._weg) a._weg(); });
    spurJetzt = null;
  }
  function aktivieren(spur, i) {
    Array.prototype.forEach.call(spur.children, function (p, j) { const a = p.firstChild; if (a && a._aktiv) a._aktiv(j === i); });
  }

  // eintraege: feste Liste (Gelikt) oder null für den endlosen Feed. erster: Beitrag, der im endlosen Feed oben steht.
  function ansicht(eintraege, start, erster) {
    const k = K(), el = k.el;
    k.navMarkieren("feed");
    document.body.classList.add("im-feed");
    if (offenesBlatt) offenesBlatt.schliessen();
    alleAnhalten();
    const endlos = !eintraege;
    const naechster = endlos ? quelle() : null;
    const spur = el("div", { class: "feed-spur" });
    const fenster = el("div", { class: "feed" }, [spur]);
    const hoch = pfeilKnopf("hoch", function () { blaettern.gehe(blaettern.index() - 1); });
    const runter = pfeilKnopf("runter", function () { blaettern.gehe(blaettern.index() + 1); });
    const navi = el("div", { class: "feed-navi" }, [hoch, runter]);

    function anhaengen(liste) {
      const keys = [];
      liste.forEach(function (x) {
        let kk;
        try { kk = karte(x); } catch (e) { return; }
        spur.append(el("div", { class: "feed-platz" }, [kk]));
        keys.push(x.key);
      });
      likesLaden().then(function () { zahlenLaden(keys); });
    }
    function nachladen() {
      const neu = [];
      while (neu.length < PAKET) {
        const block = naechster();
        if (!block.length) break;
        block.forEach(function (x) { neu.push(x); });
      }
      anhaengen(neu);
    }
    function knoepfe(i) {
      hoch.disabled = i === 0;
      runter.disabled = !endlos && i >= spur.children.length - 1;
    }

    k.seite([el("h1", { class: "visually-hidden", text: "Feed" }), el("div", { class: "feed-seite" }, [tabs(endlos ? "alle" : "likes"), fenster, navi])], "Feed");
    spurJetzt = spur;
    if (endlos) { if (erster) anhaengen([erster]); nachladen(); } else anhaengen(eintraege);
    blaettern = blaetterer(fenster, spur, function (i) {
      if (endlos && i >= spur.children.length - 3) { nachladen(); blaettern.neu(); }
      knoepfe(i);
      aktivieren(spur, i);
    });
    if (start) blaettern.gehe(start);
    knoepfe(blaettern.index());
    aktivieren(spur, blaettern.index());
    zeitLaeuft();
  }

  // ---------- Ansicht: Gelikt ----------
  function ansichtLikes() {
    const k = K(), el = k.el;
    k.navMarkieren("feed");
    document.body.classList.add("im-feed");
    alleAnhalten();
    blaettern = null;
    const raster = el("div", { class: "feed-likes", "aria-live": "polite" }, [el("p", { class: "laden", text: "Wird geladen." })]);
    k.seite([el("h1", { class: "visually-hidden", text: "Gelikt" }), el("div", { class: "feed-seite feed-seite--likes" }, [tabs("likes"), raster])], "Gelikt");
    likesLaden().then(function (likes) {
      if (location.hash !== "#feed-likes") return;
      const liste = Array.from(likes.entries()).sort(function (a, b) { return b[1] - a[1]; })
        .map(function (e) { return nachKey(e[0]); }).filter(Boolean);
      if (!liste.length) {
        raster.replaceChildren(el("div", { class: "leer feed-likes__leer" }, [
          el("p", { text: "Noch nichts gelikt. Tipp im Feed auf das Herz, dann landet der Beitrag hier." }),
          el("a", { class: "btn btn--primary", href: "#feed", text: "Zum Feed" })
        ]));
        return;
      }
      raster.replaceChildren(el("ul", { class: "feed-likes__liste" }, liste.map(function (x, i) {
        const art = x.art === "slides" ? "Slideshow" : x.art === "aufgabe" ? "Aufgabe" : x.art === "meme" ? "Meme" : x.art === "short" ? "Short" : "Interaktiv";
        const titel = x.art === "slides" ? x.lektion.titel : x.art === "aufgabe" ? A().mathe(x.aufgabe.frage, "span") : x.titel;
        return el("li", null, [el("button", { class: "feed-kachel", type: "button", "data-abschnitt": x.abschnitt.id, onclick: function () { ansicht(liste, i); } }, [
          el("span", { class: "feed-kachel__art", text: art }),
          el("span", { class: "feed-kachel__titel" }, [titel]),
          el("span", { class: "feed-kachel__einheit", text: x.einheit ? x.einheit.titel : x.meme ? x.meme.thema : x.abschnitt.titel })
        ])]);
      })));
    });
  }

  // Feed verlassen: Klasse weg, Zeit melden.
  window.addEventListener("hashchange", function () {
    if (!imFeed()) { alleAnhalten(); document.body.classList.remove("im-feed"); blaettern = null; if (offenesBlatt) offenesBlatt.schliessen(); zeitStopp(); }
  });
  window.addEventListener("pagehide", zeitMelden);

  window.MatheFeed = {
    route: function (h) {
      if (h === "feed") { ansicht(); return true; }
      if (h === "feed-likes") { ansichtLikes(); return true; }
      const m = h.match(/^beitrag-(.+)$/);
      if (m) {
        let key = m[1];
        try { key = decodeURIComponent(key); } catch (e) { /* so lassen */ }
        const x = nachKey(key);
        if (!x) return false;
        ansicht(null, 0, x);
        return true;
      }
      return false;
    },
    heuteSekunden: heuteSekunden,
    abgemeldet: function () { meineLikes = null; ohneTabellen = false; ohneGeteilt = false; }
  };
})();
