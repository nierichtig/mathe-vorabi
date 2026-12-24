// Fehlerkiste: falsch gelöste Lernpfad-Aufgaben kommen nach 1, 3 und 7 Tagen wieder, bis sie sitzen.
// Routen #fehlerkiste und #fehlerkiste-runde, Karte auf der Startseite (js/menue.js ruft MatheFehlerkiste.startKarte()).
// Datenbank: supabase/20-fehlerkiste.sql (Tabelle fehlerkiste, RPC fehlerkiste_buchen). Lokal: localStorage.
//
// Aufgaben kommen über das Ereignis "mv:aufgabe" hinein, wenn detail.aufgabe = "<lektionId>:<Nummer>" gesetzt ist:
//   document.dispatchEvent(new CustomEvent("mv:aufgabe", { detail: { einheit: "ableitung", aufgabe: "abl-1:3", format: "zahl", quelle: "uebung", richtig: false } }));
//
// Aufgaben außerhalb des Lernpfads (z. B. Probeabitur) brauchen eine Quelle, die sie zu ihrer id wiederfindet:
//   window.MatheFehlerkiste.quelleAnmelden(function (id) { return { aufgabe: {...}, einheit: "ableitung" } oder null; });
// id wie oben: Kleinbuchstaben, Ziffern und "-", dann ":" und eine Nummer (0 bis 999), z. B. "probeabi-1:4".
// aufgabe = typ "mc" (frage, optionen, richtig, weg) oder "zahl" (frage, loesung, toleranz, weg). Muss dauerhaft gleich bleiben.
(function () {
  "use strict";

  const K = function () { return window.MatheKern; };
  const A = function () { return window.MatheApp; };
  const L = function () { return window.Lernpfad; };
  const LOKAL_KEY = "mathe-vorabi-fehlerkiste-v1";
  const OFFEN_KEY = "mathe-vorabi-fehlerkiste-offen";
  const TAGE = [1, 3, 7];          // Abstand je Fach, wie in supabase/20-fehlerkiste.sql
  const PRO_RUNDE = 10;
  const XP_PRO_AUFGABE = 5;
  const XP_AUFGABEN_TAG = 20;

  function lesen(key, leer) {
    try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : leer; } catch (e) { return leer; }
  }
  function schreiben(key, wert) {
    try { localStorage.setItem(key, JSON.stringify(wert)); } catch (e) { /* privater Modus */ }
  }
  function online() { const k = K(); return !!(k && k.online && k.nutzer() && k.nutzer().id); }
  function offenKey() { return OFFEN_KEY + ":" + K().nutzer().id; }
  function heute() { return window.MatheMenue.berlinHeute(); }
  function tagPlus(tag, n) { return window.MatheMenue.tagPlus(tag, n); }

  // ---------- Stand ----------
  // karten: { "<aufgabe>": { f: Fach 0..2, d: fällig am, n: Fehler, g: geschafft } }
  let stand = null;
  let laedt = null;
  let ohneSkript = false;
  let rundeLaeuft = false;   // Antworten einer Runde gehen gesammelt raus (eine Runde = ein Eintrag)
  let sendeTimer = null;
  let kette = Promise.resolve();

  // Dieselben Regeln wie in der Datenbank. tag = Tag der Antwort.
  function anwenden(karten, z) {
    const alt = karten[z.a];
    if (!z.r) {
      karten[z.a] = { f: 0, d: tagPlus(z.t, TAGE[0]), n: (alt ? alt.n : 0) + 1, g: false };
      return false;
    }
    if (!alt || alt.g || alt.d > z.t) return false;
    karten[z.a] = alt.f >= 2 ? { f: 2, d: alt.d, n: alt.n, g: true } : { f: alt.f + 1, d: tagPlus(z.t, TAGE[alt.f + 1]), n: alt.n, g: false };
    return true;
  }

  function buchen(d) {
    if (!d || !d.aufgabe || !K()) return;
    const z = { a: String(d.aufgabe), r: d.richtig ? 1 : 0, k: d.quelle === "fehlerkiste" ? 1 : 0, t: heute() };
    if (!K().online) {
      const s = lesen(LOKAL_KEY, { karten: {} });
      anwenden(s.karten, z);
      schreiben(LOKAL_KEY, s);
      stand = s;
      return;
    }
    if (!online()) return;
    if (stand) anwenden(stand.karten, z);
    const offen = lesen(offenKey(), []);
    offen.push(z);
    schreiben(offenKey(), offen.slice(-500));
    if (rundeLaeuft) return;
    clearTimeout(sendeTimer);
    sendeTimer = setTimeout(function () { senden().catch(function () { /* bleibt in der Warteschlange */ }); }, 1500);
  }
  document.addEventListener("mv:aufgabe", function (e) { buchen(e.detail); });

  function skriptFehlt(f) { return /fehlerkiste|schema cache|does not exist|Could not find/i.test((f && f.message) || ""); }

  // Warteschlange zur Datenbank schicken. Liefert die gutgeschriebenen XP.
  function sendenJetzt(summe) {
    if (!online() || ohneSkript) return Promise.resolve(summe);
    const key = offenKey();
    const paket = lesen(key, []).slice(0, 50);
    if (!paket.length) return Promise.resolve(summe);
    return K().sb.rpc("fehlerkiste_buchen", {
      p_eintraege: paket.map(function (z) { return { aufgabe: z.a, richtig: !!z.r, kiste: !!z.k }; })
    }).then(function (a) {
      if (a.error) {
        if (skriptFehlt(a.error)) { ohneSkript = true; return summe; }
        throw a.error;
      }
      // Nur das Gesendete entfernen; was inzwischen dazukam, bleibt.
      schreiben(key, lesen(key, []).slice(paket.length));
      const z = Array.isArray(a.data) ? a.data[0] : a.data;
      const gut = (z && z.gutschrift) || 0;
      if (gut) A().xpVerbuchen(null, 0, 0, gut, z.xp);
      return sendenJetzt(summe + gut);
    });
  }
  function senden() {
    clearTimeout(sendeTimer);
    const lauf = kette.then(function () { return sendenJetzt(0); });
    kette = lauf.catch(function () { /* nächster Versuch beim nächsten Senden */ });
    return lauf;
  }

  function laden() {
    if (stand) return Promise.resolve(stand);
    if (!K().online) { stand = lesen(LOKAL_KEY, { karten: {} }); return Promise.resolve(stand); }
    if (!online()) return Promise.resolve({ karten: {} });
    if (laedt) return laedt;
    const wer = K().nutzer().id;
    laedt = senden().catch(function () { /* offline: Warteschlange zählt unten mit */ }).then(function () {
      if (ohneSkript) return [];
      return K().sb.from("fehlerkiste").select("aufgabe, fach, faellig, fehler, geschafft_am").order("aufgabe").limit(1000).then(function (a) {
        if (!a.error) return a.data || [];
        if (skriptFehlt(a.error)) { ohneSkript = true; return []; }
        throw a.error;
      });
    }).then(function (zeilen) {
      laedt = null;
      if (!online() || K().nutzer().id !== wer) return { karten: {} };
      const s = { karten: {} };
      zeilen.forEach(function (r) { s.karten[r.aufgabe] = { f: r.fach, d: r.faellig, n: r.fehler, g: !!r.geschafft_am }; });
      lesen(offenKey(), []).forEach(function (z) { anwenden(s.karten, z); });
      stand = s;
      return s;
    }, function (f) { laedt = null; throw f; });
    return laedt;
  }

  // ---------- Auswerten ----------
  const quellen = [];
  // "<lektionId>:<Nummer>" -> Aufgabe mit Einheit. null, wenn es sie nicht mehr gibt.
  function aufloesen(id) {
    const m = /^(.+):(\d+)$/.exec(id);
    const x = m && L().finden(m[1]);
    const a = x && (x.lektion.aufgaben || [])[Number(m[2])];
    if (a) return { id: id, aufgabe: a, einheit: x.einheit, abschnitt: x.abschnitt };
    for (const quelle of quellen) {
      const q = quelle(id);
      const ort = q && L().einheiten().find(function (y) { return y.einheit.id === q.einheit; });
      if (ort) return { id: id, aufgabe: q.aufgabe, einheit: ort.einheit, abschnitt: ort.abschnitt };
    }
    return null;
  }

  function uebersicht(s) {
    const jetzt = heute();
    const offen = [];
    let geschafft = 0;
    Object.keys(s.karten).forEach(function (id) {
      const k = s.karten[id];
      const x = aufloesen(id);
      if (!x) return;
      if (k.g) { geschafft++; return; }
      offen.push(Object.assign(x, { fach: k.f, faellig: k.d, fehler: k.n, dran: k.d <= jetzt }));
    });
    offen.sort(function (a, b) { return a.faellig < b.faellig ? -1 : a.faellig > b.faellig ? 1 : b.fehler - a.fehler; });
    return { offen: offen, dran: offen.filter(function (x) { return x.dran; }), geschafft: geschafft };
  }

  function wann(tag) {
    const n = window.MatheMenue.tageZwischen(heute(), tag);
    return n <= 0 ? "Heute" : n === 1 ? "Morgen" : "In " + n + " Tagen";
  }
  function aufgabenText(n) { return n === 1 ? "1 Aufgabe" : n + " Aufgaben"; }

  // ---------- Bild: Karteikasten mit drei Fächern ----------
  const MAX_ZETTEL = 6;
  function kasten(u) {
    const el = K().el;
    return el("ol", { class: "fk-kasten", "aria-label": "Fächer" }, TAGE.map(function (tage, fach) {
      const drin = u.offen.filter(function (x) { return x.fach === fach; });
      const dran = drin.filter(function (x) { return x.dran; }).length;
      const zettel = drin.slice(0, MAX_ZETTEL).reverse();
      return el("li", { class: "fk-fach" }, [
        el("span", { class: "fk-fach__zettel", "aria-hidden": "true" }, zettel.map(function (x, i) {
          return el("span", { class: "fk-zettel" + (x.dran ? " ist-dran" : ""), "data-abschnitt": x.abschnitt.id, style: "--i:" + (zettel.length - 1 - i) });
        })),
        el("span", { class: "fk-fach__front" }, [
          el("span", { class: "fk-fach__zahl num", text: String(drin.length) }),
          el("span", { class: "fk-fach__name", text: tage === 1 ? "nach 1 Tag" : "nach " + tage + " Tagen" }),
          el("span", { class: "visually-hidden", text: ", davon " + dran + " heute dran" })
        ])
      ]);
    }));
  }

  // ---------- Ansicht #fehlerkiste ----------
  function gruppen(u) {
    const el = K().el, M = A();
    const liste = [];
    u.offen.forEach(function (x) {
      const name = wann(x.faellig);
      let g = liste[liste.length - 1];
      if (!g || g.name !== name) { g = { name: name, eintraege: [] }; liste.push(g); }
      g.eintraege.push(x);
    });
    return liste.map(function (g) {
      return el("details", { class: "fk-gruppe", open: g === liste[0] ? "" : null }, [
        el("summary", { class: "fk-gruppe__titel" }, [el("h2", { text: g.name }), el("span", { class: "num", text: String(g.eintraege.length) })]),
        el("ul", { class: "fk-liste" }, g.eintraege.map(function (x) {
          const frage = M.mathe(x.aufgabe.frage, "p");
          frage.className = "fk-eintrag__frage";
          return el("li", { class: "fk-eintrag", "data-abschnitt": x.abschnitt.id }, [
            frage,
            el("p", { class: "fk-eintrag__meta" }, [
              el("a", { href: "#merkteil-" + x.einheit.id, text: x.einheit.titel }),
              el("span", { text: x.fehler === 1 ? "1 Mal falsch" : x.fehler + " Mal falsch" })
            ])
          ]);
        }))
      ]);
    });
  }

  function ansicht() {
    const k = K(), el = k.el;
    k.navMarkieren("fehlerkiste");
    const platz = el("div", { class: "fk-seite__inhalt" }, [el("p", { class: "laden", role: "status", text: "Wird geladen." })]);
    k.seite([el("div", { class: "fk-seite" }, [
      el("a", { class: "zurueck", href: "#start", text: "Start" }),
      el("h1", { text: "Fehlerkiste" }),
      platz
    ])], "Fehlerkiste");

    laden().then(function (s) {
      if (location.hash !== "#fehlerkiste") return;
      const u = uebersicht(s);
      const teile = [];
      if (ohneSkript) {
        teile.push(el("p", { class: "hinweis", role: "status", text: "Die Datenbank kennt die Fehlerkiste noch nicht. Tristan muss supabase/20-fehlerkiste.sql in Supabase ausführen. Bis dahin bleibt sie auf diesem Gerät und gibt keine XP." }));
      }
      const naechste = u.offen[0];
      teile.push(el("section", { class: "fk-buehne", "aria-label": "Stand" }, [
        kasten(u),
        el("div", { class: "fk-buehne__text" }, u.dran.length
          ? [
            el("p", { class: "fk-buehne__titel", text: aufgabenText(u.dran.length) + " für heute" }),
            el("a", { class: "btn btn--primary", href: "#fehlerkiste-runde", text: "Wiederholen" })
          ]
          : naechste
            ? [
              el("p", { class: "fk-buehne__titel", text: "Heute ist nichts dran" }),
              el("p", { class: "fk-buehne__unter", text: wann(naechste.faellig) + ": " + aufgabenText(u.offen.filter(function (x) { return x.faellig === naechste.faellig; }).length) })
            ]
            : [
              el("p", { class: "fk-buehne__titel", text: "Die Kiste ist leer" }),
              el("p", { class: "fk-buehne__unter", text: "Falsch gelöste Aufgaben aus Lernpfad, Feed und Duellen kommen hier nach 1, 3 und 7 Tagen wieder." }),
              el("a", { class: "btn btn--primary", href: "#lernen", text: "Zum Lernpfad" })
            ]),
        u.geschafft ? el("p", { class: "fk-geschafft" }, [el("span", { class: "num", text: String(u.geschafft) }), u.geschafft === 1 ? " Aufgabe sitzt" : " Aufgaben sitzen"]) : null
      ]));
      platz.replaceChildren.apply(platz, teile.concat(gruppen(u)));
    }).catch(function (f) {
      if (location.hash !== "#fehlerkiste") return;
      platz.replaceChildren(
        el("p", { class: "hinweis hinweis--fehler", role: "alert", text: k.fehlerText(f) }),
        el("div", { class: "aktionen" }, [el("button", { class: "btn btn--primary", type: "button", text: "Nochmal laden", onclick: ansicht })])
      );
    });
  }

  // ---------- Ansicht #fehlerkiste-runde ----------
  function ansichtRunde() {
    const k = K(), el = k.el, M = A();
    k.navMarkieren("");
    k.seite([el("p", { class: "laden", role: "status", text: "Wird geladen." })], "Fehlerkiste");
    laden().then(function (s) {
      if (location.hash !== "#fehlerkiste-runde") return;
      const u = uebersicht(s);
      if (!u.dran.length) { location.replace("#fehlerkiste"); return; }
      runde(M.mischen(u.dran.slice(0, PRO_RUNDE)), u.dran.length);
    }).catch(function () { if (location.hash === "#fehlerkiste-runde") location.replace("#fehlerkiste"); });
  }

  function runde(aufgaben, dranVorher) {
    const k = K(), el = k.el, M = A(), lp = L();
    // Falsche Aufgaben kommen am Ende der Runde noch einmal, ohne Wertung.
    const schritte = aufgaben.map(function (x) { return { x: x, nochmal: false }; });
    let pos = 0, richtige = 0, geschafft = 0;
    rundeLaeuft = true;
    document.body.classList.add("im-fokus");

    const balken = el("span", { class: "lektion__balken-wert" });
    const bahn = el("div", { class: "lektion__balken", role: "progressbar", "aria-label": "Fortschritt", "aria-valuemin": "0" }, [balken]);
    const buehne = el("div", { class: "lektion__buehne" });
    const fuss = el("div", { class: "lektion__fuss" });
    const wurzel = el("div", { class: "lektion" }, [
      el("div", { class: "lektion__leiste" }, [
        el("a", { class: "lektion__schliessen", href: "#fehlerkiste", "aria-label": "Runde beenden, zurück zur Fehlerkiste" }, [lp.form("schliessen", "form")]),
        bahn
      ]),
      buehne, fuss
    ]);

    function fussSetzen(kinder, art) {
      fuss.className = "lektion__fuss" + (art ? " lektion__fuss--" + art : "");
      fuss.replaceChildren(el("div", { class: "lektion__fuss-innen" }, kinder));
    }
    function ueberschriftFokus() {
      const h = buehne.querySelector("h1");
      h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true });
    }

    function zeige() {
      balken.style.transform = "scaleX(" + pos / schritte.length + ")";
      bahn.setAttribute("aria-valuemax", String(schritte.length));
      bahn.setAttribute("aria-valuenow", String(pos));
      if (pos >= schritte.length) return abschluss();
      const schritt = schritte[pos], x = schritt.x, a = x.aufgabe;
      wurzel.dataset.abschnitt = x.abschnitt.id;
      const f = lp.aufgabenFormular(a);
      const frage = M.mathe(a.frage, "h1");
      frage.className = "aufgabe__frage";
      buehne.replaceChildren(el("p", { class: "lektion__art", text: (schritt.nochmal ? "Nochmal · " : "") + x.einheit.titel }), frage, f.knoten);
      fussSetzen([el("span"), f.pruefen]);
      ueberschriftFokus();
      f.beiAntwort(function (richtig) {
        let urteil = richtig ? "Richtig" : "Nicht ganz";
        if (!schritt.nochmal) {
          document.dispatchEvent(new CustomEvent("mv:aufgabe", { detail: { einheit: x.einheit.id, aufgabe: x.id, format: a.typ, quelle: "fehlerkiste", richtig: richtig } }));
          if (richtig) {
            richtige++;
            if (x.fach >= 2) { geschafft++; urteil = "Richtig, sitzt"; }
            else urteil = "Richtig, wieder in " + TAGE[x.fach + 1] + " Tagen";
          } else schritte.push({ x: x, nochmal: true });
        }
        const weiter = el("button", { class: "btn btn--primary", type: "button", text: "Weiter", onclick: function () { pos++; zeige(); } });
        fussSetzen([el("div", { class: "urteil__text" }, lp.urteilText(a, richtig, urteil, x.einheit)), weiter], richtig ? "richtig" : "falsch");
        weiter.focus({ preventScroll: true });
      });
      f.fokus();
    }

    function abschluss() {
      rundeLaeuft = false;
      const xpWert = el("dd", { class: "num", text: "…" });
      const meldung = el("p", { class: "feld__hilfe", role: "status" });
      const uebrig = dranVorher - aufgaben.length;
      buehne.replaceChildren(el("div", { class: "ende" }, [
        el("h1", { class: "ende__titel", text: uebrig ? "Runde geschafft" : "Für heute geschafft" }),
        el("dl", { class: "bilanz" }, [
          el("div", { class: "bilanz__wert bilanz__wert--xp" }, [el("dt", { text: "XP" }), xpWert]),
          el("div", { class: "bilanz__wert" }, [el("dt", { text: "Richtig" }), el("dd", { class: "num", text: richtige + " von " + aufgaben.length })]),
          el("div", { class: "bilanz__wert" }, [el("dt", { text: "Sitzt jetzt" }), el("dd", { class: "num", text: String(geschafft) })])
        ])
      ]));
      fussSetzen([meldung, el("div", { class: "aktionen" }, [
        el("a", { class: "btn" + (uebrig ? "" : " btn--primary"), href: "#fehlerkiste", text: "Zur Kiste" }),
        uebrig ? el("button", { class: "btn btn--primary", type: "button", text: "Weitere " + Math.min(uebrig, PRO_RUNDE), onclick: ansichtRunde }) : null
      ])]);
      ueberschriftFokus();

      function fertig(xp) {
        xpWert.textContent = "+" + xp;
        if (k.online && ohneSkript) meldung.textContent = "XP gibt es, sobald supabase/20-fehlerkiste.sql ausgeführt ist.";
        else if (xp < richtige * XP_PRO_AUFGABE) meldung.textContent = "XP gibt es für höchstens " + XP_AUFGABEN_TAG + " Aufgaben am Tag.";
        if (richtige && !(k.online && ohneSkript)) {
          document.dispatchEvent(new CustomEvent("mv:lektion-fertig", { detail: { lektionId: null, quelle: "fehlerkiste", xp: xp, richtige: richtige, gesamt: aufgaben.length, bestanden: true } }));
        }
      }
      function speichern() {
        meldung.classList.remove("ist-fehler");
        meldung.textContent = "";
        senden().then(fertig).catch(function (f) {
          meldung.classList.add("ist-fehler");
          meldung.replaceChildren(k.fehlerText(f) + " ", el("button", { class: "btn btn--klein", type: "button", text: "Nochmal speichern", onclick: speichern }));
        });
      }
      if (k.online) speichern(); else fertig(lokaleXp(richtige));
    }

    k.seite([wurzel], "Fehlerkiste");
    zeige();
  }

  function lokaleXp(richtige) {
    const s = stand;
    if (!s.tag || s.tag.am !== heute()) s.tag = { am: heute(), n: 0 };
    const xp = XP_PRO_AUFGABE * Math.max(0, Math.min(richtige, XP_AUFGABEN_TAG - s.tag.n));
    s.tag.n += richtige;
    schreiben(LOKAL_KEY, s);
    if (xp) A().xpVerbuchen(null, 0, 0, xp, null);
    return xp;
  }

  // Runde abgebrochen: Was beantwortet ist, zählt trotzdem.
  function abbrechen() {
    if (!rundeLaeuft) return;
    rundeLaeuft = false;
    if (!online()) return;
    senden().then(function (xp) {
      if (xp) document.dispatchEvent(new CustomEvent("mv:lektion-fertig", { detail: { lektionId: null, quelle: "fehlerkiste", xp: xp, richtige: xp / XP_PRO_AUFGABE, gesamt: xp / XP_PRO_AUFGABE, bestanden: true } }));
    }).catch(function () { /* bleibt in der Warteschlange */ });
  }
  window.addEventListener("hashchange", abbrechen);
  window.addEventListener("pagehide", function () { if (online()) senden().catch(function () { /* egal */ }); });

  // ---------- Karte auf der Startseite: nur, wenn heute etwas dran ist ----------
  function startKarte() {
    const el = K().el;
    const platz = el("div", { class: "start__fehlerkiste" });
    laden().then(function (s) {
      const n = uebersicht(s).dran.length;
      if (!n) return;
      platz.replaceChildren(el("a", { class: "fk-banner", href: "#fehlerkiste-runde" }, [
        el("span", { class: "fk-banner__bild" }, [window.MatheMenue.symbol("fehlerkiste")]),
        el("span", { class: "fk-banner__text" }, [
          el("strong", { text: "Fehlerkiste" }),
          el("span", { text: aufgabenText(n) + " für heute" })
        ]),
        el("span", { class: "btn btn--primary btn--klein fk-banner__knopf", text: "Wiederholen" })
      ]));
    }).catch(function () { /* still: die Seite #fehlerkiste zeigt den Fehler */ });
    return platz;
  }

  window.MatheFehlerkiste = {
    route: function (h) {
      if (h === "fehlerkiste") { ansicht(); return true; }
      if (h === "fehlerkiste-runde") { ansichtRunde(); return true; }
      return false;
    },
    startKarte: startKarte,
    buchen: buchen,
    quelleAnmelden: function (fn) { quellen.push(fn); },
    abgemeldet: function () { stand = null; laedt = null; ohneSkript = false; rundeLaeuft = false; clearTimeout(sendeTimer); }
  };
})();
