(function () {
  "use strict";

  const SPEICHER_KEY = "mathe-vorabi-v1";
  const XP = { mc: 10, zahl: 15 };
  const XP_PRO_LEVEL = 100;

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

  // ---------- XP verbuchen ----------
  function rundeVerbuchen(id, richtige, gesamt, neuerXp) {
    const s = themaStand(id);
    s.runden++;
    s.richtig += richtige;
    s.gesamt += gesamt;
    s.beste = s.beste == null ? richtige : Math.max(s.beste, richtige);
    stand.xp = neuerXp;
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
      el("a", { class: "btn btn--primary", href: "#lernen", text: "Zum Lernpfad" })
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
      el("p", null, [el("a", { href: "#start", text: "Zurück zum Start" })])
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
    if (window.MatheNeuigkeiten) window.MatheNeuigkeiten.pruefen();
    if (window.MatheShorts && window.MatheShorts.route(h)) return;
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
    if (window.MatheProfil && window.MatheProfil.route(h)) return;
    if (window.MatheFitness && window.MatheFitness.route(h)) return;
    if (window.MatheFehlerkiste && window.MatheFehlerkiste.route(h)) return;
    if (window.MatheTruhen && window.MatheTruhen.route(h)) return;
    if (window.MatheVideos && window.MatheVideos.route(h)) return;
    if (window.MatheMenue && window.MatheMenue.route(h)) return;
    if (window.MatheFeed && window.MatheFeed.route(h)) return;
    if (window.MatheErklaeren && window.MatheErklaeren.route(h)) return;
    if (window.MatheProbeabi) {
      if (window.MatheProbeabi.route(h)) return;
      if (/^rechner/.test(h) && window.MatheProbeabi.rechnerGesperrt()) return window.MatheProbeabi.ansichtGesperrt();
    }
    if (window.MatheRechner && window.MatheRechner.route(h)) return;
    if (window.MatheSpeedrun && window.MatheSpeedrun.route(h)) return;
    if (window.Lernpfad && window.Lernpfad.route(h)) return;
    if (h === "rangliste") return ansichtRangliste();
    // Alte Themen-Runden gibt es nicht mehr.
    if (h === "themen" || /^runde-[a-z]+$/.test(h)) { location.replace("#start"); return; }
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
    if (window.MatheShorts) window.MatheShorts.abgemeldet();
    if (window.MatheShop) window.MatheShop.abgemeldet();
    if (window.MatheErfolge) window.MatheErfolge.abgemeldet();
    if (window.MatheFitness) window.MatheFitness.abgemeldet();
    if (window.MatheFehlerkiste) window.MatheFehlerkiste.abgemeldet();
    if (window.MatheSpeedrun) window.MatheSpeedrun.abgemeldet();
    if (window.MatheProbeabi) window.MatheProbeabi.abgemeldet();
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
