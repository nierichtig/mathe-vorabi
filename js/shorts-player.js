// Mathe-Shorts: zeichnet ein Video-Skript (9:16, 1080 × 1920) zu jedem Zeitpunkt t.
// Alles hängt nur von t ab, deshalb lässt sich das Video abspielen, spulen und Bild für Bild aufnehmen.
// Benutzt von js/shorts.js (App) und werkzeuge/shorts/player.html (Vorschau und Aufnahme).
//
//   const v = ShortsPlayer.erzeuge(buehnenElement, gebautesSkript);
//   await v.bereit();   // Schriften laden, zu breite Formeln verkleinern
//   v.zeige(t);         // Sekunden ab Start
//   v.gesamt            // Länge in Sekunden
(function () {
  "use strict";

  const W = 1080, H = 1920;
  const CW = 872, CH = 680; // Zeichenfläche des Graphen
  const FARBEN = {
    tinte: "#1b1f27", leise: "#6a6f78", blau: "#2f68c9", minze: "#3f9d6a",
    koralle: "#d9544d", sand: "#b7843b", marker: "#f4d63e", papier: "#fffdf8"
  };
  const THEMA = { analysis: "blau", integral: "minze", integralrechnung: "minze", geometrie: "sand", stochastik: "koralle" };

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
  const easeInOut = x => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const lerp = (a, b, p) => a + (b - a) * p;
  const farbe = (name, alpha) => {
    const hex = FARBEN[name] || name || FARBEN.tinte;
    if (alpha == null || hex[0] !== "#") return hex;
    const n = parseInt(hex.slice(1), 16);
    return `rgb(${n >> 16} ${(n >> 8) & 255} ${n & 255} / ${alpha})`;
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tex = s => window.katex ? window.katex.renderToString(s, { throwOnError: false, displayMode: true }) : esc(s);
  const komma = (v, n = 2) => v.toFixed(n).replace(".", ",").replace("-", "−");
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  // Zeitangabe in einer Szene: Zahl (Sekunden ab Szenenstart) oder ein Wort aus dem Sprechertext.
  // "Wort" = erstes Vorkommen, "Wort#2" = zweites. Die Zeit wird über die Zeichenposition geschätzt.
  function zeitVon(sz, wert, standard) {
    if (wert == null) return standard;
    if (typeof wert === "number") return wert;
    const [wort, nr] = String(wert).split("#");
    const text = sz.sprecher.toLowerCase();
    let i = -1;
    for (let k = 0; k < (+nr || 1); k++) { i = text.indexOf(wort.toLowerCase(), i + 1); if (i < 0) break; }
    if (i < 0) { console.warn("Wort nicht im Sprechertext:", wert); return standard; }
    return sz.sprechen_ab + sz.sprechdauer * i / text.length;
  }

  function markiere(text, wort) {
    const t = esc(text);
    if (!wort) return t;
    const w = esc(wort), i = t.indexOf(w);
    return i < 0 ? t : t.slice(0, i) + "<mark>" + w + "</mark>" + t.slice(i + w.length);
  }

  function phrasen(text) {
    const raus = [];
    for (const t of text.match(/[^.?!:]+[.?!:]?/g).map(s => s.trim()).filter(Boolean)) {
      if (t.length <= 64 || !t.includes(",")) { raus.push(t); continue; }
      let akt = "";
      for (const s of t.split(/,\s*/)) {
        const neu = akt ? akt + ", " + s : s;
        if (neu.length > 60 && akt) { raus.push(akt + ","); akt = s; } else akt = neu;
      }
      if (akt) raus.push(akt);
    }
    return raus;
  }

  function funktionen(graph) {
    const f = {};
    Object.entries((graph && graph.funktionen) || {}).forEach(([k, ausdruck]) => {
      // eslint-disable-next-line no-new-func
      f[k] = new Function("x", `with (Math) { return (${ausdruck}); }`);
    });
    return f;
  }

  const schluessel = o => o.id || o.typ + ":" + JSON.stringify([o.f, o.g, o.x, o.y, o.x0, o.a, o.b, o.von, o.nach, o.m, o.text]);

  // ---------------- Graph ----------------
  function zeichneGraph(ctx, V, i, lt) {
    const sz = V.szenen[i], vor = V.szenen[i - 1];
    const b = sz.buehne, vb = vor && vor.buehne.typ === "graph" ? vor.buehne : null;
    const G = V.graph, F = V.f;
    const schrift = V.schrift;

    // Bereich, bei Wechsel weich überblenden
    const ziel = b.bereich || G.bereich;
    const alt = vb ? (vb.bereich || G.bereich) : ziel;
    const p = easeInOut(lt / 0.8);
    const bx = [lerp(alt.x[0], ziel.x[0], p), lerp(alt.x[1], ziel.x[1], p)];
    const by = [lerp(alt.y[0], ziel.y[0], p), lerp(alt.y[1], ziel.y[1], p)];
    const rand = 36;
    const X = x => rand + (x - bx[0]) / (bx[1] - bx[0]) * (CW - 2 * rand);
    const Y = y => CH - rand - (y - by[0]) / (by[1] - by[0]) * (CH - 2 * rand);

    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, CW, CH);
    ctx.lineCap = "round"; ctx.lineJoin = "round";

    const achsen = (b.achsen ?? G.achsen) !== false;
    if (achsen) {
      const st = b.schritt || G.schritt || { x: 1, y: 1 };
      ctx.lineWidth = 1.5; ctx.strokeStyle = farbe("tinte", 0.07);
      for (let x = Math.ceil(bx[0] / st.x) * st.x; x <= bx[1]; x += st.x) { ctx.beginPath(); ctx.moveTo(X(x), rand / 2); ctx.lineTo(X(x), CH - rand / 2); ctx.stroke(); }
      for (let y = Math.ceil(by[0] / st.y) * st.y; y <= by[1]; y += st.y) { ctx.beginPath(); ctx.moveTo(rand / 2, Y(y)); ctx.lineTo(CW - rand / 2, Y(y)); ctx.stroke(); }
      ctx.strokeStyle = farbe("tinte", 0.55); ctx.fillStyle = farbe("tinte", 0.55); ctx.lineWidth = 2.5;
      const y0 = clamp(Y(0), rand / 2, CH - rand / 2), x0 = clamp(X(0), rand / 2, CW - rand / 2);
      ctx.beginPath(); ctx.moveTo(rand / 2, y0); ctx.lineTo(CW - rand / 2, y0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(CW - rand / 2 + 2, y0); ctx.lineTo(CW - rand / 2 - 12, y0 - 7); ctx.lineTo(CW - rand / 2 - 12, y0 + 7); ctx.fill();
      if (!(b.nur_x_achse ?? G.nur_x_achse)) {
        ctx.beginPath(); ctx.moveTo(x0, CH - rand / 2); ctx.lineTo(x0, rand / 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x0, rand / 2 - 2); ctx.lineTo(x0 - 7, rand / 2 + 12); ctx.lineTo(x0 + 7, rand / 2 + 12); ctx.fill();
      }
      ctx.font = "500 26px " + schrift; ctx.fillStyle = FARBEN.leise;
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      const xb = b.x_beschriftung || G.x_beschriftung;
      if (xb) xb.forEach(([x, t]) => ctx.fillText(t, X(x), y0 + 10));
      else for (let x = Math.ceil(bx[0] / st.x) * st.x; x <= bx[1] + 1e-9; x += st.x) if (Math.abs(x) > 1e-9) ctx.fillText(komma(x, Number.isInteger(x) ? 0 : 1), X(x), y0 + 10);
      if (!(b.nur_x_achse ?? G.nur_x_achse)) {
        ctx.textAlign = "right"; ctx.textBaseline = "middle";
        for (let y = Math.ceil(by[0] / st.y) * st.y; y <= by[1] + 1e-9; y += st.y) if (Math.abs(y) > 1e-9) ctx.fillText(komma(y, Number.isInteger(y) ? 0 : 1), x0 - 12, Y(y));
      }
    }

    // Objekte: aktuelle Szene plus ausblendende aus der vorigen
    const jetzt = (b.objekte || []);
    const vorher = vb ? (vb.objekte || []) : [];
    const vorherKeys = new Set(vorher.map(schluessel));
    const jetztKeys = new Set(jetzt.map(schluessel));
    const liste = [];
    vorher.forEach(o => { if (!jetztKeys.has(schluessel(o)) && lt < 0.3) liste.push({ o, alpha: 1 - easeOut(lt / 0.3), fertig: true, sz: vor, lt: vor.dauer }); });
    jetzt.forEach(o => {
      const blieb = vorherKeys.has(schluessel(o));
      const start = zeitVon(sz, o.ab, 0.15);
      const alpha = blieb ? 1 : easeOut((lt - start) / 0.45);
      liste.push({ o, alpha, fertig: blieb, start: blieb ? -99 : start, sz, lt });
    });
    const ordnung = { flaeche: 0, streifen: 1, gerade: 2, tangente: 3, kurve: 4, sekante: 5, lot: 6, kante: 6, vektor: 7, winkel: 8, punkt: 9, knoten: 9, text: 10, chip: 11 };
    liste.sort((a, b2) => (ordnung[a.o.typ] ?? 5) - (ordnung[b2.o.typ] ?? 5));

    const D = { ctx, X, Y, bx, by, F, rand, schrift, zeitVon };
    let sekante = null;
    for (const e of liste) if (e.o.typ === "sekante") sekante = sekanteH(D, e);
    for (const e of liste) {
      if (e.alpha <= 0.001) continue;
      ctx.save();
      ctx.globalAlpha = clamp(e.alpha);
      const fn = ZEICHNER[e.o.typ];
      if (fn) fn(D, e, sekante);
      ctx.restore();
    }
  }

  function sekanteH(D, e) {
    const o = e.o, sz = e.sz;
    const [h0, h1] = Array.isArray(o.h) ? o.h : [o.h, o.h];
    const start = zeitVon(sz, o.von, 0.4);
    const ende = zeitVon(sz, o.bis, sz.sprechen_ab + sz.sprechdauer - 0.3);
    const h = e.fertig && e.lt === sz.dauer ? h1 : lerp(h0, h1, easeInOut((e.lt - start) / Math.max(0.5, ende - start)));
    const f = D.F[o.f];
    const m = (f(o.x0 + h) - f(o.x0)) / h;
    return { h, m };
  }

  function linie(D, pts, farbname, breite, opt = {}) {
    const { ctx } = D;
    if (opt.marker) {
      ctx.save(); ctx.globalAlpha *= 0.9; ctx.strokeStyle = FARBEN.marker; ctx.lineWidth = breite + 20;
      ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.restore();
    }
    ctx.strokeStyle = farbe(farbname); ctx.lineWidth = breite;
    if (opt.gestrichelt) ctx.setLineDash([14, 12]);
    ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    ctx.setLineDash([]);
  }

  function clipFlaeche(D) { D.ctx.beginPath(); D.ctx.rect(D.rand / 2, D.rand / 2, CW - D.rand, CH - D.rand); D.ctx.clip(); }

  function beschriftung(D, x, y, text, farbname, opt = {}) {
    const { ctx } = D;
    ctx.font = `${opt.gewicht || 600} ${opt.groesse || 34}px ${D.schrift}`;
    ctx.fillStyle = farbe(farbname || "tinte");
    ctx.textAlign = opt.ausrichtung || "left"; ctx.textBaseline = "middle";
    if (opt.hintergrund) {
      const w = ctx.measureText(text).width;
      const lx = opt.ausrichtung === "center" ? x - w / 2 : opt.ausrichtung === "right" ? x - w : x;
      ctx.save(); ctx.fillStyle = FARBEN.papier; ctx.globalAlpha *= 0.9;
      ctx.beginPath(); ctx.roundRect(lx - 8, y - 22, w + 16, 44, 10); ctx.fill(); ctx.restore();
    }
    ctx.fillText(text, x, y);
  }

  const ZEICHNER = {
    kurve(D, e) {
      const { ctx, X, Y, bx, F } = D, o = e.o, f = F[o.f];
      const von = o.von ?? bx[0], bis = o.bis ?? bx[1];
      const dauer = (o.zeichnen && o.zeichnen.dauer) || 1.8;
      const p = o.zeichnen && !e.fertig ? easeInOut((e.lt - e.start) / dauer) : 1;
      if (o.zeichnen && !e.fertig) ctx.globalAlpha = 1;
      if (p <= 0) return;
      ctx.save(); clipFlaeche(D);
      const pts = [];
      const ende = lerp(von, bis, p);
      for (let k = 0, n = 300; k <= n; k++) {
        const x = lerp(von, ende, k / n), y = f(x);
        if (Number.isFinite(y)) pts.push([X(x), Y(clamp(y, -1e4, 1e4))]);
      }
      linie(D, pts, o.farbe || "tinte", o.breite || 6, o);
      ctx.restore();
      if (o.label && p > 0.85) {
        ctx.globalAlpha *= (p - 0.85) / 0.15;
        const lx = o.label_x ?? lerp(von, bis, 0.85);
        beschriftung(D, X(lx) + (o.label_dx || 0), Y(f(lx)) + (o.label_dy ?? -36), o.label, o.farbe || "tinte", { groesse: 34, gewicht: 500, ausrichtung: o.label_ausrichtung || "right", hintergrund: true });
      }
    },
    punkt(D, e) {
      const { ctx, X, Y, F } = D, o = e.o;
      const x = o.x, y = o.y ?? F[o.f](o.x);
      const r = 11 * (0.6 + 0.4 * clamp(ctx.globalAlpha));
      ctx.fillStyle = FARBEN.papier; ctx.beginPath(); ctx.arc(X(x), Y(y), r + 4, 0, 7); ctx.fill();
      ctx.fillStyle = farbe(o.farbe || "tinte"); ctx.beginPath(); ctx.arc(X(x), Y(y), r, 0, 7); ctx.fill();
      if (o.name) {
        const s = o.seite || "links";
        const dx = s === "links" ? -18 : s === "rechts" ? 18 : 0, dy = s === "unten" ? 34 : s === "oben" ? -34 : -26;
        beschriftung(D, X(x) + dx, Y(y) + dy, o.name, o.farbe || "tinte", { ausrichtung: s === "links" ? "right" : s === "rechts" ? "left" : "center" });
      }
    },
    lot(D, e) {
      const { ctx, X, Y, F } = D, o = e.o;
      const y = o.y ?? F[o.f](o.x);
      ctx.setLineDash([6, 8]); ctx.strokeStyle = farbe(o.farbe || "tinte", 0.45); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(X(o.x), Y(y)); ctx.lineTo(X(o.x), Y(0)); ctx.stroke(); ctx.setLineDash([]);
    },
    gerade(D, e) {
      const { X, Y, bx } = D, o = e.o;
      let m = o.m, c = o.b;
      if (o.durch) { const [[x1, y1], [x2, y2]] = o.durch; m = (y2 - y1) / (x2 - x1); c = y1 - m * x1; }
      D.ctx.save(); clipFlaeche(D);
      if (o.senkrecht != null) linie(D, [[X(o.senkrecht), 0], [X(o.senkrecht), CH]], o.farbe || "leise", o.breite || 4, o);
      else linie(D, [[X(bx[0]), Y(m * bx[0] + c)], [X(bx[1]), Y(m * bx[1] + c)]], o.farbe || "leise", o.breite || 4, o);
      D.ctx.restore();
      if (o.label) beschriftung(D, X(o.label_x), Y(m * o.label_x + c) + (o.label_dy ?? -30), o.label, o.farbe || "leise", { groesse: 28, gewicht: 500, hintergrund: true });
    },
    tangente(D, e) {
      const { X, Y, bx, F } = D, o = e.o, f = F[o.f];
      const y0 = f(o.x0), m = o.m ?? (f(o.x0 + 1e-5) - f(o.x0 - 1e-5)) / 2e-5;
      const a = o.von ?? bx[0], b = o.bis ?? bx[1];
      D.ctx.save(); clipFlaeche(D);
      linie(D, [[X(a), Y(y0 + m * (a - o.x0))], [X(b), Y(y0 + m * (b - o.x0))]], o.farbe || "tinte", o.breite || 4, { marker: o.marker !== false, gestrichelt: o.gestrichelt });
      D.ctx.restore();
    },
    sekante(D, e, s) {
      const { ctx, X, Y, bx, F } = D, o = e.o, f = F[o.f];
      const { h, m } = s;
      const y0 = f(o.x0);
      ctx.save(); clipFlaeche(D);
      linie(D, [[X(bx[0]), Y(y0 + m * (bx[0] - o.x0))], [X(bx[1]), Y(y0 + m * (bx[1] - o.x0))]], o.farbe || "blau", 6);
      ctx.restore();
      const ah = clamp((h - 0.08) / 0.25);
      if (o.h_klammer !== false && ah > 0) {
        ctx.save(); ctx.globalAlpha *= ah;
        ctx.strokeStyle = farbe(o.farbe || "blau"); ctx.lineWidth = 3;
        const yy = Y(0) + 56;
        ctx.beginPath(); ctx.moveTo(X(o.x0), yy - 10); ctx.lineTo(X(o.x0), yy + 10); ctx.moveTo(X(o.x0), yy); ctx.lineTo(X(o.x0 + h), yy); ctx.moveTo(X(o.x0 + h), yy - 10); ctx.lineTo(X(o.x0 + h), yy + 10); ctx.stroke();
        ctx.setLineDash([6, 8]); ctx.strokeStyle = farbe(o.farbe || "blau", 0.5); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(X(o.x0 + h), Y(f(o.x0 + h))); ctx.lineTo(X(o.x0 + h), yy); ctx.stroke(); ctx.setLineDash([]);
        beschriftung(D, X(o.x0 + h / 2), yy + 24, "h", o.farbe || "blau", { ausrichtung: "center", groesse: 28 });
        ctx.restore();
      }
      const aq = clamp((h - 0.03) / 0.12);
      if (aq > 0) {
        ctx.save(); ctx.globalAlpha *= aq;
        ZEICHNER.punkt(D, { o: { x: o.x0 + h, y: f(o.x0 + h), name: o.q_name || "Q", farbe: o.farbe || "blau" } });
        ctx.restore();
      }
    },
    flaeche(D, e) {
      const { ctx, X, Y, F } = D, o = e.o, f = F[o.f], g = o.g ? F[o.g] : () => 0;
      const dauer = o.wachsen && o.wachsen.dauer || 1.6;
      const p = o.wachsen && !e.fertig ? easeInOut((e.lt - e.start) / dauer) : 1;
      if (o.wachsen && !e.fertig) ctx.globalAlpha = Math.min(1, ctx.globalAlpha * 3);
      const bis = lerp(o.a, o.b, p);
      if (bis <= o.a) return;
      ctx.save(); clipFlaeche(D);
      const n = 200;
      const teile = o.vorzeichen ? [[1, "minze"], [-1, "koralle"]] : [[0, o.farbe || "blau"]];
      for (const [vz, fb] of teile) {
        ctx.fillStyle = farbe(fb, o.deckkraft ?? 0.28);
        ctx.beginPath();
        for (let k = 0; k <= n; k++) {
          const x = lerp(o.a, bis, k / n);
          let y = f(x); const u = g(x);
          if (vz > 0) y = Math.max(y, u); if (vz < 0) y = Math.min(y, u);
          k ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y));
        }
        for (let k = n; k >= 0; k--) { const x = lerp(o.a, bis, k / n); ctx.lineTo(X(x), Y(g(x))); }
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    },
    streifen(D, e) {
      const { ctx, X, Y, F } = D, o = e.o, f = F[o.f];
      let n = o.n;
      if (Array.isArray(o.n)) {
        const start = zeitVon(e.sz, o.von, 0.4), ende = zeitVon(e.sz, o.bis, e.sz.sprechen_ab + e.sz.sprechdauer - 0.4);
        const p = e.fertig && e.lt === e.sz.dauer ? 1 : easeInOut((e.lt - start) / Math.max(0.5, ende - start));
        n = Math.round(Math.exp(lerp(Math.log(o.n[0]), Math.log(o.n[1]), p)));
      }
      const w = (o.b - o.a) / n;
      ctx.save(); clipFlaeche(D);
      for (let k = 0; k < n; k++) {
        const x = o.a + k * w, y = f(o.art === "links" ? x : x + w / 2);
        ctx.fillStyle = farbe(o.farbe || "minze", 0.32);
        ctx.fillRect(X(x), Math.min(Y(y), Y(0)), X(x + w) - X(x), Math.abs(Y(y) - Y(0)));
        if (n <= 60) { ctx.strokeStyle = farbe(o.farbe || "minze", 0.9); ctx.lineWidth = n > 24 ? 1 : 2; ctx.strokeRect(X(x), Math.min(Y(y), Y(0)), X(x + w) - X(x), Math.abs(Y(y) - Y(0))); }
      }
      ctx.restore();
      if (o.zaehler) beschriftung(D, D.rand + 24, D.rand + 30, `n = ${n}`, o.farbe || "minze", { ausrichtung: "left", groesse: 36, hintergrund: true });
    },
    chip(D, e, s) {
      const { ctx } = D, o = e.o;
      let text = o.text || "";
      if (s) text = text.replace("{m}", komma(s.m)).replace("{h}", komma(s.h));
      ctx.font = "600 34px ui-monospace, Menlo, monospace";
      const breite = ctx.measureText(text).width + 40, hoehe = 60;
      const ecke = o.ecke || "unten-rechts";
      const bxp = ecke.endsWith("rechts") ? CW - D.rand - 8 - breite : D.rand + 64;
      const byp = ecke.startsWith("oben") ? D.rand + 8 : D.Y(0) - 92;
      const voll = o.farbe === "marker";
      ctx.fillStyle = voll ? FARBEN.marker : farbe(o.farbe || "blau", 0.1);
      ctx.beginPath(); ctx.roundRect(bxp, o.y != null ? D.Y(o.y) : byp, breite, hoehe, 14); ctx.fill();
      ctx.fillStyle = voll ? FARBEN.tinte : farbe(o.farbe || "blau");
      ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText(text, bxp + 20, (o.y != null ? D.Y(o.y) : byp) + 31);
    },
    vektor(D, e) {
      const { ctx, X, Y } = D, o = e.o;
      const p = o.zeichnen && !e.fertig ? easeInOut((e.lt - e.start) / 0.7) : 1;
      const [x1, y1] = o.von || [0, 0], x2 = lerp(x1, o.nach[0], p), y2 = lerp(y1, o.nach[1], p);
      const a = Math.atan2(Y(y2) - Y(y1), X(x2) - X(x1)), L = 26;
      const fb = farbe(o.farbe || "blau");
      ctx.strokeStyle = fb; ctx.fillStyle = fb; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(X(x1), Y(y1)); ctx.lineTo(X(x2) - Math.cos(a) * L * 0.6, Y(y2) - Math.sin(a) * L * 0.6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X(x2), Y(y2)); ctx.lineTo(X(x2) - L * Math.cos(a - 0.4), Y(y2) - L * Math.sin(a - 0.4)); ctx.lineTo(X(x2) - L * Math.cos(a + 0.4), Y(y2) - L * Math.sin(a + 0.4)); ctx.closePath(); ctx.fill();
      if (o.name && p > 0.9) {
        const mx = (X(x1) + X(x2)) / 2, my = (Y(y1) + Y(y2)) / 2, nx = -Math.sin(a), ny = Math.cos(a), s = o.seite === "rechts" ? -1 : 1;
        beschriftung(D, mx + nx * 34 * s, my + ny * 34 * s, o.name, o.farbe || "blau", { ausrichtung: "center", groesse: 36, hintergrund: true });
      }
    },
    winkel(D, e) {
      const { ctx, X, Y } = D, o = e.o;
      const [px, py] = o.bei;
      const ua = [X(px + o.a[0]) - X(px), Y(py + o.a[1]) - Y(py)], ub = [X(px + o.b[0]) - X(px), Y(py + o.b[1]) - Y(py)];
      const na = Math.hypot(...ua), nb = Math.hypot(...ub), r = o.r || 34;
      const ea = [ua[0] / na * r, ua[1] / na * r], eb = [ub[0] / nb * r, ub[1] / nb * r];
      ctx.strokeStyle = farbe(o.farbe || "tinte"); ctx.lineWidth = 3;
      if (o.rechter !== false) {
        ctx.fillStyle = farbe(o.farbe || "marker", 0.5);
        ctx.beginPath(); ctx.moveTo(X(px) + ea[0], Y(py) + ea[1]); ctx.lineTo(X(px) + ea[0] + eb[0], Y(py) + ea[1] + eb[1]); ctx.lineTo(X(px) + eb[0], Y(py) + eb[1]); ctx.lineTo(X(px), Y(py)); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(X(px) + ea[0], Y(py) + ea[1]); ctx.lineTo(X(px) + ea[0] + eb[0], Y(py) + ea[1] + eb[1]); ctx.lineTo(X(px) + eb[0], Y(py) + eb[1]); ctx.stroke();
      } else {
        const w1 = Math.atan2(ua[1], ua[0]), w2 = Math.atan2(ub[1], ub[0]);
        ctx.beginPath(); ctx.arc(X(px), Y(py), r, Math.min(w1, w2), Math.max(w1, w2)); ctx.stroke();
      }
      if (o.text) beschriftung(D, X(px) + (ea[0] + eb[0]) * 1.6, Y(py) + (ea[1] + eb[1]) * 1.6, o.text, o.farbe || "tinte", { ausrichtung: "center", groesse: 28 });
    },
    text(D, e) {
      const o = e.o;
      beschriftung(D, D.X(o.x), D.Y(o.y), o.text, o.farbe || "tinte", { ausrichtung: o.ausrichtung || "center", groesse: o.groesse || 38, gewicht: o.gewicht || 600, hintergrund: o.hintergrund });
    },
    kante(D, e) {
      const { ctx, X, Y } = D, o = e.o;
      const p = o.zeichnen && !e.fertig ? easeInOut((e.lt - e.start) / 0.5) : 1;
      const [x1, y1] = o.von, x2 = lerp(x1, o.nach[0], p), y2 = lerp(y1, o.nach[1], p);
      linie(D, [[X(x1), Y(y1)], [X(x2), Y(y2)]], o.farbe || "tinte", o.breite || 4, o);
      if (o.text && p > 0.9) {
        const mx = (X(x1) + X(o.nach[0])) / 2, my = (Y(y1) + Y(o.nach[1])) / 2;
        const oben = (o.seite || (o.nach[1] > y1 ? "oben" : "unten")) === "oben";
        beschriftung(D, mx, my + (oben ? -32 : 32), o.text, o.text_farbe || "leise", { ausrichtung: "center", groesse: 34, gewicht: 500, hintergrund: true });
      }
    },
    knoten(D, e) {
      const { ctx, X, Y } = D, o = e.o;
      const r = o.r || 34;
      ctx.fillStyle = FARBEN.papier;
      ctx.beginPath(); ctx.arc(X(o.x), Y(o.y), r, 0, 7); ctx.fill();
      ctx.fillStyle = o.farbe ? farbe(o.farbe, 0.16) : FARBEN.papier;
      ctx.strokeStyle = farbe(o.farbe || "tinte"); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(X(o.x), Y(o.y), r, 0, 7); ctx.fill(); ctx.stroke();
      beschriftung(D, X(o.x), Y(o.y) + 1, o.text, o.farbe || "tinte", { ausrichtung: "center", groesse: o.groesse || 36 });
      if (o.rechts) beschriftung(D, X(o.x) + r + 18, Y(o.y), o.rechts, o.rechts_farbe || "tinte", { groesse: 30, gewicht: 500 });
    }
  };

  // ---------------- Aufbau ----------------
  function erzeuge(buehne, skript) {
    buehne.classList.add("short-buehne");
    buehne.replaceChildren();
    const z = skript.zeiten;
    const szenen = skript.szenen.map((s, i) => Object.assign({}, s, z.szenen[i]));
    const thema = THEMA[skript.thema] || "blau";
    buehne.style.setProperty("--short-farbe", FARBEN[thema]);

    const fort = el("div", "short-fortschritt");
    const balken = szenen.map(() => { const s = el("span"); const i = el("i"); s.append(i); fort.append(s); return i; });
    buehne.append(fort, el("div", "short-kicker", esc(skript.kicker || "")));
    const titel = szenen.map(s => { const d = el("div", "short-titel", markiere(s.titel, s.markiert)); buehne.append(d); return d; });

    const karte = el("div", "short-karte");
    buehne.append(karte);
    const graphEbene = el("div", "short-ebene");
    const canvas = el("canvas", "short-graph");
    canvas.width = CW * 2; canvas.height = CH * 2;
    const formelzone = el("div", "short-formelzone");
    graphEbene.append(canvas, formelzone);
    karte.append(graphEbene);

    const ebenen = szenen.map(s => {
      const b = s.buehne;
      if (b.typ === "graph") {
        const f = el("div", "", b.formel ? tex(b.formel) : "");
        formelzone.append(f);
        return { typ: "graph", root: graphEbene, formel: f };
      }
      const root = el("div", "short-ebene");
      karte.append(root);
      if (b.typ === "formel") {
        const m = el("div", "short-mitte");
        const f = el("div", "short-gross", tex(b.tex));
        m.append(f);
        const u = el("div", "short-unter", b.unter ? markiere(b.unter, b.unter_markiert || b.unter.split(",")[0]) : "");
        root.append(m, u);
        return { typ: "formel", root, f, u };
      }
      if (b.typ === "rechnung") {
        const box = el("div", "short-zeilen");
        const zeilen = b.zeilen.map((zl, k) => { const d = el("div", k === b.markiert_zeile ? "short-zeile-markiert" : "", tex(zl)); box.append(d); return d; });
        root.append(box);
        return { typ: "rechnung", root, zeilen };
      }
      if (b.typ === "liste") {
        const box = el("ol", "short-liste");
        const zeilen = b.punkte.map((p, k) => {
          const li = el("li", "", `<span class="short-nr">${k + 1}</span><span>${p.tex ? tex(p.tex) : markiere(p.text, p.markiert)}</span>`);
          box.append(li); return li;
        });
        root.append(box);
        return { typ: "liste", root, zeilen };
      }
      if (b.typ === "merksatz") {
        const box = el("div", "short-merk");
        const f = el("div", "short-merk-formel", tex(b.tex));
        const c = el("div", "short-chip", esc(b.unter || ""));
        box.append(f, c);
        root.append(box);
        return { typ: "merksatz", root, f, c };
      }
      return { typ: "leer", root };
    });

    const ut = el("div", "short-untertitel");
    buehne.append(ut);
    const caps = szenen.map(s => {
      const ps = phrasen(s.sprecher);
      const gesamt = ps.reduce((a, p) => a + p.length, 0);
      let acc = 0;
      return ps.map(p => {
        const von = s.sprechen_ab + s.sprechdauer * acc / gesamt;
        acc += p.length;
        const d = el("div", "", esc(p));
        ut.append(d);
        return { d, von };
      });
    });

    const fuss = el("div", "short-fuss");
    const zaehler = el("span", "short-zahl", "");
    fuss.append(el("span", "", "Mathe Vorabi"), zaehler);
    buehne.append(fuss);

    const V = {
      szenen, balken, titel, ebenen, canvas, caps, zaehler, gesamt: z.gesamt,
      graph: skript.graph || {}, f: funktionen(skript.graph), schrift: getComputedStyle(buehne).fontFamily
    };

    return {
      gesamt: z.gesamt,
      breite: W, hoehe: H,
      async bereit() {
        if (document.fonts) await document.fonts.ready;
        V.schrift = getComputedStyle(buehne).fontFamily;
        passeFormeln(buehne);
      },
      zeige: t => zeige(V, t)
    };
  }

  // Zu breite Formeln kleiner setzen statt umbrechen
  function passeFormeln(buehne) {
    // Zeilen einer Rechnung oder Liste bekommen alle denselben Faktor, damit sie gleich groß bleiben
    buehne.querySelectorAll(".short-zeilen, .short-liste").forEach(gruppe => {
      const ebene = gruppe.closest(".short-ebene");
      const vis = ebene.style.visibility; ebene.style.visibility = "hidden";
      const platz = gruppe.clientWidth - (gruppe.classList.contains("short-liste") ? 140 : 64);
      let faktor = 1;
      gruppe.querySelectorAll(".katex-display").forEach(k => {
        const zeile = k.closest(".short-zeilen > div, .short-liste li");
        const breite = k.querySelector(".katex").scrollWidth + (parseFloat(getComputedStyle(zeile).paddingLeft) || 0);
        faktor = Math.min(faktor, platz / breite);
      });
      if (faktor < 1) gruppe.querySelectorAll(":scope > div, :scope > li").forEach(z => { z.style.fontSize = Math.floor(parseFloat(getComputedStyle(z).fontSize) * faktor) + "px"; });
      ebene.style.visibility = vis;
    });
    buehne.querySelectorAll(".short-formelzone .katex-display, .short-mitte .katex-display, .short-merk .katex-display").forEach(k => {
      const box = k.closest(".short-formelzone > div, .short-gross, .short-merk-formel");
      if (!box) return;
      const huelle = box.closest(".short-formelzone, .short-mitte, .short-merk");
      const ebene = box.closest(".short-ebene");
      const vis = ebene.style.visibility; ebene.style.visibility = "hidden";
      const platz = huelle.clientWidth - (huelle.classList.contains("short-merk") ? 160 : 48);
      const breite = k.querySelector(".katex").scrollWidth;
      if (breite > platz) box.style.fontSize = Math.floor(parseFloat(getComputedStyle(box).fontSize) * platz / breite) + "px";
      ebene.style.visibility = vis;
    });
  }

  function zeige(V, t) {
    t = clamp(t, 0, V.gesamt - 0.001);
    let i = V.szenen.findIndex(s => t >= s.start && t < s.start + s.dauer);
    if (i < 0) i = V.szenen.length - 1;
    const sz = V.szenen[i], vor = V.szenen[i - 1], lt = t - sz.start;
    const rein = easeOut(lt / 0.5);
    const raus = 1 - easeOut(lt / 0.22);

    V.balken.forEach((b, k) => {
      const s = V.szenen[k];
      b.style.width = (k < i ? 100 : k > i ? 0 : clamp((t - s.start) / s.dauer) * 100) + "%";
    });
    V.zaehler.textContent = `${i + 1} / ${V.szenen.length}`;

    V.titel.forEach((d, k) => {
      let o = 0, y = 0;
      if (k === i) { o = i === 0 ? easeOut(lt / 0.35) : rein; y = (1 - rein) * 28; }
      else if (k === i - 1 && lt < 0.22) { o = raus; y = -(1 - raus) * 16; }
      d.style.opacity = o; d.style.transform = `translateY(${y}px)`;
      d.style.visibility = o > 0 ? "visible" : "hidden";
      const m = d.querySelector("mark");
      if (m) m.style.backgroundSize = `${(k < i ? 1 : k === i ? easeInOut((lt - 0.35) / 0.55) : 0) * 100}% 62%`;
    });

    const gleicheEbene = vor && V.ebenen[i - 1].root === V.ebenen[i].root;
    const sichtbar = new Map();
    V.ebenen.forEach(e => sichtbar.set(e.root, 0));
    sichtbar.set(V.ebenen[i].root, gleicheEbene ? 1 : (i === 0 ? easeOut(lt / 0.4) : rein));
    if (vor && !gleicheEbene && lt < 0.22) sichtbar.set(V.ebenen[i - 1].root, raus);
    sichtbar.forEach((o, root) => { root.style.opacity = o; root.style.visibility = o > 0 ? "visible" : "hidden"; });
    const e = V.ebenen[i], b = sz.buehne;

    if (e.typ === "graph") {
      zeichneGraph(V.canvas.getContext("2d"), V, i, lt);
      V.ebenen.forEach((x, k) => {
        if (x.typ !== "graph") return;
        const gleich = vor && V.ebenen[i - 1].typ === "graph" && V.szenen[i - 1].buehne.formel === b.formel;
        let o = 0, y = 0;
        if (k === i) {
          const ab = zeitVon(sz, b.formel_ab, 0.25);
          o = gleich ? 1 : easeOut((lt - ab) / 0.5); y = (1 - o) * 20;
        } else if (k === i - 1 && !gleich && lt < 0.22) o = raus;
        x.formel.style.opacity = o; x.formel.style.transform = `translateY(${y}px)`;
      });
    }
    if (e.typ === "formel") {
      e.f.style.transform = `scale(${0.9 + 0.1 * easeOut(lt / 0.6)})`;
      const ua = zeitVon(sz, b.unter_ab, 1);
      const p = easeOut((lt - ua) / 0.4);
      e.u.style.opacity = p; e.u.style.transform = `translateY(${(1 - p) * 16}px)`;
      const m = e.u.querySelector("mark");
      if (m) m.style.backgroundSize = `${easeInOut((lt - ua - 0.2) / 0.5) * 100}% 62%`;
    }
    if (e.typ === "rechnung" || e.typ === "liste") {
      const liste = b.zeilen || b.punkte;
      const abz = (b.zeilen_ab || liste.map((p, k) => p.ab ?? 0.3 + k * 1.2)).map(a => zeitVon(sz, a, 0.3));
      e.zeilen.forEach((d, k) => {
        const p = easeOut((lt - abz[k]) / 0.45);
        d.style.opacity = p; d.style.transform = `translateX(${(1 - p) * -24}px)`;
        const m = d.classList.contains("short-zeile-markiert") ? d : d.querySelector("mark");
        if (m) m.style.backgroundSize = `${easeInOut((lt - abz[k] - 0.2) / 0.5) * 100}% ${m === d ? 100 : 62}%`;
      });
    }
    if (e.typ === "merksatz") {
      e.f.style.backgroundSize = `${easeInOut((lt - 0.6) / 0.6) * 100}% 100%`;
      const p = easeOut((lt - 1.2) / 0.5);
      e.c.style.opacity = p; e.c.style.transform = `translateY(${(1 - p) * 16}px)`;
    }

    V.caps.forEach((liste, k) => liste.forEach((c, j) => {
      let o = 0;
      if (k === i) {
        const naechste = liste[j + 1];
        const bis = naechste ? naechste.von : sz.dauer;
        o = lt >= c.von - 0.05 && lt < bis ? easeOut((lt - c.von + 0.05) / 0.18) : 0;
      }
      c.d.style.opacity = o;
      c.d.style.transform = `translateY(${(1 - o) * 10}px)`;
    }));
  }

  window.ShortsPlayer = { erzeuge: erzeuge, zeitVon: zeitVon, BREITE: W, HOEHE: H };
})();
