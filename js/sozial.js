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
  function effektiveStreak(streak, letzterTag) {
    if (!streak || !letzterTag) return 0;
    const h = heute();
    return letzterTag === h || letzterTag === tagPlus(h, -1) ? streak : 0;
  }

  function streakStand() {
    const s = K() ? K().stand() : {};
    return { tage: effektiveStreak(s.streak, s.letzterTag), heuteErledigt: s.letzterTag === heute(), laengste: s.laengsteStreak || 0 };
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

  function personAusZeile(r) {
    return { id: r.id, name: r.name, xp: r.xp, avatarPfad: r.avatar_pfad, streak: effektiveStreak(r.streak, r.letzter_lerntag), laengste: r.laengste_streak || 0 };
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

  function kopfProfil() {
    const ziel = document.getElementById("kopf-profil");
    const k = K();
    if (!ziel || !k) return;
    const s = k.stand();
    if (k.online && !k.nutzer()) { ziel.replaceChildren(); return; }
    const link = k.el("a", { class: "kopf-profil", href: "#profil", "aria-label": "Dein Profil" }, [
      avatar({ name: s.name || "Du", avatarPfad: s.avatarPfad, avatarDaten: s.avatarDaten }, 32)
    ]);
    ziel.replaceChildren(link);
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
        el("div", { class: "aktionen" }, [el("a", { class: "btn btn--quiet", href: "#themen", text: "Zu den Themen" })])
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
    const a = await k.sb.from("nachrichten").select("id", { count: "exact", head: true }).eq("an", k.nutzer().id).is("gelesen_am", null);
    if (!a.error) { ungelesen = a.count || 0; badge(); }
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
          chatAnhaengen(n);
          k.sb.rpc("als_gelesen_markieren", { p_von: n.von });
          return;
        }
        ungelesen++;
        badge();
        if (location.hash === "#nachrichten") k.route();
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
    badge();
    const z = document.getElementById("kopf-profil");
    if (z) z.replaceChildren();
  }

  // ---------- Geteilte Aufgabe ----------
  function aufgabeAusSchnappschuss(a) {
    if (!a || typeof a !== "object" || typeof a.frage !== "string") return null;
    if (a.typ === "mc" && Array.isArray(a.optionen) && a.optionen.every(function (o) { return typeof o === "string"; }) && Number.isInteger(a.richtig)) return a;
    if (a.typ === "zahl" && typeof a.loesung === "number" && typeof a.toleranz === "number") return a;
    return null;
  }

  function aufgabeKarte(roh) {
    const k = K(), el = k.el;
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
      form.append(el("fieldset", { class: "optionen" }, [el("legend", { class: "visually-hidden", text: "Antwort wählen" })].concat(a.optionen.map(function (o, i) {
        return el("label", { class: "option", for: nr + "-" + i }, [el("input", { type: "radio", name: nr, id: nr + "-" + i, value: String(i) }), k.mathe(o)]);
      }))));
      lies = function () { const r = form.querySelector("input:checked"); return r ? Number(r.value) : null; };
    } else {
      const inp = el("input", { type: "text", inputmode: "decimal", id: nr + "-z", autocomplete: "off" });
      form.append(el("div", { class: "feld" }, [el("label", { for: nr + "-z", text: "Dein Ergebnis" }), inp]));
      lies = function () { const v = inp.value.trim().replace(/\s/g, "").replace(",", "."); return v === "" || isNaN(Number(v)) ? null : Number(v); };
    }
    const knopf = el("button", { class: "btn btn--primary", type: "submit", text: "Prüfen" });
    form.append(hilfe, el("div", { class: "aktionen" }, [knopf]));
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const antwort = lies();
      if (antwort === null) { hilfe.textContent = a.typ === "mc" ? "Wähle zuerst eine Antwort." : "Gib eine Zahl ein, zum Beispiel 1,61."; hilfe.classList.add("ist-fehler"); return; }
      const richtig = a.typ === "mc" ? antwort === a.richtig : Math.abs(antwort - a.loesung) <= a.toleranz + 1e-9;
      form.querySelectorAll("input").forEach(function (i) { i.disabled = true; });
      if (a.typ === "mc") form.querySelectorAll(".option").forEach(function (l) {
        const v = Number(l.querySelector("input").value);
        if (v === a.richtig) l.classList.add("ist-richtig"); else if (v === antwort) l.classList.add("ist-falsch");
      });
      hilfe.textContent = "";
      knopf.remove();
      form.append(el("p", { class: "urteil " + (richtig ? "urteil--richtig" : "urteil--falsch"), role: "status", text: richtig ? "Richtig." : "Leider nicht." }));
      if (typeof a.weg === "string") form.append(el("div", { class: "weg" }, [el("h3", { text: "Lösungsweg" }), k.mathe(a.weg, "p")]));
    });
    return form;
  }

  function schnappschuss(a, thema) {
    const s = { thema: thema && thema.titel, themaId: thema && thema.id, typ: a.typ, frage: a.frage, weg: a.weg };
    if (a.typ === "mc") { s.optionen = a.optionen; s.richtig = a.richtig; }
    else { s.loesung = a.loesung; s.toleranz = a.toleranz; }
    return s;
  }

  function teilenKnopf(a, thema) {
    const k = K();
    if (!k || !k.online || !k.nutzer() || !aufgabeAusSchnappschuss(schnappschuss(a, thema))) return null;
    return k.el("button", { class: "btn btn--quiet", type: "button", text: "Aufgabe teilen", onclick: function () { teilenDialog(a, thema); } });
  }

  function teilenDialog(a, thema) {
    const k = K(), el = k.el;
    const ich = k.nutzer().id;
    const auswahl = el("select", { id: "teilen-an", required: "" }, [el("option", { value: "", text: "Wird geladen …" })]);
    const text = el("textarea", { id: "teilen-text", rows: "3", maxlength: "1000", placeholder: "Zum Beispiel: Wie kommt man hier auf die Lösung?" });
    const meldung = el("p", { class: "feld__hilfe", "aria-live": "polite" });
    const senden = el("button", { class: "btn btn--primary", type: "submit", text: "Senden" });
    const abbrechen = el("button", { class: "btn btn--quiet", type: "button", text: "Abbrechen", onclick: function () { dlg.close(); } });
    const form = el("form", { class: "dialog__form", novalidate: "" }, [
      el("h2", { id: "teilen-titel", text: "Aufgabe teilen" }),
      aufgabeKarte(schnappschuss(a, thema)),
      el("div", { class: "feld feld--breit" }, [el("label", { for: "teilen-an", text: "An" }), auswahl]),
      el("div", { class: "feld feld--breit" }, [el("label", { for: "teilen-text", text: "Nachricht (freiwillig)" }), text]),
      meldung,
      el("div", { class: "aktionen" }, [senden, abbrechen])
    ]);
    form.querySelector(".geteilt .aktionen").remove();
    const dlg = el("dialog", { class: "dialog", "aria-labelledby": "teilen-titel" }, [form]);
    dlg.addEventListener("close", function () { dlg.remove(); });
    document.body.append(dlg);
    dlg.showModal();

    personenLaden().then(function (p) {
      const andere = Array.from(p.values()).filter(function (x) { return x.id !== ich; });
      auswahl.replaceChildren.apply(auswahl, [el("option", { value: "", text: andere.length ? "Person wählen" : "Noch niemand sonst im Kurs" })]
        .concat(andere.map(function (x) { return el("option", { value: x.id, text: x.name }); })));
      if (chatPartner && p.has(chatPartner)) auswahl.value = chatPartner;
      auswahl.focus();
    }).catch(function (f) { meldung.textContent = k.fehlerText(f); meldung.classList.add("ist-fehler"); });

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      meldung.classList.add("ist-fehler");
      if (!auswahl.value) { meldung.textContent = "Wähle aus, wem du die Aufgabe schickst."; auswahl.focus(); return; }
      senden.disabled = true;
      senden.setAttribute("aria-busy", "true");
      const antwort = await k.sb.from("nachrichten").insert({ an: auswahl.value, text: text.value.trim() || null, aufgabe: schnappschuss(a, thema) });
      senden.removeAttribute("aria-busy");
      if (antwort.error) { senden.disabled = false; meldung.textContent = k.fehlerText(antwort.error); return; }
      const name = personen.get(auswahl.value) ? personen.get(auswahl.value).name : "";
      meldung.classList.remove("ist-fehler");
      meldung.textContent = "Geschickt" + (name ? " an " + name : "") + ".";
      setTimeout(function () { if (dlg.open) dlg.close(); }, 900);
    });
  }

  // ---------- Ansicht: Nachrichten (Inbox) ----------
  function ansichtNachrichten() {
    const k = K(), el = k.el;
    k.navMarkieren("nachrichten");
    if (!k.online) return nurOnline("Nachrichten");
    const ich = k.nutzer().id;
    const auswahl = el("select", { id: "neu-an" }, [el("option", { value: "", text: "Person wählen" })]);
    const neu = el("form", { class: "neu-form", onsubmit: function (e) {
      e.preventDefault();
      if (auswahl.value) location.hash = "#chat-" + auswahl.value;
    } }, [
      el("label", { for: "neu-an", text: "Neue Nachricht an" }),
      el("div", { class: "feld__zeile" }, [auswahl, el("button", { class: "btn btn--quiet", type: "submit", text: "Schreiben" })])
    ]);
    const blatt = el("section", { class: "sheet", "aria-label": "Unterhaltungen", "aria-live": "polite" }, [
      el("div", { class: "skelett", "aria-hidden": "true" }, [1, 2, 3].map(function () { return el("span"); }))
    ]);
    k.seite([
      el("div", { class: "kopf kopf--schmal" }, [
        el("h1", { text: "Nachrichten" }),
        el("p", { class: "lead", text: "Schreib den anderen aus dem Kurs oder schick ihnen eine Aufgabe zum Knobeln." })
      ]),
      neu,
      blatt
    ], "Nachrichten");

    function laden() {
      Promise.all([
        personenLaden(true),
        k.sb.from("nachrichten").select("id, von, an, text, aufgabe, gesendet_am, gelesen_am").order("gesendet_am", { ascending: false }).limit(500)
      ]).then(function (r) {
        if (location.hash !== "#nachrichten") return;
        const p = r[0], n = r[1];
        if (n.error) throw n.error;
        auswahl.replaceChildren.apply(auswahl, [el("option", { value: "", text: "Person wählen" })].concat(
          Array.from(p.values()).filter(function (x) { return x.id !== ich; }).map(function (x) { return el("option", { value: x.id, text: x.name }); })));
        const gespraeche = new Map();
        n.data.forEach(function (m) {
          const partner = m.von === ich ? m.an : m.von;
          if (!gespraeche.has(partner)) gespraeche.set(partner, { letzte: m, neu: 0 });
          if (m.an === ich && !m.gelesen_am) gespraeche.get(partner).neu++;
        });
        ungelesen = Array.from(gespraeche.values()).reduce(function (s, g) { return s + g.neu; }, 0);
        badge();
        if (!gespraeche.size) {
          blatt.replaceChildren(el("div", { class: "leer" }, [el("p", { text: "Noch keine Nachrichten. Wähl oben jemanden aus oder teile eine Aufgabe aus einer Runde." })]));
          return;
        }
        blatt.replaceChildren(el("ul", { class: "inbox" }, Array.from(gespraeche.entries()).map(function (e) {
          const person = p.get(e[0]) || { name: "Unbekannt" };
          const g = e[1];
          return el("li", { class: g.neu ? "ist-neu" : "" }, [
            el("a", { class: "inbox__zeile", href: "#chat-" + e[0] }, [
              avatar(person, 44),
              el("span", { class: "inbox__text" }, [
                el("span", { class: "inbox__name", text: person.name }),
                el("span", { class: "inbox__vorschau" }, [g.letzte.von === ich ? "Du: " : "", vorschau(g.letzte)])
              ]),
              el("span", { class: "inbox__meta" }, [
                el("span", { class: "inbox__zeit", text: wann(g.letzte.gesendet_am) }),
                g.neu ? el("span", { class: "badge", text: String(g.neu), "aria-label": g.neu + " ungelesen" }) : null
              ])
            ])
          ]);
        })));
      }).catch(function (f) { blatt.replaceChildren(fehlerBlock(f, laden)); });
    }
    laden();
  }

  // ---------- Ansicht: Chat ----------
  function ansichtChat(partnerId) {
    const k = K(), el = k.el;
    k.navMarkieren("nachrichten");
    if (!k.online) return nurOnline("Nachrichten");
    const ich = k.nutzer().id;
    if (partnerId === ich) { location.hash = "#profil"; return; }
    chatPartner = partnerId;

    const titel = el("h1", { text: "Nachrichten" });
    const kopfAvatar = el("span");
    const liste = el("ol", { class: "chat__liste", "aria-live": "polite", "aria-label": "Verlauf" });
    const text = el("textarea", { id: "chat-text", rows: "2", maxlength: "1000", placeholder: "Nachricht schreiben", "aria-label": "Nachricht" });
    const senden = el("button", { class: "btn btn--primary", type: "submit", text: "Senden" });
    const meldung = el("p", { class: "feld__hilfe ist-fehler", "aria-live": "polite" });
    const form = el("form", { class: "chat__eingabe", novalidate: "" }, [text, senden]);
    const blatt = el("section", { class: "sheet chat" }, [liste, meldung, form]);
    k.seite([
      el("div", { class: "runde__kopf" }, [
        el("a", { class: "zurueck", href: "#nachrichten", text: "Alle Nachrichten" }),
        el("div", { class: "chat__kopf" }, [kopfAvatar, titel])
      ]),
      blatt
    ], "Nachrichten");

    let letzterTag = null;
    function anhaengen(n) {
      if (liste.querySelector('[data-id="' + n.id + '"]')) return;
      const tag = tagFormat.format(new Date(n.gesendet_am));
      if (tag !== letzterTag) {
        letzterTag = tag;
        liste.append(el("li", { class: "chat__tag", text: tag === heute() ? "Heute" : tag === tagPlus(heute(), -1) ? "Gestern" : datumFormat.format(new Date(n.gesendet_am)) }));
      }
      const eigen = n.von === ich;
      const inhalt = [];
      if (n.aufgabe) inhalt.push(aufgabeKarte(n.aufgabe));
      if (n.text) inhalt.push(el("p", { class: "nachricht__text", text: n.text }));
      inhalt.push(el("time", { class: "nachricht__zeit", datetime: n.gesendet_am, text: zeitFormat.format(new Date(n.gesendet_am)) }));
      liste.append(el("li", { class: "nachricht " + (eigen ? "nachricht--eigen" : "nachricht--fremd"), "data-id": String(n.id) }, [
        el("span", { class: "visually-hidden", text: eigen ? "Du: " : (personen.get(n.von) || { name: "" }).name + ": " }),
        el("div", { class: "nachricht__blase" }, inhalt)
      ]));
    }
    function nachUnten() { liste.scrollTop = liste.scrollHeight; }
    chatAnhaengen = function (n) { anhaengen(n); nachUnten(); };

    function laden() {
      liste.replaceChildren(el("li", { class: "laden", text: "Nachrichten werden geladen." }));
      Promise.all([
        personenLaden(),
        k.sb.from("nachrichten").select("id, von, an, text, aufgabe, gesendet_am, gelesen_am")
          .or("and(von.eq." + ich + ",an.eq." + partnerId + "),and(von.eq." + partnerId + ",an.eq." + ich + ")")
          .order("gesendet_am", { ascending: false }).limit(200)
      ]).then(function (r) {
        if (chatPartner !== partnerId) return;
        const person = r[0].get(partnerId);
        if (!person) { liste.replaceChildren(el("li", { class: "leer", text: "Diese Person gibt es im Kurs nicht." })); form.hidden = true; return; }
        titel.textContent = person.name;
        kopfAvatar.replaceWith(avatar(person, 40));
        document.title = person.name + " – Mathe-Vorabi";
        if (r[1].error) throw r[1].error;
        liste.replaceChildren();
        letzterTag = null;
        const verlauf = r[1].data.slice().reverse();
        if (!verlauf.length) liste.append(el("li", { class: "chat__leer", text: "Schreib " + person.name + " die erste Nachricht." }));
        verlauf.forEach(anhaengen);
        nachUnten();
        if (verlauf.some(function (n) { return n.an === ich && !n.gelesen_am; })) {
          k.sb.rpc("als_gelesen_markieren", { p_von: partnerId }).then(ungelesenLaden);
        }
        text.focus();
      }).catch(function (f) { liste.replaceChildren(el("li", null, [fehlerBlock(f, laden)])); });
    }

    async function abschicken() {
      const inhalt = text.value.trim();
      if (!inhalt) { text.focus(); return; }
      senden.disabled = true;
      senden.setAttribute("aria-busy", "true");
      meldung.textContent = "";
      const a = await k.sb.from("nachrichten").insert({ an: partnerId, text: inhalt }).select().single();
      senden.disabled = false;
      senden.removeAttribute("aria-busy");
      if (a.error) { meldung.textContent = k.fehlerText(a.error); return; }
      text.value = "";
      const leerHinweis = liste.querySelector(".chat__leer");
      if (leerHinweis) leerHinweis.remove();
      chatAnhaengen(a.data);
      text.focus();
    }
    form.addEventListener("submit", function (e) { e.preventDefault(); abschicken(); });
    text.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); abschicken(); }
    });
    laden();
  }

  // ---------- Ansicht: eigenes Profil ----------
  function wochenStreifen(tage) {
    const el = K().el;
    const h = heute();
    const zellen = [];
    for (let i = 13; i >= 0; i--) {
      const t = tagPlus(h, -i);
      const d = tage[t];
      const wochentag = new Date(t + "T12:00:00Z").toLocaleDateString("de-DE", { weekday: "short", timeZone: "UTC" });
      zellen.push(el("li", { class: "tage__zelle" + (d ? " ist-gelernt" : "") + (t === h ? " ist-heute" : ""),
        title: datumFormat.format(new Date(t + "T12:00:00Z")) + (d ? ": " + d.runden + (d.runden === 1 ? " Runde, " : " Runden, ") + d.xp + " XP" : ": nicht gelernt") }, [
        el("span", { class: "tage__wt", text: wochentag.replace(".", "") }),
        el("span", { class: "tage__punkt", "aria-hidden": "true" }),
        el("span", { class: "visually-hidden", text: d ? "gelernt, " + d.xp + " XP" : "nicht gelernt" })
      ]));
    }
    return el("ol", { class: "tage", "aria-label": "Die letzten 14 Tage" }, zellen);
  }

  function ansichtProfil() {
    const k = K(), el = k.el;
    k.navMarkieren("profil");
    const s = k.stand();
    const st = streakStand();

    const bildHuelle = el("div", { class: "profil__bild" });
    function bildZeichnen() {
      bildHuelle.replaceChildren(avatar({ name: s.name || "Du", avatarPfad: s.avatarPfad, avatarDaten: s.avatarDaten }, 112));
      entfernen.hidden = !(s.avatarPfad || s.avatarDaten);
      kopfProfil();
    }
    const datei = el("input", { type: "file", accept: "image/jpeg,image/png,image/webp,image/heic,image/*", id: "profilbild-datei", class: "visually-hidden" });
    const waehlen = el("label", { class: "btn btn--primary", for: "profilbild-datei", text: "Bild wählen" });
    const entfernen = el("button", { class: "btn btn--quiet", type: "button", text: "Bild entfernen" });
    const bildMeldung = el("p", { class: "feld__hilfe", "aria-live": "polite" });
    datei.addEventListener("change", async function () {
      const f = datei.files && datei.files[0];
      datei.value = "";
      if (!f) return;
      bildMeldung.classList.remove("ist-fehler");
      bildMeldung.textContent = "Bild wird hochgeladen.";
      try { await profilbildSetzen(f); bildMeldung.textContent = "Neues Profilbild gespeichert."; bildZeichnen(); }
      catch (fehler) { bildMeldung.classList.add("ist-fehler"); bildMeldung.textContent = k.fehlerText(fehler); }
    });
    entfernen.addEventListener("click", async function () {
      entfernen.disabled = true;
      try { await profilbildEntfernen(); bildMeldung.textContent = "Profilbild entfernt."; bildZeichnen(); }
      catch (fehler) { bildMeldung.classList.add("ist-fehler"); bildMeldung.textContent = k.fehlerText(fehler); }
      entfernen.disabled = false;
    });

    const nameInput = el("input", { id: "profil-name", type: "text", maxlength: "24", autocomplete: "nickname", value: s.name || "" });
    const nameMeldung = el("p", { class: "feld__hilfe", "aria-live": "polite" });
    const nameForm = el("form", { class: "name-form name-form--profil", novalidate: "" }, [
      el("label", { for: "profil-name", text: "Name in der Rangliste" }),
      el("div", { class: "feld__zeile" }, [nameInput, el("button", { class: "btn btn--quiet", type: "submit", text: "Speichern" })]),
      nameMeldung
    ]);
    nameForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      const v = nameInput.value.trim();
      nameMeldung.classList.add("ist-fehler");
      if (!v) { nameMeldung.textContent = "Der Name darf nicht leer sein."; nameInput.focus(); return; }
      if (k.online) {
        const a = await k.sb.from("profile").update({ name: v }).eq("id", k.nutzer().id);
        if (a.error) { nameMeldung.textContent = k.fehlerText(a.error); return; }
        personenGeladen = null;
      }
      s.name = v;
      k.sichern();
      nameMeldung.classList.remove("ist-fehler");
      nameMeldung.textContent = "Gespeichert.";
      bildZeichnen();
    });

    const tageHuelle = el("div", null, [el("p", { class: "laden", text: "Lerntage werden geladen." })]);
    k.seite([
      el("div", { class: "kopf kopf--schmal" }, [el("h1", { text: "Dein Profil" })]),
      el("section", { class: "sheet profil", "aria-label": "Profilbild und Name" }, [
        el("div", { class: "profil__oben" }, [
          bildHuelle,
          el("div", { class: "profil__knoepfe" }, [
            el("div", { class: "aktionen" }, [datei, waehlen, entfernen]),
            el("p", { class: "sheet__meta", text: k.online ? "Alle aus dem Kurs sehen dein Bild. Es wird quadratisch zugeschnitten." : "Lokaler Modus: Das Bild bleibt in diesem Browser." }),
            bildMeldung
          ])
        ]),
        nameForm
      ]),
      el("section", { class: "sheet", "aria-labelledby": "streak-titel" }, [
        el("div", { class: "sheet__kopf" }, [
          el("h2", { id: "streak-titel", text: "Streak" }),
          el("p", { class: "sheet__meta", text: st.heuteErledigt ? "Heute erledigt" : "Heute noch offen" })
        ]),
        el("dl", { class: "stand stand--streak" }, [
          el("div", null, [el("dt", { text: "Aktuell" }), el("dd", { class: "num" }, [flamme(), String(st.tage)])]),
          el("div", null, [el("dt", { text: "Längster" }), el("dd", { class: "num", text: String(Math.max(st.laengste, st.tage)) })]),
          el("div", null, [el("dt", { text: "Level" }), el("dd", { class: "num", text: String(k.level(s.xp)) })]),
          el("div", null, [el("dt", { text: "XP" }), el("dd", { class: "num", text: k.zahl(s.xp) })])
        ]),
        tageHuelle,
        el("p", { class: "sheet__fuss", text: "Jeder Tag mit mindestens einer gespeicherten Runde zählt. Der Tag endet um Mitternacht deutscher Zeit." })
      ])
    ], "Profil");
    bildZeichnen();

    if (!k.online) { tageHuelle.replaceChildren(wochenStreifen(s.lerntage || {})); return; }
    k.sb.from("lerntage").select("tag, xp, runden").gte("tag", tagPlus(heute(), -13)).then(function (a) {
      if (a.error) { tageHuelle.replaceChildren(fehlerBlock(a.error)); return; }
      const tage = {};
      a.data.forEach(function (r) { tage[r.tag] = r; });
      tageHuelle.replaceChildren(wochenStreifen(tage));
    });
  }

  // ---------- Ansicht: Profil von jemand anderem ----------
  function ansichtPerson(id) {
    const k = K(), el = k.el;
    k.navMarkieren("rangliste");
    if (!k.online) { location.hash = "#profil"; return; }
    if (id === k.nutzer().id) { location.hash = "#profil"; return; }
    const blatt = el("section", { class: "sheet profil", "aria-live": "polite" }, [el("p", { class: "laden", text: "Profil wird geladen." })]);
    const titel = el("h1", { text: "Profil" });
    k.seite([el("div", { class: "runde__kopf" }, [el("a", { class: "zurueck", href: "#rangliste", text: "Rangliste" }), titel]), blatt], "Profil");
    personenLaden(true).then(function (p) {
      const x = p.get(id);
      if (!x) { blatt.replaceChildren(el("p", { text: "Diese Person gibt es im Kurs nicht." })); return; }
      titel.textContent = x.name;
      document.title = x.name + " – Mathe-Vorabi";
      blatt.replaceChildren(
        el("div", { class: "profil__oben" }, [
          el("div", { class: "profil__bild" }, [avatar(x, 112)]),
          el("dl", { class: "stand stand--streak" }, [
            el("div", null, [el("dt", { text: "Streak" }), el("dd", { class: "num" }, [flamme(), String(x.streak)])]),
            el("div", null, [el("dt", { text: "Längster" }), el("dd", { class: "num", text: String(Math.max(x.laengste, x.streak)) })]),
            el("div", null, [el("dt", { text: "Level" }), el("dd", { class: "num", text: String(k.level(x.xp)) })]),
            el("div", null, [el("dt", { text: "XP" }), el("dd", { class: "num", text: k.zahl(x.xp) })])
          ])
        ]),
        el("div", { class: "aktionen" }, [el("a", { class: "btn btn--primary", href: "#chat-" + x.id, text: "Nachricht schreiben" }),
          window.MatheDuell ? el("a", { class: "btn", href: "#duell-neu-" + x.id, text: "Zum Duell herausfordern" }) : null])
      );
    }).catch(function (f) { blatt.replaceChildren(fehlerBlock(f, function () { ansichtPerson(id); })); });
  }

  // ---------- Router ----------
  const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
  function route(h) {
    let m;
    if (!(m = h.match(new RegExp("^chat-(" + UUID + ")$")))) { chatPartner = null; chatAnhaengen = null; }
    if (h === "nachrichten") { ansichtNachrichten(); return true; }
    if (m) { ansichtChat(m[1]); return true; }
    if (h === "profil") { ansichtProfil(); return true; }
    if ((m = h.match(new RegExp("^person-(" + UUID + ")$")))) { ansichtPerson(m[1]); return true; }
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
    avatar: avatar
  };
})();
