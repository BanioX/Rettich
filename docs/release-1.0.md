# Version 1.0: Onestrand Food

Auftrag von Alban, 14.12.2026: Rettich heisst sichtbar **Onestrand Food**, erreicht Version 1.0, spricht Deutsch und Englisch, ist dokumentiert (Anleitung, Wiki, Trailer) und tritt als Open-Source-Projekt sauber auf. Diese Datei hält fest, was 1.0 ist, was technisch bleibt, wo der Name steht und wo der Stand am 14.12.2026 war. Was gebaut ist, steht weiter im [Plan](plan.md); die Entscheide in den [ADRs](adr/).

## 1. Was 1.0 ist

- **Funktionen:** genau das, was mit 0.24.0 gebaut ist. Ab heute gilt Feature-Freeze: keine neuen Funktionen bis 1.0.0, nur Fehler, Schulden mit Risiko, Barrierefreiheit, Offline, Leistung, Sicherheit.
- **Geparkt bleibt geparkt:** Abzeichen, Retten als Ritual und Klimabilanz (ADR-0101) sind in 1.0 nicht sichtbar. Ihr Code bleibt, ihre Texte werden trotzdem übersetzt, damit sie sich ohne Lücke zurückholen lassen.
- **Neu sichtbar mit 1.0:**
  1. der Name «Onestrand Food» auf jeder Fläche, aus einer Stelle im Code;
  2. die Farben bleiben Smaragd, Silber, Onyx (ADR-0114; Blau trägt bei Lebensmitteln nicht);
  3. das App-Zeichen aus der Geometrie von ONESTRAND, in Elfenbein und Mint auf Smaragd;
  4. Deutsch und Englisch mit Schalter beim ersten Start und in den Einstellungen;
  5. Anleitung und Manual, ein Wiki aus den Daten, ein Trailer aus der echten App, README auf Englisch und Deutsch.
- **Nicht in 1.0:** Konten, Sync, weitere Sprachen (FR, IT), weitere Währungen in den Schätzwerten (TD-09), die offenen Flächen-Aufträge K7 und K12 (siehe 4).

## 2. Was technisch bleibt, wie es ist

Der Name auf dem Bildschirm ändert sich, die Kennungen nicht (ADR-0032). Ein neuer Name wäre für den Browser leerer Speicher, und die Daten jeder Person blieben an der alten Stelle zurück. [`apps/web/src/technical-names.test.ts`](../apps/web/src/technical-names.test.ts) hält fest:

| Was | Wert | Warum |
| --- | --- | --- |
| Datenbank auf dem Gerät | `fridgeai` (IndexedDB) | sonst leerer Speicher |
| Speicher-Schlüssel | `fridgeai:*` (dreizehn Schlüssel) | sonst sind Einstellungen weg |
| Sicherung | Format `fridgeai-export`, Schnittstelle `v1` | alte Sicherungen kommen zurück |
| Sicherung mit Passwort | Format `rettich-encrypted` | alte verschlüsselte Sicherungen öffnen sich |
| Pakete | `fridgeai`, `@fridgeai/core`, `@fridgeai/web` | Imports, Lockfile |
| Cloudflare-Projekt | `fridgeai` und damit die Web-Adresse | Adresse = Speicher im Browser. Die Adresse ist nicht Teil von 1.0; ändert sie später, braucht jede Person einmal Export und Import (ADR-0100) |

Ebenfalls technisch und unverändert, ohne eigenen Test: die internen Ereignisnamen `rettich-extras-change` und `rettich-open-food-facts-change`, die Symbolnamen `rettich-*` der eigenen Lebensmittel-Symbole, der Name `RettichBot` des Katalog-Crawlers (ADR-0045) und das Repo `BanioX/Rettich` (Umbenennen macht nur Alban).

## 3. Wo der Name sichtbar steht

