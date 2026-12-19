// Erklär-Feed: ein Thema kurz in eigenen Worten erklären (Text, auf Wunsch mit Sprachaufnahme),
// andere bewerten richtig / vollständig / verständlich und schlagen Verbesserungen vor.
// Nach drei Bewertungen steht das Ergebnis fest: Mehrheit bei allen drei Fragen Ja = gut erklärt.
// Dann 30 XP für die Erklärung und 3 XP für jede der drei Bewertungen.
// Datenbank: supabase/11-erklaeren-dm.sql. Routen: #erklaeren, #erklaeren-alle, #erklaeren-meine,
// #erklaeren-neu, #erklaeren-neu-<vorgänger-id>, #erklaerung-<id>.
(function () {
  "use strict";

  const K = function () { return window.MatheKern; };
  const S = function () { return window.MatheSozial; };
  const BUCKET = "erklaerungen";
  const XP_ERKLAEREN = 30;
  const XP_BEWERTEN = 3;
  const MIN_TEXT = 40;
  const MAX_TEXT = 2000;
  const MAX_SEKUNDEN = 120;
  const FRAGEN = [
    ["richtig", "Richtig?", "Stimmt alles, was drinsteht?"],
    ["vollstaendig", "Vollständig?", "Fehlt etwas Wichtiges?"],
    ["verstaendlich", "Verständlich?", "Versteht man es beim ersten Lesen?"]
  ];

  // ---------- Daten ----------
  function einheiten() {
    const liste = [];
    (window.LERNPFAD || []).forEach(function (a) { (a.einheiten || []).forEach(function (e) { liste.push({ abschnitt: a, einheit: e }); }); });
    return liste;
  }
  function einheitInfo(id) { return einheiten().find(function (x) { return x.einheit.id === id; }) || null; }

  function istOhneSkript(f) {
    return /erklaer|schema cache|Could not find the function|does not exist/i.test((f && f.message) || "");
  }
  function fehlerText(f) {
    if (istOhneSkript(f)) return "Der Erklär-Feed ist noch nicht eingerichtet. Tristan muss supabase/11-erklaeren-dm.sql in Supabase ausführen.";
    return K().fehlerText(f);
  }

  // Lädt Erklärungen samt Bewertungen. filter: "offen" | "alle" | "meine" | Zahl (eine Erklärung)
  async function laden(filter) {
    const k = K();
    let q = k.sb.from("erklaerungen").select("*").order("erstellt_am", { ascending: false }).limit(60);
    if (filter === "offen") q = q.eq("status", "offen");
    if (filter === "meine") q = q.eq("autor", k.nutzer().id);
    if (typeof filter === "number") q = q.eq("id", filter);
    const [e, p] = await Promise.all([q, S().personenLaden()]);
    if (e.error) throw e.error;
    const ids = e.data.map(function (x) { return x.id; });
    let bew = [];
    if (ids.length) {
      const b = await k.sb.from("erklaer_bewertungen").select("*").in("erklaerung", ids);
      if (b.error) throw b.error;
      bew = b.data;
    }
    // Überarbeitungen: welche Erklärung hat schon eine Nachfolgerin?
    const nachfolger = new Set(e.data.filter(function (x) { return x.vorgaenger; }).map(function (x) { return x.vorgaenger; }));
    return e.data.map(function (x) {
      return Object.assign({}, x, {
        person: p.get(x.autor) || { name: "Unbekannt" },
        bewertungen: bew.filter(function (b) { return b.erklaerung === x.id; }),
        ueberarbeitet: nachfolger.has(x.id)
      });
    });
  }

  // ---------- Bausteine ----------
  function nurOnline() {
    const k = K(), el = k.el;
    k.seite([
      el("div", { class: "kopf kopf--schmal" }, [el("h1", { text: "Erklären" })]),
      el("div", { class: "leer" }, [el("p", { text: "Der Erklär-Feed braucht die Online-Version mit Anmeldung." }), el("a", { class: "btn btn--primary", href: "#feed", text: "Zum Feed" })])
    ], "Erklären");
  }

  function feedTabs() {
    const el = K().el;
    return el("nav", { class: "start-tabs erklaer-feedtabs", "aria-label": "Feed" }, [
      el("a", { href: "#feed", text: "Für dich" }),
      el("a", { href: "#feed-likes", text: "Gelikt" }),
      el("a", { href: "#erklaeren", "aria-current": "page", text: "Erklären" })
    ]);
  }

  function unterTabs(aktiv) {
    const el = K().el;
    return el("nav", { class: "erklaer-filter", "aria-label": "Erklärungen filtern" }, [
      ["offen", "#erklaeren", "Zum Bewerten"], ["alle", "#erklaeren-alle", "Alle"], ["meine", "#erklaeren-meine", "Meine"]
    ].map(function (t) { return el("a", { href: t[1], "aria-current": aktiv === t[0] ? "page" : null, text: t[2] }); }));
  }

  function wann(iso) {
    const d = new Date(iso);
    const tage = Math.floor((Date.now() - d.getTime()) / 86400000);
    if (tage <= 0) return "heute";
    if (tage === 1) return "gestern";
    if (tage < 7) return "vor " + tage + " Tagen";
    return d.toLocaleDateString("de-DE", { day: "numeric", month: "short" });
  }

  function audioSpieler(pfad) {
    const k = K(), el = k.el;
    const a = el("audio", { controls: "", preload: "none", class: "erklaerung__audio" });
    k.sb.storage.from(BUCKET).createSignedUrl(pfad, 3600).then(function (r) {
      if (r && r.data && r.data.signedUrl) a.src = r.data.signedUrl;
    });
    return el("div", { class: "erklaerung__hoeren" }, [el("span", { class: "erklaerung__hoeren-titel", text: "Zum Anhören" }), a]);
  }

  function punkte(anzahl) {
    const el = K().el;
    return el("span", { class: "erklaerung__punkte", "aria-label": anzahl + " von 3 Bewertungen" }, [0, 1, 2].map(function (i) {
      return el("span", { class: "erklaerung__punkt" + (i < anzahl ? " ist-voll" : ""), "aria-hidden": "true" });
    }));
  }

  function ergebnis(x) {
    const el = K().el;
    const n = x.bewertungen.length;
    const zeilen = FRAGEN.map(function (f) {
      const ja = x.bewertungen.filter(function (b) { return b[f[0]]; }).length;
      return el("li", { class: "erklaerung__wert" + (ja >= 2 ? " ist-ja" : " ist-nein") }, [
        el("span", { text: f[1].replace("?", "") }),
        el("span", { class: "num", text: ja + " von " + n })
      ]);
    });
    return el("ul", { class: "erklaerung__werte" }, zeilen);
  }

  function vorschlaege(x) {
    const el = K().el;
    const liste = x.bewertungen.filter(function (b) { return b.vorschlag; });
    if (!liste.length) return null;
    return el("div", { class: "erklaerung__vorschlaege" }, [
      el("h3", { text: "Verbesserungsvorschläge" }),
      el("ul", null, liste.map(function (b) {
        return el("li", null, [el("p", { text: b.vorschlag })]);
      }))
    ]);
  }

  // Bewertungsformular: drei Ja/Nein-Fragen, Vorschlag Pflicht bei einem Nein.
  function bewertungsForm(x, fertig) {
    const k = K(), el = k.el;
    const id = "bw-" + x.id;
    const wahl = {};
    const vorschlag = el("textarea", { id: id + "-v", rows: "3", maxlength: "600", placeholder: "Was fehlt, was stimmt nicht, was ist unklar?" });
    const vorschlagFeld = el("div", { class: "feld feld--breit" }, [el("label", { for: id + "-v", text: "Verbesserungsvorschlag" }), vorschlag]);
    const meldung = el("p", { class: "feld__hilfe", "aria-live": "polite" });
    const senden = el("button", { class: "btn btn--primary", type: "submit", text: "Bewertung abschicken" });
    function pflichtZeigen() {
      const nein = FRAGEN.some(function (f) { return wahl[f[0]] === false; });
      vorschlagFeld.querySelector("label").textContent = nein ? "Verbesserungsvorschlag (bei einem Nein Pflicht)" : "Verbesserungsvorschlag (freiwillig)";
    }
    const fragen = FRAGEN.map(function (f) {
      const name = id + "-" + f[0];
      const ja = el("input", { type: "radio", name: name, id: name + "-ja", value: "ja" });
      const nein = el("input", { type: "radio", name: name, id: name + "-nein", value: "nein" });
      [ja, nein].forEach(function (r) { r.addEventListener("change", function () { wahl[f[0]] = ja.checked; pflichtZeigen(); }); });
      return el("fieldset", { class: "jein" }, [
        el("legend", { class: "jein__frage" }, [el("span", { class: "jein__titel", text: f[1] }), el("span", { class: "jein__unter", text: f[2] })]),
        el("div", { class: "jein__wahl" }, [
          el("label", { class: "jein__knopf jein__knopf--ja", for: name + "-ja" }, [ja, el("span", { text: "Ja" })]),
          el("label", { class: "jein__knopf jein__knopf--nein", for: name + "-nein" }, [nein, el("span", { text: "Nein" })])
        ])
      ]);
    });
    pflichtZeigen();
    const form = el("form", { class: "erklaerung__bewerten", novalidate: "" }, [
      el("h3", { class: "erklaerung__bewerten-titel", text: "Deine Bewertung" })
    ].concat(fragen, [vorschlagFeld, meldung, el("div", { class: "aktionen" }, [senden, el("span", { class: "feld__hilfe", text: "+" + XP_BEWERTEN + " XP, sobald drei bewertet haben" })])]));
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      meldung.classList.add("ist-fehler");
      const offen = FRAGEN.find(function (f) { return typeof wahl[f[0]] !== "boolean"; });
      if (offen) { meldung.textContent = "Beantworte noch: " + offen[1]; form.querySelector('[name="' + id + "-" + offen[0] + '"]').focus(); return; }
      const nein = FRAGEN.some(function (f) { return !wahl[f[0]]; });
      if (nein && vorschlag.value.trim().length < 10) { meldung.textContent = "Schreib bei einem Nein kurz, was besser werden kann (mindestens 10 Zeichen)."; vorschlag.focus(); return; }
      senden.disabled = true;
      senden.setAttribute("aria-busy", "true");
      const r = await k.sb.rpc("erklaerung_bewerten", { p_erklaerung: x.id, p_richtig: wahl.richtig, p_vollstaendig: wahl.vollstaendig, p_verstaendlich: wahl.verstaendlich, p_vorschlag: vorschlag.value.trim() || null });
      senden.removeAttribute("aria-busy");
      if (r.error) { senden.disabled = false; meldung.textContent = fehlerText(r.error); return; }
      meldung.classList.remove("ist-fehler");
      const d = r.data || {};
      if (d.status && d.status !== "offen") xpNeuLaden();
      fertig(d);
    });
    return form;
  }

  function xpNeuLaden() {
    const k = K();
    k.sb.from("profile").select("xp").eq("id", k.nutzer().id).maybeSingle().then(function (a) {
      if (a.data && window.MatheApp) window.MatheApp.xpVerbuchen(null, 0, 0, 0, a.data.xp);
    });
  }

  // Eine Erklärung als Karte. offen: Text ganz zeigen.
  function karte(x, opt) {
    const k = K(), el = k.el;
    opt = opt || {};
    const ich = k.nutzer().id;
    const info = einheitInfo(x.einheit);
    const eigen = x.autor === ich;
    const habeBewertet = x.bewertungen.some(function (b) { return b.bewerter === ich; });
    const n = x.bewertungen.length;
    const text = el("p", { class: "erklaerung__text" + (opt.offen ? "" : " ist-kurz"), text: x.text });
    const weiter = opt.offen ? null : el("button", { class: "erklaerung__mehr", type: "button", text: "Weiterlesen", onclick: function () { text.classList.remove("ist-kurz"); weiter.remove(); } });
    const statusZeile = el("div", { class: "erklaerung__status" });
    const unten = el("div", { class: "erklaerung__unten" });

    function statusZeichnen() {
      const fertig = x.status !== "offen";
      statusZeile.replaceChildren(
        punkte(n),
        el("span", { class: "erklaerung__statustext", text: fertig
          ? (x.status === "gut" ? "Gut erklärt" + (eigen ? ", +" + XP_ERKLAEREN + " XP" : "") : "Braucht eine Überarbeitung")
          : n + " von 3 Bewertungen" })
      );
      statusZeile.className = "erklaerung__status" + (x.status === "gut" ? " ist-gut" : x.status === "nicht_gut" ? " ist-nicht-gut" : "");
      unten.replaceChildren();
      if (fertig) {
        unten.append(ergebnis(x));
        const v = vorschlaege(x);
        if (v) unten.append(v);
        if (eigen && x.status === "nicht_gut" && !x.vorgaenger && !x.ueberarbeitet) {
          unten.append(el("a", { class: "btn btn--primary btn--klein", href: "#erklaeren-neu-" + x.id, text: "Überarbeiten" }));
        }
      } else if (eigen) {
        unten.append(el("p", { class: "feld__hilfe", text: "Sobald drei andere bewertet haben, siehst du das Ergebnis. Gut erklärt bringt " + XP_ERKLAEREN + " XP." }));
        const v = vorschlaege(x);
        if (v) unten.append(v);
      } else if (habeBewertet) {
        unten.append(el("p", { class: "feld__hilfe", text: "Danke, du hast bewertet. Das Ergebnis kommt nach der dritten Bewertung." }));
      } else {
        unten.append(bewertungsForm(x, function (d) {
          x.bewertungen.push({ bewerter: ich, erklaerung: x.id });
          n2(d);
        }));
      }
    }
    // Nach eigener Bewertung: neu laden, damit Ergebnis und Vorschläge stimmen.
    function n2() {
      laden(x.id).then(function (l) {
        if (!l[0]) return;
        const neu = karte(l[0], opt);
        wurzel.replaceWith(neu);
        const s = neu.querySelector(".erklaerung__status");
        if (s) { s.setAttribute("tabindex", "-1"); s.focus(); }
      }).catch(function () { statusZeichnen(); });
    }

    const wurzel = el("article", { class: "erklaerung", "data-abschnitt": info ? info.abschnitt.id : null, "aria-labelledby": "erk-" + x.id }, [
      el("div", { class: "erklaerung__kopf" }, [
        el("a", { class: "erklaerung__person", href: eigen ? "#profil" : "#person-" + x.autor }, [S().avatar(x.person, 36), el("span", { text: eigen ? "Du" : x.person.name })]),
        el("span", { class: "erklaerung__wann", text: wann(x.erstellt_am) })
      ]),
      el("p", { class: "erklaerung__einheit", text: info ? info.abschnitt.titel + " · " + info.einheit.titel : x.einheit }),
      el("h2", { class: "erklaerung__titel", id: "erk-" + x.id }, [opt.offen ? x.titel : el("a", { href: "#erklaerung-" + x.id, text: x.titel })]),
      x.vorgaenger ? el("p", { class: "erklaerung__fassung", text: "Überarbeitete Fassung" }) : null,
      text, weiter,
      x.audio_pfad ? audioSpieler(x.audio_pfad) : null,
      statusZeile,
      unten
    ]);
    statusZeichnen();
    // "Weiterlesen" nur, wenn der Text wirklich abgeschnitten ist.
    if (weiter) requestAnimationFrame(function () { if (text.scrollHeight <= text.clientHeight + 2) { text.classList.remove("ist-kurz"); weiter.remove(); } });
    return wurzel;
  }

  // ---------- Ansicht: Liste ----------
  function ansichtListe(filter) {
    const k = K(), el = k.el;
    k.navMarkieren("feed");
    if (!k.online || !k.nutzer() || !k.nutzer().id) return nurOnline();
    const liste = el("div", { class: "erklaer-liste", "aria-live": "polite" }, [el("p", { class: "laden", text: "Wird geladen." })]);
    k.seite([
      feedTabs(),
      el("div", { class: "erklaer-seite" }, [
        el("div", { class: "erklaer-kopf" }, [
          el("div", null, [
            el("h1", { text: "Erklären" }),
            el("p", { class: "erklaer-kopf__lead", text: "Erklär ein Thema in eigenen Worten. Drei aus dem Kurs bewerten, ob es richtig, vollständig und verständlich ist." })
          ]),
          el("a", { class: "btn btn--primary", href: "#erklaeren-neu", text: "Thema erklären" })
        ]),
        el("ul", { class: "erklaer-regeln" }, [
          el("li", null, [el("strong", { text: "+" + XP_ERKLAEREN + " XP" }), " für eine gut bewertete Erklärung"]),
          el("li", null, [el("strong", { text: "+" + XP_BEWERTEN + " XP" }), " für jede Bewertung, sobald drei abgestimmt haben"])
        ]),
        unterTabs(filter),
        liste
      ])
    ], "Erklären");
    laden(filter).then(function (daten) {
      if (location.hash.replace("#", "") !== ({ offen: "erklaeren", alle: "erklaeren-alle", meine: "erklaeren-meine" })[filter]) return;
      const ich = k.nutzer().id;
      if (filter === "offen") {
        // Zuerst, was ich noch bewerten kann, die mit den meisten Bewertungen vorne (schneller fertig).
        daten = daten.filter(function (x) { return x.autor !== ich && !x.bewertungen.some(function (b) { return b.bewerter === ich; }); })
          .sort(function (a, b) { return b.bewertungen.length - a.bewertungen.length || new Date(a.erstellt_am) - new Date(b.erstellt_am); });
      }
      if (!daten.length) {
        liste.replaceChildren(el("div", { class: "leer" }, [
          el("p", { text: filter === "offen" ? "Gerade gibt es nichts zu bewerten. Schreib doch selbst eine Erklärung." : filter === "meine" ? "Du hast noch nichts erklärt." : "Noch keine Erklärungen im Kurs." }),
          el("a", { class: "btn btn--primary", href: "#erklaeren-neu", text: "Thema erklären" })
        ]));
        return;
      }
      liste.replaceChildren.apply(liste, daten.map(function (x) { return karte(x); }));
    }).catch(function (f) {
      liste.replaceChildren(el("div", { class: "hinweis hinweis--fehler", role: "alert" }, [el("p", { text: fehlerText(f) })]));
    });
  }

  // ---------- Ansicht: eine Erklärung ----------
  function ansichtEine(id) {
    const k = K(), el = k.el;
    k.navMarkieren("feed");
    if (!k.online || !k.nutzer() || !k.nutzer().id) return nurOnline();
    const platz = el("div", { class: "erklaer-liste" }, [el("p", { class: "laden", text: "Wird geladen." })]);
    k.seite([el("div", { class: "erklaer-seite" }, [el("a", { class: "zurueck", href: "#erklaeren", text: "Erklären" }), el("h1", { class: "visually-hidden", text: "Erklärung" }), platz])], "Erklärung");
    laden(id).then(function (l) {
      if (!l[0]) { platz.replaceChildren(el("p", { text: "Diese Erklärung gibt es nicht mehr." })); return; }
      document.title = l[0].titel + " – Mathe-Vorabi";
      platz.replaceChildren(karte(l[0], { offen: true }));
    }).catch(function (f) { platz.replaceChildren(el("div", { class: "hinweis hinweis--fehler", role: "alert" }, [el("p", { text: fehlerText(f) })])); });
  }

  // ---------- Sprachaufnahme ----------
  function aufnahmeBaustein() {
    const k = K(), el = k.el;
    let rec = null, stuecke = [], blob = null, start = 0, uhr = null, strom = null;
    const zeit = el("span", { class: "aufnahme__zeit num", text: "0:00" });
    const knopf = el("button", { class: "btn btn--klein aufnahme__knopf", type: "button", text: "Aufnahme starten" });
    const verwerfen = el("button", { class: "btn btn--quiet btn--klein", type: "button", text: "Verwerfen", hidden: "" });
    const hoeren = el("audio", { controls: "", hidden: "", class: "aufnahme__audio" });
    const meldung = el("p", { class: "feld__hilfe", "aria-live": "polite", text: "Freiwillig, höchstens " + (MAX_SEKUNDEN / 60) + " Minuten. So hören andere deine Erklärung." });
    const geht = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
    if (!geht) { knopf.disabled = true; meldung.textContent = "Dein Browser kann hier keine Aufnahme machen. Der Text reicht auch."; }

    function format(s) { return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0"); }
    function stopp() {
      if (rec && rec.state !== "inactive") rec.stop();
      clearInterval(uhr);
      if (strom) strom.getTracks().forEach(function (t) { t.stop(); });
    }
    knopf.addEventListener("click", async function () {
      if (rec && rec.state === "recording") { stopp(); return; }
      try {
        strom = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (e) {
        meldung.classList.add("ist-fehler");
        meldung.textContent = "Kein Zugriff aufs Mikrofon. Erlaube es im Browser oder lass die Aufnahme weg.";
        return;
      }
      meldung.classList.remove("ist-fehler");
      stuecke = []; blob = null;
      const typ = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"].find(function (t) { return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t); });
      rec = new MediaRecorder(strom, typ ? { mimeType: typ, audioBitsPerSecond: 64000 } : undefined);
      rec.addEventListener("dataavailable", function (e) { if (e.data && e.data.size) stuecke.push(e.data); });
      rec.addEventListener("stop", function () {
        blob = new Blob(stuecke, { type: (rec.mimeType || "audio/webm").split(";")[0] });
        hoeren.src = URL.createObjectURL(blob);
        hoeren.hidden = false;
        verwerfen.hidden = false;
        knopf.textContent = "Neu aufnehmen";
        knopf.classList.remove("ist-aktiv");
        meldung.textContent = "Aufnahme fertig. Hör sie dir an, bevor du abschickst.";
      });
      rec.start(1000);
      start = Date.now();
      knopf.textContent = "Aufnahme beenden";
      knopf.classList.add("ist-aktiv");
      hoeren.hidden = true;
      uhr = setInterval(function () {
        const s = (Date.now() - start) / 1000;
        zeit.textContent = format(s);
        if (s >= MAX_SEKUNDEN) stopp();
      }, 250);
    });
    verwerfen.addEventListener("click", function () {
      blob = null; hoeren.hidden = true; hoeren.removeAttribute("src"); verwerfen.hidden = true; zeit.textContent = "0:00";
      knopf.textContent = "Aufnahme starten";
      meldung.textContent = "Aufnahme verworfen.";
    });
    window.addEventListener("hashchange", stopp, { once: true });
    return {
      knoten: el("div", { class: "aufnahme" }, [el("div", { class: "aufnahme__zeile" }, [knopf, zeit, verwerfen]), hoeren, meldung]),
      blob: function () { return blob; },
      stopp: stopp
    };
  }

  async function aufnahmeHochladen(blob) {
    const k = K();
    const typ = blob.type || "audio/webm";
    const endung = /mp4|m4a/.test(typ) ? "mp4" : /ogg/.test(typ) ? "ogg" : "webm";
    const pfad = k.nutzer().id + "/" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8) + "." + endung;
    const r = await k.sb.storage.from(BUCKET).upload(pfad, blob, { contentType: typ, upsert: false });
    if (r.error) throw r.error;
    return pfad;
  }

  // ---------- Ansicht: neue Erklärung ----------
  async function ansichtNeu(vorgaengerId) {
    const k = K(), el = k.el;
    k.navMarkieren("feed");
    if (!k.online || !k.nutzer() || !k.nutzer().id) return nurOnline();
    let vorher = null;
    if (vorgaengerId) {
      try { vorher = (await laden(vorgaengerId))[0] || null; } catch (e) { vorher = null; }
    }
    const auswahl = el("select", { id: "erk-einheit", required: "", disabled: vorher ? "" : null }, [el("option", { value: "", text: "Thema aus dem Lernpfad wählen" })].concat(
      (window.LERNPFAD || []).map(function (a) {
        return el("optgroup", { label: a.titel }, (a.einheiten || []).map(function (e) { return el("option", { value: e.id, text: e.titel }); }));
      })));
    const titel = el("input", { id: "erk-titel", type: "text", maxlength: "80", placeholder: "Zum Beispiel: Warum die Kettenregel funktioniert", autocomplete: "off" });
    const text = el("textarea", { id: "erk-text", rows: "8", maxlength: String(MAX_TEXT), placeholder: "Erklär es so, als würdest du es einer Mitschülerin kurz vor der Klausur erklären. Gern mit einem Beispiel." });
    const zaehler = el("p", { class: "feld__hilfe erk-zaehler num", "aria-live": "polite" });
    const aufnahme = aufnahmeBaustein();
    const meldung = el("p", { class: "feld__hilfe", "aria-live": "polite" });
    const senden = el("button", { class: "btn btn--primary", type: "submit", text: vorher ? "Überarbeitung abschicken" : "Erklärung abschicken" });
    if (vorher) { auswahl.value = vorher.einheit; titel.value = vorher.titel; text.value = vorher.text; }
    else if (location.hash.indexOf("?") < 0) {
      // Vorauswahl: zuletzt gelernte Einheit
      try { const z = JSON.parse(localStorage.getItem("mathe-vorabi-lernpfad-v1") || "{}").zuletzt; if (z) auswahl.value = z; } catch (e) { /* egal */ }
    }
    function zaehlen() {
      const n = text.value.trim().length;
      zaehler.textContent = n < MIN_TEXT ? "Noch " + (MIN_TEXT - n) + " Zeichen bis zum Minimum" : n + " von " + MAX_TEXT + " Zeichen";
    }
    text.addEventListener("input", zaehlen);
    zaehlen();

    const form = el("form", { class: "erk-form", novalidate: "" }, [
      el("div", { class: "feld feld--breit" }, [el("label", { for: "erk-einheit", text: "Thema" }), auswahl]),
      el("div", { class: "feld feld--breit" }, [el("label", { for: "erk-titel", text: "Worum geht es genau?" }), titel]),
      el("div", { class: "feld feld--breit" }, [el("label", { for: "erk-text", text: "Deine Erklärung" }), text, zaehler]),
      el("div", { class: "feld feld--breit" }, [el("span", { class: "feld__label", text: "Sprachaufnahme" }), aufnahme.knoten]),
      meldung,
      el("div", { class: "aktionen" }, [senden, el("a", { class: "btn btn--quiet", href: "#erklaeren", text: "Abbrechen" })])
    ]);
    const tipps = el("aside", { class: "erk-tipps" }, [
      el("h2", { text: "So wird es gut bewertet" }),
      el("ul", null, [
        el("li", { text: "Richtig: Formeln und Begriffe stimmen." }),
        el("li", { text: "Vollständig: Das Wichtigste fehlt nicht, auch keine Sonderfälle." }),
        el("li", { text: "Verständlich: kurze Sätze, ein Beispiel hilft fast immer." })
      ])
    ]);
    const kopf = [el("a", { class: "zurueck", href: "#erklaeren", text: "Erklären" }), el("h1", { text: vorher ? "Erklärung überarbeiten" : "Thema erklären" })];
    const vorschlagBlock = vorher ? vorschlaege(vorher) : null;
    k.seite([el("div", { class: "erklaer-seite erk-neu" }, [el("div", { class: "kopf kopf--schmal" }, kopf), vorschlagBlock, el("div", { class: "erk-neu__raster" }, [form, tipps])])], vorher ? "Überarbeiten" : "Thema erklären");

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      meldung.classList.add("ist-fehler");
      if (!auswahl.value) { meldung.textContent = "Wähle ein Thema aus."; auswahl.focus(); return; }
      if (titel.value.trim().length < 3) { meldung.textContent = "Schreib kurz, worum es genau geht."; titel.focus(); return; }
      if (text.value.trim().length < MIN_TEXT) { meldung.textContent = "Die Erklärung braucht mindestens " + MIN_TEXT + " Zeichen."; text.focus(); return; }
      aufnahme.stopp();
      senden.disabled = true;
      senden.setAttribute("aria-busy", "true");
      try {
        let pfad = null;
        const b = aufnahme.blob();
        if (b) { meldung.classList.remove("ist-fehler"); meldung.textContent = "Aufnahme wird hochgeladen."; pfad = await aufnahmeHochladen(b); }
        const r = await k.sb.rpc("erklaerung_schreiben", { p_einheit: auswahl.value, p_titel: titel.value.trim(), p_text: text.value.trim(), p_audio: pfad, p_vorgaenger: vorher ? vorher.id : null });
        if (r.error) throw r.error;
        location.hash = "#erklaeren-meine";
      } catch (f) {
        senden.disabled = false;
        senden.removeAttribute("aria-busy");
        meldung.classList.add("ist-fehler");
        meldung.textContent = fehlerText(f);
      }
    });
  }

  // ---------- Router ----------
  function route(h) {
    let m;
    if (h === "erklaeren") { ansichtListe("offen"); return true; }
    if (h === "erklaeren-alle") { ansichtListe("alle"); return true; }
    if (h === "erklaeren-meine") { ansichtListe("meine"); return true; }
    if (h === "erklaeren-neu") { ansichtNeu(null); return true; }
    if ((m = h.match(/^erklaeren-neu-(\d+)$/))) { ansichtNeu(Number(m[1])); return true; }
    if ((m = h.match(/^erklaerung-(\d+)$/))) { ansichtEine(Number(m[1])); return true; }
    return false;
  }

  window.MatheErklaeren = { route: route };
})();
