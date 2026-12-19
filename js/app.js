(function () {
  "use strict";

  const SPEICHER_KEY = "mathe-vorabi-v1";
  const XP = { mc: 10, zahl: 15 };
  const XP_PRO_LEVEL = 100;
  const RUNDE_LAENGE = 5;

  const app = document.getElementById("app");
  const xpAnzeige = document.getElementById("xp-gesamt");

  // ---------- Modus: online (Supabase) oder lokal ----------
  const CFG = window.MATHE_CONFIG || {};
  const online = !!(CFG.supabaseUrl && CFG.supabaseKey && window.supabase && window.supabase.createClient);
  const sb = online ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey) : null;
  let nutzer = null;
  let ladeFehler = null;

  // ---------- Speicher ----------
  let speicherOk = true;
  function leer() { return { name: "", xp: 0, themen: {} }; }
  function laden() {
    try {
      const roh = localStorage.getItem(SPEICHER_KEY);
      return roh ? Object.assign(leer(), JSON.parse(roh)) : leer();
    } catch (e) {
      speicherOk = false;
      return leer();
    }
  }
  function sichern() {
    if (online) return;
    try { localStorage.setItem(SPEICHER_KEY, JSON.stringify(stand)); }
    catch (e) { speicherOk = false; }
  }
  let stand = online ? leer() : laden();

  function themaStand(id) {
    if (!stand.themen[id]) stand.themen[id] = { runden: 0, beste: null, richtig: 0, gesamt: 0 };
    return stand.themen[id];
  }

  // ---------- Hilfen ----------
  function el(tag, attrs, kinder) {
    const n = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (attrs[k] == null) continue;
      if (k === "class") n.className = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    }
    (kinder || []).forEach(function (c) { if (c != null) n.append(c); });
    return n;
  }

  // Text mit $...$ in Knoten umwandeln; ohne KaTeX bleibt der TeX-Text stehen.
  function mathe(text, tag) {
    const n = el(tag || "span");
    text.split(/(\$[^$]+\$)/).forEach(function (teil) {
      if (teil.startsWith("$") && teil.endsWith("$") && teil.length > 2) {
        const tex = teil.slice(1, -1);
        const s = el("span", { class: "tex" });
        if (window.katex) {
          try { window.katex.render(tex, s, { throwOnError: false }); }
          catch (e) { s.textContent = tex; }
        } else s.textContent = tex;
        n.append(s);
      } else if (teil) n.append(document.createTextNode(teil));
    });
    return n;
  }

  function zahl(n) { return n.toLocaleString("de-DE"); }
  function level(xp) { return Math.floor(xp / XP_PRO_LEVEL) + 1; }

  function mischen(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function xpAktualisieren() { xpAnzeige.textContent = zahl(stand.xp); }

  function navMarkieren(name) {
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      if (a.dataset.nav === name) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    if (window.MatheMenue) window.MatheMenue.tabMarkieren(name);
  }

  function seite(knoten, titel) {
    app.replaceChildren.apply(app, knoten.filter(Boolean));
    document.title = titel + " – Mathe-Vorabi";
    const h = app.querySelector("h1");
    if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
  }

  function speicherHinweis() {
    if (speicherOk) return null;
    return el("p", { class: "hinweis hinweis--fehler", role: "alert", text: "Dein Browser lässt kein Speichern zu (zum Beispiel im privaten Modus). Du kannst üben, aber XP gehen beim Schließen verloren." });
  }

  // ---------- Runden speichern ----------
  function rundeVerbuchen(id, richtige, gesamt, neuerXp) {
    const s = themaStand(id);
    s.runden++;
    s.richtig += richtige;
    s.gesamt += gesamt;
    s.beste = s.beste == null ? richtige : Math.max(s.beste, richtige);
    stand.xp = neuerXp;
  }

  async function speichereRunde(id, richtige, gesamt, xp) {
    if (!online) {
      rundeVerbuchen(id, richtige, gesamt, stand.xp + xp);
      sichern();
      return;
    }
    const antwort = await sb.rpc("runde_abschliessen", { p_thema: id, p_richtig: richtige, p_gesamt: gesamt, p_xp: xp });
    if (antwort.error) throw antwort.error;
    const zeile = Array.isArray(antwort.data) ? antwort.data[0] : antwort.data;
    rundeVerbuchen(id, richtige, gesamt, zeile ? zeile.xp : stand.xp + xp);
  }

  // Nach jeder gespeicherten Runde: Streak und Lerntag (js/sozial.js).
  async function speichereRundeMitStreak(id, richtige, gesamt, xp) {
    await speichereRunde(id, richtige, gesamt, xp);
    if (window.MatheSozial) window.MatheSozial.rundeGespeichert(xp);
  }

  function fehlerText(f) {
    const m = (f && f.message) || "";
    if (/Zu viele Nachrichten/.test(m)) return "Du hast gerade sehr viele Nachrichten geschickt. Warte eine Minute.";
    if (/nachrichten|lerntage|avatar_pfad|schema cache/i.test(m)) return "Die Datenbank ist noch nicht auf dem neuesten Stand. Tristan muss supabase/02-sozial.sql in Supabase ausführen.";
    if (/Payload too large|exceeded the maximum allowed size/i.test(m)) return "Das Bild ist zu groß. Nimm ein kleineres.";
    if (/Zu schnell/.test(m)) return "Zwischen zwei Runden müssen 20 Sekunden liegen. Warte kurz und speichere dann nochmal.";
    if (/Invalid login credentials/i.test(m)) return "E-Mail oder Passwort stimmt nicht.";
    if (/Kursliste|Database error saving new user/i.test(m)) return "Diese E-Mail steht nicht auf der Kursliste. Lass dich eintragen und versuch es dann nochmal.";
    if (/already registered|already been registered/i.test(m)) return "Mit dieser E-Mail gibt es schon ein Konto. Melde dich an.";
    if (/Password should be|at least/i.test(m)) return "Das Passwort braucht mindestens 6 Zeichen.";
    if (/Email not confirmed/i.test(m)) return "Die E-Mail ist noch nicht bestätigt. In den Supabase-Einstellungen muss \"Confirm email\" aus sein.";
    if (/Failed to fetch|NetworkError|network/i.test(m)) return "Keine Verbindung zum Server. Prüf dein Internet und versuch es nochmal.";
    return "Das hat nicht geklappt (" + (m || "unbekannter Fehler") + "). Versuch es nochmal.";
  }

  async function ladeOnline() {
    ladeFehler = null;
    const [p, t] = await Promise.all([
      sb.from("profile").select("*").eq("id", nutzer.id).maybeSingle(),
      sb.from("themen_stand").select("thema, runden, richtig, gesamt, beste")
    ]);
    if (p.error || t.error) { ladeFehler = p.error || t.error; return; }
    if (!p.data) { ladeFehler = { message: "Zu deinem Konto gibt es kein Profil." }; return; }
    stand = {
      name: p.data.name, xp: p.data.xp, themen: {},
      streak: p.data.streak || 0, laengsteStreak: p.data.laengste_streak || 0,
      letzterTag: p.data.letzter_lerntag || null, avatarPfad: p.data.avatar_pfad || null
    };
    (t.data || []).forEach(function (r) {
      stand.themen[r.thema] = { runden: r.runden, richtig: r.richtig, gesamt: r.gesamt, beste: r.beste };
    });
    xpAktualisieren();
  }

  // ---------- Ansicht: Anmelden ----------
  function ansichtAnmelden(modus) {
    navMarkieren("");
    const registrieren = modus === "registrieren";
    const meldung = el("p", { class: "feld__hilfe", id: "login-hilfe", "aria-live": "polite" });
    const felder = [];
    let nameInput = null;
    if (registrieren) {
      nameInput = el("input", { id: "login-name", name: "nickname", type: "text", autocomplete: "nickname", maxlength: "24", required: "" });
      felder.push(el("div", { class: "feld feld--breit" }, [el("label", { for: "login-name", text: "Name in der Rangliste" }), nameInput]));
    }
    const mail = el("input", { id: "login-mail", name: "email", type: "email", autocomplete: "email", required: "" });
    const pw = el("input", { id: "login-pw", name: "password", type: "password", minlength: "6", required: "", autocomplete: registrieren ? "new-password" : "current-password" });
    felder.push(
      el("div", { class: "feld feld--breit" }, [el("label", { for: "login-mail", text: "E-Mail" }), mail]),
      el("div", { class: "feld feld--breit" }, [el("label", { for: "login-pw", text: registrieren ? "Passwort (mindestens 6 Zeichen)" : "Passwort" }), pw])
    );
    const knopf = el("button", { class: "btn btn--primary", type: "submit", text: registrieren ? "Konto anlegen" : "Anmelden" });
    const form = el("form", { class: "login", novalidate: "", "aria-describedby": "login-hilfe" }, felder.concat([meldung, el("div", { class: "aktionen" }, [knopf])]));

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      meldung.classList.add("ist-fehler");
      if (registrieren && !nameInput.value.trim()) { meldung.textContent = "Gib einen Namen für die Rangliste ein."; nameInput.focus(); return; }
      if (!mail.value.trim() || !mail.checkValidity()) { meldung.textContent = "Gib eine gültige E-Mail-Adresse ein."; mail.focus(); return; }
      if (pw.value.length < 6) { meldung.textContent = "Das Passwort braucht mindestens 6 Zeichen."; pw.focus(); return; }
      meldung.textContent = "";
      knopf.disabled = true;
      knopf.setAttribute("aria-busy", "true");
      try {
        const email = mail.value.trim().toLowerCase();
        const antwort = registrieren
          ? await sb.auth.signUp({ email: email, password: pw.value, options: { data: { name: nameInput.value.trim() } } })
          : await sb.auth.signInWithPassword({ email: email, password: pw.value });
        if (antwort.error) throw antwort.error;
        if (!antwort.data.session) throw { message: "Email not confirmed" };
        nutzer = antwort.data.session.user;
        await ladeOnline();
        location.hash = "#start";
        route();
      } catch (f) {
        meldung.textContent = fehlerText(f);
        knopf.disabled = false;
        knopf.removeAttribute("aria-busy");
        mail.focus();
      }
    });

    seite([
      el("div", { class: "kopf kopf--schmal" }, [
        el("h1", { text: registrieren ? "Konto anlegen" : "Anmelden" }),
        registrieren ? el("p", { class: "lead", text: "Nur mit einer E-Mail von der Kursliste." }) : null
      ]),
      el("section", { class: "sheet sheet--schmal", "aria-label": registrieren ? "Konto anlegen" : "Anmelden" }, [
        form,
        el("p", { class: "login__wechsel" }, [
          registrieren ? "Schon ein Konto? " : "Noch kein Konto? ",
          el("a", { href: registrieren ? "#anmelden" : "#registrieren", text: registrieren ? "Anmelden" : "Konto anlegen" })
        ])
      ])
    ], registrieren ? "Konto anlegen" : "Anmelden");
  }

  function ansichtLadefehler() {
    navMarkieren("");
    const knopf = el("button", { class: "btn btn--primary", type: "button", text: "Nochmal laden", onclick: function () { location.reload(); } });
    seite([
      el("h1", { text: "Dein Stand konnte nicht geladen werden" }),
      el("p", { class: "hinweis hinweis--fehler", role: "alert", text: fehlerText(ladeFehler) }),
      el("div", { class: "aktionen" }, [knopf])
    ], "Fehler");
  }

  // ---------- Ansicht: Themen ----------
  function empfohlenesThema() {
    // Das Thema mit der niedrigsten Trefferquote, ungespielte zuerst.
    let best = null, wert = Infinity;
    window.THEMEN.forEach(function (t) {
      const s = stand.themen[t.id];
      const q = !s || s.gesamt === 0 ? -1 : s.richtig / s.gesamt;
      if (q < wert) { wert = q; best = t.id; }
    });
    return best;
  }

  function namensFormular() {
    const input = el("input", { id: "name", name: "nickname", type: "text", autocomplete: "nickname", maxlength: "24", required: "" });
    const fehler = el("p", { class: "feld__hilfe", id: "name-hilfe", "aria-live": "polite" });
    input.setAttribute("aria-describedby", "name-hilfe");
    const form = el("form", {
      class: "name-form", novalidate: "", onsubmit: function (e) {
        e.preventDefault();
        const v = input.value.trim();
        if (!v) { fehler.textContent = "Gib einen Namen ein, damit wir dich später in der Rangliste finden."; input.setAttribute("aria-invalid", "true"); input.focus(); return; }
        stand.name = v; sichern(); route();
      }
    }, [
      el("label", { for: "name", text: "Wie sollen dich die anderen in der Rangliste sehen?" }),
      el("div", { class: "feld__zeile" }, [input, el("button", { class: "btn btn--quiet", type: "submit", text: "Speichern" })]),
      fehler
    ]);
    return form;
  }

  function ansichtThemen() {
    navMarkieren("themen");
    const lv = level(stand.xp);
    const imLevel = stand.xp % XP_PRO_LEVEL;
    const empf = empfohlenesThema();

    const kopf = el("div", { class: "kopf" }, [
      el("div", null, [
        el("h1", { text: stand.name ? "Hallo " + stand.name + ", was übst du heute?" : "Was übst du heute?" }),
        el("p", { class: "lead", text: "5 Aufgaben pro Runde. 10 XP fürs Ankreuzen, 15 XP fürs Rechnen." })
      ]),
      el("dl", { class: "stand" }, [
        el("div", null, [el("dt", { text: "Level" }), el("dd", { class: "num", text: String(lv) })]),
        el("div", null, [el("dt", { text: "Bis Level " + (lv + 1) }), el("dd", { class: "num", text: (XP_PRO_LEVEL - imLevel) + " XP" })]),
        el("div", { class: "stand__balken" }, [
          el("progress", { max: String(XP_PRO_LEVEL), value: String(imLevel), "aria-label": "Fortschritt im aktuellen Level" })
        ])
      ])
    ]);

    const zeilen = window.THEMEN.map(function (t) {
      const s = stand.themen[t.id];
      const quote = s && s.gesamt ? Math.round((s.richtig / s.gesamt) * 100) + " %" : "–";
      const beste = s && s.beste != null ? s.beste + " / " + RUNDE_LAENGE : "–";
      const istEmpf = t.id === empf;
      return el("tr", { class: istEmpf ? "ist-empfohlen" : "" }, [
        el("th", { scope: "row" }, [
          el("a", { class: "zeile-link", href: "#runde-" + t.id, text: t.titel }),
          el("span", { class: "zeile-kurz", text: istEmpf ? "Empfohlen: " + t.kurz : t.kurz })
        ]),
        el("td", { class: "formel", "data-label": "Leitformel" }, [mathe("$" + t.formel + "$")]),
        el("td", { class: "num nebensache", "data-label": "Aufgaben", text: String(t.aufgaben.length) }),
        el("td", { class: "num", "data-label": "Runden", text: s ? String(s.runden) : "0" }),
        el("td", { class: "num", "data-label": "Beste Runde", text: beste }),
        el("td", { class: "num", "data-label": "Trefferquote", text: quote })
      ]);
    });

    const tabelle = el("section", { class: "sheet", "aria-labelledby": "themen-titel" }, [
      el("div", { class: "sheet__kopf" }, [
        el("h2", { id: "themen-titel", text: "Themen fürs Vorabi" }),
        el("p", { class: "sheet__meta", text: online ? "Dein Stand" : "Stand dieses Geräts" })
      ]),
      el("table", { class: "tabelle" }, [
        el("thead", null, [el("tr", null, [
          el("th", { scope: "col", text: "Thema" }),
          el("th", { scope: "col", text: "Leitformel" }),
          el("th", { scope: "col", class: "num", text: "Aufgaben" }),
          el("th", { scope: "col", class: "num", text: "Runden" }),
          el("th", { scope: "col", class: "num", text: "Beste Runde" }),
          el("th", { scope: "col", class: "num", text: "Trefferquote" })
        ])]),
        el("tbody", null, zeilen)
      ]),
      null
    ]);

    const teile = [speicherHinweis(), window.MatheSozial ? window.MatheSozial.streakHinweis() : null, kopf];
    if (!online && !stand.name) teile.push(namensFormular());
    teile.push(tabelle);
    seite(teile.filter(Boolean), "Themen");
  }

  // ---------- Ansicht: Runde ----------
  function ansichtRunde(id) {
    navMarkieren("");
    const thema = window.THEMEN.find(function (t) { return t.id === id; });
    if (!thema) return ansichtFehler("Dieses Thema gibt es nicht.");

    const aufgaben = mischen(thema.aufgaben).slice(0, RUNDE_LAENGE);
    const ergebnisse = [];
    let index = 0;

    const kopf = el("div", { class: "runde__kopf" }, [
      el("a", { class: "zurueck", href: "#themen", text: "Themen" }),
      el("h1", { text: thema.titel })
    ]);
    const blatt = el("section", { class: "sheet runde", "aria-live": "polite" });
    seite([kopf, blatt], thema.titel);

    function zeigeAufgabe() {
      const a = aufgaben[index];
      const form = el("form", { class: "aufgabe", novalidate: "" });
      const fortschritt = el("p", { class: "sheet__meta" }, [
        "Aufgabe ", el("span", { class: "num", text: String(index + 1) }), " von ", el("span", { class: "num", text: String(aufgaben.length) }),
        ", ", el("span", { class: "num", text: String(XP[a.typ]) }), " XP möglich"
      ]);
      const frageId = "frage-" + index;
      const frage = mathe(a.frage, "p");
      frage.className = "aufgabe__frage";
      frage.id = frageId;

      let eingabe, leseAntwort;
      const hilfe = el("p", { class: "feld__hilfe", id: "hilfe-" + index, "aria-live": "polite" });

      if (a.typ === "mc") {
        const reihenfolge = mischen(a.optionen.map(function (_, i) { return i; }));
        eingabe = el("fieldset", { class: "optionen", "aria-describedby": "hilfe-" + index }, [
          el("legend", { class: "visually-hidden", text: "Antwort wählen" })
        ].concat(reihenfolge.map(function (i, pos) {
          const rid = "opt-" + index + "-" + pos;
          return el("label", { class: "option", for: rid }, [
            el("input", { type: "radio", name: "antwort", id: rid, value: String(i) }),
            mathe(a.optionen[i])
          ]);
        })));
        leseAntwort = function () {
          const r = form.querySelector("input[name=antwort]:checked");
          return r ? Number(r.value) : null;
        };
      } else {
        const inp = el("input", { type: "text", inputmode: "decimal", name: "antwort", id: "zahl-" + index, autocomplete: "off", "aria-describedby": "hilfe-" + index });
        const vz = el("button", { class: "btn btn--klein vorzeichen", type: "button", "aria-label": "Vorzeichen wechseln", text: "±", onclick: function () {
          if (inp.disabled) return;
          const w = inp.value.trim();
          inp.value = /^[-−–]/.test(w) ? w.replace(/^[-−–]\s*/, "") : "-" + w;
          inp.focus();
        } });
        eingabe = el("div", { class: "feld" }, [
          el("label", { for: "zahl-" + index, text: "Dein Ergebnis" }),
          el("div", { class: "feld__zeile" }, [vz, inp])
        ]);
        leseAntwort = function () {
          const v = inp.value.trim().replace(/\s/g, "").replace(/[−–]/g, "-").replace(",", ".");
          if (v === "" || isNaN(Number(v))) return null;
          return Number(v);
        };
      }

      const pruefen = el("button", { class: "btn btn--primary", type: "submit", text: "Prüfen" });
      const aktionen = el("div", { class: "aktionen" }, [pruefen]);
      form.append(eingabe, hilfe, aktionen);

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        const antwort = leseAntwort();
        if (antwort === null) {
          hilfe.textContent = a.typ === "mc" ? "Wähle zuerst eine Antwort." : "Gib eine Zahl ein, zum Beispiel 1,61.";
          hilfe.classList.add("ist-fehler");
          const erstes = form.querySelector("input");
          if (erstes) erstes.focus();
          return;
        }
        const richtig = a.typ === "mc" ? antwort === a.richtig : Math.abs(antwort - a.loesung) <= a.toleranz + 1e-9;
        const xp = richtig ? XP[a.typ] : 0;
        ergebnisse.push({ aufgabe: a, richtig: richtig, xp: xp });

        form.querySelectorAll("input, .vorzeichen").forEach(function (i) { i.disabled = true; });
        if (a.typ === "mc") {
          form.querySelectorAll(".option").forEach(function (l) {
            const v = Number(l.querySelector("input").value);
            if (v === a.richtig) l.classList.add("ist-richtig");
            else if (v === antwort) l.classList.add("ist-falsch");
          });
        }
        hilfe.textContent = "";
        hilfe.classList.remove("ist-fehler");

        const urteil = el("p", { class: "urteil " + (richtig ? "urteil--richtig" : "urteil--falsch"), role: "status" },
          [richtig ? "Richtig, +" + xp + " XP." : "Leider nicht."]);
        const weg = el("div", { class: "weg" }, [el("h3", { text: "Lösungsweg" }), mathe(a.weg, "p")]);
        const letzte = index === aufgaben.length - 1;
        const weiter = el("button", { class: "btn btn--primary", type: "button", text: letzte ? "Runde auswerten" : "Nächste Aufgabe", onclick: function () {
          index++;
          if (index < aufgaben.length) zeigeAufgabe(); else zeigeAuswertung();
        } });
        aktionen.replaceChildren(weiter);
        if (window.MatheSozial) {
          const teilen = window.MatheSozial.teilenKnopf(a, thema);
          if (teilen) aktionen.append(teilen);
        }
        form.insertBefore(urteil, aktionen);
        form.insertBefore(weg, aktionen);
        weiter.focus();
      });

      blatt.replaceChildren(fortschritt, frage, form);
      const erstes = form.querySelector("input");
      if (erstes) erstes.focus({ preventScroll: true });
    }

    function zeigeAuswertung() {
      const richtige = ergebnisse.filter(function (r) { return r.richtig; }).length;
      const xpRunde = ergebnisse.reduce(function (s, r) { return s + r.xp; }, 0);
      const vorher = level(stand.xp);
      blatt.replaceChildren(el("p", { class: "laden", role: "status", text: "Speichert …" }));
      speichereRundeMitStreak(thema.id, richtige, ergebnisse.length, xpRunde).then(function () {
        xpAktualisieren();
        zeigeErgebnis(richtige, xpRunde, vorher, level(stand.xp));
      }).catch(function (fehler) {
        const knopf = el("button", { class: "btn btn--primary", type: "button", text: "Nochmal speichern", onclick: zeigeAuswertung });
        blatt.replaceChildren(
          el("h2", { text: "Nicht gespeichert" }),
          el("p", { class: "hinweis hinweis--fehler", role: "alert", text: fehlerText(fehler) }),
          el("div", { class: "aktionen" }, [knopf])
        );
        knopf.focus();
      });
    }

    function zeigeErgebnis(richtige, xpRunde, vorher, nachher) {

      const zeilen = ergebnisse.map(function (r, i) {
        const frage = mathe(r.aufgabe.frage);
        return el("tr", null, [
          el("td", { class: "num", "data-label": "Nr." , text: String(i + 1) }),
          el("th", { scope: "row" }, [frage]),
          el("td", { "data-label": "Ergebnis", class: r.richtig ? "text-richtig" : "text-falsch", text: r.richtig ? "richtig" : "falsch" }),
          el("td", { class: "num", "data-label": "XP", text: "+" + r.xp })
        ]);
      });

      blatt.replaceChildren.apply(blatt, [
        el("div", { class: "sheet__kopf" }, [
          el("h2", { text: "Auswertung" }),
          el("p", { class: "sheet__meta" }, [el("span", { class: "num", text: richtige + " / " + ergebnisse.length }), " richtig"])
        ]),
        el("p", { class: "auswertung__xp" }, [el("span", { class: "num gross", text: "+" + xpRunde }), " XP"]),
        nachher > vorher ? el("p", { class: "urteil urteil--richtig", text: "Neues Level: " + nachher + "." }) : null,
        el("table", { class: "tabelle tabelle--runde" }, [
          el("thead", null, [el("tr", null, [
            el("th", { scope: "col", class: "num", text: "Nr." }),
            el("th", { scope: "col", text: "Aufgabe" }),
            el("th", { scope: "col", text: "Ergebnis" }),
            el("th", { scope: "col", class: "num", text: "XP" })
          ])]),
          el("tbody", null, zeilen)
        ]),
        el("div", { class: "aktionen" }, [
          el("button", { class: "btn btn--primary", type: "button", text: "Noch eine Runde", onclick: function () { ansichtRunde(thema.id); } }),
          el("a", { class: "btn btn--quiet", href: "#themen", text: "Zu den Themen" })
        ])
      ].filter(Boolean));
      blatt.querySelector("h2").setAttribute("tabindex", "-1");
      blatt.querySelector("h2").focus();
    }

    zeigeAufgabe();
  }

  // ---------- Ansicht: Rangliste ----------
  function ranglistenTabelle(zeilen) {
    let platz = 0, vorher = null;
    return el("table", { class: "tabelle tabelle--rang" }, [
      el("thead", null, [el("tr", null, [
        el("th", { scope: "col", class: "num", text: "Platz" }),
        el("th", { scope: "col", text: "Name" }),
        el("th", { scope: "col", class: "num", text: "Streak" }),
        el("th", { scope: "col", class: "num", text: "Level" }),
        el("th", { scope: "col", class: "num", text: "XP" })
      ])]),
      el("tbody", null, zeilen.map(function (z, i) {
        if (z.xp !== vorher) { platz = i + 1; vorher = z.xp; }
        return el("tr", { class: z.ich ? "ist-ich" : "" }, [
          el("td", { class: "num", "data-label": "Platz", text: String(platz) }),
          el("th", { scope: "row" }, [personName(z)]),
          el("td", { class: "num", "data-label": "Streak", text: String(z.streak || 0) }),
          el("td", { class: "num", "data-label": "Level", text: String(level(z.xp)) }),
          el("td", { class: "num", "data-label": "XP", text: zahl(z.xp) })
        ]);
      }))
    ]);
  }

  // Name mit Profilbild; andere führen auf ihr Profil (js/sozial.js).
  function personName(z) {
    const text = z.ich ? z.name + " (du)" : z.name;
    const S = window.MatheSozial;
    if (!S) return text;
    const Sh = window.MatheShop;
    const bildchen = S.avatar({ name: z.name, avatarPfad: z.avatarPfad, avatarDaten: z.avatarDaten }, 32);
    const deko = z.ich && Sh && Sh.konto() ? { ausgeruestet: Sh.konto().ausgeruestet } : z;
    const inhalt = Sh ? [Sh.rahmen(deko, bildchen), Sh.nameKnoten(deko, text)] : [bildchen, el("span", { text: text })];
    return z.id && !z.ich
      ? el("a", { class: "person-zeile", href: "#person-" + z.id }, inhalt)
      : el("span", { class: "person-zeile" }, inhalt);
  }

  function leererZustand(text) {
    return el("div", { class: "leer" }, [
      el("p", { text: text }),
      el("a", { class: "btn btn--primary", href: "#themen", text: "Thema wählen" })
    ]);
  }

  function ansichtRangliste() {
    navMarkieren("rangliste");
    const blatt = el("section", { class: "sheet", "aria-label": "Rangliste", "aria-live": "polite" });
    seite([
      el("div", { class: "kopf kopf--schmal" }, [
        el("h1", { text: "Rangliste" }),
        el("p", { class: "lead", text: online
          ? "Sortiert nach XP."
          : "Nur dieses Gerät." })
      ]),
      window.MatheDuell ? window.MatheDuell.ranglistenTabs("xp") : null,
      blatt
    ], "Rangliste");

    if (!online) {
      blatt.append(stand.xp > 0
        ? ranglistenTabelle([{ name: stand.name || "Du", xp: stand.xp, ich: true, avatarDaten: stand.avatarDaten,
            streak: window.MatheSozial ? window.MatheSozial.streakStand().tage : 0 }])
        : leererZustand("Noch keine XP."));
      return;
    }

    blatt.append(el("div", { class: "skelett", "aria-hidden": "true" }, [1, 2, 3, 4].map(function () { return el("span"); })),
      el("p", { class: "visually-hidden", role: "status", text: "Rangliste wird geladen." }));

    function laden() {
      sb.from("profile").select("*").order("xp", { ascending: false }).order("name").then(function (antwort) {
        if (location.hash !== "#rangliste") return;
        if (antwort.error) {
          const knopf = el("button", { class: "btn btn--primary", type: "button", text: "Nochmal laden", onclick: function () { blatt.replaceChildren(); ansichtRangliste(); } });
          blatt.replaceChildren(el("p", { class: "hinweis hinweis--fehler", role: "alert", text: fehlerText(antwort.error) }), el("div", { class: "aktionen" }, [knopf]));
          return;
        }
        const S = window.MatheSozial;
        const zeilen = (antwort.data || []).map(function (r) {
          return { id: r.id, name: r.name, xp: r.xp, ich: r.id === nutzer.id, avatarPfad: r.avatar_pfad,
            ausgeruestet: r.ausgeruestet, streak: S ? S.effektiveStreak(r.streak, r.letzter_lerntag, r.streak_schutz) : 0 };
        });
        const alleNull = zeilen.every(function (z) { return z.xp === 0; });
        blatt.replaceChildren(alleNull
          ? leererZustand("Noch hat niemand XP.")
          : ranglistenTabelle(zeilen));
      });
    }
    laden();
  }

  function ansichtFehler(text) {
    navMarkieren("");
    seite([
      el("h1", { text: "Seite nicht gefunden" }),
      el("p", { class: "lead", text: text }),
      el("p", null, [el("a", { href: "#themen", text: "Zurück zu den Themen" })])
    ], "Nicht gefunden");
  }

  // ---------- Schnittstelle für den Lernpfad (js/lernpfad.js) ----------
  window.MatheApp = {
    el: el, mathe: mathe, seite: seite, navMarkieren: navMarkieren, fehlerText: fehlerText, zahl: zahl, mischen: mischen,
    XP: XP, XP_PRO_LEVEL: XP_PRO_LEVEL, level: level,
    online: online, sb: sb,
    nutzer: function () { return nutzer; },
    stand: function () { return stand; },
    speicherOk: function () { return speicherOk; },
    // Nach einer Lektion: XP lokal verbuchen (lokaler Modus) oder den Wert vom Server übernehmen.
    xpVerbuchen: function (thema, richtige, gesamt, xp, serverXp) {
      if (gesamt > 0) rundeVerbuchen(thema, richtige, gesamt, serverXp != null ? serverXp : stand.xp + xp);
      else stand.xp = serverXp != null ? serverXp : stand.xp + xp;
      sichern();
      xpAktualisieren();
    }
  };

  // ---------- Router ----------
  function route() {
    const h = location.hash.replace(/^#/, "");
    abmeldenKnopf.hidden = !(online && nutzer);
    if (!window.THEMEN) return ansichtFehler("Die Aufgaben konnten nicht geladen werden. Lade die Seite neu.");
    if (online && !nutzer) return ansichtAnmelden(h === "registrieren" ? "registrieren" : "anmelden");
    if (online && ladeFehler) return ansichtLadefehler();
    document.body.classList.remove("im-fokus");
    if (window.MatheSozial) {
      window.MatheSozial.angemeldet();
      if (window.MatheSozial.route(h)) return;
    }
    if (window.MatheDuell) {
      window.MatheDuell.angemeldet();
      if (window.MatheDuell.route(h)) return;
    }
    if (window.MatheShop) {
      window.MatheShop.angemeldet();
      if (window.MatheShop.route(h)) return;
    }
    if (window.MatheErfolge) {
      window.MatheErfolge.angemeldet();
      if (window.MatheErfolge.route(h)) return;
    }
    if (window.MatheVideos && window.MatheVideos.route(h)) return;
    if (window.MatheMenue && window.MatheMenue.route(h)) return;
    if (window.MatheFeed && window.MatheFeed.route(h)) return;
    if (window.MatheRechner && window.MatheRechner.route(h)) return;
    if (window.Lernpfad && window.Lernpfad.route(h)) return;
    if (h === "" || h === "themen" || h === "anmelden" || h === "registrieren") return ansichtThemen();
    if (h === "rangliste") return ansichtRangliste();
    const m = h.match(/^runde-([a-z]+)$/);
    if (m) return ansichtRunde(m[1]);
    ansichtFehler("Diese Adresse kennt die App nicht.");
  }

  const abmeldenKnopf = document.getElementById("abmelden");
  abmeldenKnopf.addEventListener("click", async function () {
    abmeldenKnopf.disabled = true;
    await sb.auth.signOut();
    abmeldenKnopf.disabled = false;
    if (window.MatheSozial) window.MatheSozial.abgemeldet();
    if (window.MatheDuell) window.MatheDuell.abgemeldet();
    if (window.MatheMenue) window.MatheMenue.abgemeldet();
    if (window.MatheStatistik) window.MatheStatistik.abgemeldet();
    if (window.MatheFeed) window.MatheFeed.abgemeldet();
    if (window.MatheShop) window.MatheShop.abgemeldet();
    if (window.MatheErfolge) window.MatheErfolge.abgemeldet();
    nutzer = null;
    stand = leer();
    xpAktualisieren();
    location.hash = "#anmelden";
    route();
  });


  // Schnittstelle für js/sozial.js (DMs, Profilbilder, Streaks).
  window.MatheKern = {
    online: online, sb: sb, el: el, mathe: mathe, seite: seite, zahl: zahl, level: level,
    navMarkieren: navMarkieren, fehlerText: fehlerText, sichern: sichern, route: route,
    nutzer: function () { return nutzer; },
    stand: function () { return stand; }
  };

  async function start() {
    xpAktualisieren();
    window.addEventListener("hashchange", route);
    if (online) {
      app.replaceChildren(el("p", { class: "laden", role: "status", text: "Dein Stand wird geladen." }));
      try {
        const sitzung = await sb.auth.getSession();
        nutzer = sitzung.data.session ? sitzung.data.session.user : null;
        if (nutzer) await ladeOnline();
      } catch (f) {
        ladeFehler = f;
        nutzer = nutzer || { id: null, fehler: true };
      }
    }
    route();
  }

  start();
})();
