// Fraktale für den Shop: werden live auf ein <canvas> gezeichnet.
// Fraktale.zeichnen(canvas, id, { tiefe: 1..5, wert: 0..1 | null, palette: "karton", an: bool }) -> { stop() }
// id ohne Präfix, z. B. "koch". wert ist der Form-Regler (nur mit Form-Upgrade), an die Animation.
(function () {
  "use strict";

  const TAU = Math.PI * 2;
  const ruhig = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  // ---------- Farben ----------
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mischen(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function css(c, alpha) { return "rgba(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + "," + (alpha == null ? 1 : alpha) + ")"; }
  function palette(name) {
    const P = (window.SHOP_DATEN && window.SHOP_DATEN.paletten) || {};
    const p = P[name] || P.karton || { bg: "#f7f2e6", farben: ["#2f63c9", "#5cc98a", "#ee6c5b"] };
    const farben = p.farben.map(hex);
    return {
      bg: p.bg, bgRgb: hex(p.bg), farben: farben,
      // Verlauf durch alle Farben, t in [0, 1]
      verlauf: function (t) {
        t = Math.max(0, Math.min(1, t)) * (farben.length - 1);
        const i = Math.min(farben.length - 2, Math.floor(t));
        return mischen(farben[i], farben[i + 1], t - i);
      },
      // zyklisch, t beliebig
      kreis: function (t) {
        const n = farben.length;
        t = ((t % 1) + 1) % 1 * n;
        const i = Math.floor(t);
        return mischen(farben[i], farben[(i + 1) % n], t - i);
      }
    };
  }

  // ---------- Linien- und Flächenfraktale ----------
  function cantor(ctx, s, o, t, P) {
    const ebenen = 3 + o.tiefe;
    const r = 1 / 3 + (o.wert == null ? 0 : o.wert * 0.25) + (o.an ? 0.05 * Math.sin(t * 1.4) : 0);
    const zeile = (s * 0.84) / ebenen;
    function teil(x0, x1, e) {
      ctx.fillStyle = css(P.verlauf(e / Math.max(1, ebenen - 1)));
      const y = s * 0.08 + e * zeile;
      ctx.fillRect(x0, y, Math.max(0.6, x1 - x0), zeile * 0.56);
      if (e + 1 >= ebenen) return;
      const rest = (x1 - x0) * (1 - r) / 2;
      teil(x0, x0 + rest, e + 1);
      teil(x1 - rest, x1, e + 1);
    }
    teil(s * 0.06, s * 0.94, 0);
  }

  function sierpinski(ctx, s, o, t, P) {
    const tiefe = 2 + o.tiefe;
    const spitze = s * (0.5 + ((o.wert == null ? 0.5 : o.wert) - 0.5) * 0.7);
    const versatz = o.an ? t * 0.25 : 0;
    function dreieck(a, b, c, d, pfad) {
      if (d === 0) {
        ctx.fillStyle = css(P.kreis(pfad / 7 + versatz));
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.closePath(); ctx.fill();
        return;
      }
      const ab = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], bc = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], ca = [(c[0] + a[0]) / 2, (c[1] + a[1]) / 2];
      dreieck(a, ab, ca, d - 1, pfad + 0);
      dreieck(ab, b, bc, d - 1, pfad + 1);
      dreieck(ca, bc, c, d - 1, pfad + 2);
    }
    dreieck([spitze, s * 0.08], [s * 0.05, s * 0.92], [s * 0.95, s * 0.92], tiefe, 0);
  }

  function koch(ctx, s, o, t, P) {
    const tiefe = o.tiefe;
    let winkel = (o.wert == null ? 60 : 25 + o.wert * 55) * Math.PI / 180;
    if (o.an) winkel += 0.12 * Math.sin(t * 1.2);
    const pkt = [];
    function seg(x1, y1, x2, y2, d) {
      if (d === 0) { pkt.push([x2, y2]); return; }
      const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy);
      const ux = dx / l, uy = dy / l;
      const teilL = l / (2 + 2 * Math.cos(winkel));
      const ax = x1 + ux * teilL, ay = y1 + uy * teilL;
      // Spitze nach außen (bei Umlauf im Uhrzeigersinn links drehen)
      const bx = ax + (ux * Math.cos(-winkel) - uy * Math.sin(-winkel)) * teilL;
      const by = ay + (ux * Math.sin(-winkel) + uy * Math.cos(-winkel)) * teilL;
      const cx = x2 - ux * teilL, cy = y2 - uy * teilL;
      seg(x1, y1, ax, ay, d - 1); seg(ax, ay, bx, by, d - 1); seg(bx, by, cx, cy, d - 1); seg(cx, cy, x2, y2, d - 1);
    }
    const r = s * 0.3, mx = s / 2, my = s * 0.54;
    const ecken = [0, 1, 2].map(function (i) { const a = -Math.PI / 2 + i * TAU / 3; return [mx + r * Math.cos(a), my + r * Math.sin(a)]; });
    pkt.push(ecken[0]);
    for (let i = 0; i < 3; i++) { const a = ecken[i], b = ecken[(i + 1) % 3]; seg(a[0], a[1], b[0], b[1], tiefe); }
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, css(P.farben[0], 0.85)); g.addColorStop(1, css(P.farben[1 % P.farben.length], 0.85));
    ctx.beginPath();
    pkt.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
    ctx.closePath();
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = Math.max(1, s / 320); ctx.strokeStyle = css(P.farben[2 % P.farben.length]); ctx.stroke();
  }

  function pythagoras(ctx, s, o, t, P) {
    const tiefe = [5, 7, 8, 10, 11][o.tiefe - 1];
    let a = (o.wert == null ? 45 : 22 + o.wert * 46) * Math.PI / 180;
    if (o.an) a += 0.09 * Math.sin(t * 1.3);
    const L = s * 0.15;
    function ast(d, l) {
      ctx.fillStyle = css(P.verlauf(1 - d / tiefe));
      ctx.fillRect(0, -l, l, l);
      if (d === 0 || l < 0.6) return;
      const l1 = l * Math.cos(a), l2 = l * Math.sin(a);
      ctx.save(); ctx.translate(0, -l); ctx.rotate(-a); ast(d - 1, l1);
      ctx.translate(l1, 0); ctx.rotate(Math.PI / 2); ast(d - 1, l2); ctx.restore();
    }
    ctx.save();
    ctx.translate(s / 2 - L / 2 + (Math.PI / 4 - a) * L * 1.2, s * 0.96);
    ast(tiefe, L);
    ctx.restore();
  }

  function hilbertPunkte(ordnung) {
    const n = 1 << ordnung, pkt = [];
    for (let d = 0; d < n * n; d++) {
      let x = 0, y = 0, tt = d;
      for (let si = 1; si < n; si *= 2) {
        const rx = 1 & (tt / 2), ry = 1 & (tt ^ rx);
        if (ry === 0) { if (rx === 1) { x = si - 1 - x; y = si - 1 - y; } const z = x; x = y; y = z; }
        x += si * rx; y += si * ry; tt = Math.floor(tt / 4);
      }
      pkt.push([x, y]);
    }
    return { pkt: pkt, n: n };
  }
  function linieMitVerlauf(ctx, pkt, P, breite, bis, versatz) {
    const stuecke = 48, je = Math.max(1, Math.ceil(pkt.length / stuecke));
    ctx.lineWidth = breite; ctx.lineCap = "round"; ctx.lineJoin = "round";
    const ende = bis == null ? pkt.length : Math.max(2, Math.floor(bis));
    for (let i = 0; i < ende - 1; i += je) {
      ctx.strokeStyle = css(versatz == null ? P.verlauf(i / pkt.length) : P.kreis(i / pkt.length + versatz));
      ctx.beginPath(); ctx.moveTo(pkt[i][0], pkt[i][1]);
      for (let k = i + 1; k <= Math.min(ende - 1, i + je); k++) ctx.lineTo(pkt[k][0], pkt[k][1]);
      ctx.stroke();
    }
  }

  function hilbert(ctx, s, o, t, P) {
    const h = hilbertPunkte(o.tiefe + 1);
    const rand = s * 0.08, zelle = (s - 2 * rand) / h.n;
    const pkt = h.pkt.map(function (p) { return [rand + (p[0] + 0.5) * zelle, s - rand - (p[1] + 0.5) * zelle]; });
    linieMitVerlauf(ctx, pkt, P, Math.max(1, zelle * 0.38), null, o.an ? -t * 0.12 : null);
  }

  function drachen(ctx, s, o, t, P) {
    const n = 6 + 2 * o.tiefe, anzahl = 1 << n;
    const knick = (o.wert == null ? 90 : 78 + o.wert * 24) * Math.PI / 180;
    let x = 0, y = 0, r = 0;
    const roh = [[0, 0]];
    for (let i = 1; i <= anzahl; i++) {
      x += Math.cos(r); y += Math.sin(r); roh.push([x, y]);
      const rechts = (((i & -i) << 1) & i) !== 0;
      r += rechts ? -knick : knick;
    }
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    roh.forEach(function (p) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); });
    const f = (s * 0.86) / Math.max(maxX - minX, maxY - minY);
    const ox = (s - (maxX - minX) * f) / 2 - minX * f, oy = (s - (maxY - minY) * f) / 2 - minY * f;
    const pkt = roh.map(function (p) { return [ox + p[0] * f, oy + p[1] * f]; });
    const bis = o.an ? pkt.length * (0.15 + 0.85 * ((Math.sin(t * 0.5) + 1) / 2)) : null;
    linieMitVerlauf(ctx, pkt, P, Math.max(1, f * 0.45), bis, null);
  }

  function teppich(ctx, s, o, t, P) {
    const a = o.wert == null ? 1 / 3 : 0.24 + o.wert * 0.18;
    const g = ctx.createLinearGradient(0, 0, s, s);
    const v = o.an ? (Math.sin(t * 0.8) + 1) / 2 : 0;
    g.addColorStop(0, css(P.kreis(v))); g.addColorStop(1, css(P.kreis(v + 0.5)));
    const x0 = s * 0.06, w = s * 0.88;
    ctx.fillStyle = g; ctx.fillRect(x0, x0, w, w);
    ctx.fillStyle = P.bg;
    function loch(x, y, bw, bh, d) {
      const ax = bw * a, ay = bh * a, mx = bw - 2 * ax, my = bh - 2 * ay;
      ctx.fillRect(x + ax, y + ay, mx, my);
      if (d <= 1 || Math.min(ax, ay) < 1.5) return;
      const xs = [x, x + ax, x + ax + mx], ys = [y, y + ay, y + ay + my], ws = [ax, mx, ax], hs = [ay, my, ay];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== 1 || j !== 1) loch(xs[i], ys[j], ws[i], hs[j], d - 1);
    }
    loch(x0, x0, w, w, o.tiefe);
  }

  function barnsley(ctx, s, o, t, P) {
    const anzahl = (o.an ? [4e3, 10e3, 18e3, 25e3, 30e3] : [6e3, 18e3, 40e3, 80e3, 140e3])[o.tiefe - 1];
    let b2 = 0.04 + ((o.wert == null ? 0.5 : o.wert) - 0.5) * 0.12;
    if (o.an) b2 += 0.015 * Math.sin(t * 1.1);
    const c2 = -b2;
    const bild = ctx.createImageData(s, s), d = bild.data;
    const bg = P.bgRgb;
    for (let i = 0; i < d.length; i += 4) { d[i] = bg[0]; d[i + 1] = bg[1]; d[i + 2] = bg[2]; d[i + 3] = 255; }
    let x = 0, y = 0;
    for (let i = 0; i < anzahl; i++) {
      const r = Math.random();
      let nx, ny;
      if (r < 0.01) { nx = 0; ny = 0.16 * y; }
      else if (r < 0.86) { nx = 0.85 * x + b2 * y; ny = c2 * x + 0.85 * y + 1.6; }
      else if (r < 0.93) { nx = 0.2 * x - 0.26 * y; ny = 0.23 * x + 0.22 * y + 1.6; }
      else { nx = -0.15 * x + 0.28 * y; ny = 0.26 * x + 0.24 * y + 0.44; }
      x = nx; y = ny;
      const px = Math.round(s / 2 + x * s * 0.095), py = Math.round(s * 0.97 - y * s * 0.093);
      if (px < 0 || py < 0 || px >= s || py >= s) continue;
      const c = P.verlauf(y / 10), k = (py * s + px) * 4;
      d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2];
    }
    ctx.putImageData(bild, 0, 0);
  }

  // Komplexe Zahlen für das Kreisfenster
  function k(re, im) { return { re: re, im: im }; }
  function kAdd(a, b) { return k(a.re + b.re, a.im + b.im); }
  function kMul(a, b) { return k(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re); }
  function kSkal(a, f) { return k(a.re * f, a.im * f); }
  function kWurzel(a) { const r = Math.hypot(a.re, a.im), w = Math.sqrt((r + a.re) / 2), v = Math.sqrt(Math.max(0, (r - a.re) / 2)); return k(w, a.im < 0 ? -v : v); }

  function apollonius(ctx, s, o, t, P) {
    const r1 = o.wert == null ? 0.5 : 0.25 + o.wert * 0.5, r2 = 1 - r1;
    const minR = [0.05, 0.025, 0.012, 0.006, 0.003][o.tiefe - 1];
    // Kreis: Krümmung kr und kr*z (z = Mittelpunkt)
    function kreis(kr, z) { return { kr: kr, kz: kSkal(z, kr) }; }
    const C0 = kreis(-1, k(0, 0)), C1 = kreis(1 / r1, k(-1 + r1, 0)), C2 = kreis(1 / r2, k(1 - r2, 0));
    function vierter(a, b, c, vz) {
      const kr = a.kr + b.kr + c.kr + vz * 2 * Math.sqrt(Math.max(0, a.kr * b.kr + b.kr * c.kr + c.kr * a.kr));
      const summe = kAdd(kAdd(a.kz, b.kz), c.kz);
      const w = kWurzel(kAdd(kAdd(kMul(a.kz, b.kz), kMul(b.kz, c.kz)), kMul(c.kz, a.kz)));
      return { kr: kr, kz: kAdd(summe, kSkal(w, vz * 2)) };
    }
    const liste = [[C0, 0], [C1, 1], [C2, 1]];
    let C3 = vierter(C0, C1, C2, 1);
    // Die richtige Lösung für den Mittelpunkt finden: Abstand muss passen.
    function pruefe(c, a) { const r = 1 / c.kr, z = kSkal(c.kz, r), ra = 1 / a.kr, za = kSkal(a.kz, ra); return Math.abs(Math.hypot(z.re - za.re, z.im - za.im) - Math.abs(r + ra)) < 1e-6 * 50 || Math.abs(Math.hypot(z.re - za.re, z.im - za.im) - Math.abs(Math.abs(ra) - Math.abs(r))) < 1e-6 * 50; }
    if (!pruefe(C3, C1)) { const w = kWurzel(kAdd(kAdd(kMul(C0.kz, C1.kz), kMul(C1.kz, C2.kz)), kMul(C2.kz, C0.kz))); C3 = { kr: C3.kr, kz: kAdd(kAdd(kAdd(C0.kz, C1.kz), C2.kz), kSkal(w, -2)) }; }
    const C4 = { kr: C3.kr, kz: k(C3.kz.re, -C3.kz.im) };
    liste.push([C3, 2], [C4, 2]);
    function neu(a, b, c, alt, gen) {
      if (gen > 14) return;
      const d = { kr: 2 * (a.kr + b.kr + c.kr) - alt.kr, kz: kAdd(kSkal(kAdd(kAdd(a.kz, b.kz), c.kz), 2), kSkal(alt.kz, -1)) };
      if (1 / d.kr < minR) return;
      liste.push([d, gen]);
      neu(a, b, d, c, gen + 1); neu(a, c, d, b, gen + 1); neu(b, c, d, a, gen + 1);
    }
    [C3, C4].forEach(function (D) { neu(C0, C1, D, D === C3 ? C4 : C3, 3); neu(C0, C2, D, D === C3 ? C4 : C3, 3); neu(C1, C2, D, D === C3 ? C4 : C3, 3); });
    const m = s / 2, f = s * 0.46, v = o.an ? t * 0.15 : 0;
    ctx.lineWidth = Math.max(1, s / 360);
    liste.forEach(function (e) {
      const c = e[0], r = Math.abs(1 / c.kr), z = kSkal(c.kz, 1 / c.kr);
      ctx.beginPath(); ctx.arc(m + z.re * f, m + z.im * f, r * f, 0, TAU);
      if (e[1] > 0) { ctx.fillStyle = css(P.kreis(e[1] / 6 + v), 0.55 + Math.min(0.4, e[1] * 0.05)); ctx.fill(); }
      ctx.strokeStyle = css(P.farben[0]); ctx.stroke();
    });
  }

  function lorenz(ctx, s, o, t, P) {
    const schritte = [3000, 6000, 12000, 20000, 30000][o.tiefe - 1];
    const rho = o.wert == null ? 28 : 20 + o.wert * 25, sigma = 10, beta = 8 / 3, dt = 0.006;
    let x = 0.1, y = 0, z = 0;
    const roh = [];
    for (let i = 0; i < schritte; i++) {
      const dx = sigma * (y - x), dy = x * (rho - z) - y, dz = x * y - beta * z;
      x += dx * dt; y += dy * dt; z += dz * dt;
      if (i > 100) roh.push([x, y, z]);
    }
    const w = o.an ? t * 0.35 : 0.6, cw = Math.cos(w), sw = Math.sin(w);
    const pkt = roh.map(function (p) { return [p[0] * cw - p[1] * sw, p[2]]; });
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    pkt.forEach(function (p) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); });
    const f = (s * 0.86) / Math.max(maxX - minX, maxY - minY, 1);
    const ox = s / 2 - (minX + maxX) / 2 * f, oy = s / 2 + (minY + maxY) / 2 * f;
    linieMitVerlauf(ctx, pkt.map(function (p) { return [ox + p[0] * f, oy - p[1] * f]; }), P, Math.max(0.6, s / 500), null, null);
  }

  // ---------- Pixel-Fraktale: einmal rechnen, Farben bei Animation neu ----------
  function pixelFraktal(rechnen, faerben) {
    return function (ctx, s, o, t, P, cache) {
      const R = Math.min(s, 360);
      const key = [o.tiefe, o.wert, R].join("|");
      if (!cache.daten || cache.key !== key) { cache.daten = rechnen(R, o); cache.key = key; cache.bild = null; }
      if (!cache.bild || o.an) {
        const tmp = cache.tmp || (cache.tmp = document.createElement("canvas"));
        tmp.width = R; tmp.height = R;
        const tctx = tmp.getContext("2d"), bild = tctx.createImageData(R, R);
        faerben(bild.data, cache.daten, o, o.an ? t : 0, P);
        tctx.putImageData(bild, 0, 0);
        cache.bild = tmp;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(cache.bild, 0, 0, s, s);
    };
  }

  const MANDEL_ORTE = [
    { x: -0.6, y: 0, w: 2.8 }, { x: -0.7453, y: 0.1127, w: 0.03 }, { x: 0.2817, y: 0.0101, w: 0.025 }, { x: -1.2565, y: 0.3809, w: 0.012 }
  ];
  function fluchtRechnen(art) {
    return function (R, o) {
      const max = art === "julia" ? 40 + o.tiefe * 40 : 40 + o.tiefe * 60;
      const werte = new Float32Array(R * R);
      let cx = 0, cy = 0, mx = 0, my = 0, w = 3.2;
      if (art === "julia") {
        if (o.wert == null) { cx = -0.8; cy = 0.156; } else { const a = o.wert * TAU; cx = 0.7885 * Math.cos(a); cy = 0.7885 * Math.sin(a); }
      } else {
        const ort = MANDEL_ORTE[o.wert == null ? 0 : Math.min(3, Math.floor(o.wert * 4))];
        mx = ort.x; my = ort.y; w = ort.w;
      }
      for (let py = 0; py < R; py++) for (let px = 0; px < R; px++) {
        const re = mx + (px / R - 0.5) * w, im = my + (py / R - 0.5) * w;
        let zr = art === "julia" ? re : 0, zi = art === "julia" ? im : 0;
        const ar = art === "julia" ? cx : re, ai = art === "julia" ? cy : im;
        let i = 0;
        while (i < max && zr * zr + zi * zi < 16) { const nz = zr * zr - zi * zi + ar; zi = 2 * zr * zi + ai; zr = nz; i++; }
        werte[py * R + px] = i >= max ? -1 : i + 1 - Math.log(Math.log(Math.sqrt(zr * zr + zi * zi))) / Math.LN2;
      }
      return { werte: werte, max: max };
    };
  }
  function fluchtFaerben(d, daten, o, t, P) {
    const innen = P.bgRgb, verschiebung = t * 0.08;
    for (let i = 0; i < daten.werte.length; i++) {
      const v = daten.werte[i], k4 = i * 4;
      let c;
      if (v < 0) c = mischen(innen, P.farben[0], 0.15);
      else { const q = Math.sqrt(v / daten.max); c = mischen(innen, P.kreis(q * 1.6 + verschiebung), Math.min(1, q * 2.2)); }
      d[k4] = c[0]; d[k4 + 1] = c[1]; d[k4 + 2] = c[2]; d[k4 + 3] = 255;
    }
  }
  function newtonRechnen(R, o) {
    const n = 3 + (o.wert == null ? 0 : Math.round(o.wert * 3));
    const max = 8 + o.tiefe * 8, wurzel = [], nst = new Int8Array(R * R), it = new Uint8Array(R * R);
    for (let j = 0; j < n; j++) wurzel.push([Math.cos(TAU * j / n), Math.sin(TAU * j / n)]);
    for (let py = 0; py < R; py++) for (let px = 0; px < R; px++) {
      let zr = (px / R - 0.5) * 3, zi = (py / R - 0.5) * 3, i = 0, treffer = -1;
      for (; i < max; i++) {
        // z^(n-1) und z^n
        let pr = 1, pi = 0;
        for (let e = 0; e < n - 1; e++) { const q = pr * zr - pi * zi; pi = pr * zi + pi * zr; pr = q; }
        const fr = pr * zr - pi * zi - 1, fi = pr * zi + pi * zr;
        const dr = n * pr, di = n * pi, nn = dr * dr + di * di;
        if (nn < 1e-12) break;
        zr -= (fr * dr + fi * di) / nn; zi -= (fi * dr - fr * di) / nn;
        for (let j = 0; j < n; j++) { if ((zr - wurzel[j][0]) ** 2 + (zi - wurzel[j][1]) ** 2 < 1e-6) { treffer = j; break; } }
        if (treffer >= 0) break;
      }
      nst[py * R + px] = treffer; it[py * R + px] = i;
    }
    return { nst: nst, it: it, max: max };
  }
  function newtonFaerben(d, daten, o, t, P) {
    for (let i = 0; i < daten.nst.length; i++) {
      const j = daten.nst[i], k4 = i * 4;
      let c = P.bgRgb;
      if (j >= 0) {
        const hell = 1 - (daten.it[i] / daten.max) * 0.75;
        const welle = t ? 0.82 + 0.18 * Math.sin(daten.it[i] * 0.7 - t * 3) : 1;
        c = mischen(P.bgRgb, P.farben[j % P.farben.length], Math.max(0.15, hell * welle));
      }
      d[k4] = c[0]; d[k4 + 1] = c[1]; d[k4 + 2] = c[2]; d[k4 + 3] = 255;
    }
  }

  const ZEICHNER = {
    cantor: cantor, sierpinski: sierpinski, koch: koch, pythagoras: pythagoras, hilbert: hilbert, drachen: drachen,
    teppich: teppich, barnsley: barnsley, apollonius: apollonius, lorenz: lorenz,
    newton: pixelFraktal(newtonRechnen, newtonFaerben),
    julia: pixelFraktal(fluchtRechnen("julia"), fluchtFaerben),
    mandelbrot: pixelFraktal(fluchtRechnen("mandelbrot"), fluchtFaerben)
  };
  // Diese brauchen pro Bild viel Rechenzeit: Animation mit weniger Bildern pro Sekunde.
  const LANGSAM = { barnsley: 12, drachen: 24, lorenz: 30, pythagoras: 30 };

  function zeichnen(canvas, id, opt) {
    const fn = ZEICHNER[id];
    const o = { tiefe: Math.max(1, Math.min(5, (opt && opt.tiefe) || 1)), wert: opt && opt.wert != null ? Number(opt.wert) : null, an: !!(opt && opt.an) && !ruhig.matches };
    const P = palette((opt && opt.palette) || "karton");
    const cache = {};
    const ctx = canvas.getContext("2d");
    function groesse() {
      const css = canvas.clientWidth || Number(canvas.getAttribute("width")) || 200;
      const px = Math.round(css * Math.min(2, window.devicePixelRatio || 1));
      if (canvas.width !== px) { canvas.width = px; canvas.height = px; }
      return px;
    }
    function bild(t) {
      const s = groesse();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = P.bg; ctx.fillRect(0, 0, s, s);
      if (fn) fn(ctx, s, o, t, P, cache);
    }
    let laeuft = true, rahmen = 0, zuletzt = 0;
    const abstand = 1000 / (LANGSAM[id] || 40);
    function schleife(ms) {
      if (!laeuft) return;
      if (!canvas.isConnected) { laeuft = false; return; }
      if (ms - zuletzt >= abstand) { zuletzt = ms; bild(ms / 1000); }
      rahmen = requestAnimationFrame(schleife);
    }
    if (o.an) rahmen = requestAnimationFrame(schleife);
    else requestAnimationFrame(function () { bild(0); });
    return { stop: function () { laeuft = false; cancelAnimationFrame(rahmen); } };
  }

  window.Fraktale = { zeichnen: zeichnen, palette: palette, ids: Object.keys(ZEICHNER) };
})();
