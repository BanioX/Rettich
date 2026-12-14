# ADR-0114: Onestrand Food behält Smaragd, das Band von ONESTRAND auf Smaragd als Logo

- **Status:** angenommen
- **Datum:** 2026-12-14
- **Entscheid von:** Alban («Da blau nicht trägt bei Food, das selbe hier umsetzen»), Umsetzung Claude
- **Löst ab:** [ADR-0113](0113-onestrand-colours.md) (Schwarz, Silber, Blau). [ADR-0035](0035-premium-palette.md) (Smaragd, Silber, Onyx) und [ADR-0075](0075-one-meaning-per-colour.md) gelten wieder.

## Kontext

Mit ADR-0113 trug die App die Farben ihres Hauses: Schwarz, Silber, Blau. Blau trägt bei Lebensmitteln nicht. Für Onestrand Kitchen hat Alban am selben Tag entschieden: zurück zu den früheren Farben (Rotwein, Traube, Kork), das Logo eingeschlossen, als Band von ONESTRAND in diesen Farben. Dasselbe gilt für Onestrand Food.

## Entscheid

1. **Farben wie vor ADR-0113:** Smaragd für alles, was du tippst oder wählst, Silber als Grund, Onyx für Schrift und die eine dunkle Fläche, dazu die Töne der Lagerorte und die Statusfarben (#394, ein Revert von #392). Der Name des Tokens bleibt `brand-*` (#389).
2. **Logo:** das Möbiusband von ONESTRAND in derselben Geometrie, aber in den Farben der App: der Strang des Menschen in Elfenbein `#F8F6F1`, der Strang der Maschine in Mint (`brand-400` bis `brand-100`), auf einer Kachel in Smaragd `#135E42`, dem Grund des früheren Logos. `apps/web/scripts/icons.ts` setzt diese Töne in einer Kopie von BanioX/onestrand ein (`ribbonTone`) und zeichnet alle Grössen aus derselben SVG.
3. **Bleibt:** der Name «Onestrand Food» (ADR-0112), `pnpm contrast` in der CI (#391) und die Korrektur für Smaragd als Schrift im Dunkelmodus.

## Folgen

- Das PDF zeigt das Logo wieder auf der Smaragd-Kachel, die es schon zeichnet.
- Im Dunkelmodus hebt sich das gewählte Segment nur mit 1.9:1 von seiner Spur ab, wie vor ADR-0113 (TD-26).
- Das Haus ONESTRAND bleibt Schwarz, Silber, Blau. Jede App führt das Band in ihren eigenen Farben.
