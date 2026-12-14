# ADR-0115: Die Seite «Über Onestrand Food»

- **Status:** angenommen
- **Datum:** 2026-12-14
- **Entscheid von:** Claude (Auftrag 1.0 von Alban, `docs/release-1.0.md`)

## Kontext

Onestrand Food steht unter der GNU AGPLv3 (ADR-0102). Abschnitt 13 verlangt, dass jede Person, die eine Fassung der App über das Netz nutzt, einen Weg zum Quelltext angeboten bekommt; `NOTICE` verlangt, dass jede Bereitstellung die Zeile zum Urheber behält. In der App stand beides nirgends, und auch nicht, welche Version läuft.

## Entscheid

1. **Eine Seite «Über Onestrand Food»** unter «Einstellungen», Gruppe «App» (`/settings/about`). Sie zeigt das Zeichen, die Wortmarke «ONESTRAND FOOD» in weiten Grossbuchstaben (`docs/marke.md`), den Claim und die Version.
2. **Quelltext:** eine Zeile mit Link auf das öffentliche Repo, in neuem Fenster. Der Link ist eine Navigation der Person, kein Abruf der App; es verlässt nichts das Gerät.
3. **Lizenz und Rechte:** ein kurzer Absatz zur AGPLv3, der Hinweis, dass die Lizenz keine Rechte an den Namen und am Band gibt (`NOTICE`, Abschnitt 7(e)), und die Zeile «© 2026 Alban Hyseni». Ein Test prüft, dass `NOTICE` dieselbe Zeile trägt.
4. **Daten:** ein Satz, dass es kein Konto gibt und der Vorrat auf dem Gerät bleibt, und die Quelle des Katalogs (Open Food Facts, ODbL).
5. **Eine Stelle:** Adresse des Quelltexts und Urheberzeile stehen in `packages/core/src/brand.ts` (`source`, `copyright`), die Version kommt aus der `package.json` im Wurzelverzeichnis, die `pnpm release` schreibt. Aus der Datei wird nur das Feld `version` gebündelt.

## Folgen

- Wer die App weiterverbreitet, findet die Pflichten der Lizenz in der App selbst.
- Die Seite ist auf jeder Stufe sichtbar (Einfach, Normal, Erweitert); sie gehört zu keiner Funktion.
- E2E prüft sie auf Tippflächen, axe im Dunkelmodus und seitliches Scrollen.
