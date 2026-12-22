/*
 * Lieferzeit für alle Seiten. Nur die nächste Zeile "var VON = …, BIS = …" ändern, dann stimmen
 * Texte und berechnete Liefertermine überall. In Shopify steht dieselbe Angabe noch an der
 * Versandart (Kasse) und in der Versandrichtlinie.
 *
 * Texte:   <span data-lieferzeit>2 bis 3 Werktagen</span>            wird "VON bis BIS Werktagen"
 *          <span data-lieferzeit="werktage">2 bis 3 Werktage</span>  wird "VON bis BIS Werktage"
 *          window.SIA_lieferzeit                                     für Texte, die ein Skript baut
 * Termine: #liefer-tag bekommt "28. Dezember und dem 29. Dezember", #liefer wird eingeblendet und
 *          #liefer-fest (Text ohne Datum) dafür ausgeblendet.
 *
 * Nicht als Werktag zählen Samstag, Sonntag, die bundesweiten Feiertage, Fronleichnam und
 * Allerheiligen (Versand aus Nordrhein-Westfalen), Heilige Drei Könige (Zustellung im Süden) sowie
 * der 24. und 31. Dezember. Die beweglichen Feiertage werden aus dem Osterdatum berechnet.
 * Test: window.SIA_lieferdatum(new Date(2026, 11, 23), 3)
 */
(function () {
  var VON = 2, BIS = 3;
  var FEST = ['1-1', '1-6', '5-1', '10-3', '11-1', '12-24', '12-25', '12-26', '12-31'];
  // Abstand zum Ostersonntag: Karfreitag, Ostermontag, Himmelfahrt, Pfingstmontag, Fronleichnam
  var BEWEGLICH = [-2, 1, 39, 50, 60];

  function schluessel(d) { return (d.getMonth() + 1) + '-' + d.getDate(); }

  // Ostersonntag nach dem gregorianischen Kalender
  function ostern(j) {
    var a = j % 19, b = Math.floor(j / 100), c = j % 100, d = Math.floor(b / 4), e = b % 4;
    var f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    var i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
    var m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    return new Date(j, Math.floor(n / 31) - 1, n % 31 + 1);
  }

  function frei(d) {
    var w = d.getDay();
    if (w === 0 || w === 6 || FEST.indexOf(schluessel(d)) >= 0) return true;
    var o = ostern(d.getFullYear());
    return BEWEGLICH.some(function (t) {
      return schluessel(new Date(o.getFullYear(), o.getMonth(), o.getDate() + t)) === schluessel(d);
    });
  }

  function lieferdatum(start, tage) {
    var d = new Date(start.getFullYear(), start.getMonth(), start.getDate(), 12), n = 0;
    while (n < (tage || BIS)) { d.setDate(d.getDate() + 1); if (!frei(d)) n++; }
    return d;
  }
  window.SIA_lieferdatum = lieferdatum;

  window.SIA_lieferzeit = VON + ' bis ' + BIS + ' Werktagen';
  document.querySelectorAll('[data-lieferzeit]').forEach(function (e) {
    e.textContent = VON + ' bis ' + BIS + (e.getAttribute('data-lieferzeit') === 'werktage' ? ' Werktage' : ' Werktagen');
  });

  var el = document.getElementById('liefer'), tag = document.getElementById('liefer-tag');
  if (!el || !tag) return;
  try {
    tag.textContent = [VON, BIS].map(function (n) {
      return lieferdatum(new Date(), n).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });
    }).join(' und dem ');
    el.hidden = false;
    var fest = document.getElementById('liefer-fest');
    if (fest) fest.hidden = true;
  } catch (e) {}
})();
