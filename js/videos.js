// Erklärvideos im Lernpfad: #videos-<einheit> (Liste), #video-<youtube-id> (Player mit Kontrollfrage).
// XP gibt es einmal pro Video: ab 80 % wirklich gesehener Sekunden (Tab sichtbar) plus eine richtige Kontrollfrage.
// Daten: js/videos-daten.js. Speichern über window.MatheShop (js/shop.js).
(function () {
  "use strict";

  const A = function () { return window.MatheApp; };
  const SPEICHER = "mathe-vorabi-videos-v1";
  const ZIEL = 0.8;
  const XP = 20;
  let apiLaedt = null;
  let aktiv = null; // { player, timer }

  function alleVideos() {
    const raus = [];
    Object.keys(window.VIDEOS || {}).forEach(function (e) { window.VIDEOS[e].forEach(function (v) { raus.push({ video: v, einheitId: e }); }); });
    return raus;
  }
  function einheit(id) {
    for (const a of (window.LERNPFAD || [])) for (const e of (a.einheiten || [])) if (e.id === id) return { abschnitt: a, einheit: e };
    return null;
  }
  function dauer(s) { const m = Math.floor(s / 60), r = s % 60; return m + ":" + String(r).padStart(2, "0"); }
  function bild(id) { return "https://i.ytimg.com/vi/" + id + "/mqdefault.jpg"; }

  // ---------- Gesehene Sekunden (pro Video ein Bitfeld als Text) ----------
  function lesen() { try { return JSON.parse(localStorage.getItem(SPEICHER) || "{}"); } catch (e) { return {}; } }
  function schreiben(d) { try { localStorage.setItem(SPEICHER, JSON.stringify(d)); } catch (e) { /* privater Modus */ } }
  function stand(id, laenge) {
    const d = lesen()[id] || {};
    const bits = (d.bits || "").padEnd(laenge, "0").slice(0, laenge).split("");
    return { bits: bits, fertig: !!d.fertig };
  }
  function anteil(st) {
    if (!st.bits.length) return 0;
    return st.bits.filter(function (b) { return b === "1"; }).length / st.bits.length;
  }
  function sichern(id, st) {
    const d = lesen();
    d[id] = { bits: st.bits.join(""), fertig: st.fertig };
    schreiben(d);
  }
  function gesehen(id) {
    if (window.MatheShop && window.MatheShop.videoGesehen(id)) return true;
    return !!(lesen()[id] || {}).fertig;
  }

  // ---------- YouTube-API ----------
  function apiLaden() {
    if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
    if (apiLaedt) return apiLaedt;
    apiLaedt = new Promise(function (ok, fehler) {
      const vorher = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { if (vorher) vorher(); ok(window.YT); };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.onerror = function () { apiLaedt = null; fehler(new Error("YouTube lädt nicht")); };
      document.head.append(s);
    });
    return apiLaedt;
  }
  function aufraeumen() {
    if (!aktiv) return;
    clearInterval(aktiv.timer);
    try { aktiv.player && aktiv.player.destroy(); } catch (e) { /* schon weg */ }
    aktiv = null;
  }

  // ---------- Ansicht: Liste einer Einheit ----------
  function ansichtListe(einheitId) {
    const M = A(), el = M.el;
    const ort = einheit(einheitId);
    const videos = (window.VIDEOS || {})[einheitId] || [];
    const shorts = window.MatheShorts ? window.MatheShorts.fuerEinheit(einheitId) : [];
    if (!ort || (!videos.length && !shorts.length)) return false;
    aufraeumen();
    M.navMarkieren("lernen");
    if (window.MatheShop) window.MatheShop.laden().catch(function () { /* Liste geht auch ohne */ }).then(zeichnen);
    zeichnen();
    function zeichnen() {
      M.seite([el("div", { class: "video-seite" }, [
        el("div", null, [el("a", { class: "zurueck", href: "#lernen", text: "Lernpfad" }), el("h1", { text: "Videos: " + ort.einheit.titel })]),
        shorts.length ? el("section", { class: "short-abschnitt" }, [el("h2", { text: "Shorts" }), window.MatheShorts.liste(shorts)]) : null,
        videos.length && shorts.length ? el("h2", { text: "Längere Videos" }) : null,
        !videos.length ? null : el("ul", { class: "video-liste" }, videos.map(function (v) {
          const fertig = gesehen(v.id);
          const st = stand(v.id, v.sekunden);
          const pz = Math.round(anteil(st) * 100);
          return el("li", null, [el("a", { class: "video-eintrag", href: "#video-" + v.id }, [
            el("img", { class: "video-eintrag__bild", src: bild(v.id), alt: "", loading: "lazy", width: "160", height: "90" }),
            el("span", { class: "video-eintrag__text" }, [
              el("span", { class: "video-eintrag__titel", text: v.titel }),
              el("span", { class: "video-eintrag__meta", text: v.kanal + " · " + dauer(v.sekunden) + (pz && !fertig ? " · " + pz + " % gesehen" : "") })
            ]),
            el("span", { class: "video-eintrag__xp num" + (fertig ? " ist-fertig" : ""), text: fertig ? "Gesehen" : "+" + XP + " XP" })
          ])]);
        }))
      ])], "Videos: " + ort.einheit.titel);
    }
    return true;
  }

  // ---------- Ansicht: ein Video ----------
  function ansichtVideo(id) {
    const treffer = alleVideos().find(function (x) { return x.video.id === id; });
    if (!treffer) return false;
    aufraeumen();
    const M = A(), el = M.el;
    const v = treffer.video, ort = einheit(treffer.einheitId);
    const thema = ort ? ort.einheit.thema : null;
    M.navMarkieren("lernen");

    let st = stand(v.id, v.sekunden);
    let gestartet = false;

    const balken = el("div", { class: "lp-balken", role: "progressbar", "aria-label": "Gesehen", "aria-valuemin": "0", "aria-valuemax": "100" }, [el("div", { class: "lp-balken__wert" })]);
    const prozent = el("span", { class: "num" });
    const fortschritt = el("div", { class: "video-fortschritt" }, [
      el("div", { class: "video-fortschritt__zeile" }, [el("span", null, [prozent, " gesehen"]), el("span", { text: "Ziel 80 %" })]),
      balken
    ]);
    const frageBereich = el("section", { class: "sheet video-frage", "aria-live": "polite", hidden: true });
    const play = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    play.setAttribute("viewBox", "0 0 24 24"); play.setAttribute("aria-hidden", "true");
    const pp = document.createElementNS("http://www.w3.org/2000/svg", "path"); pp.setAttribute("d", "M7 4.5v15l13-7.5Z"); play.append(pp);
    const start = el("button", { class: "video-start", type: "button", style: "background-image:url(" + bild(v.id) + ")", "aria-label": v.titel + " abspielen" }, [
      el("span", { class: "video-start__play" }, [play])
    ]);
    const rahmen = el("div", { class: "video-rahmen" }, [start]);
    const fertigVorher = gesehen(v.id);

    function anzeigen() {
      const a = anteil(st);
      prozent.textContent = Math.round(a * 100) + " %";
      balken.style.setProperty("--anteil", String(Math.min(1, a / ZIEL)));
      balken.setAttribute("aria-valuenow", String(Math.round(a * 100)));
      if (!fertigVorher && a >= ZIEL && frageBereich.hidden) frageZeigen();
    }

    start.addEventListener("click", function () {
      start.disabled = true;
      apiLaden().then(function (YT) {
        if (!rahmen.isConnected) return;
        const ziel = el("div");
        rahmen.replaceChildren(ziel);
        const player = new YT.Player(ziel, {
          host: "https://www.youtube-nocookie.com",
          videoId: v.id,
          playerVars: { autoplay: 1, rel: 0, playsinline: 1, modestbranding: 1, hl: "de" },
          events: {
            onStateChange: function (e) {
              if (e.data === YT.PlayerState.PLAYING && !gestartet && !fertigVorher && window.MatheShop) {
                gestartet = true;
                window.MatheShop.videoStarten(v.id).catch(function () { /* XP-Prüfung meldet das später */ });
              }
            }
          }
        });
        let seitSichern = 0;
        const timer = setInterval(function () {
          if (!rahmen.isConnected) { aufraeumen(); return; }
          if (document.visibilityState !== "visible" || !player.getPlayerState || player.getPlayerState() !== YT.PlayerState.PLAYING) return;
          const laenge = Math.round(player.getDuration ? player.getDuration() : 0) || v.sekunden;
          if (laenge !== st.bits.length) { const neu = st.bits.slice(0, laenge); while (neu.length < laenge) neu.push("0"); st.bits = neu; }
          const t = Math.floor(player.getCurrentTime());
          if (t >= 0 && t < st.bits.length && st.bits[t] !== "1") { st.bits[t] = "1"; anzeigen(); }
          if (++seitSichern >= 20) { seitSichern = 0; sichern(v.id, st); }
        }, 250);
        aktiv = { player: player, timer: timer };
        window.addEventListener("hashchange", function weg() { sichern(v.id, st); window.removeEventListener("hashchange", weg); }, { once: true });
      }, function () {
        start.disabled = false;
        rahmen.append(el("p", { class: "hinweis hinweis--fehler", role: "alert", text: "YouTube lädt gerade nicht. Versuch es gleich nochmal." }));
      });
    });

    // ---------- Kontrollfrage ----------
    function fragen() {
      const raus = [];
      ((ort && ort.einheit.lektionen) || []).forEach(function (l) { (l.aufgaben || []).forEach(function (a) { if (a.typ === "mc") raus.push(a); }); });
      return raus;
    }
    let zuletzt = null;
    function frageZeigen() {
      sichern(v.id, st);
      const alle = fragen();
      if (!alle.length) { abschliessen(); return; }
      let a = alle[Math.floor(Math.random() * alle.length)];
      if (alle.length > 1) while (a === zuletzt) a = alle[Math.floor(Math.random() * alle.length)];
      zuletzt = a;
      const reihenfolge = M.mischen(a.optionen.map(function (_, i) { return i; }));
      const knoepfe = reihenfolge.map(function (i) {
        return el("li", null, [el("button", { class: "btn", type: "button", "data-i": String(i), onclick: function () { antwort(i); } }, [M.mathe(a.optionen[i])])]);
      });
      const ergebnis = el("div", { class: "video-frage__ergebnis" });
      frageBereich.hidden = false;
      frageBereich.replaceChildren(el("h2", { text: "Kontrollfrage" }), M.mathe(a.frage, "p"), el("ul", { class: "video-frage__optionen" }, knoepfe), ergebnis);
      function antwort(i) {
        frageBereich.querySelectorAll(".video-frage__optionen .btn").forEach(function (b) {
          b.disabled = true;
          const j = Number(b.dataset.i);
          if (j === a.richtig) b.classList.add("ist-richtig");
          else if (j === i) b.classList.add("ist-falsch");
        });
        if (i === a.richtig) { abschliessen(ergebnis); return; }
        ergebnis.replaceChildren(
          el("p", { class: "text-falsch", text: "Leider falsch." }),
          M.mathe(a.weg || "", "p"),
          el("button", { class: "btn btn--primary", type: "button", text: "Neue Frage", onclick: frageZeigen })
        );
      }
    }
    function abschliessen(ziel) {
      ziel = ziel || frageBereich;
      frageBereich.hidden = false;
      const shop = window.MatheShop;
      const fertig = function (xp) {
        st.fertig = true; sichern(v.id, st);
        ziel.replaceChildren(el("p", { class: "lead text-richtig", text: "Richtig. +" + (xp || XP) + " XP" }), el("a", { class: "btn btn--primary", href: "#lernen", text: "Weiter im Lernpfad" }));
      };
      if (!shop) { fertig(0); return; }
      shop.videoAbschliessen(v.id, thema).then(fertig, function (f) {
        ziel.replaceChildren(el("p", { class: "hinweis hinweis--fehler", role: "alert", text: shop.fehlerText(f) }));
      });
    }

    M.seite([el("div", { class: "video-seite" }, [
      el("div", null, [
        el("a", { class: "zurueck", href: "#videos-" + treffer.einheitId, text: ort ? ort.einheit.titel : "Videos" }),
        el("h1", { text: v.titel }),
        el("p", { class: "sheet__meta", text: v.kanal + " · " + dauer(v.sekunden) + " · " + (fertigVorher ? "XP schon bekommen" : "+" + XP + " XP") })
      ]),
      rahmen,
      fertigVorher ? null : fortschritt,
      frageBereich
    ])], v.titel);
    if (!fertigVorher) anzeigen();
    return true;
  }

  function route(h) {
    let m;
    if ((m = h.match(/^videos-([a-z0-9-]+)$/))) return ansichtListe(m[1]);
    if ((m = h.match(/^video-([A-Za-z0-9_-]{11})$/))) return ansichtVideo(m[1]);
    aufraeumen();
    return false;
  }

  window.MatheVideos = { route: route, gesehen: gesehen };
})();
