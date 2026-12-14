# ADR-0112: Onestrand Food: Marke ONESTRAND, Rettich bleibt technischer Name

- **Status:** angenommen
- **Datum:** 2026-12-14
- **Entscheid von:** Alban, Umsetzung Claude
- **Löst teilweise ab:** [ADR-0032](0032-name-rettich.md) (der sichtbare Name; die technischen Namen bleiben)

## Kontext

Die App hiess auf dem Bildschirm «Rettich» (ADR-0032). Ab Version 1.0 heisst sie «Onestrand Food» und gehört zur Marke ONESTRAND. Der Name stand bisher in rund 80 Sätzen des Textkatalogs, in Titel und Manifest, im PDF, im Kalender, beim Passkey und in den Dateinamen.

## Entscheid

1. **Der Name steht an einer Stelle:** `packages/core/src/brand.ts` mit `name` («Onestrand Food»), `house` («ONESTRAND»), `wordmark` («ONESTRAND FOOD», nur für die Wortmarke in weiten Grossbuchstaben), `claim` (DE «Wirf kein Geld in den Abfall.», EN «Don't throw money in the bin.») und `filePrefix` («onestrand-food»). Alle Flächen lesen daraus: Textkatalog (`appName`), Seitentitel und Home-Bildschirm-Name (`index.html` über das Vite-Plugin `brand-name`), Manifest, Seitenleiste, PDF (Titel, Ersteller, Kopf), Kalenderdatei (`PRODID`, Titel), Passkey (Anzeigename) und Dateinamen von Export, Bericht, Quittung und Erinnerung.
2. **Sätze ohne Namen:** Wo der Name nur Subjekt war («Rettich liest …»), steht der Satz neu ohne Namen («Das Foto wird gelesen …», «die App»). Der Name erscheint nur, wo er hingehört: Willkommen, Sperre, Installieren, Kalender, PDF und der Hinweis zu Händlermarken. Ein Test prüft, dass der Textkatalog «Rettich» nicht mehr enthält.
3. **Technische Namen bleiben** (ADR-0032): Datenbank `fridgeai`, Speicher-Schlüssel `fridgeai:*`, Exportformat `fridgeai-export`, verschlüsseltes Format `rettich-encrypted`, Pakete `@fridgeai/*`, Cloudflare-Projekt `fridgeai`, Repository «Rettich» und die Kennungen im Code. `technical-names.test.ts` hält sie fest.
4. **Alte Dateien bleiben lesbar:** Der Import erkennt eine Sicherung am Inhalt, nicht am Dateinamen; `rettich-2026-11-06.json` kommt weiter herein.
5. **Passkey:** Der Anzeigename ist neu «Onestrand Food». Bereits eingerichtete Passkeys bleiben gültig, weil sie an die Adresse gebunden sind, nicht an den Namen.

## Folgen

- Ein neuer Name ist eine Änderung in `brand.ts`, nicht in 80 Sätzen.
- Farben, App-Zeichen und Markenbuch folgen in eigenen PRs (ADR-0075, `docs/marke.md`).
- Auf dem iPhone heisst die bereits installierte App so lange wie bisher, bis sie neu zum Home-Bildschirm hinzugefügt wird.
