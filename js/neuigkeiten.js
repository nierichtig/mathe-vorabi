// „Was ist neu“: zeigt neue Funktionen einmal pro Person und Gerät, sobald die Startseite offen ist.
// Neue Meldung: oben in NEUES eintragen. id nie ändern oder wiederverwenden, sie merkt sich „schon gesehen“.
//   da: zeigt den Eintrag erst, wenn die Funktion wirklich geladen ist.
//   symbol: Name aus SYMBOLE in js/menue.js, farbe wie beim Schnellzugriff auf der Startseite.
(function () {
  "use strict";

  const K = function () { return window.MatheKern; };
  const SPEICHER = "mathe-vorabi-neues-v1";
  const WARTEN = 700;

  const NEUES = [
    {
      id: "probeabi", da: function () { return !!window.MatheProbeabi; },
      titel: "Probeabitur", href: "#probeabi", symbol: "probeabi", farbe: "geometrie",
      text: "Drei Prüfungen wie im Abi: 300 Minuten, 100 Punkte. Oder die Kurzfassung in 60 Minuten. Am Ende siehst du deine Notenpunkte."
    },
    {
      id: "fehlerkiste", da: function () { return !!window.MatheFehlerkiste; },
      titel: "Fehlerkiste", href: "#fehlerkiste", symbol: "fehlerkiste", farbe: "stochastik",
      text: "Falsch gelöste Aufgaben kommen nach 1, 3 und 7 Tagen wieder, bis sie sitzen."
    }
  ];

  // ---------- Schon gesehen ----------
  const gesehen = {};   // gilt auch dann, wenn der Browser nichts speichern darf
  function key() { const n = K().nutzer(); return SPEICHER + (n && n.id ? ":" + n.id : ""); }
  function lesen() {
    try { const l = JSON.parse(localStorage.getItem(key()) || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; }
  }
  function offen() {
    const alle = lesen().concat(gesehen[key()] || []);
    return NEUES.filter(function (n) { return n.da() && alle.indexOf(n.id) < 0; });
  }
  function merken(liste) {
    const alle = lesen().concat(gesehen[key()] || [], liste.map(function (n) { return n.id; }));
    gesehen[key()] = alle.filter(function (id, i) { return alle.indexOf(id) === i; });
    try { localStorage.setItem(key(), JSON.stringify(gesehen[key()])); } catch (e) { /* privater Modus */ }
  }

  // ---------- Fenster ----------
  function zeigen(liste) {
    const el = K().el;
    const zu = el("button", { class: "btn btn--primary", type: "button", text: "Alles klar", onclick: function () { dlg.close(); } });
    const dlg = window.MatheShop.fenster("Was ist neu?", [
      el("ul", { class: "neues" }, liste.map(function (n) {
        return el("li", null, [el("a", { class: "neues__link", href: n.href, "data-farbe": n.farbe, onclick: function () { dlg.close(); } }, [
          el("span", { class: "neues__bild" }, [window.MatheMenue.symbol(n.symbol)]),
          el("span", { class: "neues__text" }, [el("strong", { text: n.titel }), el("span", { text: n.text })])
        ])]);
      }))
    ], [zu], "dialog--neues");
    merken(liste);
    // Fokus auf die Überschrift: Es wurde nichts angeklickt, also soll auch kein Knopf markiert sein.
    const h = dlg.querySelector("h2");
    h.setAttribute("tabindex", "-1");
    h.focus();
  }

  // Bei jedem Seitenwechsel aus js/app.js. Nur auf der Startseite, damit keine Lektion oder Prüfung unterbrochen wird.
  function aufStart() { return /^(#(start)?)?$/.test(location.hash); }
  let timer = null;
  function pruefen() {
    clearTimeout(timer);
    if (!aufStart() || !offen().length) return;
    timer = setTimeout(function () {
      const k = K();
      if (!aufStart() || (k.online && !(k.nutzer() && k.nutzer().id)) || document.querySelector("dialog[open]")) return;
      const liste = offen();
      if (liste.length) zeigen(liste);
    }, WARTEN);
  }

  window.MatheNeuigkeiten = { pruefen: pruefen };
})();
