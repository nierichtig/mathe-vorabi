// Ableiten/Integrieren-Speedrun: 60, 120 oder 300 Sekunden, so viele Aufgaben wie möglich.
// Route: #speedrun. Eingabe über js/formel.js, Aufgaben aus js/speedrun-aufgaben.js.
// Online: supabase/17-speedrun.sql (speedrun_starten, speedrun_beenden, speedrun_bestenliste).
(function () {
  "use strict";

  const K = function () { return window.MatheKern; };
  const A = function () { return window.MatheApp; };
  const F = function () { return window.MatheFormel; };
  const AUF = function () { return window.SPEEDRUN_AUFGABEN; };

  const LOKAL_KEY = "mathe-vorabi-speedrun";
  const XP_PRO_AUFGABE = 4, XP_TAG_MAX = 200;
  const MODI = [
    { id: "ableiten", name: "Ableiten" },
    { id: "integrieren", name: "Integrieren" },
    { id: "mix", name: "Gemischt" }
  ];
  const DAUERN = [60, 120, 300];

  let ohneSkript = false;   // 17-speedrun.sql fehlt noch
  let laufStopp = null;     // beendet Timer, wenn man die Seite verlässt

  // ---------- Lokaler Speicher ----------
  function heute() { return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }); }
  function lokal() {
    let d;
    try { d = JSON.parse(localStorage.getItem(LOKAL_KEY) || "null"); } catch (e) { d = null; }
    d = d || {};
    d.beste = d.beste || {};
    d.wahl = d.wahl || { modus: "ableiten", dauer: 60 };
    if (!d.tag || d.tag.datum !== heute()) d.tag = { datum: heute(), xp: 0 };
    return d;
  }
  function lokalSchreiben(d) { try { localStorage.setItem(LOKAL_KEY, JSON.stringify(d)); } catch (e) { /* privater Modus */ } }
  function schluessel(modus, dauer) { return modus + "-" + dauer; }

  function istOhneSkript(f) { return /speedrun_|schema cache|does not exist|Could not find the function/i.test((f && f.message) || ""); }

  function texKnoten(tex, klasse) {
    const s = K().el("span", { class: "tex" + (klasse ? " " + klasse : "") });
    if (window.katex) { try { window.katex.render(tex, s, { throwOnError: false }); } catch (e) { s.textContent = tex; } }
    else s.textContent = tex;
    return s;
  }
  function termTex(text) { try { return F().tex(F().lesen(text)); } catch (e) { return text; } }

  function wahlGruppe(name, optionen, aktiv, beiWahl) {
    const el = K().el;
    const knoepfe = optionen.map(function (o) {
      return el("button", { type: "button", class: "sr-wahl__knopf", "aria-pressed": String(o.id === aktiv), onclick: function () {
        knoepfe.forEach(function (k, i) { k.setAttribute("aria-pressed", String(optionen[i].id === o.id)); });
        beiWahl(o.id);
      } }, [o.name]);
    });
    return el("div", { class: "sr-wahl", role: "group", "aria-label": name }, knoepfe);
  }

  function person(z) {
    const k = K(), el = k.el, S = window.MatheSozial, Sh = window.MatheShop;
    const text = z.ich ? z.name + " (du)" : z.name;
    if (!S) return el("span", { text: text });
    const bild = S.avatar({ name: z.name, avatarPfad: z.avatarPfad, avatarDaten: z.avatarDaten }, 32);
    const deko = z.ich && Sh && Sh.konto() ? { ausgeruestet: Sh.konto().ausgeruestet } : z;
    const inhalt = Sh ? [Sh.rahmen(deko, bild), Sh.nameKnoten(deko, text)] : [bild, el("span", { text: text })];
    return z.id && !z.ich ? el("a", { class: "person-zeile", href: "#person-" + z.id }, inhalt) : el("span", { class: "person-zeile" }, inhalt);
  }

  // ---------- Bestenliste ----------
  function bestenliste(modus, dauer, platz) {
    const k = K(), el = k.el;
    function tabelle(zeilen) {
      let rang = 0, vorher = null;
      return el("table", { class: "tabelle tabelle--rang sr-tabelle" }, [
        el("thead", null, [el("tr", null, [
          el("th", { scope: "col", class: "num", text: "Platz" }),
          el("th", { scope: "col", text: "Name" }),
          el("th", { scope: "col", class: "num", text: "Aufgaben" }),
          el("th", { scope: "col", class: "num", text: "Fehler" })
        ])]),
        el("tbody", null, zeilen.map(function (z, i) {
          const schl = z.richtig + "/" + z.fehler;
          if (schl !== vorher) { rang = i + 1; vorher = schl; }
          return el("tr", { class: z.ich ? "ist-ich" : "" }, [
            el("td", { class: "num", "data-label": "Platz", text: String(rang) }),
            el("th", { scope: "row" }, [person(z)]),
            el("td", { class: "num sr-tabelle__wert", "data-label": "Aufgaben", text: String(z.richtig) }),
            el("td", { class: "num", "data-label": "Fehler", text: String(z.fehler) })
          ]);
        }))
      ]);
    }
    const leer = el("p", { class: "sr-leer", text: "Noch kein Eintrag." });

    if (!k.online || ohneSkript) {
      const b = lokal().beste[schluessel(modus, dauer)];
      const s = k.stand();
      platz.replaceChildren(b ? tabelle([{ name: s.name || "Du", ich: true, avatarDaten: s.avatarDaten, richtig: b.richtig, fehler: b.fehler }]) : leer);
      return;
    }
    platz.replaceChildren(el("div", { class: "skelett", "aria-hidden": "true" }, [1, 2, 3].map(function () { return el("span"); })));
    k.sb.rpc("speedrun_bestenliste", { p_modus: modus, p_dauer: dauer }).then(function (a) {
      if (!platz.isConnected) return;
      if (a.error) {
        if (istOhneSkript(a.error)) { ohneSkript = true; return bestenliste(modus, dauer, platz); }
        platz.replaceChildren(el("p", { class: "hinweis hinweis--fehler", role: "alert", text: k.fehlerText(a.error) }));
        return;
      }
      const uid = k.nutzer() && k.nutzer().id;
      const zeilen = (a.data || []).map(function (r) {
        return { id: r.user_id, name: r.name, avatarPfad: r.avatar_pfad, ausgeruestet: r.ausgeruestet, richtig: r.richtig, fehler: r.fehler, ich: r.user_id === uid };
      });
      platz.replaceChildren(zeilen.length ? tabelle(zeilen) : leer);
    });
  }

  // ---------- Übersicht ----------
  function ansichtStart() {
    const k = K(), el = k.el;
    k.navMarkieren("speedrun");
    document.body.classList.remove("im-fokus");
    const d = lokal();
    let modus = d.wahl.modus, dauer = d.wahl.dauer;
    const listePlatz = el("div", { class: "sr-liste", "aria-live": "polite" });
    const listeTitel = el("h2", { id: "sr-liste-titel" });
    const besteZeile = el("p", { class: "sr-beste" });

    function merken() { const x = lokal(); x.wahl = { modus: modus, dauer: dauer }; lokalSchreiben(x); }
    function aktualisieren() {
      const name = MODI.find(function (m) { return m.id === modus; }).name;
      listeTitel.textContent = "Kurs-Bestenliste · " + name + " · " + dauer + " s";
      const b = lokal().beste[schluessel(modus, dauer)];
      besteZeile.replaceChildren(b ? "Dein Bestwert auf diesem Gerät: " : "", b ? el("strong", { class: "num", text: String(b.richtig) }) : "");
      besteZeile.hidden = !b;
      bestenliste(modus, dauer, listePlatz);
    }

    const start = el("button", { class: "btn btn--primary sr-start", type: "button", text: "Los", onclick: function () {
      merken();
      ansichtLauf(modus, dauer);
    } });

    k.seite([
      el("div", { class: "sr" }, [
        el("div", { class: "kopf kopf--schmal" }, [
          el("h1", { text: "Speedrun" }),
          el("p", { class: "lead", text: "Ableiten und Integrieren gegen die Uhr." })
        ]),
        el("section", { class: "sheet sr-einstellen", "aria-label": "Speedrun einstellen" }, [
          el("div", { class: "sr-einstellen__zeile" }, [
            el("span", { class: "sr-einstellen__name", text: "Aufgaben" }),
            wahlGruppe("Aufgaben", MODI, modus, function (id) { modus = id; merken(); aktualisieren(); })
          ]),
          el("div", { class: "sr-einstellen__zeile" }, [
            el("span", { class: "sr-einstellen__name", text: "Zeit" }),
            wahlGruppe("Zeit", DAUERN.map(function (s) { return { id: s, name: s + " s" }; }), dauer, function (id) { dauer = id; merken(); aktualisieren(); })
          ]),
          besteZeile,
          el("div", { class: "aktionen" }, [start]),
          el("details", { class: "sr-hilfe" }, [
            el("summary", { text: "So gibst du Terme ein" }),
            el("ul", null, [
              ["x^3", "x³"], ["3x^2 - 4x", "3x² − 4x"], ["e^(2x)", "e²ˣ"], ["sqrt(x)", "√x"], ["ln(x)", "ln x"], ["1/2 sin(2x)", "½ sin 2x"]
            ].map(function (p) {
              return el("li", null, [el("code", { text: p[0] }), " ", texKnoten(termTex(p[0]))]);
            }).concat([
              el("li", { text: "Umformen ist erlaubt: 2(x+1) zählt wie 2x + 2." }),
              el("li", { text: "Bei Stammfunktionen darfst du + C weglassen." }),
              el("li", { text: "Enter prüft, Esc überspringt." })
            ]))
          ])
        ]),
        el("section", { class: "sheet sr-bestenliste", "aria-labelledby": "sr-liste-titel" }, [listeTitel, listePlatz])
      ])
    ], "Speedrun");
    aktualisieren();
  }

  // ---------- Lauf ----------
  function ansichtLauf(modus, dauer) {
    const k = K(), el = k.el;
    k.navMarkieren("speedrun");
    document.body.classList.add("im-fokus");

    let lauf = null;          // ID vom Server
    let laufFehler = null;
    let richtige = 0, fehler = 0, letzteArt = null, letzterTyp = null;
    let aufgabe = null, ende = 0, timer = null, vorbei = false;
    const verlauf = [];

    if (k.online && !ohneSkript) {
      lauf = k.sb.rpc("speedrun_starten", { p_modus: modus, p_dauer: dauer }).then(function (a) {
        if (a.error) { if (istOhneSkript(a.error)) ohneSkript = true; else laufFehler = a.error; return null; }
        return a.data;
      }, function (f) { laufFehler = f; return null; });
    }

    const zeitText = el("span", { class: "sr-lauf__zeit num", "aria-hidden": "true", text: String(dauer) });
    const zeitBalken = el("span", { class: "sr-lauf__balken-fuellung" });
    const zaehler = el("span", { class: "sr-lauf__zaehler num", "aria-label": "Richtig" }, ["0"]);
    const ansage = el("p", { class: "visually-hidden", role: "status" });
    const abbrechen = el("button", { class: "sr-lauf__zu", type: "button", "aria-label": "Abbrechen", onclick: function () {
      if (laufStopp) { laufStopp(); laufStopp = null; }
      ansichtStart();
    } }, ["×"]);

    const frageArt = el("p", { class: "sr-karte__art" });
    const frageTerm = el("div", { class: "sr-karte__term" });
    const rueckmeldung = el("p", { class: "sr-karte__meldung", "aria-live": "polite" });
    const letzte = el("div", { class: "sr-letzte", "aria-live": "polite" });

    const feld = F().feld({ id: "sr-eingabe", beschriftung: texKnoten("f'(x)="), beiEnter: pruefen, platzhalter: "Deine Antwort", tastenExtern: true });
    const prueftKnopf = el("button", { class: "btn btn--primary", type: "button", text: "Prüfen", onclick: pruefen });
    const weiterKnopf = el("button", { class: "btn btn--quiet", type: "button", text: "Überspringen", onclick: ueberspringen });
    feld.eingabe.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.preventDefault(); ueberspringen(); } });

    const karte = el("section", { class: "sr-karte", "aria-label": "Aufgabe" }, [
      frageArt, frageTerm,
      el("div", { class: "sr-karte__eingabe" }, [feld.knoten]),
      rueckmeldung,
      el("div", { class: "sr-karte__knoepfe" }, [weiterKnopf, prueftKnopf]),
      feld.tasten
    ]);
    const countdown = el("div", { class: "sr-countdown", "aria-live": "assertive" });

    const wurzel = el("div", { class: "sr-lauf" }, [
      el("header", { class: "sr-lauf__kopf" }, [
        abbrechen,
        el("span", { class: "sr-lauf__balken", role: "progressbar", "aria-label": "Zeit", "aria-valuemin": "0", "aria-valuemax": String(dauer) }, [zeitBalken]),
        zeitText,
        el("span", { class: "sr-lauf__punkte" }, [el("span", { class: "sr-lauf__haken", "aria-hidden": "true", text: "✓" }), zaehler])
      ]),
      el("h1", { class: "visually-hidden", text: "Speedrun" }),
      countdown, karte, letzte, ansage
    ]);
    karte.hidden = true;
    k.seite([wurzel], "Speedrun");

    function stufe() { return richtige < 4 ? 1 : richtige < 10 ? 2 : 3; }

    function naechste() {
      const art = modus === "mix" ? (letzteArt ? (Math.random() < 0.6 ? (letzteArt === "ableiten" ? "integrieren" : "ableiten") : letzteArt) : "ableiten") : modus;
      aufgabe = AUF().neu(art, stufe(), art === letzteArt ? letzterTyp : null);
      aufgabe.baum = F().lesen(aufgabe.f);
      aufgabe.loesungBaum = F().lesen(aufgabe.loesung);
      aufgabe.fehlversuche = 0;
      letzteArt = art; letzterTyp = aufgabe.typ;
      const abl = art === "ableiten";
      karte.dataset.art = art;
      frageArt.textContent = abl ? "Leite ab" : "Finde eine Stammfunktion";
      frageTerm.replaceChildren(texKnoten("f(x)=" + F().tex(aufgabe.baum)));
      const beschr = feld.knoten.querySelector(".formel__beschriftung");
      beschr.replaceChildren(texKnoten(abl ? "f'(x)=" : "F(x)="));
      rueckmeldung.textContent = "";
      rueckmeldung.className = "sr-karte__meldung";
      feld.leeren();
      feld.fokus();
    }

    function letzteZeigen(eintrag) {
      const abl = eintrag.art === "ableiten";
      letzte.replaceChildren(
        el("span", { class: "sr-letzte__marke " + (eintrag.richtig ? "ist-richtig" : "ist-offen"), text: eintrag.richtig ? "Richtig" : "Lösung" }),
        texKnoten((abl ? "f'(x)=" : "F(x)=") + F().tex(eintrag.richtig ? eintrag.antwortBaum : eintrag.loesungBaum))
      );
      letzte.classList.remove("ist-neu"); void letzte.offsetWidth; letzte.classList.add("ist-neu");
    }

    // Für die Abi-Fitness (js/fitness.js): jede Antwort einer Lernpfad-Einheit zuordnen.
    function melden(richtig) {
      const mitE = /e\^|ln|\/x|\/\(/.test(aufgabe.f) && !/sin|cos/.test(aufgabe.f);
      const einheit = aufgabe.art === "ableiten"
        ? (/sin|cos/.test(aufgabe.f) ? "trigonometrie" : mitE ? "e-funktion" : "ableitung")
        : (mitE ? "e-integral" : "integral");
      document.dispatchEvent(new CustomEvent("mv:aufgabe", { detail: { einheit: einheit, format: "term", quelle: "speedrun", richtig: richtig } }));
    }

    function istRichtig(baum) {
      const pruef = aufgabe.art === "ableiten" ? F().gleich : F().stammGleich;
      return pruef(baum, aufgabe.loesungBaum, aufgabe.bereich);
    }

    function pruefen() {
      if (vorbei || !aufgabe) return;
      if (!feld.text().trim()) { feld.fokus(); return; }
      const baum = feld.baum();
      if (!baum) {
        rueckmeldung.className = "sr-karte__meldung ist-hinweis";
        rueckmeldung.textContent = "Den Term kann ich noch nicht lesen.";
        feld.fokus();
        return;
      }
      if (istRichtig(baum)) {
        if (!aufgabe.fehlversuche) melden(true);
        richtige++;
        zaehler.textContent = String(richtige);
        zaehler.parentNode.classList.remove("ist-plus"); void zaehler.offsetWidth; zaehler.parentNode.classList.add("ist-plus");
        verlauf.push({ art: aufgabe.art, baum: aufgabe.baum, loesungBaum: aufgabe.loesungBaum, antwortBaum: baum, richtig: true });
        letzteZeigen(verlauf[verlauf.length - 1]);
        ansage.textContent = "Richtig. " + richtige;
        naechste();
      } else {
        fehler++;
        if (!aufgabe.fehlversuche) melden(false);
        aufgabe.fehlversuche++;
        rueckmeldung.className = "sr-karte__meldung ist-fehler";
        rueckmeldung.textContent = aufgabe.fehlversuche > 1 ? "Stimmt noch nicht. Esc überspringt." : "Stimmt nicht.";
        karte.classList.remove("ist-falsch"); void karte.offsetWidth; karte.classList.add("ist-falsch");
        feld.fokus();
      }
    }

    function ueberspringen() {
      if (vorbei || !aufgabe) return;
      if (!aufgabe.fehlversuche) melden(false);
      verlauf.push({ art: aufgabe.art, baum: aufgabe.baum, loesungBaum: aufgabe.loesungBaum, richtig: false });
      letzteZeigen(verlauf[verlauf.length - 1]);
      naechste();
    }

    function tick() {
      const rest = Math.max(0, ende - Date.now());
      const s = Math.ceil(rest / 1000);
      zeitText.textContent = s >= 60 ? Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") : String(s);
      zeitBalken.style.transform = "scaleX(" + (rest / (dauer * 1000)) + ")";
      wurzel.classList.toggle("ist-knapp", rest <= 10000);
      if (rest <= 0) schluss();
    }

    function schluss() {
      if (vorbei) return;
      vorbei = true;
      clearInterval(timer);
      // Was noch im Feld steht und stimmt, zählt.
      const baum = feld.text().trim() && feld.baum();
      if (baum && aufgabe && istRichtig(baum)) {
        richtige++;
        verlauf.push({ art: aufgabe.art, baum: aufgabe.baum, loesungBaum: aufgabe.loesungBaum, antwortBaum: baum, richtig: true });
      } else if (aufgabe) {
        verlauf.push({ art: aufgabe.art, baum: aufgabe.baum, loesungBaum: aufgabe.loesungBaum, richtig: false, offen: true });
      }
      feld.sperren(true);
      laufStopp = null;
      ansichtEnde(modus, dauer, richtige, fehler, verlauf, lauf);
    }

    laufStopp = function () { vorbei = true; clearInterval(timer); };

    // 3, 2, 1
    let n = 3;
    function zaehlen() {
      if (vorbei) return;
      if (n === 0) {
        countdown.hidden = true;
        karte.hidden = false;
        ende = Date.now() + dauer * 1000;
        naechste();
        tick();
        timer = setInterval(tick, 100);
        return;
      }
      countdown.replaceChildren(el("span", { class: "sr-countdown__zahl", text: String(n) }));
      n--;
      setTimeout(zaehlen, 700);
    }
    zaehlen();
  }

  // ---------- Ende ----------
  function ansichtEnde(modus, dauer, richtige, fehler, verlauf, laufVersprechen) {
    const k = K(), el = k.el;
    document.body.classList.remove("im-fokus");
    const name = MODI.find(function (m) { return m.id === modus; }).name;
    const d = lokal();
    const sch = schluessel(modus, dauer);
    const alt = d.beste[sch];
    const lokalRekord = richtige > 0 && (!alt || richtige > alt.richtig || richtige === alt.richtig && fehler < alt.fehler);
    if (lokalRekord) d.beste[sch] = { richtig: richtige, fehler: fehler, am: Date.now() };
    lokalSchreiben(d);

    const xpWert = el("dd", { class: "num", text: "…" });
    const meldung = el("p", { class: "feld__hilfe", role: "status" });
    const rekordZeile = el("p", { class: "sr-rekord", hidden: "" }, ["Neuer Bestwert"]);
    const nochmal = el("button", { class: "btn btn--primary", type: "button", text: "Nochmal", onclick: function () { ansichtLauf(modus, dauer); } });

    const liste = el("ol", { class: "sr-rueckblick" }, verlauf.map(function (v) {
      const abl = v.art === "ableiten";
      return el("li", { class: v.richtig ? "ist-richtig" : "ist-offen" }, [
        el("span", { class: "sr-rueckblick__marke", "aria-label": v.richtig ? "richtig" : v.offen ? "offen" : "übersprungen", text: v.richtig ? "✓" : "–" }),
        el("span", { class: "sr-rueckblick__aufgabe" }, [texKnoten("f(x)=" + F().tex(v.baum))]),
        el("span", { class: "sr-rueckblick__loesung" }, [texKnoten((abl ? "f'(x)=" : "F(x)=") + F().tex(v.loesungBaum))])
      ]);
    }));

    k.seite([
      el("div", { class: "sr sr-ende" }, [
        el("div", { class: "ende" }, [
          el("h1", { class: "ende__titel", text: "Zeit um" }),
          el("p", { class: "lead", text: name + " · " + dauer + " s" }),
          rekordZeile,
          el("dl", { class: "bilanz" }, [
            el("div", { class: "bilanz__wert bilanz__wert--xp" }, [el("dt", { text: "XP" }), xpWert]),
            el("div", { class: "bilanz__wert" }, [el("dt", { text: "Richtig" }), el("dd", { class: "num", text: String(richtige) })]),
            el("div", { class: "bilanz__wert" }, [el("dt", { text: "Fehler" }), el("dd", { class: "num", text: String(fehler) })])
          ]),
          meldung,
          el("div", { class: "aktionen" }, [nochmal, el("button", { class: "btn", type: "button", text: "Bestenliste", onclick: ansichtStart })])
        ]),
        verlauf.length ? el("section", { class: "sheet sr-rueckblick-blatt", "aria-labelledby": "sr-rb-titel" }, [
          el("h2", { id: "sr-rb-titel", text: "Deine Aufgaben" }), liste
        ]) : null
      ])
    ], "Speedrun · Ergebnis");

    function fertig(xp, rekord) {
      xpWert.textContent = "+" + xp;
      rekordZeile.hidden = !rekord;
      if (window.MatheSozial && richtige > 0) window.MatheSozial.rundeGespeichert(xp);
      document.dispatchEvent(new CustomEvent("mv:lektion-fertig", { detail: { lektionId: null, quelle: "speedrun", xp: xp, richtige: richtige, gesamt: richtige + fehler, bestanden: true } }));
    }

    function lokalVerbuchen() {
      const x = lokal();
      const xp = Math.max(0, Math.min(richtige * XP_PRO_AUFGABE, XP_TAG_MAX - x.tag.xp));
      x.tag.xp += xp;
      lokalSchreiben(x);
      if (!k.online) A().xpVerbuchen("speedrun", 0, 0, xp, null);
      fertig(k.online ? 0 : xp, lokalRekord);
    }

    if (!k.online || !laufVersprechen) { lokalVerbuchen(); return; }

    let nachgereicht = false;
    function speichern() {
      meldung.className = "feld__hilfe"; meldung.textContent = "Speichert …";
      laufVersprechen.then(function (id) {
        if (id == null) {
          if (ohneSkript) { meldung.textContent = "Bestenliste und XP brauchen supabase/17-speedrun.sql."; lokalVerbuchen(); return; }
          throw laufFehler || { message: "Der Speedrun konnte nicht gestartet werden." };
        }
        return k.sb.rpc("speedrun_beenden", { p_lauf: id, p_richtig: richtige, p_fehler: fehler }).then(function (a) {
          if (a.error) throw a.error;
          const z = Array.isArray(a.data) ? a.data[0] : a.data;
          meldung.textContent = "";
          if (z) A().xpVerbuchen("speedrun", 0, 0, z.gutschrift, z.xp);
          if (z && z.gutschrift < richtige * XP_PRO_AUFGABE) meldung.textContent = "Speedruns geben höchstens " + XP_TAG_MAX + " XP am Tag.";
          fertig(z ? z.gutschrift : 0, z ? z.rekord : false);
        });
      }).catch(function (f) {
        // Startzeit auf dem Server kam etwas später an: kurz warten und nochmal.
        if (/noch nicht vorbei/.test((f && f.message) || "") && !nachgereicht) { nachgereicht = true; setTimeout(speichern, 4000); return; }
        meldung.className = "feld__hilfe ist-fehler";
        meldung.replaceChildren(k.fehlerText(f) + " ", el("button", { class: "btn btn--klein", type: "button", text: "Nochmal speichern", onclick: speichern }));
      });
    }
    speichern();
  }

  window.addEventListener("hashchange", function () {
    if (laufStopp) { laufStopp(); laufStopp = null; }
  });

  window.MatheSpeedrun = {
    route: function (h) {
      if (h !== "speedrun") return false;
      if (!F() || !AUF()) return false;
      ansichtStart();
      return true;
    },
    abgemeldet: function () { ohneSkript = false; if (laufStopp) { laufStopp(); laufStopp = null; } }
  };
})();
