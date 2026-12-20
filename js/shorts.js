// Mathe-Shorts in der App: #shorts (alle), #short-<id> (Player).
// Daten: js/shorts-daten.js (Übersicht), shorts/<id>.json und shorts/<id>.mp3 (je Video).
// Gezeichnet wird mit js/shorts-player.js, der Ton läuft über ein <audio>-Element und gibt die Zeit vor.
(function () {
  "use strict";

  const A = function () { return window.MatheApp; };
  const ABSCHNITTE = [
    ["analysis", "Analysis"], ["integral", "Integralrechnung"], ["geometrie", "Analytische Geometrie"], ["stochastik", "Stochastik"]
  ];
  const FARBE = { analysis: "#2f68c9", integral: "#3f9d6a", geometrie: "#b7843b", stochastik: "#d9544d" };
  const PLAY = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>';
  const PAUSE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/></svg>';
  const cache = {};
  let aktiv = null; // { ton, stopp }

  function alle() { return window.SHORTS || []; }
  function fuerEinheit(id) { return alle().filter(function (s) { return s.einheit === id; }); }
  function mmss(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }

  function aufraeumen() {
    if (!aktiv) return;
    aktiv.stopp();
    aktiv = null;
  }

  function laden(id) {
    if (!cache[id]) cache[id] = fetch("shorts/" + id + ".json").then(function (r) {
      if (!r.ok) throw new Error("nicht gefunden");
      return r.json();
    });
    return cache[id];
  }

  // ---------- Kachel (auch für die Videoliste einer Einheit) ----------
  function kachel(s) {
    const el = A().el;
    return el("li", null, [el("a", { class: "short-eintrag", href: "#short-" + s.id }, [
      el("span", { class: "short-eintrag__bild", style: "--farbe:" + (FARBE[s.thema] || FARBE.analysis) }, [
        el("i", { text: s.kicker.split(" · ")[0] }),
        el("b", { text: s.titel }),
        el("span", { class: "short-eintrag__dauer", text: mmss(s.sekunden) })
      ])
    ])]);
  }
  function liste(shorts) {
    return A().el("ul", { class: "short-eintraege" }, shorts.map(kachel));
  }

  // ---------- Ansicht: alle Shorts ----------
  function ansichtAlle() {
    const M = A(), el = M.el;
    aufraeumen();
    M.navMarkieren("lernen");
    M.seite([el("div", { class: "video-seite" }, [
      el("div", null, [el("a", { class: "zurueck", href: "#lernen", text: "Lernpfad" }), el("h1", { text: "Shorts" })]),
      ...ABSCHNITTE.map(function (a) {
        const s = alle().filter(function (x) { return x.thema === a[0]; });
        return s.length ? el("section", { class: "short-abschnitt" }, [el("h2", { text: a[1] }), liste(s)]) : null;
      })
    ])], "Shorts");
    return true;
  }

  // ---------- Ansicht: ein Short ----------
  function ansichtShort(id) {
    const info = alle().find(function (s) { return s.id === id; });
    if (!info) return false;
    const M = A(), el = M.el;
    aufraeumen();
    M.navMarkieren("lernen");

    const k = alle().indexOf(info);
    const vor = alle()[k - 1], nach = alle()[k + 1];
    const zurueck = (window.VIDEOS || {})[info.einheit] || fuerEinheit(info.einheit).length ? "#videos-" + info.einheit : "#shorts";

    const buehne = el("div");
    const play = el("div", { class: "short-rahmen__play" });
    play.innerHTML = '<span>' + PLAY.replace(/20/g, "36") + "</span>";
    const rahmen = el("div", { class: "short-rahmen", role: "group", "aria-label": "Video: " + info.titel }, [buehne, play]);
    const knopf = el("button", { type: "button", "aria-label": "Abspielen" });
    knopf.innerHTML = PLAY;
    const regler = el("input", { type: "range", min: "0", max: "1000", value: "0", "aria-label": "Zeit" });
    const zeit = el("span", { class: "short-zeit", text: "0:00 / " + mmss(info.sekunden) });
    const bedienung = el("div", { class: "short-bedienung" }, [knopf, regler, zeit]);
    const navi = el("div", { class: "short-navi" }, [
      vor ? el("a", { class: "btn", href: "#short-" + vor.id, text: "Voriges" }) : el("span"),
      el("a", { class: "btn", href: "#shorts", text: "Alle Shorts" }),
      nach ? el("a", { class: "btn", href: "#short-" + nach.id, text: "Nächstes" }) : el("span")
    ]);
    const meldung = el("p", { class: "hinweis", role: "status", hidden: "" });

    M.seite([el("div", { class: "short-seite" }, [
      el("div", { class: "short-seite__kopf" }, [
        el("a", { class: "zurueck", href: zurueck, text: zurueck === "#shorts" ? "Shorts" : "Videos" }),
        el("h1", { text: info.titel })
      ]),
      rahmen, bedienung, navi, meldung
    ])], info.titel);

    const ton = new Audio();
    ton.preload = "auto";
    let V = null, spielt = false, uhrAb = 0, uhrStart = 0, tonOk = true, schleife = 0, weg = false;
    const jetzt = function () {
      if (!spielt) return uhrAb;
      if (tonOk && !ton.paused) return ton.currentTime;
      return uhrAb + (performance.now() - uhrStart) / 1000;
    };
    function setze(s) {
      spielt = s;
      rahmen.classList.toggle("spielt", s);
      knopf.innerHTML = s ? PAUSE : PLAY;
      knopf.setAttribute("aria-label", s ? "Pause" : "Abspielen");
    }
    function spiele() {
      if (!V) return;
      if (uhrAb >= V.gesamt - 0.05) uhrAb = 0;
      try { ton.currentTime = uhrAb; } catch (e) { /* noch nicht geladen */ }
      uhrStart = performance.now();
      setze(true);
      ton.play().then(function () { tonOk = true; }, function () { tonOk = false; });
    }
    function halte() { uhrAb = jetzt(); ton.pause(); setze(false); }
    function umschalten() { if (spielt) halte(); else spiele(); }
    function passe() {
      const breite = Math.min(rahmen.parentElement.clientWidth, 520);
      const hoehe = window.innerHeight - 200;
      const s = Math.max(0.15, Math.min(breite / 1080, hoehe / 1920));
      rahmen.style.width = 1080 * s + "px"; rahmen.style.height = 1920 * s + "px";
      buehne.style.transform = "scale(" + s + ")";
      bedienung.style.width = 1080 * s + "px";
      navi.style.width = 1080 * s + "px";
    }
    function tick() {
      if (weg) return;
      const t = jetzt();
      if (spielt && V) {
        V.zeige(t);
        regler.value = String(Math.round(t / V.gesamt * 1000));
        if (!tonOk && t >= V.gesamt) { uhrAb = V.gesamt; setze(false); }
      }
      if (V) zeit.textContent = mmss(Math.min(t, V.gesamt)) + " / " + mmss(V.gesamt);
      schleife = requestAnimationFrame(tick);
    }
    function taste(e) {
      if (e.code === "Space" && (e.target === document.body || e.target === rahmen)) { e.preventDefault(); umschalten(); }
    }

    passe();
    window.addEventListener("resize", passe);
    window.addEventListener("keydown", taste);
    knopf.addEventListener("click", umschalten);
    rahmen.addEventListener("click", umschalten);
    regler.addEventListener("input", function () {
      if (!V) return;
      uhrAb = Number(regler.value) / 1000 * V.gesamt;
      try { ton.currentTime = uhrAb; } catch (e) { /* noch nicht geladen */ }
      uhrStart = performance.now();
      if (!spielt) V.zeige(uhrAb);
    });
    ton.addEventListener("ended", function () { if (V) uhrAb = V.gesamt; setze(false); });

    aktiv = {
      ton: ton,
      stopp: function () {
        weg = true;
        cancelAnimationFrame(schleife);
        ton.pause(); ton.removeAttribute("src"); ton.load();
        window.removeEventListener("resize", passe);
        window.removeEventListener("keydown", taste);
      }
    };
    const meinAktiv = aktiv;

    laden(id).then(function (skript) {
      if (aktiv !== meinAktiv) return;
      V = window.ShortsPlayer.erzeuge(buehne, skript);
      ton.src = "shorts/" + skript.ton;
      return V.bereit().then(function () {
        if (aktiv !== meinAktiv) return;
        V.zeige(0);
        tick();
      });
    }).catch(function () {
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

  window.MatheShorts = { route: route, fuerEinheit: fuerEinheit, liste: liste };
})();
