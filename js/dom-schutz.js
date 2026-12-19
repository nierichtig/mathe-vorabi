// Schutz gegen "null" im Text: append/replaceChildren/prepend/before/after
// schreiben null und undefined sonst als Wort in die Seite.
(function () {
  "use strict";
  ["append", "prepend", "replaceChildren", "before", "after"].forEach(function (m) {
    [Element.prototype, DocumentFragment.prototype, Document.prototype].forEach(function (proto) {
      const orig = proto[m];
      if (typeof orig !== "function" || orig.__schutz) return;
      const neu = function () {
        const args = [];
        for (let i = 0; i < arguments.length; i++) if (arguments[i] != null) args.push(arguments[i]);
        return orig.apply(this, args);
      };
      neu.__schutz = true;
      proto[m] = neu;
    });
  });
})();