| Fläche | Ort im Code | Heute |
| --- | --- | --- |
| Texte der App | `apps/web/src/app/messages.de-CH.ts` | `appName` und rund 80 Sätze mit «Rettich» |
| Titel im Browser, Home-Bildschirm | `apps/web/index.html` (`title`, `apple-mobile-web-app-title`) | «Rettich» |
| Manifest | `apps/web/vite.config.ts` (`name`, `short_name`, Verknüpfungen, Teilen-Ziel) | «Rettich» |
| App-Zeichen | `apps/web/public/icon.svg`, PNGs aus `apps/web/scripts/icons.ts` | Möbiusband von ONESTRAND in Elfenbein und Mint auf Smaragd, erzeugt aus BanioX/onestrand (ADR-0114) |
| PDF-Auszüge | `features/reports/report-pdf.ts`, `receipt-pdf.ts`, `pdf-kit.ts` | Wortmarke, Logo, Titel, Ersteller, Fusszeile |
| Dateinamen | `features/household/export-files.ts`, `ReportCard.tsx`, `CalendarReminder.tsx` | `rettich-JJJJ-MM-TT.json`, `rettich-bericht-….pdf`, `rettich-….ics` |
| Kalender-Eintrag | `packages/core/src/calendar.ts` (`PRODID`), Titel im Katalog | «Rettich: … läuft morgen ab» |
| App-Sperre (Passkey) | `app/lock/browser-device-unlock.ts` (`rp.name`, `user.name`) | «Rettich» im Dialog des Geräts; nur Anzeige, bestehende Passkeys bleiben gültig |
| Schnittstelle | `packages/core/src/contract/operations.ts` (Beschreibungen DE/EN) | zwei Sätze |
| Styleguide | `features/styleguide/StyleguidePage.tsx` | nur im Demo-Build |
| Doku | README, CLAUDE.md, AGENTS.md, SECURITY.md, NOTICE, `docs/` (74 Dateien) | rund 360 Stellen; ADRs bleiben, wie sie geschrieben wurden |
| Changelog | `scripts/release.mjs` (Kopf) | «Alle Änderungen an Rettich» |

Produktnamen aus dem Katalog («Meerrettich», «Rettich, roh») sind Lebensmittel, keine Marke, und bleiben.

## 4. Gesundheits-Check vom 14.12.2026

Wie «alle 50 PRs» (ADR-0017), auf `main` bei 0.24.0 und 371 PRs.

