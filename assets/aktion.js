/*
 * Rabattaktionen: setzt am <html> die Klasse "bf", solange eine Aktion läuft (389 statt 489 €),
 * dazu "a-weihnachten" oder "a-neujahr" für die passenden Texte.
 *
 *   Weihnachten   6.12.2026 00:00 bis 24.12.2026 24:00 Uhr, Code WEIHNACHTEN
 *   Neujahr      25.12.2026 00:00 bis 31.01.2027 24:00 Uhr, Code NEUJAHR
 *
 * Zeiten sind deutsche Zeit, "bis" zählt nicht mehr dazu. Dieselben Zeiträume stehen in
 * assets/kasse.js (trägt den Code an der Kasse ein) und an den Codes in Shopify.
 *
 * Neujahr zeigen nur Seiten, die Texte dafür haben. Sie laden das Skript mit data-neujahr:
 *   data-neujahr="ab-beginn"   ab 25.12. (lp4, lp5, adv/2, adv/3, tens-oder-ems)
 *   data-neujahr="sofort"      Neujahrsseiten, auch schon vor dem 25.12. (lp6, lp7)
 * Ohne das Attribut endet die Anzeige mit Weihnachten.
 *
 * Vorschau: ?bf=weihnachten, ?bf=neujahr, ?bf=0 (ohne Aktion), ?bf=1 (laufende Aktion oder Weihnachten)
 *
 * Synchron im <head> laden, damit beim Aufbau nichts umspringt. Die Seiten blenden mit .bf-an,
 * .bf-aus, .nur-wn und .nur-nj ein und aus (CSS steht in der jeweiligen Seite).
 */
(function () {
  var AKTIONEN = [
    { name: 'weihnachten', von: Date.parse('2026-12-06T00:00:00+01:00'), bis: Date.parse('2026-12-25T00:00:00+01:00') },
    { name: 'neujahr', von: Date.parse('2026-12-25T00:00:00+01:00'), bis: Date.parse('2027-02-01T00:00:00+01:00') }
  ];
  var skript = document.currentScript;
  var neujahr = skript ? skript.getAttribute('data-neujahr') : null;

  function setzen() {
    var jetzt = Date.now(), b = null;
    try { b = new URLSearchParams(location.search).get('bf'); } catch (e) {}
    var laeuft = AKTIONEN.filter(function (a) { return jetzt >= a.von && jetzt < a.bis; })[0];
    var name = laeuft ? laeuft.name : '';
    if (neujahr === 'sofort' && jetzt < AKTIONEN[1].bis) name = 'neujahr';
    if (name === 'neujahr' && !neujahr) name = '';
    if (b === '0') name = '';
    else if (b === 'weihnachten' || (b === 'neujahr' && neujahr)) name = b;
    else if (b === '1' && !name) name = 'weihnachten';
    var k = document.documentElement.classList;
    k.toggle('bf', !!name);
    k.toggle('a-weihnachten', name === 'weihnachten');
    k.toggle('a-neujahr', name === 'neujahr');
  }
  window.SIA_aktionSetzen = setzen;
  setzen();
})();
