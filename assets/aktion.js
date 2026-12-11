/*
 * Rabattaktion: setzt die Klasse "bf" am <html>, solange eine Aktion läuft.
 * Aktuell: Weihnachtsrabatt 6.12. 00:00 Uhr bis 24.12.2026 24:00 Uhr deutscher Zeit, Code WEIHNACHTEN
 * (100 € auf den Gurt, 389 statt 489 €). Davor: Cyber Week 1.–4.12. (CYBERMONDAY), Black Friday
 * 20.–30.11.2026 (BLACKFRIDAY). Enddatum ändern: hier, im lp4-Kopfskript, in assets/kasse.js (AKTION,
 * trägt den Code automatisch ein) und am Shopify-Code.
 *
 *   ?bf=1   Vorschau, zeigt die Aktion auch außerhalb des Zeitraums
 *   ?bf=0   blendet sie aus
 *
 * Synchron im <head> laden, damit beim Aufbau nichts umspringt. Die Seiten blenden mit der
 * Klasse alles mit .bf-an ein und alles mit .bf-aus aus (CSS steht in der jeweiligen Seite).
 * Die Produktseite ruecken/lp4/ hat dieselben Daten im eigenen Kopfskript, dort zusätzlich
 * mit Weihnachtshinweis, Geschenk-Variante und Countdown. Wer das Enddatum ändert, ändert es
 * hier, in lp4 (Kopfskript und Countdown) und im Rabattcode in Shopify.
 */
(function () {
  try {
    var b = new URLSearchParams(location.search).get('bf');
    var jetzt = Date.now();
    var von = Date.parse('2026-12-06T00:00:00+01:00');
    var bis = Date.parse('2026-12-25T00:00:00+01:00');
    if (b === '1' || (b !== '0' && jetzt >= von && jetzt < bis)) {
      document.documentElement.classList.add('bf');
    }
  } catch (e) {}
})();