| Prüfung | Ergebnis |
| --- | --- |
| `pnpm format:check` | grün |
| `pnpm lint` | grün |
| `pnpm typecheck` | grün |
| `pnpm test` | grün: 210 Dateien, 1612 Tests |
| `pnpm build` | grün |
| `pnpm licenses:check` | grün: Dritt-Pakete permissiv, kein fremdes Copyleft |
| `pnpm bundle:check` | grün: Start-JavaScript 290.8 KiB gzip (Grenze 320), Vorab-Cache 4.39 MiB in 112 Dateien (Grenze 4.70) |
| `pnpm e2e` | läuft in der CI; lokal mit Node 22 statt 24 (TD-10) |
| Offene Issues | keine |
| Dependabot | fünf offene PRs (#352 Laufzeit, #363–#365 Pages-Actions, #372 Werkzeuge) |
| Tote Dateien | `apps/web/preview.log` (Log eines lokalen Laufs, seit 0.19.0 im Repo); `packages/core/src/import/ai-import.ts` ungenutzt (TD-05) |

### Offene Fehler

Keine gemeldeten Fehler offen. Bekannte Lücken aus den Registern:

- **K7** Abzeichen im PDF: entfällt, solange Abzeichen geparkt sind. Quittung für den Notvorrat: nach 1.0.
- **K12** Suche in «Alle Rezepte»: nach 1.0 (neue Funktion, Feature-Freeze).

### Schulden mit Risiko

| Kennung | Risiko | Für 1.0 |
| --- | --- | --- |
| TD-01 Seiten lesen über `useLiveQuery` | mittel | bleibt, bis Sync kommt (bewusst) |
| TD-02 Produktsuche und Import in `data/` | mittel | bleibt; kein Umbau im Freeze |
| TD-05 Listen-Parser ungenutzt | tief | Frist Ende 2026: löschen (Freeze, keine neue Funktion), ADR |
| TD-07 nur ein Textkatalog | mittel | **abgebaut**: Deutsch und Englisch (ADR-0116) |
| TD-09 Schätzwerte nur in CHF | mittel | bleibt, 1.0 ist für die Schweiz |
| TD-10 Node 22 lokal | tief | CI mit Node 24 bleibt massgebend |
| TD-19 wenig Unit-Tests für Quittung, Scan, Journal | mittel | **vor 1.0**: Komponententests der Kernabläufe |
| TD-22 Klimabilanz mit Stellvertretern | mittel | bleibt, Klimabilanz ist geparkt |
| TD-23 SWELPER-Pfade | tief | bleibt, gehört dem SWELPER |
| TD-24 Wrangler ohne feste Version | mittel | **vor 1.0**: Dev-Abhängigkeit mit fester Version; Umstellen im Dashboard macht Alban |

### Lücken

- **Barrierefreiheit:** axe läuft in 40 E2E-Dateien, auch im Dunkelmodus. Neue Farben brauchen einen neuen Beweis: ein Skript `pnpm contrast` prüft jede Paarung von Schrift und Grund in Hell und Dunkel, in der CI. Ein Durchgang über alle Seiten auf Tippflächen unter 44 px, Fokus-Reihenfolge und Beschriftungen fehlt seit dem Umbau auf drei Stufen; er kommt vor 1.0.
- **Offline:** Kein E2E-Test lädt die App ohne Netz. Vor 1.0: nach dem ersten Besuch offline starten, Vorrat zeigen, Artikel erfassen.
- **Leistung:** Budget in der CI (Start-JavaScript höchstens 320 KiB gzip, Vorab-Cache höchstens 4.7 MiB). Bis zur Grenze bleiben 29 KiB. Ein zweiter Katalog (Englisch) darf das Start-JavaScript nicht wachsen lassen: Die Sprache, die nicht gewählt ist, wird nicht geladen.
- **Sicherheit:**
  - Auf GitHub Pages (ADR-0100) fehlen die Sicherheits-Header, auch die CSP. Vor 1.0: die CSP zusätzlich als `meta` im HTML, so weit Browser sie dort lesen.
  - Import einer Sicherung: Zod prüft jedes Feld, eine Obergrenze für die Dateigrösse fehlt. Vor 1.0: Grenze mit Meldung.
  - Sicherung mit Passwort: PBKDF2-SHA-256 mit 600'000 Runden, AES-GCM 256, Runden beim Öffnen begrenzt. Bleibt so.
  - Service Worker: Prüfung, dass `navigateFallback` keine Dateien unter `/.well-known/` und keine Downloads abfängt (Test besteht für `security.txt`).
- **Migration:** Eine Sicherung von 0.24.0, mit und ohne Passwort, muss sich in 1.0 zurückholen lassen. Sie liegt als erfundene Testdatei im Repo und prüft sie bis zum Release in jedem Lauf.

### Stand nach Phase 1 (14.12.2026)

| Lücke | Erledigt |
| --- | --- |
| Dependabot | Werkzeuge und Pages-Actions in einem PR, Zod 4 mit `error` statt `message` |
| Tote Dateien, TD-05 | `preview.log` und der Listen-Parser gelöscht (ADR-0109); `*.log` steht in `.gitignore` |
| Migration | Sicherungen von 0.24.0 mit und ohne Passwort als erfundene Testdateien; Unit-Test vergleicht jede Tabelle, E2E importiert beide |
| Sicherheit | Import über 64 MB abgewiesen; CSP zusätzlich als `meta` in `index.html` (ADR-0100, Nachtrag) |
| Offline | E2E startet die App nach dem ersten Besuch ohne Netz, zeigt Start, erfasst einen Artikel und öffnet Wissen |
| Barrierefreiheit | Durchgang über 24 Seiten in vier Grössen, hell und dunkel: axe ohne Befund. Schalter, Datum-Chips, 1/2/3-Chips und Zurück-Links auf 44 px gebracht. E2E prüft Tippflächen auf 15 Seiten und jeden Tastatur-Stopp auf 5 Seiten |
| TD-19 | Unit-Tests für Scan (10 → 84 %), Journal (61 → 97 %) und Quittung (56 → 62 %) |
| TD-24 | bleibt offen: Wrangler als Abhängigkeit lädt jedem Install das workerd-Programm; die feste Version gehört in den Befehl im Cloudflare-Dashboard, das stellt Alban um |

### Stand nach Phase 2 und 3 (14.12.2026)

| Punkt | Erledigt |
| --- | --- |
| 1. Name | «Onestrand Food» aus `packages/core/src/brand.ts` auf jeder Fläche (#386, ADR-0112) |
| 2. Farben | Smaragd, Silber, Onyx bleiben (#394, ADR-0114). Blau (#392, ADR-0113) war einen halben Tag drin. Token `brand-*` (#389); jede Paarung von Schrift und Grund prüft `pnpm contrast` in der CI (#391) |
| 3. App-Zeichen | das Band von ONESTRAND in Elfenbein und Mint auf Smaragd (#387, ADR-0114) |
| Markenbuch | `docs/marke.md` neu für Onestrand Food: Wortmarke, Haus und App, Versprechen von 1.0, englische Wortliste, Rechte (#395) |
| «Über» | Seite unter «Einstellungen» mit Zeichen, Wortmarke, Version, Link zum Quelltext, Lizenz und Urheberzeile (ADR-0115) |
| 4. Deutsch und Englisch | Wahl beim ersten Start und unter «Einstellungen › Sprache»; Textkatalog, Kategorien, Rezepte, Datumsformate und Eingabe auf Englisch; nur die gewählte Sprache wird geladen (ADR-0116) |

Repo umbenennen, Marke anmelden und die App für Suchmaschinen öffnen entscheidet nur Alban. Bis dahin bleibt `noindex`.
