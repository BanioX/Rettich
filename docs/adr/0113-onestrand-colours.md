# ADR-0113: Farben von ONESTRAND: Schwarz, Silber, Blau

- **Status:** angenommen
- **Datum:** 2026-12-14
- **Entscheid von:** Alban (Auftrag 1.0, [`release-1.0.md`](../release-1.0.md)), Umsetzung Claude
- **Löst ab:** [ADR-0035](0035-premium-palette.md) (Smaragd, Silber, Onyx). [ADR-0075](0075-one-meaning-per-colour.md) gilt weiter, mit Blau an der Stelle von Smaragd.

## Kontext

Ab 1.0 heisst die App «Onestrand Food» (ADR-0112) und gehört zum Haus ONESTRAND. Dessen Farben sind Schwarz, Silber und Blau (`#0A6CFF`, auf Schwarz `#5AA2FF`). Die App war smaragdgrün, mit drei weiteren Tönen für die Lagerorte (Eis, Weizen, Oliv). Albans Auftrag: die Farben von ONESTRAND in Hell und Dunkel, Rot und Bernstein nur als Status.

## Entscheid

1. **Die Farbschicht ist neu gebaut**, nicht umgefärbt: `apps/web/src/index.css` hat eine Blau-Skala in OKLCH (Farbton 260°) mit den Helligkeitsstufen der alten Skala. Sie trifft drei Töne des Hauses genau: 400 = `#5AA2FF`, 500 = `#0A6CFF`, 700 = `#0647B8`. Das Token heisst `brand-*` (seit #389), damit ein späterer Wechsel keinen falschen Namen hinterlässt.
2. **Flächen in `#0A6CFF`, Schrift tiefer:** Knöpfe, gewähltes Segment, Schalter und Fokus nutzen `brand-500` mit weisser Schrift (4.6:1), wie die Knöpfe der Website von ONESTRAND. Als Schrift auf Silber erreicht `#0A6CFF` nur 4.15:1; blaue Wörter stehen darum in `brand-700` (7.3:1), nachts in `#5AA2FF` (8.1:1).
3. **Silber und Schwarz:** heller Grund `#F2F4F7`, Schrift `#0A0C10`, die dunkle Karte `#05070B`. Nachts ist der Grund Schwarz `#000000` wie auf der Website des Hauses und in iOS; Flächen sind Nachttöne mit einem Hauch Blau.
4. **Keine weiteren Farbtöne:** Eis, Weizen und Oliv entfallen. Tiefkühler, Vorratsschrank und Notvorrat sind silbern und unterscheiden sich durch Symbol und Wort; der Kühlschrank behält das Blau (Kühlschrank zuerst). Rot `#B3261E` und Bernstein bleiben, nur als Status.
5. **Ein Beweis in der CI:** `pnpm contrast` (`scripts/check-contrast.mjs`) liest die Werte aus `index.css` und rechnet jede Paarung von Schrift und Grund in Hell und Dunkel nach: Text 4.5:1, Fokus und Ränder 3:1. Es fand beim Einbau zwei Lücken der alten Palette im Dunkelmodus (`text-brand-600` mit 3.1:1, gewähltes Segment mit 1.9:1 zur Spur), die die neue nicht mehr hat.
6. **PDF und Browser:** `PDF_COLOR` in `pdf-kit.ts`, `theme-color` und das Manifest nutzen dieselben Werte.

## Folgen

- Das App-Zeichen ist seit #387 das Möbiusband von ONESTRAND auf Schwarz. Im PDF liegt hinter dem Logo noch eine blaue Kachel (`C.blue` in `report-pdf.ts` und `receipt-pdf.ts`); sie wird schwarz, weil das Zeichen nur auf Schwarz steht.
- Eine neue Farbe oder Paarung kommt mit einer Zeile in `PAIRS` des Skripts, sonst ist sie nicht bewiesen.
- 85 % Weiss auf Blau fällt unter AA; auf blauen Flächen steht Schrift in vollem Weiss.
