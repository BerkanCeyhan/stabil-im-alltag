# stabil-im-alltag.de

Landingpages, Quizzes und Advertorials. GitHub Pages liefert das Repo aus:
**jeder Pfad hier ist eine öffentliche URL.**

## Ordnerlogik

| Ordner | Inhalt | Öffentlich |
|---|---|---|
| `ruecken/` | Seiten des Rücken-Funnels: `lp…/`, `adv/…/`, `quiz/…/`, `eltern/`, `checkout/`, `danke/`, Vergleichsseiten | ja |
| `rektusdiastase/` | Seiten der Rektusdiastase-Funnels | ja |
| `aktion/` | Aktionsseiten mit Checkout und Danke | ja |
| `impressum/`, `datenschutz/`, `oauth/` | Pflicht- und Hilfsseiten | ja |
| `assets/` | alles, was die Seiten laden: Bilder, Videos, JS, Fonts | ja |
| `assets/ads/<monat oder thema>/` | Anzeigenmotive, je Monat oder Kampagne ein Ordner, Rohbilder in `roh/` | ja |
| `_technik/scripts/` | Generatoren und Bau-Skripte für Bilder und Anzeigen | nein |
| `_technik/apps-script/` | Apps Script der Quiz-Tabelle | nein |
| `_technik/mail/` | Bildableitungen für Mails | nein |
| `_lokal/` | Rohmaterial, nur auf dem eigenen Rechner, nie im Git | nein |

Ordner mit `_` oder `.` am Anfang veröffentlicht GitHub Pages (Jekyll) nicht.

## Regeln

1. **Seiten- und `assets/`-Pfade nie umbenennen.** Anzeigen, Mails, Shop und
   Board verlinken direkt darauf. Neues kommt dazu, Bestehendes bleibt.
2. **Nur explizite Pfade committen**, nie `git add -A` oder `git add .`.
3. **Keine internen Notizen ins Repo.** Strategie, Kampagnen-IDs, Preise,
   Rechtsfragen und Verträge gehören ins Brain oder ins Drive.
4. **Skripte aus dem Repo-Wurzelverzeichnis starten**, z. B.
   `node _technik/scripts/bau-statics-2026-12.mjs`. Sie finden ihre Dateien
   über die Repo-Wurzel.

## `_lokal/` (nicht im Git)

```
_lokal/
├── marke/            Marken-Material: fotos/, produkt/, website-grafiken/,
│                     stock/, videos/, ugc/<person>/, druck/, logo/
├── referenzen/       Referenzbilder für die Bildgenerierung
├── briefing-2026-05/ erstes Briefing: Texte und Beispiel-Screenshots
└── intern/           interne Notizen bis zur Aufnahme ins Brain
```
