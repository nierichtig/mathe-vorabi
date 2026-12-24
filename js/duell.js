// Quizduell mit Elo: abwechselnd 4 Runden à 3 Multiple-Choice-Fragen, 60 s pro Frage.
// Datenbank: supabase/03-duell.sql. Braucht window.MatheKern und window.MatheApp (js/app.js),
// Fragen kommen aus window.LERNPFAD (js/lernpfad-daten.js).
(function () {
  "use strict";

  const RUNDEN = 4;
  const FRAGEN_PRO_RUNDE = 3;
  const SEKUNDEN = 60;
  const ABLAUF_TAGE = 3;
  const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

  const K = function () { return window.MatheKern; };
  const A = function () { return window.MatheApp; };

  let personen = null;      // Map id -> Profilzeile
  let kanal = null;
  let aktiv = false;
  let amZugAnzahl = 0;
  let laeuftRunde = false;  // gerade wird eine Frage gespielt: Ansicht nicht neu zeichnen
  let autoStart = null;     // nach dem Herausfordern gleich Runde 1 spielen

  // ---------- Fragenkatalog aus dem Lernpfad ----------
  let katalog = null;
  function kat() {
    if (katalog) return katalog;
    const kategorien = [];
    const fragen = new Map();
    (window.LERNPFAD || []).forEach(function (abschnitt) {
      abschnitt.einheiten.forEach(function (e) {
        const pool = [];
        e.lektionen.forEach(function (l) {
          (l.aufgaben || []).forEach(function (a, i) {
            if (a.typ !== "mc") return;
            const id = l.id + ":" + i;
            fragen.set(id, a);
            pool.push(id);
          });
        });
        if (pool.length >= FRAGEN_PRO_RUNDE) {
          kategorien.push({ id: e.id, titel: e.titel, abschnitt: abschnitt.id, abschnittTitel: abschnitt.titel, pool: pool });
        }
      });
    });
    katalog = { kategorien: kategorien, fragen: fragen, nachId: new Map(kategorien.map(function (k) { return [k.id, k]; })) };
    return katalog;
  }

  function farbKlasse(abschnittId) {
    const m = { analysis: "analysis", integralrechnung: "integral", geometrie: "geometrie", stochastik: "stochastik" };
    return "duell-farbe--" + (m[abschnittId] || "analysis");
  }

  function kategorieTitel(id) {
    const k = kat().nachId.get(id);
    return k ? k.titel : "Kategorie";
  }

  // ---------- Hilfen ----------
  function ich() { const n = K().nutzer(); return n && n.id; }

  function fehlerText(f) {
    const m = (f && f.message) || "";
    if (/Could not find the function|schema cache|relation .*duelle|column .*(elo|duelle|siege)/i.test(m)) {
      return "Die Datenbank kennt noch keine Duelle. Tristan muss supabase/03-duell.sql in Supabase ausführen.";
    }
    // Meldungen aus 03-duell.sql sind schon deutsch und vollständig.
    if (/^(Du |Dieses Duell|Diese Person|Mit dieser|Eine Duellrunde|Wähle zuerst|Alle Runden|Erst müssen|Die nächste|Diese Kategorie|Dein Gegner|Ungültige Kategorie)/.test(m)) return m + ".";
    return K().fehlerText(f);
  }

  function fehlerBlock(f, nochmal) {
    const el = K().el;
    return el("div", { class: "hinweis hinweis--fehler", role: "alert" }, [
      el("p", { text: fehlerText(f) }),
      nochmal ? el("button", { class: "btn btn--klein", type: "button", text: "Nochmal versuchen", onclick: nochmal }) : null
    ]);
  }

  function seiteMitKopf(titel, zurueck, inhalt) {
    const k = K(), el = k.el;
    const h1 = el("h1", { text: titel });
    k.seite([el("div", { class: "runde__kopf" }, [
      zurueck ? el("a", { class: "zurueck", href: zurueck.href, text: zurueck.text }) : null,
      h1
    ])].concat(inhalt), titel);
    return h1;
  }

  function avatar(p, px) {
    const S = window.MatheSozial;
    if (S) return S.avatar({ name: p.name, avatarPfad: p.avatar_pfad }, px);
    return K().el("span");
  }

  function personenLaden() {
    return K().sb.from("profile").select("*").order("name").then(function (a) {
      if (a.error) throw a.error;
      personen = new Map(a.data.map(function (r) { return [r.id, r]; }));
      return personen;
    });
  }

  function person(id) {
    return (personen && personen.get(id)) || { id: id, name: "Unbekannt", elo: 1000, duelle: 0 };
  }

  // Sicht eines Duells aus meiner Perspektive.
  function sicht(d) {
    const uid = ich();
    const binA = d.spieler_a === uid;
    const meine = (binA ? d.antworten_a : d.antworten_b) || [];
    const seine = (binA ? d.antworten_b : d.antworten_a) || [];
    const runden = d.runden || [];
    let aufgabe = null;
    if (d.status === "laeuft" && d.am_zug === uid) {
      aufgabe = meine.length < runden.length ? "spielen" : "waehlen";
    }
    return {
      d: d, binA: binA,
      gegnerId: binA ? d.spieler_b : d.spieler_a,
      meine: meine, seine: seine, runden: runden,
      meinePunkte: binA ? d.punkte_a : d.punkte_b,
      seinePunkte: binA ? d.punkte_b : d.punkte_a,
      aufgabe: aufgabe,
      eloVorher: binA ? d.elo_a_vorher : d.elo_b_vorher,
      eloNachher: binA ? d.elo_a_nachher : d.elo_b_nachher
    };
  }

  function ergebnisWort(s) {
    const d = s.d;
    if (d.status === "abgelehnt") return "Abgelehnt";
    if (d.status === "laeuft") return s.aufgabe ? "Du bist dran" : "Warten";
    if (!d.sieger) return "Unentschieden";
    const gewonnen = d.sieger === ich();
    if (d.status === "aufgegeben") return gewonnen ? "Gewonnen, Gegner hat aufgegeben" : "Aufgegeben";
    if (d.status === "abgelaufen") return gewonnen ? "Gewonnen, Zeit abgelaufen" : "Verloren, Zeit abgelaufen";
    return gewonnen ? "Gewonnen" : "Verloren";
  }

  function eloDiff(s) {
    if (s.eloVorher == null || s.eloNachher == null) return null;
    const x = s.eloNachher - s.eloVorher;
    return (x > 0 ? "+" : x < 0 ? "−" : "±") + Math.abs(x) + " Elo";
  }

  function vor(zeit) {
    const ms = Date.now() - new Date(zeit).getTime();
    const min = Math.round(ms / 60000);
    if (min < 1) return "gerade eben";
    if (min < 60) return "vor " + min + " min";
    const std = Math.round(min / 60);
    if (std < 24) return "vor " + std + " h";
    const tage = Math.round(std / 24);
    return tage === 1 ? "gestern" : "vor " + tage + " Tagen";
  }

  function abgelaufen(d) {
    return Date.now() - new Date(d.aktualisiert_am).getTime() > ABLAUF_TAGE * 86400000;
  }

  // ---------- Badge und Live-Aktualisierung ----------
  function badge() {
    const b = document.getElementById("duell-badge");
    if (!b) return;
    b.hidden = amZugAnzahl === 0;
    b.textContent = String(amZugAnzahl);
  }

  function zaehlen() {
    const k = K(), uid = ich();
    if (!k.online || !uid) return;
    k.sb.from("duelle").select("id", { count: "exact", head: true }).eq("status", "laeuft").eq("am_zug", uid).then(function (a) {
      if (a.error) return;
      amZugAnzahl = a.count || 0;
      badge();
    });
  }

  function angemeldet() {
    const k = K();
    const link = document.querySelector('[data-nav="duelle"]');
    if (link) link.hidden = !k.online;
    if (!k.online || !ich() || aktiv) return;
    aktiv = true;
    zaehlen();
    kanal = k.sb.channel("duelle-" + ich())
      .on("postgres_changes", { event: "*", schema: "public", table: "duelle" }, function () {
        zaehlen();
        if (laeuftRunde) return;
        const h = location.hash.replace(/^#/, "");
        if (h === "duelle" || /^duell-\d+$/.test(h)) route(h);
      })
      .subscribe();
  }

  function abgemeldet() {
    if (kanal) K().sb.removeChannel(kanal);
    kanal = null;
    aktiv = false;
    amZugAnzahl = 0;
    personen = null;
    badge();
  }

  // ---------- Ansicht: Übersicht ----------
  function ansichtUebersicht() {
    const k = K(), el = k.el;
    k.navMarkieren("duelle");
    const blatt = el("div", { class: "duell-seite", "aria-live": "polite" }, [el("p", { class: "laden", role: "status", text: "Duelle werden geladen." })]);
    seiteMitKopf("Duelle", null, [blatt]);

    if (!k.online) {
      blatt.replaceChildren(el("p", { class: "hinweis", text: "Duelle gibt es nur, wenn du angemeldet bist." }));
      return;
    }
    const uid = ich();
    Promise.all([
      personenLaden(),
      k.sb.from("duelle").select("*").or("spieler_a.eq." + uid + ",spieler_b.eq." + uid).order("aktualisiert_am", { ascending: false }).limit(60)
    ]).then(function (e) {
      const antwort = e[1];
      if (antwort.error) throw antwort.error;
      if (location.hash !== "#duelle") return;
      const duelle = antwort.data.map(sicht);
      const dran = duelle.filter(function (s) { return s.aufgabe; });
      const warten = duelle.filter(function (s) { return s.d.status === "laeuft" && !s.aufgabe; });
      const vorbei = duelle.filter(function (s) { return s.d.status !== "laeuft"; }).slice(0, 10);
      const laufendMit = new Set(duelle.filter(function (s) { return s.d.status === "laeuft"; }).map(function (s) { return s.gegnerId; }));
      amZugAnzahl = dran.length;
      badge();

      const p = person(uid);
      const teile = [
        el("dl", { class: "stand duell-bilanz" }, [
          el("div", null, [el("dt", { text: "Elo" }), el("dd", { class: "num", text: String(p.elo) })]),
          el("div", null, [el("dt", { text: "Siege" }), el("dd", { class: "num", text: String(p.siege || 0) })]),
          el("div", null, [el("dt", { text: "Unentschieden" }), el("dd", { class: "num", text: String(p.remis || 0) })]),
          el("div", null, [el("dt", { text: "Niederlagen" }), el("dd", { class: "num", text: String(p.niederlagen || 0) })])
        ])
      ];
      if (dran.length) teile.push(duellListe("Du bist dran", dran));
      if (warten.length) teile.push(duellListe("Warten auf den Gegner", warten));
      teile.push(gegnerListe(laufendMit));
      if (vorbei.length) teile.push(duellListe("Beendet", vorbei));
      blatt.replaceChildren.apply(blatt, teile);
    }).catch(function (f) {
      blatt.replaceChildren(fehlerBlock(f, ansichtUebersicht));
    });
  }

  function duellListe(titel, liste) {
    const el = K().el;
    return el("section", { class: "sheet duell-gruppe" }, [
      el("h2", { text: titel }),
      el("ul", { class: "inbox" }, liste.map(function (s) {
        const g = person(s.gegnerId);
        const diff = s.d.status !== "laeuft" ? eloDiff(s) : null;
        const runde = Math.min(Math.max(s.meine.length, s.seine.length, 1), RUNDEN);
        const unten = s.d.status === "laeuft"
          ? "Runde " + runde + " von " + RUNDEN + ", " + vor(s.d.aktualisiert_am)
          : ergebnisWort(s) + (diff ? ", " + diff : "");
        return el("li", { class: s.aufgabe ? "ist-neu" : "" }, [
          el("a", { class: "inbox__zeile", href: "#duell-" + s.d.id }, [
            avatar(g, 44),
            el("span", { class: "inbox__text" }, [
              el("span", { class: "inbox__name", text: g.name }),
              el("span", { class: "inbox__vorschau", text: unten })
            ]),
            el("span", { class: "duell-stand num", "aria-label": "Punkte: du " + s.meinePunkte + ", " + g.name + " " + s.seinePunkte, text: s.meinePunkte + " : " + s.seinePunkte })
          ])
        ]);
      }))
    ]);
  }

  function gegnerListe(laufendMit) {
    const el = K().el;
    const uid = ich();
    const andere = Array.from(personen.values()).filter(function (p) { return p.id !== uid; })
      .sort(function (x, y) { return y.elo - x.elo || x.name.localeCompare(y.name, "de"); });
    return el("section", { class: "sheet duell-gruppe" }, [
      el("h2", { text: "Jemanden herausfordern" }),
      andere.length === 0
        ? el("p", { class: "laden", text: "Noch hat sich niemand anderes aus dem Kurs angemeldet." })
        : el("ul", { class: "inbox" }, andere.map(function (p) {
          const laeuft = laufendMit.has(p.id);
          return el("li", null, [
            el("div", { class: "inbox__zeile duell-gegner" }, [
              avatar(p, 44),
              el("span", { class: "inbox__text" }, [
                el("span", { class: "inbox__name", text: p.name }),
                el("span", { class: "inbox__vorschau", text: p.elo + " Elo" })
              ]),
              laeuft
                ? el("span", { class: "inbox__meta", text: "Duell läuft" })
                : el("a", { class: "btn btn--klein", href: "#duell-neu-" + p.id, text: "Herausfordern", "aria-label": p.name + " herausfordern" })
            ])
          ]);
        }))
    ]);
  }

  // ---------- Ansicht: neues Duell ----------
  function ansichtNeu(gegnerId) {
    const k = K(), el = k.el;
    k.navMarkieren("duelle");
    if (!k.online) { location.hash = "#duelle"; return; }
    if (gegnerId === ich()) { location.hash = "#duelle"; return; }
    const blatt = el("section", { class: "sheet duell-blatt", "aria-live": "polite" }, [el("p", { class: "laden", text: "Wird geladen." })]);
    const h1 = seiteMitKopf("Neues Duell", { href: "#duelle", text: "Duelle" }, [blatt]);
    personenLaden().then(function () {
      const g = personen.get(gegnerId);
      if (!g) { blatt.replaceChildren(el("p", { text: "Diese Person gibt es im Kurs nicht." })); return; }
      h1.textContent = "Duell gegen " + g.name;
      document.title = "Duell gegen " + g.name + " – Mathe-Vorabi";
      kategorieWahl(blatt, [], function (kategorie, fragen) {
        return k.sb.rpc("duell_starten", { p_gegner: gegnerId, p_kategorie: kategorie, p_fragen: fragen }).then(function (a) {
          if (a.error) throw a.error;
          autoStart = Number(a.data);
          zaehlen();
          location.hash = "#duell-" + a.data;
        });
      });
    }).catch(function (f) { blatt.replaceChildren(fehlerBlock(f, function () { ansichtNeu(gegnerId); })); });
  }

  // Drei zufällige Kategorien anbieten, die es im Duell noch nicht gab.
  function kategorieWahl(blatt, schonGespielt, waehlen) {
    const el = K().el, M = A();
    const frei = kat().kategorien.filter(function (c) { return schonGespielt.indexOf(c.id) < 0; });
    // Möglichst aus verschiedenen Abschnitten.
    const gemischt = M.mischen(frei);
    const angebot = [];
    const abschnitte = new Set();
    gemischt.forEach(function (c) { if (angebot.length < 3 && !abschnitte.has(c.abschnitt)) { angebot.push(c); abschnitte.add(c.abschnitt); } });
    gemischt.forEach(function (c) { if (angebot.length < 3 && angebot.indexOf(c) < 0) angebot.push(c); });

    const meldung = el("p", { class: "feld__hilfe", "aria-live": "polite" });
    const knoepfe = angebot.map(function (c) {
      return el("button", { class: "duell-kategorie " + farbKlasse(c.abschnitt), type: "button", onclick: function () {
        knoepfe.forEach(function (b) { b.disabled = true; });
        meldung.textContent = "";
        laeuftRunde = true;
        const fragen = M.mischen(c.pool).slice(0, FRAGEN_PRO_RUNDE);
        Promise.resolve(waehlen(c.id, fragen)).catch(function (f) {
          laeuftRunde = false;
          meldung.textContent = fehlerText(f);
          meldung.classList.add("ist-fehler");
          knoepfe.forEach(function (b) { b.disabled = false; });
        });
      } }, [
        el("span", { class: "duell-kategorie__abschnitt", text: c.abschnittTitel }),
        el("span", { class: "duell-kategorie__titel", text: c.titel })
      ]);
    });
    blatt.replaceChildren(
      el("h2", { text: "Wähle eine Kategorie" }),
      el("p", { class: "sheet__meta", text: "Du spielst die drei Fragen zuerst, danach dein Gegner dieselben." }),
      el("div", { class: "duell-kategorien" }, knoepfe),
      meldung
    );
    knoepfe[0].focus();
  }

  // ---------- Ansicht: ein Duell ----------
  function ansichtDuell(id) {
    const k = K(), el = k.el;
    k.navMarkieren("duelle");
    if (!k.online) { location.hash = "#duelle"; return; }
    laeuftRunde = false;
    const blatt = el("div", { class: "duell-seite", "aria-live": "polite" }, [el("p", { class: "laden", role: "status", text: "Duell wird geladen." })]);
    const h1 = seiteMitKopf("Duell", { href: "#duelle", text: "Duelle" }, [blatt]);

    Promise.all([
      personen ? Promise.resolve(personen) : personenLaden(),
      k.sb.from("duelle").select("*").eq("id", id).maybeSingle()
    ]).then(function (e) {
      const a = e[1];
      if (a.error) throw a.error;
      if (location.hash !== "#duell-" + id) return;
      if (!a.data) { blatt.replaceChildren(el("p", { text: "Dieses Duell gibt es nicht." })); return; }
      const s = sicht(a.data);
      const g = person(s.gegnerId);
      h1.textContent = "Duell gegen " + g.name;
      document.title = "Duell gegen " + g.name + " – Mathe-Vorabi";
      zeichneDuell(blatt, s);
      if (autoStart === s.d.id && s.aufgabe === "spielen") { autoStart = null; rundeSpielen(blatt, s); }
      autoStart = null;
    }).catch(function (f) { blatt.replaceChildren(fehlerBlock(f, function () { ansichtDuell(id); })); });
  }

  function punkteReihe(ergebnisse, sichtbar) {
    const el = K().el;
    const zellen = [];
    for (let i = 0; i < FRAGEN_PRO_RUNDE; i++) {
      let cls = "duell-punkt", txt = "noch offen";
      if (ergebnisse && sichtbar) {
        cls += ergebnisse[i] ? " ist-richtig" : " ist-falsch";
        txt = ergebnisse[i] ? "richtig" : "falsch";
      } else if (ergebnisse) {
        cls += " ist-verdeckt"; txt = "gespielt, verdeckt";
      }
      zellen.push(el("span", { class: cls, title: txt }, [el("span", { class: "visually-hidden", text: txt })]));
    }
    return el("span", { class: "duell-punkte" }, zellen);
  }

  function zeichneDuell(blatt, s) {
    const k = K(), el = k.el;
    const g = person(s.gegnerId), m = person(ich());
    const d = s.d;

    const tafel = el("section", { class: "sheet duell-tafel", "aria-label": "Spielstand" }, [
      el("div", { class: "duell-tafel__spieler" }, [avatar(m, 56), el("span", { class: "duell-tafel__name", text: "Du" }), el("span", { class: "duell-tafel__elo", text: m.elo + " Elo" })]),
      el("div", { class: "duell-tafel__stand num", text: s.meinePunkte + " : " + s.seinePunkte }),
      el("div", { class: "duell-tafel__spieler" }, [avatar(g, 56), el("span", { class: "duell-tafel__name", text: g.name }), el("span", { class: "duell-tafel__elo", text: g.elo + " Elo" })])
    ]);

    const zeilen = [];
    for (let r = 0; r < RUNDEN; r++) {
      const runde = s.runden[r];
      const ichGespielt = r < s.meine.length;
      zeilen.push(el("li", { class: "duell-runde" + (runde ? " " + farbKlasse((kat().nachId.get(runde.kategorie) || {}).abschnitt) : " ist-leer") }, [
        punkteReihe(s.meine[r], true),
        el("span", { class: "duell-runde__titel" }, [
          el("span", { class: "duell-runde__nr", text: "Runde " + (r + 1) }),
          el("span", { text: runde ? kategorieTitel(runde.kategorie) : "noch nicht gewählt" })
        ]),
        // Was der Gegner hatte, sieht man erst, wenn man die Runde selbst gespielt hat.
        punkteReihe(s.seine[r], ichGespielt || d.status !== "laeuft")
      ]));
    }

    const aktionen = el("div", { class: "aktionen" });
    let text = null;
    if (d.status === "laeuft") {
      if (s.aufgabe === "spielen") {
        const r = s.meine.length;
        aktionen.append(el("button", { class: "btn btn--primary", type: "button", text: "Runde " + (r + 1) + " spielen", onclick: function () { rundeSpielen(blatt, s); } }));
        text = "Drei Fragen aus " + kategorieTitel(s.runden[r].kategorie) + ", je " + SEKUNDEN + " Sekunden.";
      } else if (s.aufgabe === "waehlen") {
        aktionen.append(el("button", { class: "btn btn--primary", type: "button", text: "Kategorie für Runde " + (s.runden.length + 1) + " wählen", onclick: function () { naechsteRunde(blatt, s); } }));
      } else {
        text = g.name + " ist dran.";
        if (abgelaufen(d)) {
          text += " Seit über " + ABLAUF_TAGE + " Tagen kein Zug, du kannst den Sieg einfordern.";
          aktionen.append(el("button", { class: "btn btn--primary", type: "button", text: "Sieg einfordern", onclick: function (e) {
            aktion(e.currentTarget, "duell_zeit_abgelaufen", d.id);
          } }));
        }
      }
      const nochNieGespielt = (d.antworten_b || []).length === 0;
      const aufgebenText = nochNieGespielt ? (s.binA ? "Herausforderung zurückziehen" : "Ablehnen") : "Aufgeben";
      aktionen.append(el("button", { class: "btn btn--quiet btn--klein", type: "button", text: aufgebenText, onclick: function (e) {
        const knopf = e.currentTarget;
        if (knopf.dataset.sicher !== "1") {
          knopf.dataset.sicher = "1";
          knopf.textContent = nochNieGespielt ? "Wirklich? Nochmal tippen" : "Wirklich aufgeben? Zählt als Niederlage";
          return;
        }
        aktion(knopf, "duell_aufgeben", d.id);
      } }));
    } else {
      const diff = eloDiff(s);
      text = ergebnisWort(s) + (diff ? " (" + diff + ")." : ".");
      if (d.status !== "abgelehnt") aktionen.append(el("a", { class: "btn btn--primary", href: "#duell-neu-" + s.gegnerId, text: "Revanche" }));
      aktionen.append(el("a", { class: "btn btn--quiet", href: "#duelle", text: "Zu den Duellen" }));
    }

    blatt.replaceChildren(
      tafel,
      el("section", { class: "sheet duell-blatt" }, [
        el("ol", { class: "duell-runden" }, zeilen),
        text ? el("p", { class: d.status === "laeuft" ? "sheet__meta" : "urteil " + (d.sieger === ich() ? "urteil--richtig" : d.sieger ? "urteil--falsch" : ""), text: text }) : null,
        aktionen
      ])
    );
  }

  function aktion(knopf, rpc, id) {
    knopf.disabled = true;
    K().sb.rpc(rpc, { p_duell: id }).then(function (a) {
      if (a.error) throw a.error;
      zaehlen();
      ansichtDuell(id);
    }).catch(function (f) {
      knopf.disabled = false;
      knopf.after(fehlerBlock(f));
    });
  }

  function naechsteRunde(blatt, s) {
    const k = K();
    const huelle = k.el("section", { class: "sheet duell-blatt", "aria-live": "polite" });
    blatt.replaceChildren(huelle);
    kategorieWahl(huelle, s.runden.map(function (r) { return r.kategorie; }), function (kategorie, fragen) {
      return k.sb.rpc("duell_runde_waehlen", { p_duell: s.d.id, p_kategorie: kategorie, p_fragen: fragen }).then(function (a) {
        if (a.error) throw a.error;
        s.runden = s.runden.concat([{ kategorie: kategorie, fragen: fragen }]);
        s.aufgabe = "spielen";
        rundeSpielen(blatt, s);
      });
    });
  }

  // ---------- Eine Runde spielen ----------
  // Fortschritt liegt im Browser, damit Neuladen keine Frage neu würfelt:
  // eine gezeigte, aber nicht beantwortete Frage zählt als falsch.
  function merkKey(s, r) { return "mv-duell-" + ich() + "-" + s.d.id + "-" + r; }
  function merkLaden(key) {
    try { return JSON.parse(localStorage.getItem(key)) || { ergebnisse: [], gezeigt: -1 }; }
    catch (e) { return { ergebnisse: [], gezeigt: -1 }; }
  }
  function merkSichern(key, m) { try { localStorage.setItem(key, JSON.stringify(m)); } catch (e) { /* privater Modus */ } }

  function rundeSpielen(blatt, s) {
    const k = K(), el = k.el, M = A();
    const r = s.meine.length;
    const runde = s.runden[r];
    const key = merkKey(s, r);
    const merk = merkLaden(key);
    if (merk.gezeigt >= merk.ergebnisse.length) merk.ergebnisse.push(false);
    merk.ergebnisse = merk.ergebnisse.slice(0, FRAGEN_PRO_RUNDE);
    merkSichern(key, merk);
    laeuftRunde = true;

    const huelle = el("section", { class: "sheet runde duell-frage " + farbKlasse((kat().nachId.get(runde.kategorie) || {}).abschnitt), "aria-live": "polite" });
    blatt.replaceChildren(huelle);

    let uhr = null;
    function stoppen() { if (uhr) { clearInterval(uhr); uhr = null; } }
    window.addEventListener("hashchange", stoppen, { once: true });

    function zeige() {
      const i = merk.ergebnisse.length;
      if (i >= FRAGEN_PRO_RUNDE) return speichern();
      merk.gezeigt = i;
      merkSichern(key, merk);

      const a = kat().fragen.get(runde.fragen[i]);
      const kopf = el("div", { class: "sheet__kopf" }, [
        el("h2", { text: kategorieTitel(runde.kategorie) }),
        el("p", { class: "sheet__meta" }, ["Runde " + (r + 1) + ", Frage " + (i + 1) + " von " + FRAGEN_PRO_RUNDE])
      ]);
      if (!a) {
        // Frage wurde aus dem Lernpfad entfernt: zählt für beide als falsch.
        merk.ergebnisse.push(false);
        merkSichern(key, merk);
        huelle.replaceChildren(kopf, el("p", { class: "hinweis", text: "Diese Frage gibt es nicht mehr. Sie zählt als nicht gelöst." }),
          el("div", { class: "aktionen" }, [el("button", { class: "btn btn--primary", type: "button", text: "Weiter", onclick: zeige })]));
        return;
      }

      const balken = el("div", { class: "duell-uhr", role: "timer", "aria-label": "Verbleibende Zeit" }, [el("span", { class: "duell-uhr__rest" })]);
      const sekunden = el("span", { class: "duell-uhr__zahl num", "aria-hidden": "true", text: String(SEKUNDEN) });
      const frage = k.mathe(a.frage, "p");
      frage.className = "aufgabe__frage";
      const reihenfolge = M.mischen(a.optionen.map(function (_, j) { return j; }));
      const form = el("form", { class: "aufgabe", novalidate: "" });
      const optionen = el("fieldset", { class: "optionen" }, [el("legend", { class: "visually-hidden", text: "Antwort wählen" })].concat(
        reihenfolge.map(function (j, pos) {
          const rid = "duell-opt-" + i + "-" + pos;
          return el("label", { class: "option", for: rid }, [
            el("input", { type: "radio", name: "antwort", id: rid, value: String(j) }),
            k.mathe(a.optionen[j])
          ]);
        })));
      const aktionenZeile = el("div", { class: "aktionen" });
      form.append(optionen, aktionenZeile);
      huelle.replaceChildren(kopf, el("div", { class: "duell-uhr__zeile" }, [balken, sekunden]), frage, form);

      let fertig = false;
      function aufloesen(antwort) {
        if (fertig) return;
        fertig = true;
        stoppen();
        const richtig = antwort === a.richtig;
        merk.ergebnisse.push(richtig);
        merkSichern(key, merk);
        document.dispatchEvent(new CustomEvent("mv:aufgabe", { detail: { einheit: runde.kategorie, aufgabe: runde.fragen[i], format: "mc", quelle: "duell", richtig: richtig } }));
        form.querySelectorAll("input").forEach(function (x) { x.disabled = true; });
        form.querySelectorAll(".option").forEach(function (l) {
          const v = Number(l.querySelector("input").value);
          if (v === a.richtig) l.classList.add("ist-richtig");
          else if (v === antwort) l.classList.add("ist-falsch");
        });
        const letzte = merk.ergebnisse.length >= FRAGEN_PRO_RUNDE;
        const weiter = el("button", { class: "btn btn--primary", type: "button", text: letzte ? "Runde abschließen" : "Nächste Frage", onclick: zeige });
        form.insertBefore(el("p", { class: "urteil " + (richtig ? "urteil--richtig" : "urteil--falsch"), role: "status",
          text: richtig ? "Richtig." : antwort == null ? "Zeit abgelaufen." : "Leider falsch." }), aktionenZeile);
        form.insertBefore(el("div", { class: "weg" }, [el("h3", { text: "Lösungsweg" }), k.mathe(a.weg, "p")]), aktionenZeile);
        aktionenZeile.replaceChildren(weiter, window.MatheSozial ? window.MatheSozial.teilenKnopf(a, null) : null);
        weiter.focus();
      }

      // Antippen einer Option antwortet sofort, wie im Quizduell.
      optionen.addEventListener("change", function (e) {
        if (e.target && e.target.name === "antwort") aufloesen(Number(e.target.value));
      });
      form.addEventListener("submit", function (e) { e.preventDefault(); });

      const start = Date.now();
      const rest = balken.firstChild;
      uhr = setInterval(function () {
        const vergangen = (Date.now() - start) / 1000;
        const uebrig = Math.max(0, SEKUNDEN - vergangen);
        rest.style.transform = "scaleX(" + (uebrig / SEKUNDEN) + ")";
        sekunden.textContent = String(Math.ceil(uebrig));
        balken.classList.toggle("ist-knapp", uebrig <= 10);
        if (uebrig <= 0) aufloesen(null);
      }, 250);
      const erstes = form.querySelector("input");
      if (erstes) erstes.focus({ preventScroll: true });
    }

    function speichern() {
      stoppen();
      huelle.replaceChildren(el("p", { class: "laden", role: "status", text: "Runde wird gespeichert." }));
      k.sb.rpc("duell_runde_spielen", { p_duell: s.d.id, p_ergebnisse: merk.ergebnisse }).then(function (a) {
        if (a.error) throw a.error;
        try { localStorage.removeItem(key); } catch (e) { /* egal */ }
        laeuftRunde = false;
        const zeile = Array.isArray(a.data) ? a.data[0] : a.data;
        const richtige = merk.ergebnisse.filter(Boolean).length;
        if (zeile && A()) A().xpVerbuchen(null, 0, 0, richtige * 5, zeile.xp);
        if (window.MatheSozial) window.MatheSozial.rundeGespeichert(richtige * 5);
        zaehlen();
        // Personen neu laden, damit Elo nach dem Ende stimmt.
        personenLaden().catch(function () {}).then(function () { ansichtDuell(s.d.id); });
      }).catch(function (f) {
        laeuftRunde = false;
        huelle.replaceChildren(fehlerBlock(f, speichern));
      });
    }

    zeige();
  }

  // ---------- Elo-Rangliste ----------
  function ranglistenTabs(aktivTab) {
    const k = K(), el = k.el;
    if (!k.online) return null;
    function tab(href, text, name) {
      const a = el("a", { href: href, text: text });
      if (aktivTab === name) a.setAttribute("aria-current", "page");
      return a;
    }
    return el("nav", { class: "duell-tabs", "aria-label": "Rangliste nach" }, [tab("#rangliste", "XP", "xp"), tab("#rangliste-elo", "Elo", "elo")]);
  }

  function ansichtEloRangliste() {
    const k = K(), el = k.el;
    k.navMarkieren("rangliste");
    if (!k.online) { location.hash = "#rangliste"; return; }
    const blatt = el("section", { class: "sheet", "aria-label": "Elo-Rangliste", "aria-live": "polite" }, [
      el("div", { class: "skelett", "aria-hidden": "true" }, [1, 2, 3, 4].map(function () { return el("span"); }))
    ]);
    k.seite([
      el("div", { class: "kopf kopf--schmal" }, [
        el("h1", { text: "Rangliste" }),
        el("p", { class: "lead", text: "Sortiert nach Elo aus den Duellen." })
      ]),
      ranglistenTabs("elo"),
      blatt
    ], "Elo-Rangliste");

    personenLaden().then(function (p) {
      if (location.hash !== "#rangliste-elo") return;
      const uid = ich();
      const alle = Array.from(p.values()).sort(function (x, y) {
        return (y.duelle > 0) - (x.duelle > 0) || y.elo - x.elo || y.duelle - x.duelle || x.name.localeCompare(y.name, "de");
      });
      if (!alle.some(function (x) { return x.duelle > 0; })) {
        blatt.replaceChildren(el("div", { class: "leer" }, [
          el("p", { text: "Noch hat niemand ein Duell beendet." }),
          el("a", { class: "btn btn--primary", href: "#duelle", text: "Jemanden herausfordern" })
        ]));
        return;
      }
      let platz = 0, vorher = null;
      blatt.replaceChildren(el("table", { class: "tabelle tabelle--rang" }, [
        el("thead", null, [el("tr", null, [
          el("th", { scope: "col", class: "num", text: "Platz" }),
          el("th", { scope: "col", text: "Name" }),
          el("th", { scope: "col", class: "num", text: "Duelle" }),
          el("th", { scope: "col", class: "num", text: "S / U / N" }),
          el("th", { scope: "col", class: "num", text: "Elo" })
        ])]),
        el("tbody", null, alle.map(function (x, i) {
          const gewertet = x.duelle > 0;
          const schluessel = gewertet ? x.elo : "neu";
          if (schluessel !== vorher) { platz = i + 1; vorher = schluessel; }
          const istIch = x.id === uid;
          const inhalt = [avatar(x, 32), el("span", { text: istIch ? x.name + " (du)" : x.name })];
          return el("tr", { class: istIch ? "ist-ich" : "" }, [
            el("td", { class: "num", "data-label": "Platz", text: gewertet ? String(platz) : "–" }),
            el("th", { scope: "row" }, [istIch ? el("span", { class: "person-zeile" }, inhalt) : el("a", { class: "person-zeile", href: "#person-" + x.id }, inhalt)]),
            el("td", { class: "num", "data-label": "Duelle", text: String(x.duelle) }),
            el("td", { class: "num", "data-label": "S / U / N", text: x.siege + " / " + x.remis + " / " + x.niederlagen }),
            el("td", { class: "num", "data-label": "Elo", text: gewertet ? String(x.elo) : "–" })
          ]);
        }))
      ]));
    }).catch(function (f) { blatt.replaceChildren(fehlerBlock(f, ansichtEloRangliste)); });
  }

  // ---------- Router ----------
  function route(h) {
    let m;
    laeuftRunde = false;
    if (h === "duelle") { ansichtUebersicht(); return true; }
    if (h === "rangliste-elo") { ansichtEloRangliste(); return true; }
    if ((m = h.match(/^duell-(\d+)$/))) { ansichtDuell(Number(m[1])); return true; }
    if ((m = h.match(new RegExp("^duell-neu-(" + UUID + ")$")))) { ansichtNeu(m[1]); return true; }
    return false;
  }

  window.MatheDuell = {
    route: route,
    angemeldet: angemeldet,
    abgemeldet: abgemeldet,
    ranglistenTabs: ranglistenTabs,
    // Für Tests: Fragenkatalog
    katalog: kat
  };
})();
