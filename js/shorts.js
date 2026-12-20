// Mathe-Shorts in der App: #shorts (alle), #short-<id> (Player), dazu Karten im Feed (js/feed.js).
// Daten: js/shorts-daten.js (Übersicht), shorts/<id>.json und shorts/<id>.mp3 (je Video).
// Gezeichnet wird mit js/shorts-player.js, der Ton läuft über ein gemeinsames <audio>-Element und gibt die Zeit vor.
// XP: einmal pro Short, wenn 80 % der Sekunden wirklich gelaufen sind (Tab sichtbar).
// Online über supabase/13-shorts-teilen.sql (short_starten, short_abschliessen), lokal im Browser-Speicher.
(function () {
  "use strict";

  const A = function () { return window.MatheApp; };
  const ABSCHNITTE = [
    ["analysis", "Analysis"], ["integral", "Integralrechnung"], ["geometrie", "Analytische Geometrie"], ["stochastik", "Stochastik"]
  ];
  const FARBE = { analysis: "#2f68c9", integral: "#3f9d6a", geometrie: "#b7843b", stochastik: "#d9544d" };
  const PLAY = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>';
  const PAUSE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/></svg>';
  const XP = 10;
  const ZIEL = 0.8;
  const SPEICHER = "mathe-vorabi-shorts-v1";
  const cache = {};
  let aktiv = null;    // Abspieler der Seite #short-<id>

  function alle() { return window.SHORTS || []; }
  function info(id) { return alle().find(function (s) { return s.id === id; }) || null; }
  function fuerEinheit(id) { return alle().filter(function (s) { return s.einheit === id; }); }
  function mmss(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function einheitInfo(id) {
    for (const a of (window.LERNPFAD || [])) for (const e of (a.einheiten || [])) if (e.id === id) return { abschnitt: a, einheit: e };
    return null;
  }

  function laden(id) {
    if (!cache[id]) cache[id] = fetch("shorts/" + id + ".json").then(function (r) {
      if (!r.ok) throw new Error("nicht gefunden");
      return r.json();
    }).catch(function (f) { delete cache[id]; throw f; });
    return cache[id];
  }

  // ---------- Gesehen und XP ----------
  function kern() { return window.MatheKern; }
  function online() { const k = kern(); return !!(k && k.online && k.nutzer() && k.nutzer().id); }
  function lesen() { try { return JSON.parse(localStorage.getItem(SPEICHER) || "{}"); } catch (e) { return {}; } }
  function schreiben(d) { try { localStorage.setItem(SPEICHER, JSON.stringify(d)); } catch (e) { /* privater Modus */ } }
  let serverFertig = null;     // Set der online abgeschlossenen Shorts
  let serverLaedt = null;
  let ohneSkript = false;      // 13-shorts-teilen.sql fehlt

  function fertigLaden() {
    if (!online()) return Promise.resolve();
    if (serverFertig) return Promise.resolve();
    if (serverLaedt) return serverLaedt;
    serverLaedt = kern().sb.from("short_stand").select("short_id").not("abgeschlossen_am", "is", null).then(function (a) {
      serverLaedt = null;
      if (a.error) { ohneSkript = true; serverFertig = new Set(); return; }
      serverFertig = new Set((a.data || []).map(function (r) { return r.short_id; }));
    }, function () { serverLaedt = null; });
    return serverLaedt;
  }
  function gesehen(id) {
    if (online()) return !!(serverFertig && serverFertig.has(id));
    return !!(lesen()[id] || {}).fertig;
  }
  function anzahlGesehen() {
    if (online()) return serverFertig ? serverFertig.size : 0;
    const d = lesen();
    return Object.keys(d).filter(function (k) { return d[k].fertig; }).length;
  }

  // Zählt die wirklich gelaufenen Sekunden eines Shorts und holt die XP ab.
  function zaehler(id, sekunden, beiXp) {
    const d = lesen()[id] || {};
    let bits = (d.bits || "").padEnd(sekunden, "0").slice(0, sekunden).split("");
    let gestartet = false, laeuft = false, seitSichern = 0;
    function anteil() { return bits.filter(function (b) { return b === "1"; }).length / Math.max(1, bits.length); }
    function sichern() {
      const alles = lesen();
      alles[id] = Object.assign({}, alles[id], { bits: bits.join("") });
      schreiben(alles);
    }
    function abschliessen() {
      laeuft = true;
      const inf = info(id), ort = inf && einheitInfo(inf.einheit);
      const thema = ort ? ort.einheit.thema : "kurvendiskussion";
      if (!online()) {
        const alles = lesen();
        alles[id] = { bits: bits.join(""), fertig: true };
        schreiben(alles);
        if (A()) A().xpVerbuchen(thema, 1, 1, XP, null);
        document.dispatchEvent(new CustomEvent("mv:lektion-fertig", { detail: { xp: XP, richtige: 1, gesamt: 1 } }));
        document.dispatchEvent(new CustomEvent("mv:video-fertig", { detail: { short: id } }));
        beiXp(XP);
        return;
      }
      const vorher = kern().stand().xp;
      kern().sb.rpc("short_abschliessen", { p_short: id }).then(function (a) {
        if (a.error) {
          if (/schon/.test(a.error.message || "") && serverFertig) serverFertig.add(id);
          else laeuft = false;
          return;
        }
        const zeile = Array.isArray(a.data) ? a.data[0] : a.data;
        const nachher = zeile ? zeile.xp : vorher + XP;
        if (serverFertig) serverFertig.add(id);
        if (A()) A().xpVerbuchen(thema, 1, 1, nachher - vorher, nachher);
        if (window.MatheSozial && window.MatheSozial.rundeGespeichert) window.MatheSozial.rundeGespeichert(nachher - vorher);
        document.dispatchEvent(new CustomEvent("mv:video-fertig", { detail: { short: id } }));
        beiXp(nachher - vorher);
      }, function () { laeuft = false; });
    }
    return {
      // Bei jedem Bild aufrufen, solange das Short wirklich läuft.
      tick: function (t) {
        if (laeuft || gesehen(id) || document.visibilityState !== "visible") return;
        if (!gestartet) {
          gestartet = true;
          if (online() && !ohneSkript) kern().sb.rpc("short_starten", { p_short: id }).then(function () {}, function () {});
        }
        const s = Math.floor(t);
        if (s >= 0 && s < bits.length && bits[s] !== "1") {
          bits[s] = "1";
          if (++seitSichern >= 5) { seitSichern = 0; sichern(); }
          if (anteil() >= ZIEL && !ohneSkript) abschliessen();
        }
      },
      sichern: sichern,
      anteil: anteil
    };
  }

  // ---------- Abspieler (Seite und Feed) ----------
  // Ein gemeinsames <audio>: so spielt immer nur ein Short, und iOS gibt den Ton nach dem ersten Tippen frei.
  let TON = null;
  let tonBesitzer = null;
  function ton() {
    if (!TON) { TON = new Audio(); TON.preload = "auto"; }
    return TON;
  }

  // buehne: leeres Element für die 1080×1920-Bühne. o.beiZustand(spielt), o.beiZeit(t, gesamt), o.beiXp(xp).
  function abspieler(id, buehne, o) {
    o = o || {};
    const inf = info(id);
    let V = null, skript = null, spielt = false, uhrAb = 0, uhrStart = 0, tonOk = true, schleife = 0, weg = false;
    const z = zaehler(id, inf ? inf.sekunden : 60, o.beiXp || function () {});
    const ich = {};
    function meinTon() { return tonBesitzer === ich; }
    function jetzt() {
      if (!spielt) return uhrAb;
      if (tonOk && meinTon() && !ton().paused) return ton().currentTime;
      return uhrAb + (performance.now() - uhrStart) / 1000;
    }
    function setze(s) { spielt = s; if (o.beiZustand) o.beiZustand(s); }
    function tick() {
      if (weg) return;
      const t = jetzt();
      if (spielt && V) {
        V.zeige(Math.min(t, V.gesamt));
        z.tick(t);
        if ((!tonOk || !meinTon()) && t >= V.gesamt) { uhrAb = V.gesamt; setze(false); }
      }
      if (V && o.beiZeit) o.beiZeit(Math.min(t, V.gesamt), V.gesamt);
      schleife = spielt ? requestAnimationFrame(tick) : 0;
    }
    function tonNehmen() {
      const a = ton();
      if (tonBesitzer && tonBesitzer !== ich && tonBesitzer.halte) tonBesitzer.halte();
      tonBesitzer = ich;
      const quelle = "shorts/" + skript.ton;
      if (a.getAttribute("src") !== quelle) a.src = quelle;
      a.onended = function () { if (!meinTon()) return; if (V) uhrAb = V.gesamt; setze(false); z.sichern(); tick(); };
    }
    const bereit = laden(id).then(function (s) {
      if (weg) return;
      skript = s;
      V = window.ShortsPlayer.erzeuge(buehne, s);
      return V.bereit().then(function () { if (!weg) V.zeige(uhrAb); });
    });
    fertigLaden();

    ich.spiele = function () {
      if (weg) return Promise.resolve(false);
      if (!V) return bereit.then(function () { return ich.spiele(); });
      if (uhrAb >= V.gesamt - 0.05) uhrAb = 0;
      tonNehmen();
      const a = ton();
      try { a.currentTime = uhrAb; } catch (e) { /* noch nicht geladen */ }
      uhrStart = performance.now();
      setze(true);
      cancelAnimationFrame(schleife);
      schleife = requestAnimationFrame(tick);
      return a.play().then(function () { tonOk = true; return true; }, function () {
        // Ohne Erlaubnis zum Abspielen (Autoplay gesperrt): anhalten und auf ein Tippen warten.
        tonOk = false;
        if (o.ohneTonAnhalten) { uhrAb = 0; setze(false); return false; }
        return true;
      });
    };
    ich.halte = function () {
      if (!spielt) return;
      uhrAb = jetzt();
      if (meinTon()) ton().pause();
      setze(false);
      z.sichern();
      tick();
    };
    ich.umschalten = function () { return spielt ? ich.halte() : ich.spiele(); };
    ich.springe = function (t) {
      if (!V) return;
      uhrAb = Math.max(0, Math.min(V.gesamt, t));
      if (spielt && meinTon()) { try { ton().currentTime = uhrAb; } catch (e) { /* noch nicht geladen */ } }
      uhrStart = performance.now();
      if (!spielt) { V.zeige(uhrAb); if (o.beiZeit) o.beiZeit(uhrAb, V.gesamt); }
    };
    ich.zuruecksetzen = function () { ich.halte(); ich.springe(0); };
    ich.stopp = function () {
      ich.halte();
      weg = true;
      cancelAnimationFrame(schleife);
      if (meinTon()) { ton().pause(); tonBesitzer = null; }
    };
    ich.spielt = function () { return spielt; };
    ich.bereit = bereit;
    return ich;
  }

  // Kleiner Hinweis "+10 XP" über einem Element.
  function xpHinweis(ziel, xp) {
    if (!ziel || !ziel.isConnected) return;
    const el = A().el;
    const h = el("p", { class: "short-xp", role: "status", text: "+" + xp + " XP" });
    ziel.append(h);
    setTimeout(function () { h.remove(); }, 2600);
  }

  // ---------- Kachel (auch für die Videoliste einer Einheit) ----------
  function kachel(s) {
    const el = A().el;
    const fertig = gesehen(s.id);
    return el("li", null, [el("a", { class: "short-eintrag", href: "#short-" + s.id }, [
      el("span", { class: "short-eintrag__bild", style: "--farbe:" + (FARBE[s.thema] || FARBE.analysis) }, [
        el("i", { text: s.kicker.split(" · ")[0] }),
        el("b", { text: s.titel }),
        el("span", { class: "short-eintrag__dauer", text: fertig ? "Gesehen" : mmss(s.sekunden) + " · +" + XP + " XP" })
      ])
    ])]);
  }
  function liste(shorts) {
    return A().el("ul", { class: "short-eintraege" }, shorts.map(kachel));
  }

  function aufraeumen() {
    if (!aktiv) return;
    aktiv.stopp();
    aktiv = null;
  }

  // ---------- Ansicht: alle Shorts ----------
  function ansichtAlle() {
    const M = A(), el = M.el;
    aufraeumen();
    M.navMarkieren("lernen");
    function zeichnen() {
      if (location.hash !== "#shorts") return;
      M.seite([el("div", { class: "video-seite" }, [
        el("div", null, [el("a", { class: "zurueck", href: "#lernen", text: "Lernpfad" }), el("h1", { text: "Shorts" }),
          el("p", { class: "sheet__meta", text: anzahlGesehen() + " von " + alle().length + " gesehen · +" + XP + " XP pro Short" })]),
        ...ABSCHNITTE.map(function (a) {
          const s = alle().filter(function (x) { return x.thema === a[0]; });
          return s.length ? el("section", { class: "short-abschnitt" }, [el("h2", { text: a[1] }), liste(s)]) : null;
        })
      ])], "Shorts");
    }
    zeichnen();
    fertigLaden().then(zeichnen);
    return true;
  }

  // ---------- Ansicht: ein Short ----------
  function ansichtShort(id) {
    const inf = info(id);
    if (!inf) return false;
    const M = A(), el = M.el;
    aufraeumen();
    M.navMarkieren("lernen");

    const k = alle().indexOf(inf);
    const vor = alle()[k - 1], nach = alle()[k + 1];
    const zurueck = (window.VIDEOS || {})[inf.einheit] || fuerEinheit(inf.einheit).length ? "#videos-" + inf.einheit : "#shorts";

    const buehne = el("div");
    const play = el("div", { class: "short-rahmen__play" });
    play.innerHTML = '<span>' + PLAY.replace(/20/g, "36") + "</span>";
    const rahmen = el("div", { class: "short-rahmen", role: "group", "aria-label": "Video: " + inf.titel }, [buehne, play]);
    const knopf = el("button", { type: "button", "aria-label": "Abspielen" });
    knopf.innerHTML = PLAY;
    const regler = el("input", { type: "range", min: "0", max: "1000", value: "0", "aria-label": "Zeit" });
    const zeit = el("span", { class: "short-zeit", text: "0:00 / " + mmss(inf.sekunden) });
    const bedienung = el("div", { class: "short-bedienung" }, [knopf, regler, zeit]);
    const navi = el("div", { class: "short-navi" }, [
      vor ? el("a", { class: "btn", href: "#short-" + vor.id, text: "Voriges" }) : el("span"),
      el("a", { class: "btn", href: "#shorts", text: "Alle Shorts" }),
      nach ? el("a", { class: "btn", href: "#short-" + nach.id, text: "Nächstes" }) : el("span")
    ]);
    const meta = el("p", { class: "sheet__meta", text: "+" + XP + " XP" });
    const meldung = el("p", { class: "hinweis", role: "status", hidden: "" });

    M.seite([el("div", { class: "short-seite" }, [
      el("div", { class: "short-seite__kopf" }, [
        el("a", { class: "zurueck", href: zurueck, text: zurueck === "#shorts" ? "Shorts" : "Videos" }),
        el("h1", { text: inf.titel }),
        meta
      ]),
      rahmen, bedienung, navi, meldung
    ])], inf.titel);
    fertigLaden().then(function () { meta.textContent = gesehen(id) ? "XP schon bekommen" : "+" + XP + " XP"; });

    const P = abspieler(id, buehne, {
      beiZustand: function (s) {
        rahmen.classList.toggle("spielt", s);
        knopf.innerHTML = s ? PAUSE : PLAY;
        knopf.setAttribute("aria-label", s ? "Pause" : "Abspielen");
      },
      beiZeit: function (t, g) {
        regler.value = String(Math.round(t / g * 1000));
        zeit.textContent = mmss(t) + " / " + mmss(g);
      },
      beiXp: function (xp) { xpHinweis(rahmen, xp); meta.textContent = "+" + xp + " XP bekommen"; }
    });

    function passe() {
      const breite = Math.min(rahmen.parentElement.clientWidth, 520);
      const hoehe = window.innerHeight - 200;
      const s = Math.max(0.15, Math.min(breite / 1080, hoehe / 1920));
      rahmen.style.width = 1080 * s + "px"; rahmen.style.height = 1920 * s + "px";
      buehne.style.transform = "scale(" + s + ")";
      bedienung.style.width = 1080 * s + "px";
      navi.style.width = 1080 * s + "px";
    }
    function taste(e) {
      if (e.code === "Space" && (e.target === document.body || e.target === rahmen)) { e.preventDefault(); P.umschalten(); }
    }
    passe();
    window.addEventListener("resize", passe);
    window.addEventListener("keydown", taste);
    knopf.addEventListener("click", P.umschalten);
    rahmen.addEventListener("click", P.umschalten);
    regler.addEventListener("input", function () { if (P.bereit) P.springe(Number(regler.value) / 1000 * inf.sekunden); });

    aktiv = {
      stopp: function () {
        P.stopp();
        window.removeEventListener("resize", passe);
        window.removeEventListener("keydown", taste);
      }
    };
    P.bereit.catch(function () {
      meldung.hidden = false;
      meldung.className = "hinweis hinweis--fehler";
      meldung.textContent = "Das Video lädt gerade nicht. Prüf die Verbindung und lade die Seite neu.";
    });
    return true;
  }

  function route(h) {
    let m;
    if (h === "shorts") return ansichtAlle();
    if ((m = h.match(/^short-([a-z0-9-]+)$/))) return ansichtShort(m[1]);
    aufraeumen();
    return false;
  }

  window.MatheShorts = {
    route: route, fuerEinheit: fuerEinheit, liste: liste, alle: alle, info: info,
    abspieler: abspieler, xpHinweis: xpHinweis, gesehen: gesehen, fertigLaden: fertigLaden, XP: XP,
    abgemeldet: function () { serverFertig = null; ohneSkript = false; }
  };
})();
