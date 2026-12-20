// Streaks, Profilbilder und Nachrichten (DMs mit geteilten Aufgaben).
// Braucht window.MatheKern aus js/app.js. Wird vor app.js geladen und
// greift erst beim ersten Aufruf auf den Kern zu.
(function () {
  "use strict";

  const K = function () { return window.MatheKern; };
  const BUCKET = "profilbilder";
  const AVATAR_PX = 256;

  // ---------- Datum in deutscher Zeit ----------
  const tagFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" });
  function heute() { return tagFormat.format(new Date()); }
  function tagPlus(tag, n) {
    const d = new Date(tag + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }

  // ---------- Streak ----------
  // Eine Serie zählt, solange am heutigen oder gestrigen Tag gelernt wurde.
  // Mit Streak-Schutz (supabase/08-gedankenstriche.sql) überbrückt jeder Schutz einen verpassten Tag.
  function effektiveStreak(streak, letzterTag, schutz) {
    if (!streak || !letzterTag) return 0;
    return letzterTag >= tagPlus(heute(), -1 - Math.max(0, Math.min(2, schutz || 0))) ? streak : 0;
  }

  function streakStand() {
    const s = K() ? K().stand() : {};
    return { tage: effektiveStreak(s.streak, s.letzterTag, s.streakSchutz), heuteErledigt: s.letzterTag === heute(), laengste: s.laengsteStreak || 0 };
  }

  function statusMelden() {
    streakChip();
    document.dispatchEvent(new CustomEvent("mv:status"));
  }

  // Lokal den Tag zählen (gleiche Regel wie der Trigger in 02-sozial.sql).
  function tagZaehlen(xp) {
    const s = K().stand();
    const h = heute();
    if (s.letzterTag !== h) {
      s.streak = s.letzterTag === tagPlus(h, -1) ? (s.streak || 0) + 1 : 1;
      s.letzterTag = h;
    }
    s.laengsteStreak = Math.max(s.laengsteStreak || 0, s.streak);
    if (!K().online) {
      s.lerntage = s.lerntage || {};
      const t = s.lerntage[h] || { xp: 0, runden: 0 };
      t.xp += xp || 0;
      t.runden += 1;
      s.lerntage[h] = t;
      // Nur die letzten 60 Tage aufheben.
      Object.keys(s.lerntage).forEach(function (k) { if (k < tagPlus(h, -60)) delete s.lerntage[k]; });
      K().sichern();
    }
  }

  async function streakVomServer() {
    const k = K();
    if (!k.online || !k.nutzer()) return;
    const a = await k.sb.from("profile").select("*").eq("id", k.nutzer().id).maybeSingle();
    if (a.error || !a.data) return;
    const s = k.stand();
    s.streak = a.data.streak || 0;
    s.laengsteStreak = a.data.laengste_streak || 0;
    s.letzterTag = a.data.letzter_lerntag || null;
  }

  function rundeGespeichert(xp) {
    tagZaehlen(xp);
    statusMelden();
    // Online zählt der Trigger in der Datenbank; dessen Stand gewinnt.
    streakVomServer().then(statusMelden);
  }

  // Lektionen aus dem Lernpfad (js/lernpfad.js) melden sich hier.
  // Sie speichern über speichereRunde, das den Tag schon zählt; das hier
  // stellt nur sicher, dass der Tag auch ohne Speichern zählt (lokal).
  document.addEventListener("mv:lektion-fertig", function () {
    if (!K()) return;
    if (streakStand().heuteErledigt) return statusMelden();
    tagZaehlen(0);
    statusMelden();
  });

  window.MV_STREAK = { stand: function () { const s = streakStand(); return { tage: s.tage, heuteErledigt: s.heuteErledigt }; } };

  function flamme() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "flamme");
    const p = document.createElementNS(ns, "path");
    p.setAttribute("d", "M8 1c.6 2.4 4.5 4.3 4.5 8.4A4.5 4.5 0 0 1 3.5 9.4c0-1.9 1-3.2 2-4 .1 1.3.7 2.3 1.6 2.6C7 5.6 7.1 3.2 8 1z");
    svg.append(p);
    return svg;
  }

  function streakChip() {
    const ziel = document.getElementById("kopf-streak");
    if (!ziel || !K()) return;
    const s = streakStand();
    ziel.replaceChildren(flamme(), K().el("span", { class: "num", text: String(s.tage) }), K().el("span", { class: "visually-hidden", text: s.tage === 1 ? " Tag Streak" : " Tage Streak" }));
    ziel.classList.toggle("ist-offen", !s.heuteErledigt);
    ziel.title = s.heuteErledigt
      ? "Streak: " + s.tage + (s.tage === 1 ? " Tag. Heute erledigt." : " Tage. Heute erledigt.")
      : (s.tage ? "Streak: " + s.tage + " Tage. Spiel heute eine Runde, sonst verfällt er." : "Noch kein Streak. Spiel eine Runde.");
  }

  function streakHinweis() {
    const s = streakStand();
    if (!s.tage || s.heuteErledigt) return null;
    return K().el("p", { class: "hinweis streak-hinweis", role: "status" }, [
      flamme(),
      K().el("span", { text: "Dein Streak steht bei " + s.tage + (s.tage === 1 ? " Tag" : " Tagen") + ". Spiel heute noch eine Runde, sonst fängt er morgen wieder bei null an." })
    ]);
  }

  // ---------- Personen und Profilbilder ----------
  let personen = new Map();
  let personenGeladen = null;

  function avatarUrl(pfad) {
    const k = K();
    if (!pfad || !k.online) return null;
    return k.sb.storage.from(BUCKET).getPublicUrl(pfad).data.publicUrl;
  }

  function farbe(name) {
    let h = 0;
    for (const c of name || "?") h = (h * 31 + c.charCodeAt(0)) % 360;
    return h;
  }

  // p: { name, avatarPfad?, avatarDaten? }
  function avatar(p, groesse) {
    const el = K().el;
    const px = String(groesse || 40);
    const huelle = el("span", { class: "avatar", style: "--avatar:" + px + "px" });
    const quelle = p.avatarDaten || avatarUrl(p.avatarPfad);
    const name = (p.name || "?").trim();
    const initiale = el("span", { class: "avatar__initiale", "aria-hidden": "true", text: (name[0] || "?").toUpperCase(), style: "--hue:" + farbe(name) });
    huelle.append(initiale);
    if (quelle) {
      const img = el("img", { src: quelle, alt: "", width: px, height: px, loading: "lazy", decoding: "async" });
      img.addEventListener("error", function () { img.remove(); });
      huelle.append(img);
    }
    return huelle;
  }

  // Bild für anonyme Fragen: Fragezeichen statt Initiale.
  function anonymBild(groesse) {
    const el = K().el;
    return el("span", { class: "avatar avatar--anonym", style: "--avatar:" + (groesse || 40) + "px" }, [
      el("span", { class: "avatar__initiale", "aria-hidden": "true", text: "?" })
    ]);
  }

  // ---------- Anonyme Fragen (supabase/11-erklaeren-dm.sql) ----------
  let anonymFaeden = null;
  let anonymGeladen = null;
  function anonymLaden(neu) {
    const k = K();
    if (!k.online || !k.nutzer() || !k.nutzer().id) return Promise.resolve([]);
    if (anonymGeladen && !neu) return anonymGeladen;
    anonymGeladen = k.sb.rpc("anonym_laden").then(function (a) {
      anonymFaeden = a.error ? [] : (a.data || []);
      return anonymFaeden;
    }, function () { anonymFaeden = []; return anonymFaeden; });
    return anonymGeladen;
  }

  function personAusZeile(r) {
    return { id: r.id, name: r.name, xp: r.xp, avatarPfad: r.avatar_pfad, ausgeruestet: r.ausgeruestet, streak: effektiveStreak(r.streak, r.letzter_lerntag, r.streak_schutz), laengste: r.laengste_streak || 0, dmModus: r.dm_modus || "alle", dmAnonym: r.dm_anonym !== false };
  }

  function personenLaden(neu) {
    if (personenGeladen && !neu) return personenGeladen;
    personenGeladen = K().sb.from("profile").select("*").order("name").then(function (a) {
      if (a.error) { personenGeladen = null; throw a.error; }
      personen = new Map(a.data.map(function (r) { return [r.id, personAusZeile(r)]; }));
      return personen;
    });
    return personenGeladen;
  }

  // Profilbild oben rechts: öffnet ein kleines Menü (Profil, Einstellungen, Abmelden).
  function kopfProfil() {
    const ziel = document.getElementById("kopf-profil");
    const k = K();
    if (!ziel || !k) return;
    const s = k.stand();
    if (k.online && !k.nutzer()) { ziel.replaceChildren(); return; }
    const el = k.el;
    const knopf = el("button", { class: "kopf-profil__knopf", type: "button", "aria-label": "Menü: Profil, Einstellungen, Abmelden", "aria-expanded": "false", "aria-haspopup": "menu", "aria-controls": "kopf-menue" }, [
      avatar({ name: s.name || "Du", avatarPfad: s.avatarPfad, avatarDaten: s.avatarDaten }, 36)
    ]);
    function eintrag(text, href, onclick) {
      return el("li", { role: "none" }, [el(href ? "a" : "button", { class: "kopf-menue__eintrag", role: "menuitem", href: href || null, type: href ? null : "button", text: text, onclick: function () { zu(); if (onclick) onclick(); } })]);
    }
    const abmelden = document.getElementById("abmelden");
    const menue = el("ul", { class: "kopf-menue", id: "kopf-menue", role: "menu", hidden: "" }, [
      eintrag("Profil", "#profil"),
      eintrag("Einstellungen", "#einstellungen"),
      k.online && k.nutzer() && abmelden ? eintrag("Abmelden", null, function () { abmelden.click(); }) : null
    ]);
    function auf() {
      menue.hidden = false;
      knopf.setAttribute("aria-expanded", "true");
      const erster = menue.querySelector(".kopf-menue__eintrag");
      if (erster) erster.focus();
      document.addEventListener("pointerdown", aussen, true);
      document.addEventListener("keydown", taste, true);
    }
    function zu(fokus) {
      menue.hidden = true;
      knopf.setAttribute("aria-expanded", "false");
      document.removeEventListener("pointerdown", aussen, true);
      document.removeEventListener("keydown", taste, true);
      if (fokus) knopf.focus();
    }
    function aussen(e) { if (!ziel.contains(e.target)) zu(); }
    function taste(e) {
      if (e.key === "Escape") { e.preventDefault(); zu(true); return; }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const alle = Array.from(menue.querySelectorAll(".kopf-menue__eintrag"));
      const i = alle.indexOf(document.activeElement);
      e.preventDefault();
      alle[(i + (e.key === "ArrowDown" ? 1 : alle.length - 1)) % alle.length].focus();
    }
    knopf.addEventListener("click", function () { if (menue.hidden) auf(); else zu(); });
    window.addEventListener("hashchange", function () { zu(); }, { once: true });
    ziel.replaceChildren(knopf, menue);
  }

  // Bild auf 256 x 256 zuschneiden (Mitte) und als JPEG neu kodieren.
  // Das entfernt auch Metadaten wie den Aufnahmeort.
  async function bildVorbereiten(datei, px) {
    if (!/^image\//.test(datei.type)) throw { message: "Bitte wähle eine Bilddatei." };
    if (datei.size > 20 * 1024 * 1024) throw { message: "Payload too large" };
    let quelle;
    if (window.createImageBitmap) {
      quelle = await createImageBitmap(datei);
    } else {
      quelle = await new Promise(function (ok, fehler) {
        const img = new Image();
        img.onload = function () { ok(img); };
        img.onerror = function () { fehler({ message: "Das Bild konnte nicht gelesen werden." }); };
        img.src = URL.createObjectURL(datei);
      });
    }
    const w = quelle.width, h = quelle.height, seite = Math.min(w, h);
    const c = document.createElement("canvas");
    c.width = px; c.height = px;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, px, px);
    ctx.drawImage(quelle, (w - seite) / 2, (h - seite) / 2, seite, seite, 0, 0, px, px);
    return await new Promise(function (ok, fehler) {
      c.toBlob(function (b) { b ? ok(b) : fehler({ message: "Das Bild konnte nicht umgewandelt werden." }); }, "image/jpeg", 0.85);
    });
  }

  function blobAlsDaten(blob) {
    return new Promise(function (ok, fehler) {
      const r = new FileReader();
      r.onload = function () { ok(r.result); };
      r.onerror = fehler;
      r.readAsDataURL(blob);
    });
  }

  async function profilbildSetzen(datei) {
    const k = K();
    const s = k.stand();
    if (!k.online) {
      s.avatarDaten = await blobAlsDaten(await bildVorbereiten(datei, 128));
      k.sichern();
      return;
    }
    const blob = await bildVorbereiten(datei, AVATAR_PX);
    const uid = k.nutzer().id;
    const pfad = uid + "/" + Date.now() + ".jpg";
    const hoch = await k.sb.storage.from(BUCKET).upload(pfad, blob, { contentType: "image/jpeg", cacheControl: "31536000", upsert: false });
    if (hoch.error) throw hoch.error;
    const alt = s.avatarPfad;
    const p = await k.sb.from("profile").update({ avatar_pfad: pfad }).eq("id", uid);
    if (p.error) { await k.sb.storage.from(BUCKET).remove([pfad]); throw p.error; }
    s.avatarPfad = pfad;
    if (alt) k.sb.storage.from(BUCKET).remove([alt]);
    if (personen.has(uid)) personen.get(uid).avatarPfad = pfad;
  }

  async function profilbildEntfernen() {
    const k = K();
    const s = k.stand();
    if (!k.online) { delete s.avatarDaten; k.sichern(); return; }
    const uid = k.nutzer().id;
    const alt = s.avatarPfad;
    const p = await k.sb.from("profile").update({ avatar_pfad: null }).eq("id", uid);
    if (p.error) throw p.error;
    s.avatarPfad = null;
    if (alt) k.sb.storage.from(BUCKET).remove([alt]);
    if (personen.has(uid)) personen.get(uid).avatarPfad = null;
  }

  // ---------- Kleine Bausteine ----------
  function nurOnline(titel) {
    const el = K().el;
    K().seite([
      el("div", { class: "kopf kopf--schmal" }, [el("h1", { text: titel })]),
      el("section", { class: "sheet sheet--schmal" }, [
        el("p", { text: "Nachrichten gibt es nur, wenn die Seite mit eurer Kurs-Datenbank verbunden ist. Im lokalen Modus kannst du hier niemanden erreichen." }),
        el("div", { class: "aktionen" }, [el("a", { class: "btn btn--quiet", href: "#start", text: "Zum Start" })])
      ])
    ], titel);
  }

  function fehlerBlock(f, nochmal) {
    const el = K().el;
    return el("div", null, [
      el("p", { class: "hinweis hinweis--fehler", role: "alert", text: K().fehlerText(f) }),
      nochmal ? el("div", { class: "aktionen" }, [el("button", { class: "btn btn--primary", type: "button", text: "Nochmal laden", onclick: nochmal })]) : null
    ]);
  }

  const zeitFormat = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
  const datumFormat = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "numeric", month: "short" });
  function wann(iso) {
    const d = new Date(iso);
    const tag = tagFormat.format(d);
    if (tag === heute()) return zeitFormat.format(d);
    if (tag === tagPlus(heute(), -1)) return "gestern";
    return datumFormat.format(d);
  }

  function vorschau(n) {
    if (n.aufgabe && n.aufgabe.typ === "beitrag") return String(n.aufgabe.art || "Beitrag") + ": " + String(n.aufgabe.titel || "").replace(/\$[^$]*\$/g, "…");
    if (n.aufgabe) return K().mathe("Aufgabe: " + String(n.aufgabe.frage || ""));
    return n.text || "";
  }

  // ---------- Ungelesen und Live-Updates ----------
  let kanal = null;
  let ungelesen = 0;
  let aktiv = false;
  let chatPartner = null;
  let chatAnhaengen = null;

  function badge() {
    const b = document.getElementById("ungelesen-badge");
    if (!b) return;
    b.hidden = ungelesen === 0;
    b.textContent = ungelesen > 9 ? "9+" : String(ungelesen);
    b.setAttribute("aria-label", ungelesen + " ungelesen");
  }

  async function ungelesenLaden() {
    const k = K();
    const [a, f] = await Promise.all([
      k.sb.from("nachrichten").select("id", { count: "exact", head: true }).eq("an", k.nutzer().id).is("gelesen_am", null),
      anonymLaden(true)
    ]);
    const anon = f.reduce(function (s, x) { return s + x.nachrichten.filter(function (n) { return !n.eigen && !n.gelesen_am; }).length; }, 0);
    if (!a.error) { ungelesen = (a.count || 0) + anon; badge(); }
  }

  function angemeldet() {
    const k = K();
    kopfProfil();
    streakChip();
    const link = document.querySelector('[data-nav="nachrichten"]');
    if (link) link.hidden = !k.online;
    if (!k.online || !k.nutzer() || !k.nutzer().id || aktiv) return;
    aktiv = true;
    ungelesenLaden();
    const uid = k.nutzer().id;
    kanal = k.sb.channel("nachrichten-" + uid)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "nachrichten", filter: "an=eq." + uid }, function (ereignis) {
        const n = ereignis.new;
        if (chatPartner === n.von && chatAnhaengen && document.visibilityState === "visible") {
          n.gelesen_am = new Date().toISOString();
          chatAnhaengen(n);
          k.sb.rpc("als_gelesen_markieren", { p_von: n.von });
          return;
        }
        nachrichtMerken(n);
        if (listeNeuZeichnen) listeNeuZeichnen();
        else { ungelesen++; badge(); }
      })
      // Lesebestätigung: Empfänger hat eine eigene Nachricht gelesen.
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "nachrichten", filter: "von=eq." + uid }, function (ereignis) {
        if (chatGelesen && ereignis.new && ereignis.new.an === chatPartner) chatGelesen(ereignis.new);
        else nachrichtMerken(ereignis.new);
      })
      .subscribe();
  }

  function abgemeldet() {
    if (kanal) K().sb.removeChannel(kanal);
    kanal = null;
    aktiv = false;
    ungelesen = 0;
    personen = new Map();
    personenGeladen = null;
    alleNachrichten = null;
    anonymFaeden = null;
    anonymGeladen = null;
    badge();
    const z = document.getElementById("kopf-profil");
    if (z) z.replaceChildren();
  }

  // ---------- Geteilte Aufgabe ----------
  function aufgabeAusSchnappschuss(a) {
    if (!a || typeof a !== "object" || typeof a.frage !== "string") return null;
    if (a.typ === "mc" && Array.isArray(a.optionen) && a.optionen.every(function (o) { return typeof o === "string"; }) && Number.isInteger(a.richtig)) return a;
    if (a.typ === "zahl" && typeof a.loesung === "number" && typeof a.toleranz === "number") return a;
    if (a.typ === "text" && typeof a.loesung === "string" && Array.isArray(a.antworten) && a.antworten.every(function (o) { return typeof o === "string"; })) return a;
    return null;
  }

  // Geteilter Feed-Beitrag: { typ: "beitrag", key, art, titel, oben, abschnitt }. Öffnet sich im Feed.
  function beitragAusSchnappschuss(b) {
    if (!b || typeof b !== "object" || b.typ !== "beitrag") return null;
    if (typeof b.key !== "string" || !/^[samiv]:[a-z0-9:-]{1,80}$/.test(b.key)) return null;
    if (typeof b.titel !== "string") return null;
    return b;
  }
  function beitragKarte(b, mitLink) {
    const k = K(), el = k.el;
    const art = typeof b.art === "string" ? b.art : "Beitrag";
    const titel = /^a:/.test(b.key) ? k.mathe(b.titel, "p") : el("p", { text: b.titel });
    titel.className = "geteilt__frage";
    return el("div", { class: "geteilt geteilt--beitrag", "data-abschnitt": typeof b.abschnitt === "string" ? b.abschnitt : null }, [
      el("p", { class: "geteilt__thema", text: art + (typeof b.oben === "string" ? " · " + b.oben : "") }),
      titel,
      mitLink ? el("div", { class: "aktionen" }, [el("a", { class: "btn btn--quiet", href: "#beitrag-" + b.key, text: "Im Feed ansehen" })]) : null
    ]);
  }

  function aufgabeKarte(roh) {
    const k = K(), el = k.el;
    const beitrag = beitragAusSchnappschuss(roh);
    if (beitrag) return beitragKarte(beitrag, true);
    const a = aufgabeAusSchnappschuss(roh);
    if (!a) return el("p", { class: "nachricht__hinweis", text: "Diese Aufgabe kann nicht angezeigt werden." });
    const karte = el("div", { class: "geteilt" }, [
      el("p", { class: "geteilt__thema", text: "Aufgabe" + (typeof a.thema === "string" ? " · " + a.thema : "") }),
      k.mathe(a.frage, "p")
    ]);
    karte.lastChild.className = "geteilt__frage";
    const loesen = el("button", { class: "btn btn--quiet", type: "button", text: "Selbst lösen", onclick: function () {
      loesen.remove();
      karte.append(loeseFormular(a));
      const erstes = karte.querySelector("input");
      if (erstes) erstes.focus();
    } });
    karte.append(el("div", { class: "aktionen" }, [loesen]));
    return karte;
  }

  let formZaehler = 0;
  function loeseFormular(a) {
    const k = K(), el = k.el;
    const nr = "g" + (++formZaehler);
    const hilfe = el("p", { class: "feld__hilfe", "aria-live": "polite" });
    const form = el("form", { class: "aufgabe", novalidate: "" });
    let lies;
    if (a.typ === "mc") {
      // Gemischt, weil die richtige Antwort in den Daten oft vorne steht.
      const reihe = k.mischen ? k.mischen(a.optionen.map(function (_, i) { return i; })) : a.optionen.map(function (_, i) { return i; });
      form.append(el("fieldset", { class: "optionen" }, [el("legend", { class: "visually-hidden", text: "Antwort wählen" })].concat(reihe.map(function (i) {
        return el("label", { class: "option", for: nr + "-" + i }, [el("input", { type: "radio", name: nr, id: nr + "-" + i, value: String(i) }), k.mathe(a.optionen[i])]);
      }))));
      lies = function () { const r = form.querySelector("input:checked"); return r ? Number(r.value) : null; };
    } else if (a.typ === "text") {
      const inp = el("input", { type: "text", id: nr + "-t", autocomplete: "off", autocapitalize: "off", spellcheck: "false" });
      form.append(el("div", { class: "feld" }, [el("label", { for: nr + "-t", text: "Deine Eingabe" }), inp]));
      lies = function () { const v = inp.value.trim(); return v ? v : null; };
    } else {
      const inp = el("input", { type: "text", inputmode: "decimal", id: nr + "-z", autocomplete: "off" });
      // Viele Handy-Zahlentastaturen haben kein Minus: eigene Taste, die das Vorzeichen wechselt.
      const vorzeichen = el("button", { class: "btn btn--klein vorzeichen", type: "button", "aria-label": "Vorzeichen wechseln", text: "±", onclick: function () {
        if (inp.disabled) return;
        const v = inp.value.trim();
        inp.value = /^[-−–]/.test(v) ? v.replace(/^[-−–]\s*/, "") : "-" + v;
        inp.focus();
      } });
      form.append(el("div", { class: "feld" }, [el("label", { for: nr + "-z", text: "Dein Ergebnis" }), el("div", { class: "feld__zeile" }, [vorzeichen, inp])]));
      lies = function () { const v = inp.value.trim().replace(/\s/g, "").replace(/[−–]/g, "-").replace(",", "."); return v === "" || isNaN(Number(v)) ? null : Number(v); };
    }
    const knopf = el("button", { class: "btn btn--primary", type: "submit", text: "Prüfen" });
    form.append(hilfe, el("div", { class: "aktionen" }, [knopf]));
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const antwort = lies();
      if (antwort === null) { hilfe.textContent = a.typ === "mc" ? "Wähle zuerst eine Antwort." : a.typ === "text" ? "Tippe zuerst etwas ein." : "Gib eine Zahl ein, zum Beispiel 1,61."; hilfe.classList.add("ist-fehler"); return; }
      const norm = function (t) { return String(t).toLowerCase().replace(/\s+/g, "").replace(/[−–]/g, "-"); };
      const richtig = a.typ === "mc" ? antwort === a.richtig
        : a.typ === "text" ? a.antworten.concat([a.loesung]).some(function (x) { return norm(x) === norm(antwort); })
        : Math.abs(antwort - a.loesung) <= a.toleranz + 1e-9;
      form.querySelectorAll("input, .vorzeichen").forEach(function (i) { i.disabled = true; });
      if (a.typ === "mc") form.querySelectorAll(".option").forEach(function (l) {
        const v = Number(l.querySelector("input").value);
        if (v === a.richtig) l.classList.add("ist-richtig"); else if (v === antwort) l.classList.add("ist-falsch");
      });
      hilfe.textContent = "";
      knopf.remove();
      form.append(el("p", { class: "urteil " + (richtig ? "urteil--richtig" : "urteil--falsch"), role: "status", text: richtig ? "Richtig." : a.typ === "text" ? "Leider nicht. Richtig wäre: " + a.loesung : "Leider nicht." }));
      if (typeof a.weg === "string") form.append(el("div", { class: "weg" }, [el("h3", { text: "Lösungsweg" }), k.mathe(a.weg, "p")]));
    });
    return form;
  }

  // Aufgabe aus Lernpfad, Feed, Duell (mc/zahl) oder Rechner-Training (wahl/tippen/bauen) einfrieren.
  function schnappschuss(a, thema) {
    const s = { thema: thema && thema.titel, themaId: thema && thema.id, frage: a.frage, weg: a.weg || a.erklaerung || a.tipp };
    if (a.typ === "mc") { s.typ = "mc"; s.optionen = a.optionen; s.richtig = a.richtig; }
    else if (a.typ === "wahl") { s.typ = "mc"; s.optionen = a.optionen; s.richtig = Number.isInteger(a.richtig) ? a.richtig : 0; }
    else if (a.typ === "tippen") { s.typ = "text"; s.loesung = a.loesung || (a.antworten || [])[0]; s.antworten = a.antworten || []; }
    else if (a.typ === "bauen" && Array.isArray(a.teile)) { s.typ = "text"; s.loesung = a.teile.join(""); s.antworten = []; }
    else { s.typ = "zahl"; s.loesung = a.loesung; s.toleranz = a.toleranz || 0.001; }
    if (typeof s.weg !== "string") delete s.weg;
    return s;
  }

  // Knopf "Teilen" unter einer Aufgabe: schickt sie per DM, mit Frage, auf Wunsch anonym.
  function teilenKnopf(a, thema, klasse) {
    const k = K();
    if (!k || !k.online || !k.nutzer() || !k.nutzer().id || !aufgabeAusSchnappschuss(schnappschuss(a, thema))) return null;
    return k.el("button", { class: klasse || "btn btn--quiet btn--klein", type: "button", text: "Teilen oder fragen", onclick: function () { frageDialog({ aufgabe: schnappschuss(a, thema) }); } });
  }
  function teilenDialog(a, thema) { frageDialog({ aufgabe: schnappschuss(a, thema) }); }

  // o: { aufgabe?: Schnappschuss, beitrag?: Feed-Beitrag, geteilt?: function, an?: uuid, anonym?: boolean }
  function frageDialog(o) {
    const k = K(), el = k.el;
    o = o || {};
    if (o.beitrag) o.aufgabe = o.beitrag;
    const ich = k.nutzer().id;
    const auswahl = el("select", { id: "frage-an", required: "" }, [el("option", { value: "", text: "Wird geladen …" })]);
    const text = el("textarea", { id: "frage-text", rows: "3", maxlength: "1000", placeholder: o.beitrag ? "Zum Beispiel: Schau dir das an" : o.aufgabe ? "Zum Beispiel: Wie kommt man hier auf die Lösung?" : "Deine Frage" });
    const anonym = el("input", { type: "checkbox", id: "frage-anonym", class: "schalter__eingabe" });
    anonym.checked = !!o.anonym;
    const anonymHinweis = el("p", { class: "feld__hilfe", "aria-live": "polite" });
    const meldung = el("p", { class: "feld__hilfe", "aria-live": "polite" });
    const senden = el("button", { class: "btn btn--primary", type: "submit", text: "Senden" });
    const abbrechen = el("button", { class: "btn btn--quiet", type: "button", text: "Abbrechen", onclick: function () { dlg.close(); } });
    const titel = o.beitrag ? o.beitrag.art + " teilen" : o.aufgabe ? "Aufgabe teilen" : o.anonym ? "Anonyme Frage" : "Frage stellen";
    const karte = o.beitrag ? beitragKarte(o.beitrag, false) : o.aufgabe ? aufgabeKarte(o.aufgabe) : null;
    if (karte) { const ak = karte.querySelector(".aktionen"); if (ak) ak.remove(); }
    const form = el("form", { class: "dialog__form", novalidate: "" }, [
      el("h2", { id: "frage-titel", text: titel }),
      karte,
      el("div", { class: "feld feld--breit" }, [el("label", { for: "frage-an", text: "An" }), auswahl]),
      el("div", { class: "feld feld--breit" }, [el("label", { for: "frage-text", text: o.beitrag ? "Nachricht (freiwillig)" : o.aufgabe ? "Frage oder Nachricht (freiwillig)" : "Frage" }), text]),
      el("label", { class: "schalter", for: "frage-anonym" }, [anonym, el("span", { class: "schalter__bahn", "aria-hidden": "true" }), el("span", { text: "Anonym senden" })]),
      anonymHinweis,
      meldung,
      el("div", { class: "aktionen" }, [senden, abbrechen])
    ]);
    const dlg = el("dialog", { class: "dialog", "aria-labelledby": "frage-titel" }, [form]);
    dlg.addEventListener("close", function () { dlg.remove(); });
    document.body.append(dlg);
    dlg.showModal();

    function hinweis() {
      const p = personen.get(auswahl.value);
      anonymHinweis.classList.remove("ist-fehler");
      if (anonym.checked && p && !p.dmAnonym) { anonymHinweis.classList.add("ist-fehler"); anonymHinweis.textContent = p.name + " nimmt keine anonymen Fragen an."; }
      else anonymHinweis.textContent = anonym.checked ? "Die andere Person sieht deinen Namen nicht und kann trotzdem antworten." : "";
    }
    anonym.addEventListener("change", hinweis);
    auswahl.addEventListener("change", hinweis);

    personenLaden().then(function (p) {
      const andere = Array.from(p.values()).filter(function (x) { return x.id !== ich; });
      auswahl.replaceChildren.apply(auswahl, [el("option", { value: "", text: andere.length ? "Person wählen" : "Noch niemand sonst im Kurs" })]
        .concat(andere.map(function (x) {
          const zu = x.dmModus === "niemand";
          return el("option", { value: x.id, text: x.name + (zu ? " (keine Nachrichten)" : ""), disabled: zu ? "" : null });
        })));
      const vor = o.an || (chatPartner && p.has(chatPartner) ? chatPartner : null);
      if (vor && p.has(vor) && p.get(vor).dmModus !== "niemand") auswahl.value = vor;
      hinweis();
      (auswahl.value ? text : auswahl).focus();
    }).catch(function (f) { meldung.textContent = k.fehlerText(f); meldung.classList.add("ist-fehler"); });

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      meldung.classList.add("ist-fehler");
      if (!auswahl.value) { meldung.textContent = "Wähle aus, wem du schreibst."; auswahl.focus(); return; }
      const inhalt = text.value.trim() || null;
      if (!o.aufgabe && !inhalt) { meldung.textContent = "Schreib deine Frage."; text.focus(); return; }
      senden.disabled = true;
      senden.setAttribute("aria-busy", "true");
      let fehler = null, fadenId = null;
      if (anonym.checked) {
        const r = await k.sb.rpc("anonym_senden", { p_faden: null, p_an: auswahl.value, p_text: inhalt, p_aufgabe: o.aufgabe || null });
        fehler = r.error; fadenId = r.data;
        anonymGeladen = null;
      } else {
        const r = await k.sb.from("nachrichten").insert({ an: auswahl.value, text: inhalt, aufgabe: o.aufgabe || null }).select().single();
        fehler = r.error;
        if (!fehler && r.data) nachrichtMerken(r.data);
      }
      senden.removeAttribute("aria-busy");
      if (fehler) { senden.disabled = false; meldung.textContent = k.fehlerText(fehler); return; }
      const name = personen.get(auswahl.value) ? personen.get(auswahl.value).name : "";
      if (o.geteilt) o.geteilt();
      meldung.classList.remove("ist-fehler");
      meldung.replaceChildren("Geschickt" + (name ? " an " + name : "") + (anonym.checked ? ", anonym" : "") + ". ",
        el("a", { href: anonym.checked ? "#chat-anon-" + fadenId : "#chat-" + auswahl.value, text: "Zum Chat", onclick: function () { dlg.close(); } }));
      senden.hidden = true;
      abbrechen.textContent = "Schließen";
    });
  }

  // ---------- Ansicht: Postfach (Liste links, Chat rechts; mobil einzeln) ----------
  // Zustand des Postfachs bleibt zwischen Routenwechseln erhalten, damit der
  // Wechsel zwischen Chats nicht flackert.
  let alleNachrichten = null;   // neueste zuerst, höchstens 500
  let listeNeuZeichnen = null;
  let chatGelesen = null;

  const SVG = "http://www.w3.org/2000/svg";
  function icon(d, klasse) {
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", klasse || "dm__icon");
    const p = document.createElementNS(SVG, "path");
    p.setAttribute("d", d);
    svg.append(p);
    return svg;
  }
  const ICON_STIFT = "M4 20h4L19 9l-4-4L4 16v4Zm11-15 4 4";
  const ICON_ZURUECK = "M15 5l-7 7 7 7";
  const ICON_SENDEN = "M4 12 20 4l-5 16-3-7-8-1Z";

  function gespraecheAus(nachrichten, ich) {
    const g = new Map();
    nachrichten.forEach(function (m) {
      const partner = m.von === ich ? m.an : m.von;
      if (!g.has(partner)) g.set(partner, { letzte: m, neu: 0 });
      if (m.an === ich && !m.gelesen_am) g.get(partner).neu++;
    });
    return g;
  }

  function nachrichtMerken(n) {
    if (!alleNachrichten) return;
    const i = alleNachrichten.findIndex(function (m) { return m.id === n.id; });
    if (i >= 0) alleNachrichten[i] = n; else alleNachrichten.unshift(n);
  }

  function personWaehlen(ich) {
    const k = K(), el = k.el;
    const liste = el("ul", { class: "dm__wahl" }, [el("li", { class: "laden", text: "Wird geladen …" })]);
    const dlg = el("dialog", { class: "dialog dialog--wahl", "aria-labelledby": "wahl-titel" }, [
      el("div", { class: "dialog__form" }, [
        el("div", { class: "dm__wahlkopf" }, [
          el("h2", { id: "wahl-titel", text: "Neue Nachricht" }),
          el("button", { class: "btn btn--quiet btn--klein", type: "button", text: "Schließen", onclick: function () { dlg.close(); } })
        ]),
        el("button", { class: "btn btn--klein dm__anonym-knopf", type: "button", onclick: function () { dlg.close(); frageDialog({ anonym: true }); } }, [anonymBild(28), "Anonyme Frage stellen"]),
        liste
      ])
    ]);
    dlg.addEventListener("close", function () { dlg.remove(); });
    document.body.append(dlg);
    dlg.showModal();
    personenLaden().then(function (p) {
      const andere = Array.from(p.values()).filter(function (x) { return x.id !== ich; });
      if (!andere.length) { liste.replaceChildren(el("li", { class: "laden", text: "Noch niemand sonst aus dem Kurs hat ein Konto." })); return; }
      liste.replaceChildren.apply(liste, andere.map(function (x) {
        return el("li", null, [el("a", { class: "dm__wahlzeile", href: "#chat-" + x.id, onclick: function () { dlg.close(); } }, [
          avatar(x, 44), el("span", { class: "dm__name", text: x.name }), x.dmModus === "niemand" ? el("span", { class: "dm__unter", text: "keine Nachrichten" }) : null
        ])]);
      }));
      const erstes = liste.querySelector("a");
      if (erstes) erstes.focus();
    }).catch(function (f) { liste.replaceChildren(el("li", null, [fehlerBlock(f)])); });
  }

  function ansichtPostfach(partnerId) {
    const k = K(), el = k.el;
    k.navMarkieren("nachrichten");
    if (!k.online) return nurOnline("Nachrichten");
    const ich = k.nutzer().id;
    if (partnerId === ich) { location.hash = "#profil"; return; }
    const anonId = partnerId && /^anon-\d+$/.test(partnerId) ? Number(partnerId.slice(5)) : null;
    chatPartner = partnerId;
    chatAnhaengen = null;
    chatGelesen = null;

    // ----- Liste -----
    const liste = el("ul", { class: "dm__gespraeche", "aria-label": "Unterhaltungen" });
    const neuKnopf = el("button", { class: "dm__rund", type: "button", "aria-label": "Neue Nachricht", title: "Neue Nachricht", onclick: function () { personWaehlen(ich); } }, [icon(ICON_STIFT)]);
    const spalte = el("aside", { class: "dm__liste" }, [
      el("div", { class: "dm__listenkopf" }, [el(partnerId ? "h2" : "h1", { class: "dm__titel", text: "Nachrichten" }), neuKnopf]),
      liste
    ]);

    function zeichneListe() {
      if (!alleNachrichten) {
        liste.replaceChildren.apply(liste, [1, 2, 3].map(function () { return el("li", { class: "dm__skelett", "aria-hidden": "true" }, [el("span"), el("span")]); }));
        return;
      }
      const g = gespraecheAus(alleNachrichten, ich);
      const eintraege = Array.from(g.entries()).map(function (e) {
        const person = personen.get(e[0]) || { name: "Unbekannt" };
        return { schluessel: e[0], href: "#chat-" + e[0], name: person.name, bild: avatar(person, 52), eigen: e[1].letzte.von === ich, letzte: e[1].letzte, neu: e[1].neu };
      }).concat((anonymFaeden || []).filter(function (f) { return f.nachrichten.length; }).map(function (f) {
        const letzte = f.nachrichten[f.nachrichten.length - 1];
        const partner = f.ich_frage ? personen.get(f.partner) || { name: "Unbekannt" } : null;
        return {
          schluessel: "anon-" + f.id, href: "#chat-anon-" + f.id,
          name: f.ich_frage ? partner.name + " (anonym gefragt)" : "Anonyme Frage",
          bild: f.ich_frage ? avatar(partner, 52) : anonymBild(52), eigen: letzte.eigen, letzte: letzte,
          neu: f.nachrichten.filter(function (n) { return !n.eigen && !n.gelesen_am; }).length
        };
      })).sort(function (a, b) { return new Date(b.letzte.gesendet_am) - new Date(a.letzte.gesendet_am); });
      ungelesen = eintraege.reduce(function (s, x) { return s + x.neu; }, 0);
      badge();
      if (!eintraege.length) {
        liste.replaceChildren(el("li", { class: "dm__leer" }, [
          el("p", { text: "Noch keine Unterhaltungen." }),
          el("button", { class: "btn btn--primary", type: "button", text: "Nachricht schreiben", onclick: function () { personWaehlen(ich); } })
        ]));
        return;
      }
      liste.replaceChildren.apply(liste, eintraege.map(function (x) {
        const aktuell = x.schluessel === partnerId;
        const attrs = { class: "dm__gespraech" + (x.neu ? " ist-neu" : ""), href: x.href };
        if (aktuell) attrs["aria-current"] = "page";
        return el("li", null, [el("a", attrs, [
          x.bild,
          el("span", { class: "dm__gtext" }, [
            el("span", { class: "dm__name", text: x.name }),
            el("span", { class: "dm__vorschau" }, [
              el("span", { class: "dm__vorschautext" }, [x.eigen ? "Du: " : "", vorschau(x.letzte)]),
              el("span", { class: "dm__trenner", "aria-hidden": "true", text: "·" }),
              el("span", { class: "dm__wann", text: wann(x.letzte.gesendet_am) })
            ])
          ]),
          x.neu ? el("span", { class: "dm__punkt" }, [el("span", { class: "visually-hidden", text: x.neu + " ungelesen" })]) : null
        ])]);
      }));
    }
    listeNeuZeichnen = zeichneListe;

    // ----- Chat oder Platzhalter -----
    const chat = el("section", { class: "dm__chat", "aria-label": "Unterhaltung" });
    const wurzel = el("div", { class: "dm", "data-modus": partnerId ? "chat" : "liste" }, [spalte, chat]);
    k.seite([wurzel], "Nachrichten");

    if (!partnerId) {
      chat.append(el("div", { class: "dm__platzhalter" }, [
        el("span", { class: "dm__platzhalter-icon" }, [icon(ICON_SENDEN)]),
        el("p", { class: "dm__platzhalter-titel", text: "Deine Nachrichten" }),
        el("p", { text: "Schreib jemandem aus dem Kurs, schick eine Aufgabe zum Knobeln oder stell eine Frage, auch anonym." }),
        el("button", { class: "btn btn--primary", type: "button", text: "Nachricht schreiben", onclick: function () { personWaehlen(ich); } })
      ]));
    } else {
      chatAufbauen(chat, partnerId, ich, anonId);
    }

    zeichneListe();
    Promise.all([
      personenLaden(true),
      k.sb.from("nachrichten").select("id, von, an, text, aufgabe, gesendet_am, gelesen_am").order("gesendet_am", { ascending: false }).limit(500),
      anonymLaden()
    ]).then(function (r) {
      if (r[1].error) throw r[1].error;
      alleNachrichten = r[1].data;
      if (listeNeuZeichnen === zeichneListe) zeichneListe();
    }).catch(function (f) {
      if (listeNeuZeichnen === zeichneListe) liste.replaceChildren(el("li", null, [fehlerBlock(f, function () { ansichtPostfach(partnerId); })]));
    });
  }

  function istNurEmoji(text) {
    try { return /^(?:\p{Extended_Pictographic}|\p{Emoji_Component}|\u200d|\ufe0f|\s){1,12}$/u.test(text) && /\p{Extended_Pictographic}/u.test(text) && [...text.replace(/\s/g, "")].length <= 8; }
    catch (e) { return false; }
  }

  function chatAufbauen(chat, partnerId, ich, anonId) {
    const k = K(), el = k.el;
    const kopfPerson = el(anonId ? "span" : "a", { class: "dm__person", href: anonId ? null : "#person-" + partnerId }, [
      el("span", { class: "avatar", style: "--avatar:40px" }),
      el("span", { class: "dm__gtext" }, [el("span", { class: "dm__name", text: " " }), el("span", { class: "dm__unter", text: " " })])
    ]);
    const kopf = el("header", { class: "dm__chatkopf" }, [
      el("a", { class: "dm__rund dm__zurueck", href: "#nachrichten", "aria-label": "Zurück zu allen Nachrichten" }, [icon(ICON_ZURUECK)]),
      kopfPerson
    ]);
    const verlauf = el("ol", { class: "dm__verlauf", "aria-live": "polite", "aria-label": "Verlauf" });
    const gesehen = el("p", { class: "dm__gesehen", hidden: "", text: "Gesehen" });
    const text = el("textarea", { id: "chat-text", rows: "1", maxlength: "1000", placeholder: "Nachricht …", "aria-label": "Nachricht" });
    const senden = el("button", { class: "dm__senden", type: "submit", text: "Senden", disabled: "" });
    const meldung = el("p", { class: "feld__hilfe ist-fehler dm__meldung", "aria-live": "polite" });
    const form = el("form", { class: "dm__eingabe", novalidate: "" }, [text, senden]);
    chat.append(kopf, verlauf, el("div", { class: "dm__fuss" }, [meldung, form]));

    let letzte = null;        // letzte angezeigte Nachricht
    let letzteZeile = null;
    let letzteEigene = null;  // letzte eigene Nachricht

    function gesehenZeigen() {
      gesehen.hidden = !(letzteEigene && letzteEigene.gelesen_am && letzte && letzte.von === ich);
      if (!gesehen.hidden) verlauf.append(gesehen);
    }

    function zeitTrenner(iso) {
      const d = new Date(iso);
      const tag = tagFormat.format(d);
      const t = tag === heute() ? "Heute" : tag === tagPlus(heute(), -1) ? "Gestern" : datumFormat.format(d);
      return el("li", { class: "dm__zeit" }, [el("time", { datetime: iso, text: t + ", " + zeitFormat.format(d) })]);
    }

    function anhaengen(n) {
      if (verlauf.querySelector('[data-id="' + n.id + '"]')) return;
      const leer = verlauf.querySelector(".dm__chatleer");
      if (leer) leer.remove();
      const zeit = new Date(n.gesendet_am).getTime();
      const vorher = letzte ? new Date(letzte.gesendet_am).getTime() : 0;
      if (!letzte || zeit - vorher > 30 * 60 * 1000 || tagFormat.format(new Date(n.gesendet_am)) !== tagFormat.format(new Date(letzte.gesendet_am))) {
        verlauf.append(zeitTrenner(n.gesendet_am));
        letzteZeile = null;
      }
      const eigen = n.von === ich;
      const fortsetzung = letzteZeile && letzte && letzte.von === n.von && zeit - vorher < 5 * 60 * 1000 && !n.aufgabe && !letzte.aufgabe;
      if (fortsetzung) letzteZeile.classList.remove("ist-ende");

      const inhalt = [];
      if (n.aufgabe) inhalt.push(aufgabeKarte(n.aufgabe));
      if (n.text) {
        const emoji = !n.aufgabe && istNurEmoji(n.text);
        inhalt.push(el("p", { class: "dm__text" + (emoji ? " dm__text--emoji" : ""), text: n.text }));
      }
      const person = personen.get(n.von) || { name: "" };
      const zeile = el("li", {
        class: "dm__zeile " + (eigen ? "dm__zeile--eigen" : "dm__zeile--fremd") + (fortsetzung ? "" : " ist-anfang") + " ist-ende" + (n.aufgabe ? " hat-aufgabe" : ""),
        "data-id": String(n.id)
      }, [
        eigen ? null : el("span", { class: "dm__miniavatar" }, [n.von === "anonym" ? anonymBild(28) : avatar(person, 28)]),
        el("div", { class: "dm__blase" + (inhalt.length === 1 && inhalt[0].classList.contains("dm__text--emoji") ? " dm__blase--emoji" : ""), title: zeitFormat.format(new Date(n.gesendet_am)) }, [
          el("span", { class: "visually-hidden", text: (eigen ? "Du" : person.name) + ", " + zeitFormat.format(new Date(n.gesendet_am)) + ": " })
        ].concat(inhalt))
      ]);
      verlauf.append(zeile);
      letzte = n;
      letzteZeile = zeile;
      if (eigen) letzteEigene = n;
      gesehenZeigen();
    }

    function nachUnten() { verlauf.scrollTop = verlauf.scrollHeight; }
    chatAnhaengen = function (n) {
      const unten = verlauf.scrollHeight - verlauf.scrollTop - verlauf.clientHeight < 80;
      anhaengen(n);
      nachrichtMerken(n);
      if (listeNeuZeichnen) listeNeuZeichnen();
      if (unten || n.von === ich) nachUnten();
    };
    chatGelesen = function (n) {
      nachrichtMerken(n);
      if (letzteEigene && n.id === letzteEigene.id) {
        const unten = verlauf.scrollHeight - verlauf.scrollTop - verlauf.clientHeight < 80;
        letzteEigene = n;
        gesehenZeigen();
        if (unten) nachUnten();
      }
    };

    function groesse() {
      text.style.height = "auto";
      text.style.height = Math.min(text.scrollHeight, 160) + "px";
      senden.disabled = !text.value.trim();
    }
    text.addEventListener("input", groesse);

    async function abschicken() {
      const inhalt = text.value.trim();
      if (!inhalt) { text.focus(); return; }
      senden.disabled = true;
      meldung.textContent = "";
      if (anonId) {
        const r = await k.sb.rpc("anonym_senden", { p_faden: anonId, p_an: null, p_text: inhalt, p_aufgabe: null });
        if (r.error) { meldung.textContent = k.fehlerText(r.error); senden.disabled = false; return; }
        text.value = "";
        groesse();
        await anonymNeuLaden();
        text.focus();
        return;
      }
      const a = await k.sb.from("nachrichten").insert({ an: partnerId, text: inhalt }).select().single();
      if (a.error) { meldung.textContent = k.fehlerText(a.error); senden.disabled = false; return; }
      text.value = "";
      groesse();
      chatAnhaengen(a.data);
      text.focus();
    }

    // Anonyme Fäden: Nachrichten in die Form der normalen bringen. Die andere Seite heißt "anonym",
    // wenn ich gefragt wurde, sonst ist es die Person, die ich anonym gefragt habe.
    function anonymZuNachrichten(f) {
      return f.nachrichten.map(function (n) {
        return { id: "a" + n.id, von: n.eigen ? ich : (f.ich_frage ? f.partner : "anonym"), an: n.eigen ? "x" : ich, text: n.text, aufgabe: n.aufgabe, gesendet_am: n.gesendet_am, gelesen_am: n.gelesen_am };
      });
    }
    let anonTimer = null;
    async function anonymNeuLaden() {
      const liste = await anonymLaden(true);
      if (chatPartner !== partnerId) { clearInterval(anonTimer); return; }
      const f = liste.find(function (x) { return x.id === anonId; });
      if (!f) return;
      anonymZuNachrichten(f).forEach(function (n) { if (!verlauf.querySelector('[data-id="' + n.id + '"]')) { anhaengen(n); nachUnten(); } else if (n.von === ich && n.gelesen_am && letzteEigene && letzteEigene.id === n.id) { letzteEigene = n; gesehenZeigen(); } });
      if (f.nachrichten.some(function (n) { return !n.eigen && !n.gelesen_am; })) {
        k.sb.rpc("anonym_gelesen", { p_faden: anonId }).then(function () {
          f.nachrichten.forEach(function (n) { if (!n.eigen) n.gelesen_am = n.gelesen_am || new Date().toISOString(); });
          if (listeNeuZeichnen) listeNeuZeichnen();
        });
      }
      if (listeNeuZeichnen) listeNeuZeichnen();
    }
    form.addEventListener("submit", function (e) { e.preventDefault(); abschicken(); });
    text.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); abschicken(); }
    });

    verlauf.append(el("li", { class: "laden dm__chatleer", text: "Wird geladen …" }));
    if (anonId) {
      Promise.all([personenLaden(), anonymLaden(true)]).then(function (r) {
        if (chatPartner !== partnerId) return;
        const f = r[1].find(function (x) { return x.id === anonId; });
        if (!f) {
          verlauf.replaceChildren(el("li", { class: "dm__chatleer", text: "Diese Frage gibt es nicht mehr." }));
          form.hidden = true;
          return;
        }
        const partner = f.ich_frage ? r[0].get(f.partner) || { name: "Unbekannt" } : null;
        kopfPerson.replaceChildren(f.ich_frage ? avatar(partner, 40) : anonymBild(40), el("span", { class: "dm__gtext" }, [
          el("span", { class: "dm__name", text: f.ich_frage ? partner.name : "Anonyme Frage" }),
          el("span", { class: "dm__unter", text: f.ich_frage ? "Du fragst anonym. " + partner.name + " sieht deinen Namen nicht." : "Du siehst nicht, wer fragt. Deine Antwort kommt trotzdem an." })
        ]));
        document.title = "Anonyme Frage – Mathe-Vorabi";
        verlauf.replaceChildren();
        anonymNeuLaden();
        anonTimer = setInterval(function () { if (chatPartner !== partnerId) { clearInterval(anonTimer); return; } if (document.visibilityState === "visible") anonymNeuLaden(); }, 8000);
        if (window.matchMedia("(pointer: fine)").matches) text.focus({ preventScroll: true });
      }).catch(function (f) { verlauf.replaceChildren(el("li", null, [fehlerBlock(f, function () { ansichtPostfach(partnerId); })])); });
      return;
    }
    // Darf ich hier schreiben? (DM-Einstellungen der anderen Person, supabase/11-erklaeren-dm.sql)
    k.sb.rpc("dm_darf", { p_an: partnerId }).then(function (a) {
      if (a.error || !a.data || a.data.normal !== false || chatPartner !== partnerId) return;
      const p = personen.get(partnerId);
      form.hidden = true;
      meldung.classList.remove("ist-fehler");
      meldung.textContent = (p ? p.name : "Diese Person") + " empfängt gerade keine Nachrichten von dir.";
    });
    Promise.all([
      personenLaden(),
      k.sb.from("nachrichten").select("id, von, an, text, aufgabe, gesendet_am, gelesen_am")
        .or("and(von.eq." + ich + ",an.eq." + partnerId + "),and(von.eq." + partnerId + ",an.eq." + ich + ")")
        .order("gesendet_am", { ascending: false }).limit(200)
    ]).then(function (r) {
      if (chatPartner !== partnerId) return;
      const person = r[0].get(partnerId);
      if (!person) {
        verlauf.replaceChildren(el("li", { class: "dm__chatleer", text: "Diese Person gibt es im Kurs nicht." }));
        form.hidden = true;
        return;
      }
      kopfPerson.replaceChildren(avatar(person, 40), el("span", { class: "dm__gtext" }, [
        el("span", { class: "dm__name", text: person.name }),
        el("span", { class: "dm__unter", text: "Level " + k.level(person.xp) + " · " + person.streak + (person.streak === 1 ? " Tag" : " Tage") + " Streak" })
      ]));
      document.title = person.name + " – Mathe-Vorabi";
      if (r[1].error) throw r[1].error;
      verlauf.replaceChildren();
      const daten = r[1].data.slice().reverse();
      if (!daten.length) {
        verlauf.append(el("li", { class: "dm__chatleer" }, [
          avatar(person, 88),
          el("p", { class: "dm__name", text: person.name }),
          el("p", { text: "Schreib " + person.name + " die erste Nachricht." })
        ]));
      }
      daten.forEach(anhaengen);
      nachUnten();
      if (daten.some(function (n) { return n.an === ich && !n.gelesen_am; })) {
        k.sb.rpc("als_gelesen_markieren", { p_von: partnerId }).then(function () {
          if (alleNachrichten) alleNachrichten.forEach(function (m) { if (m.von === partnerId && m.an === ich && !m.gelesen_am) m.gelesen_am = new Date().toISOString(); });
          if (listeNeuZeichnen) listeNeuZeichnen();
          ungelesenLaden();
        });
      }
      if (window.matchMedia("(pointer: fine)").matches) text.focus({ preventScroll: true });
    }).catch(function (f) { verlauf.replaceChildren(el("li", null, [fehlerBlock(f, function () { ansichtPostfach(partnerId); })])); });
  }

  // ---------- Router ----------
  const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
  function route(h) {
    let m;
    m = h.match(new RegExp("^chat-(" + UUID + "|anon-\\d+)$"));
    const postfach = h === "nachrichten" || !!m;
    document.body.classList.toggle("ist-postfach", postfach && K().online);
    const leiste = document.querySelector(".topbar");
    if (leiste) document.documentElement.style.setProperty("--kopf-h", leiste.offsetHeight + "px");
    document.body.classList.toggle("ist-chat", !!m && K().online);
    const nav = document.querySelector(".leiste");
    const navFest = nav && getComputedStyle(nav).position === "fixed";
    document.documentElement.style.setProperty("--nav-h", (navFest && !m ? nav.offsetHeight : 0) + "px");
    if (!postfach) { chatPartner = null; chatAnhaengen = null; chatGelesen = null; listeNeuZeichnen = null; }
    if (postfach) { ansichtPostfach(m ? m[1] : null); return true; }
    return false;
  }

  window.MatheSozial = {
    route: route,
    angemeldet: angemeldet,
    abgemeldet: abgemeldet,
    rundeGespeichert: rundeGespeichert,
    streakStand: streakStand,
    streakHinweis: streakHinweis,
    effektiveStreak: effektiveStreak,
    teilenKnopf: teilenKnopf,
    teilenDialog: teilenDialog,
    frageDialog: frageDialog,
    personenLaden: personenLaden,
    anonymBild: anonymBild,
    avatar: avatar,
    flamme: flamme,
    kopfProfil: kopfProfil,
    profilbildSetzen: profilbildSetzen,
    profilbildEntfernen: profilbildEntfernen,
    personenNeu: function () { personenGeladen = null; },
    heute: heute,
    tagPlus: tagPlus
  };
})();
