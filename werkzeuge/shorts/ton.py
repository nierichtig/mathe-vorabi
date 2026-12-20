#!/usr/bin/env python3
"""Baut Tonspur und Zeiten eines Mathe-Shorts aus seinem JSON-Skript.

    python3 werkzeuge/shorts/ton.py werkzeuge/shorts/skripte/<id>.json [weitere ...]
        [--material /pfad/zum/material]   Ordner mit musik/, sfx/, stimmen/ (Standard: $SHORTS_MATERIAL)

Ablauf je Skript
1. Jede Szene wird mit Piper vertont (Stimme und Tempo aus "stimme").
2. Aus den Sprechdauern entstehen die Szenenzeiten.
3. ffmpeg mischt Stimme, Musik (leiser, solange gesprochen wird) und Soundeffekte,
   normalisiert auf -14 LUFS und speichert MP3 mit 96 kbit/s.

Ergebnis im Repo:
    shorts/<id>.mp3, shorts/<id>.json (Skript plus "zeiten")
    js/shorts-daten.js (Übersicht aller Shorts für die App, wird jedes Mal neu geschrieben)

Zeitangaben in Szenen ("bei" bei Effekten, "ab" bei Objekten) sind Sekunden ab Szenenstart
oder ein Wort aus dem Sprechertext ("Tangente", "Tangente#2" für das zweite Vorkommen).
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
RATE = 22050  # Piper-Stimmen in Qualität high liefern 22,05 kHz mono
STANDARD_STIMME = {"modell": "de_DE-thorsten-high", "tempo": 1.1, "vorlauf": 0.25, "pause": 0.45, "abspann": 1.6}


def piper_befehl():
    neben = Path(sys.executable).parent / "piper"
    if neben.exists():
        return str(neben)
    gefunden = shutil.which("piper")
    if not gefunden:
        sys.exit("piper nicht gefunden: pip install piper-tts")
    return gefunden


def sprich(text, modell, tempo, ziel):
    subprocess.run([piper_befehl(), "-m", str(modell), "--length-scale", f"{1 / tempo:.4f}", "-f", str(ziel)],
                   input=text.encode("utf-8"), check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def lies_wav(pfad):
    with wave.open(str(pfad)) as w:
        assert w.getframerate() == RATE and w.getnchannels() == 1 and w.getsampwidth() == 2, pfad
        return w.readframes(w.getnframes())


def stille(sekunden):
    return b"\x00\x00" * int(round(sekunden * RATE))


def zeit_von(sz, z, wert, standard):
    """Gleiche Regel wie zeitVon() in js/shorts-player.js."""
    if wert is None:
        return standard
    if isinstance(wert, (int, float)):
        return float(wert)
    wort, _, nr = str(wert).partition("#")
    text = sz["sprecher"].lower()
    i = -1
    for _ in range(int(nr or 1)):
        i = text.find(wort.lower(), i + 1)
        if i < 0:
            break
    if i < 0:
        print(f"    Warnung: '{wert}' steht nicht im Sprechertext von {sz['id']}")
        return standard
    return z["sprechen_ab"] + z["sprechdauer"] * i / len(text)


def baue(skript_pfad, material):
    skript = json.loads(Path(skript_pfad).read_text(encoding="utf-8"))
    st = {**STANDARD_STIMME, **skript.get("stimme", {})}
    modell = material / "stimmen" / f"{st['modell']}.onnx"
    if not modell.exists():
        sys.exit(f"Stimme fehlt: {modell}")
    print(f"{skript['id']}")
    tmp = Path(tempfile.mkdtemp(prefix="short-"))

    spur = bytearray()
    zeiten = []
    t = 0.0
    letzte = len(skript["szenen"]) - 1
    for i, sz in enumerate(skript["szenen"]):
        wav = tmp / f"{i:02d}.wav"
        sprich(sz["sprecher"], modell, st["tempo"], wav)
        roh = lies_wav(wav)
        sprech = len(roh) / 2 / RATE
        nach = sz.get("pause", st["pause"]) + (st["abspann"] if i == letzte else 0)
        dauer = st["vorlauf"] + sprech + nach
        spur += stille(st["vorlauf"]) + roh + stille(nach)
        zeiten.append({"id": sz["id"], "start": round(t, 3), "dauer": round(dauer, 3),
                       "sprechen_ab": st["vorlauf"], "sprechdauer": round(sprech, 3)})
        t += dauer
    gesamt = len(spur) / 2 / RATE

    stimme_wav = tmp / "stimme.wav"
    with wave.open(str(stimme_wav), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes(bytes(spur))

    mu = skript["musik"]
    eingaben = ["-i", str(stimme_wav), "-ss", str(mu.get("ab", 0)), "-i", str(material / "musik" / mu["datei"])]
    teile = [
        "[0:a]aresample=44100,aformat=channel_layouts=stereo,asplit=2[stimme][schluessel]",
        f"[1:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:{gesamt:.3f},"
        f"volume={mu.get('lautstaerke_db', -12)}dB,afade=t=in:d=0.8,"
        f"afade=t=out:st={max(0, gesamt - 2.2):.3f}:d=2.2[musik_roh]",
        "[musik_roh][schluessel]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=450[musik]",
    ]
    mix = ["[stimme]", "[musik]"]
    n = 2
    for i, sz in enumerate(skript["szenen"]):
        for j, fx in enumerate(sz.get("sfx", [])):
            eingaben += ["-i", str(material / "sfx" / fx["datei"])]
            bei = zeiten[i]["start"] + zeit_von(sz, zeiten[i], fx.get("bei"), 0)
            ms = max(0, int(round(bei * 1000)))
            teile.append(f"[{n}:a]aresample=44100,aformat=channel_layouts=stereo,"
                         f"volume={fx.get('db', -8)}dB,adelay={ms}|{ms}[fx{i}_{j}]")
            mix.append(f"[fx{i}_{j}]")
            n += 1
    teile.append(f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[aus]")

    ziel = REPO / "shorts"
    ziel.mkdir(exist_ok=True)
    mp3 = ziel / f"{skript['id']}.mp3"
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *eingaben,
                    "-filter_complex", ";".join(teile), "-map", "[aus]",
                    "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "96k", str(mp3)], check=True)

    skript["zeiten"] = {"gesamt": round(gesamt, 3), "szenen": zeiten}
    skript["ton"] = mp3.name
    (ziel / f"{skript['id']}.json").write_text(json.dumps(skript, ensure_ascii=False, indent=1), encoding="utf-8")
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"  {gesamt:.1f} s, {mp3.stat().st_size / 1e6:.2f} MB")


def schreibe_index(material=None):
    # Musiknamen für die Zeile "♫ Titel · Von" im Feed kommen aus musik/katalog.json im Materialordner.
    namen = {}
    katalog = Path(material) / "musik" / "katalog.json" if material else None
    if katalog and katalog.exists():
        for t in json.loads(katalog.read_text(encoding="utf-8"))["tracks"]:
            namen[t["datei"]] = f"{t['titel']} · {t['von']}"
    eintraege = []
    for p in sorted((REPO / "shorts").glob("*.json")):
        s = json.loads(p.read_text(encoding="utf-8"))
        e = {"id": s["id"], "titel": s["titel"], "einheit": s["einheit"], "thema": s["thema"],
             "kicker": s.get("kicker", ""), "sekunden": round(s["zeiten"]["gesamt"]), "nr": s.get("nr", 999)}
        datei = (s.get("musik") or {}).get("datei")
        if datei in namen:
            e["musik"] = namen[datei]
        eintraege.append(e)
    eintraege.sort(key=lambda e: (e["nr"], e["id"]))
    for e in eintraege:
        del e["nr"]
    text = ("// Automatisch erzeugt von werkzeuge/shorts/ton.py. Nicht von Hand bearbeiten.\n"
            "// Mathe-Shorts: Skript und Ton liegen in shorts/<id>.json und shorts/<id>.mp3.\n"
            "window.SHORTS = " + json.dumps(eintraege, ensure_ascii=False, indent=1) + ";\n")
    (REPO / "js" / "shorts-daten.js").write_text(text, encoding="utf-8")
    print(f"js/shorts-daten.js: {len(eintraege)} Shorts")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("skripte", nargs="*")
    ap.add_argument("--nur-index", action="store_true", help="nur js/shorts-daten.js neu schreiben")
    ap.add_argument("--material", default=os.environ.get("SHORTS_MATERIAL", ""))
    args = ap.parse_args()
    if args.nur_index:
        schreibe_index(args.material)
        return
    if not args.material:
        sys.exit("Materialordner fehlt: --material oder SHORTS_MATERIAL setzen")
    for s in args.skripte:
        baue(s, Path(args.material))
    schreibe_index(args.material)
    print("Danach: node werkzeuge/erfolge-sql.js (trägt die Shorts in supabase/13-shorts-teilen.sql ein)")


if __name__ == "__main__":
    main()
