// Nimmt Shorts Bild für Bild als MP4 auf (1080 × 1920, 30 fps, mit Tonspur aus shorts/<id>.mp3).
//
//   node werkzeuge/shorts/aufnehmen.cjs <vorschau.html> <ausgabeordner> [id ...] [--fps 30]
//
// Braucht Playwright (Chromium) und ffmpeg.
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');

(async () => {
  const args = process.argv.slice(2);
  const fi = args.indexOf('--fps');
  const fps = fi >= 0 ? +args[fi + 1] : 30;
  const [datei, ordner, ...ids] = args.filter((a, k) => k !== fi && k !== fi + 1);
  const repo = path.resolve(__dirname, '../..');
  fs.mkdirSync(ordner, { recursive: true });
  const browser = await chromium.launch();
  const seite = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  seite.on('pageerror', e => console.error('Fehler auf der Seite:', e.message));
  await seite.goto('file://' + path.resolve(datei) + '?aufnahme');
  await seite.waitForFunction(() => window.__bereit, null, { timeout: 60000 });
  const alle = ids.length ? ids : JSON.parse(await seite.evaluate(() => document.getElementById('short-daten').textContent)).map(s => s.id);
  for (const id of alle) {
    const dauer = await seite.evaluate(id => window.__waehle(id), id);
    const ziel = path.join(ordner, id + '.mp4');
    const ff = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error',
      '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-i', path.join(repo, 'shorts', id + '.mp3'), '-map', '0:v', '-map', '1:a',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', ziel], { stdio: ['pipe', 'inherit', 'inherit'] });
    const bilder = Math.ceil(dauer * fps);
    for (let i = 0; i < bilder; i++) {
      await seite.evaluate(t => window.__zeige(t), i / fps);
      const jpg = await seite.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(jpg)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
    console.log(`${id}.mp4 (${dauer.toFixed(1)} s)`);
  }
  await browser.close();
})();
