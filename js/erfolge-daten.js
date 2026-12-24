// Achievements ("Erfolge") und ihre Badges.
// Jede Zeile hat eine Metrik. Die Werte rechnet supabase/09-erfolge.sql (Funktion erfolg_metriken) aus,
// im lokalen Modus js/erfolge.js aus dem Browser-Speicher.
// Ändern: hier UND im Katalog des SQL-Skripts. `node werkzeuge/erfolge-sql.js` erzeugt den Block neu.
//
// Einfache Achievements: schwelle + schwer (leicht/mittel/schwer). Schwer gibt immer ein Badge.
// Gestufte Achievements: stufen (Bronze bis Diamant), im Text steht {n} für die Schwelle.
// badgeAb: ab welcher Stufe (0 = Bronze … 4 = Diamant) es ein Badge gibt.
window.ERFOLGE = {
  belohnung: { leicht: 5, mittel: 20, schwer: 75 },
  stufen: [
    { name: "Bronze", klasse: "bronze", belohnung: 5 },
    { name: "Silber", klasse: "silber", belohnung: 10 },
    { name: "Gold", klasse: "gold", belohnung: 20 },
    { name: "Platin", klasse: "platin", belohnung: 40 },
    { name: "Diamant", klasse: "diamant", belohnung: 75 }
  ],
  kategorien: [
    { id: "lernen", name: "Lernen" },
    { id: "duelle", name: "Duelle" },
    { id: "kurs", name: "Boss und Liga" },
    { id: "feed", name: "Feed und Kurs" },
    { id: "sammeln", name: "Shop und Sammlung" },
    { id: "geheim", name: "Geheim" }
  ],

  liste: [
    // ---------- Lernen ----------
    { id: "xp", kat: "lernen", name: "XP-Sammler", text: "Sammle {n} XP.", metrik: "xp", stufen: [100, 1000, 5000, 15000, 40000], badgeAb: 4, icon: "stern" },
    { id: "flamme", kat: "lernen", name: "Flamme", text: "Halte einen Streak von {n} Tagen.", metrik: "streak", stufen: [3, 7, 30, 60, 100], badgeAb: 3, icon: "flamme" },
    { id: "fleissig", kat: "lernen", name: "Fleißig", text: "Lerne an {n} Tagen.", metrik: "lerntage", stufen: [5, 20, 50, 100, 150], badgeAb: 4, icon: "kalender" },
    { id: "pfadfinder", kat: "lernen", name: "Pfadfinder", text: "Schließe {n} Lektionen im Lernpfad ab.", metrik: "lektionen", stufen: [10, 30, 60, 90, 104], badgeAb: 4, icon: "fahne" },
    { id: "rechenknecht", kat: "lernen", name: "Rechenknecht", text: "Löse {n} Aufgaben richtig.", metrik: "aufgaben", stufen: [50, 250, 1000, 2500, 5000], badgeAb: 4, icon: "rechnen" },
    { id: "kino", kat: "lernen", name: "Kinogänger", text: "Schau {n} Erklärvideos zu Ende.", metrik: "videos", stufen: [1, 5, 15, 25, 40], badgeAb: 4, icon: "film" },
    { id: "shorts-fan", kat: "lernen", name: "Shorts-Fan", text: "Schau {n} Mathe-Shorts zu Ende.", metrik: "shorts", stufen: [1, 3, 5, 8, 11], badgeAb: 4, icon: "handyplay" },
    { id: "kurzfilm-kenner", kat: "lernen", name: "Kurzfilm-Kenner", text: "Schau alle Mathe-Shorts zu Ende.", metrik: "shorts_alle", schwelle: 1, schwer: "schwer", icon: "handyplay" },
    { id: "erste-schritte", kat: "lernen", name: "Erste Schritte", text: "Schließe deine erste Lektion ab.", metrik: "lektionen", schwelle: 1, schwer: "leicht", icon: "fahne" },
    { id: "volltreffer", kat: "lernen", name: "Volltreffer", text: "Löse eine Runde mit mindestens fünf Aufgaben ohne Fehler.", metrik: "runde_perfekt", schwelle: 1, schwer: "leicht", icon: "haken" },
    { id: "wochenende", kat: "lernen", name: "Wochenendschicht", text: "Lerne an einem Samstag und dem Sonntag danach.", metrik: "wochenende", schwelle: 1, schwer: "leicht", icon: "wochenende" },
    { id: "einheit", kat: "lernen", name: "Einheit komplett", text: "Schließe alle Lektionen einer Einheit ab.", metrik: "einheiten", schwelle: 1, schwer: "mittel", icon: "haken" },
    { id: "fehlerfrei", kat: "lernen", name: "Fehlerfrei", text: "Bestehe einen Einheitentest ohne Fehler.", metrik: "tests_perfekt", schwelle: 1, schwer: "mittel", icon: "ziel" },
    { id: "grosser-tag", kat: "lernen", name: "Großer Tag", text: "Sammle 300 XP an einem Tag.", metrik: "tag_xp", schwelle: 300, schwer: "mittel", icon: "tagstern" },
    { id: "allrounder", kat: "lernen", name: "Allrounder", text: "Bestehe in allen vier Abschnitten mindestens einen Test.", metrik: "test_abschnitte", schwelle: 4, schwer: "mittel", icon: "vierfeld" },
    { id: "analysis", kat: "lernen", name: "Analysis komplett", text: "Schließe alle Einheiten der Analysis ab.", metrik: "abschnitt_analysis", schwelle: 10, schwer: "schwer", icon: "kurve" },
    { id: "integral", kat: "lernen", name: "Integral komplett", text: "Schließe alle Einheiten der Integralrechnung ab.", metrik: "abschnitt_integralrechnung", schwelle: 5, schwer: "schwer", icon: "flaeche" },
    { id: "geometrie", kat: "lernen", name: "Geometrie komplett", text: "Schließe alle Einheiten der Geometrie ab.", metrik: "abschnitt_geometrie", schwelle: 6, schwer: "schwer", icon: "wuerfel" },
    { id: "stochastik", kat: "lernen", name: "Stochastik komplett", text: "Schließe alle Einheiten der Stochastik ab.", metrik: "abschnitt_stochastik", schwelle: 7, schwer: "schwer", icon: "glocke" },
    { id: "abiturreif", kat: "lernen", name: "Abiturreif", text: "Schließe alle 28 Einheiten ab.", metrik: "einheiten", schwelle: 28, schwer: "schwer", icon: "hut" },
    { id: "testsieger", kat: "lernen", name: "Testsieger", text: "Bestehe alle 28 Einheitentests ohne Fehler.", metrik: "tests_perfekt", schwelle: 28, schwer: "schwer", icon: "schildhaken" },
    { id: "generalprobe", kat: "lernen", name: "Generalprobe", text: "Schreib ein volles Probeabitur ohne Pause und hol mindestens 5 Notenpunkte.", metrik: "probeabi", schwelle: 1, schwer: "schwer", icon: "hut" },
    { id: "marathon", kat: "lernen", name: "Marathon", text: "Sammle 1.000 XP an einem Tag.", metrik: "tag_xp", schwelle: 1000, schwer: "schwer", icon: "stoppuhr" },

    // ---------- Duelle ----------
    { id: "duellant", kat: "duelle", name: "Duellant", text: "Gewinne {n} Duelle.", metrik: "siege", stufen: [1, 10, 25, 50, 100], badgeAb: 4, icon: "blitz" },
    { id: "elo", kat: "duelle", name: "Elo-Jäger", text: "Erreiche eine Elo von {n}.", metrik: "elo", stufen: [1050, 1100, 1200, 1300, 1400], badgeAb: 4, icon: "anstieg" },
    { id: "herausforderer", kat: "duelle", name: "Herausforderer", text: "Spiel dein erstes Duell zu Ende.", metrik: "duelle", schwelle: 1, schwer: "leicht", icon: "schwerter" },
    { id: "kurs-kenner", kat: "duelle", name: "Kurs-Kenner", text: "Duelliere dich mit fünf verschiedenen Leuten.", metrik: "gegner", schwelle: 5, schwer: "mittel", icon: "leute" },
    { id: "comeback", kat: "duelle", name: "Comeback", text: "Gewinne ein Duell, in dem du nach Runde 2 hinten lagst.", metrik: "comeback", schwelle: 1, schwer: "mittel", icon: "anstieg" },
    { id: "unaufhaltsam", kat: "duelle", name: "Unaufhaltsam", text: "Gewinne 10 Duelle in Folge.", metrik: "duell_serie", schwelle: 10, schwer: "schwer", icon: "doppelpfeil" },
    { id: "perfektes-duell", kat: "duelle", name: "Perfektes Duell", text: "Gewinne ein Duell mit allen 12 Fragen richtig.", metrik: "duell_perfekt", schwelle: 1, schwer: "schwer", icon: "ziel" },
    { id: "elo-koenig", kat: "duelle", name: "Elo-König", text: "Hab nach mindestens 10 Duellen die höchste Elo im Kurs.", metrik: "elo_koenig", schwelle: 1, schwer: "schwer", icon: "krone" },

    // ---------- Boss und Liga ----------
    { id: "bossjaeger", kat: "kurs", name: "Bossjäger", text: "Hilf mit, {n} Kurs-Bosse zu besiegen.", metrik: "boss", stufen: [1, 3, 6, 10, 15], badgeAb: 4, icon: "schaedel" },
    { id: "aufsteiger", kat: "kurs", name: "Aufsteiger", text: "Steig in die Silber-Liga auf.", metrik: "liga", schwelle: 1, schwer: "mittel", icon: "treppe" },
    { id: "goldliga", kat: "kurs", name: "Goldrichtig", text: "Steig in die Gold-Liga auf.", metrik: "liga", schwelle: 2, schwer: "mittel", icon: "schild" },
    { id: "wochensieger", kat: "kurs", name: "Wochensieger", text: "Werde in einer Liga-Woche Erste:r.", metrik: "liga_sieg", schwelle: 1, schwer: "mittel", icon: "pokal" },
    { id: "goldene-woche", kat: "kurs", name: "Goldene Woche", text: "Werde in einer Woche Erste:r der Gold-Liga.", metrik: "gold_sieg", schwelle: 1, schwer: "schwer", icon: "pokal" },
    { id: "mvp", kat: "kurs", name: "MVP", text: "Mach die meisten Treffer gegen einen besiegten Boss.", metrik: "boss_mvp", schwelle: 1, schwer: "schwer", icon: "medaille" },
    { id: "endboss", kat: "kurs", name: "Endboss", text: "Hilf mit, den Endboss in der Vorabi-Woche zu besiegen.", metrik: "endboss", schwelle: 1, schwer: "schwer", icon: "krone" },

    // ---------- Feed und Kurs ----------
    { id: "feed-fuchs", kat: "feed", name: "Feed-Fuchs", text: "Löse {n} Feed-Aufgaben richtig.", metrik: "feed_richtig", stufen: [10, 50, 200, 500, 1000], badgeAb: 4, icon: "play" },
    { id: "dauerscroller", kat: "feed", name: "Dauerscroller", text: "Lerne {n} Minuten im Feed.", metrik: "feed_minuten", stufen: [15, 60, 180, 400, 800], badgeAb: 4, icon: "uhr" },
    { id: "plaudertasche", kat: "feed", name: "Plaudertasche", text: "Schreib {n} Nachrichten.", metrik: "nachrichten", stufen: [10, 50, 150, 300, 600], badgeAb: 4, icon: "blase" },
    { id: "kommentator", kat: "feed", name: "Kommentator", text: "Schreib {n} Kommentare im Feed.", metrik: "kommentare", stufen: [1, 10, 30, 75, 150], badgeAb: 4, icon: "kommentar" },
    { id: "hallo-kurs", kat: "feed", name: "Hallo Kurs", text: "Schick deine erste Nachricht.", metrik: "nachrichten", schwelle: 1, schwer: "leicht", icon: "blase" },
    { id: "gefaellt-mir", kat: "feed", name: "Gefällt mir", text: "Like einen Beitrag im Feed.", metrik: "likes", schwelle: 1, schwer: "leicht", icon: "herz" },
    { id: "teamwork", kat: "feed", name: "Teamwork", text: "Teile eine Aufgabe per Nachricht.", metrik: "geteilt", schwelle: 1, schwer: "leicht", icon: "teilen" },
    { id: "gesicht", kat: "feed", name: "Gesicht zeigen", text: "Lade ein Profilbild hoch.", metrik: "profilbild", schwelle: 1, schwer: "leicht", icon: "person" },

    // ---------- Shop und Sammlung ----------
    { id: "sammler", kat: "sammeln", name: "Sammler", text: "Sammle {n} verschiedene Sammelkarten.", metrik: "karten", stufen: [5, 12, 20, 35, 52], badgeAb: 4, icon: "karten" },
    { id: "sparfuchs", kat: "sammeln", name: "Sparfuchs", text: "Verdiene {n} Gedankenstriche.", metrik: "gs_verdient", stufen: [100, 500, 1500, 3000, 6000], badgeAb: 4, icon: "schein" },
    { id: "schaufenster", kat: "sammeln", name: "Schaufensterbummel", text: "Kauf deinen ersten Artikel im Shop.", metrik: "kaeufe", schwelle: 1, schwer: "leicht", icon: "tuete" },
    { id: "herausgeputzt", kat: "sammeln", name: "Herausgeputzt", text: "Rüste etwas aus dem Shop aus.", metrik: "ausgeruestet", schwelle: 1, schwer: "leicht", icon: "sechseck" },
    { id: "tauschhaendler", kat: "sammeln", name: "Tauschhändler", text: "Schließ einen Kartentausch ab.", metrik: "tausch", schwelle: 1, schwer: "mittel", icon: "tausch" },
    { id: "grosszuegig", kat: "sammeln", name: "Großzügig", text: "Verschenke insgesamt 50 Gedankenstriche.", metrik: "geschenkt", schwelle: 50, schwer: "mittel", icon: "geschenk" },
    { id: "tiefgang", kat: "sammeln", name: "Tiefgang", text: "Bau ein Fraktal bis Stufe 5 aus.", metrik: "fraktal_stufe", schwelle: 5, schwer: "mittel", icon: "fraktal" },
    { id: "goldstueck", kat: "sammeln", name: "Goldstück", text: "Gönn einem Fraktal das Gold-Upgrade.", metrik: "fraktal_gold", schwelle: 1, schwer: "mittel", icon: "fraktal" },
    { id: "legendaer", kat: "sammeln", name: "Legendär", text: "Besitze alle vier legendären Sammelkarten.", metrik: "karten_legendaer", schwelle: 4, schwer: "schwer", icon: "diamant" },

    // ---------- Geheim: Bedingung erst nach dem Freischalten sichtbar ----------
    { id: "nachteule", kat: "geheim", geheim: true, name: "Nachteule", text: "Lerne zwischen 2 und 4 Uhr nachts.", metrik: "nachteule", schwelle: 1, schwer: "leicht", icon: "mond" },
    { id: "fruehaufsteher", kat: "geheim", geheim: true, name: "Frühaufsteher", text: "Lerne zwischen 5 und 6 Uhr morgens.", metrik: "frueh", schwelle: 1, schwer: "leicht", icon: "sonne" },
    { id: "neujahr", kat: "geheim", geheim: true, name: "Guter Vorsatz", text: "Lerne am 1. Januar.", metrik: "neujahr", schwelle: 1, schwer: "leicht", icon: "funke" },
    { id: "patt", kat: "geheim", geheim: true, name: "Patt", text: "Spiel ein Duell unentschieden.", metrik: "remis", schwelle: 1, schwer: "leicht", icon: "waage" },
    { id: "knapp", kat: "geheim", geheim: true, name: "Knapp daneben", text: "Verlier ein Duell mit nur einem Punkt Rückstand.", metrik: "duell_knapp", schwelle: 1, schwer: "leicht", icon: "welle" },
    { id: "rache", kat: "geheim", geheim: true, name: "Rache ist süß", text: "Besiege jemanden im Duell, der dich vorher geschlagen hat.", metrik: "rache", schwelle: 1, schwer: "mittel", icon: "schwerter" },
    { id: "kreiszahl", kat: "geheim", geheim: true, name: "Kreiszahl", text: "Sammle an einem Tag genau 314 XP.", metrik: "tag_314", schwelle: 1, schwer: "mittel", icon: "pi" },
    { id: "hartnaeckig", kat: "geheim", geheim: true, name: "Hartnäckig", text: "Mach dieselbe Lektion zehnmal.", metrik: "lektion_versuche", schwelle: 10, schwer: "mittel", icon: "kreislauf" },
    { id: "meme-kenner", kat: "geheim", geheim: true, name: "Meme-Kenner", text: "Like alle 16 Memes im Feed.", metrik: "meme_likes", schwelle: 16, schwer: "mittel", icon: "lachen" }
  ],

  // Schlichte Liniensymbole, 24 × 24, nur Umriss.
  icons: {
    stern: "M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z",
    flamme: "M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 1.6 1 2.6 2 3 0-3-.5-5.5.5-8z",
    kalender: "M5 6h14v13H5zM5 10h14M9 4v4M15 4v4",
    fahne: "M6 21V4M6 4h11l-2 4 2 4H6",
    rechnen: "M8 4v8M4 8h8M13 18h7M14 6l5 5M19 6l-5 5",
    handyplay: "M7 3h10v18H7zM10.5 9.5v5l4-2.5z",
    film: "M4 6h16v12H4zM8 6v12M16 6v12M4 10h4M4 14h4M16 10h4M16 14h4",
    haken: "M5 12.5l4.5 4.5L19 7.5",
    wochenende: "M5 6h14v13H5zM5 10h14M9 4v4M15 4v4M12.5 13h3.5v3.5h-3.5z",
    ziel: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 12h.01",
    tagstern: "M5 6h14v13H5zM5 10h14M9 4v4M15 4v4M12 12.3l1 2 2.2.3-1.6 1.6.4 2.2-2-1-2 1 .4-2.2-1.6-1.6 2.2-.3z",
    vierfeld: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    kurve: "M3 20h18M4 20V4M5 17c3 0 4-10 7-10s3 8 5 8 2-3 3-3",
    flaeche: "M3 20h18M5 20v-3c4 0 5-9 10-9 2 0 3 1 4 2v10M9 20v-5M13 20V9",
    wuerfel: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12L4 7.5M12 12v9",
    glocke: "M3 19h18M3 18c4 0 5-12 9-12s5 12 9 12M12 6v13",
    hut: "M2.5 9L12 5l9.5 4L12 13zM6.5 10.8V15c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3v-4.2M21.5 9v5",
    schildhaken: "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM8.5 12l2.5 2.5 4.5-5",
    stoppuhr: "M12 6.5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 10v4M10 3h4M12 3v3.5M18 6l1.5-1.5",
    blitz: "M13 3L5 13.5h6L10 21l8-10.5h-6z",
    anstieg: "M4 18l5-6 4 3 7-9M15 6h5v5",
    schwerter: "M4 4l10 10M20 4L10 14M14 14l3 3M10 14l-3 3M16 19l3-3M8 19l-3-3",
    leute: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5M16 11a2.5 2.5 0 1 0 0-5M17 14c2 .5 3.5 2 3.5 5",
    doppelpfeil: "M5 6l6 6-6 6M12 6l6 6-6 6",
    krone: "M4 17L3 7l5 4 4-6 4 6 5-4-1 10zM4 20h16",
    schaedel: "M12 3.5c4.2 0 7 3 7 7 0 2.5-1.2 4.3-3 5.3V20H8v-4.2c-1.8-1-3-2.8-3-5.3 0-4 2.8-7 7-7zM9.5 11h.01M14.5 11h.01M10.5 20v-2M13.5 20v-2",
    treppe: "M4 19h5v-5h5V9h5V4",
    schild: "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z",
    pokal: "M8 4h8v5a4 4 0 0 1-8 0zM8 6H5c0 3 1.5 4 3 4.5M16 6h3c0 3-1.5 4-3 4.5M12 13v4M8.5 20h7M10 17h4",
    medaille: "M8 3l2.5 6M16 3l-2.5 6M12 9a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z",
    play: "M7 4.5v15l12-7.5z",
    uhr: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5V12l3 2",
    blase: "M4 5h16v11H10l-5 4v-4H4z",
    kommentar: "M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5",
    herz: "M12 20s-7.5-4.5-7.5-10A4 4 0 0 1 12 7.5 4 4 0 0 1 19.5 10C19.5 15.5 12 20 12 20z",
    teilen: "M15 5l5 5-5 5M20 10h-8a7 7 0 0 0-7 7v2",
    person: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20c0-4 3.4-6 7.5-6s7.5 2 7.5 6",
    karten: "M8 4h11v14H8zM5 7v13h11",
    schein: "M3 7h18v10H3zM9 12h6",
    tuete: "M6 8h12l-1 12H7zM9 8V6.5a3 3 0 0 1 6 0V8",
    sechseck: "M12 3l7.5 4.3v9.4L12 21l-7.5-4.3V7.3z",
    tausch: "M4 8h14l-3-3M20 16H6l3 3",
    geschenk: "M4 9h16v4H4zM5.5 13h13v7h-13zM12 9v11M12 9c-1-3-5-3-5-1s5 1 5 1zM12 9c1-3 5-3 5-1s-5 1-5 1z",
    fraktal: "M12 4l8.5 15h-17zM7.75 11.5h8.5M12 19l-4.25-7.5M12 19l4.25-7.5",
    diamant: "M7 4h10l4 5-9 11L3 9zM3 9h18M10 4l-2 5 4 11 4-11-2-5",
    mond: "M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z",
    sonne: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4",
    funke: "M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M6 18l3-3M15 9l3-3",
    waage: "M12 4v16M7 20h10M4 8h16M4 8l-2 5a2.5 2.5 0 0 0 4 0zM20 8l-2 5a2.5 2.5 0 0 0 4 0z",
    welle: "M5 10c2-2 4-2 7 0s5 2 7 0M5 15c2-2 4-2 7 0s5 2 7 0",
    pi: "M5 7h14M9 7v12M15 7v9c0 2 1 3 3 3",
    kreislauf: "M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4",
    lachen: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM8 14c1 2 2.3 3 4 3s3-1 4-3M9 9.5h.01M15 9.5h.01",
    schloss: "M7 11h10v9H7zM9 11V8a3 3 0 0 1 6 0v3"
  }
};
