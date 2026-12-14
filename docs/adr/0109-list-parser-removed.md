# ADR-0109: Der ungenutzte Listen-Parser ist gelöscht

- **Status:** angenommen
- **Datum:** 2026-12-14
- **Entscheid von:** Claude (Feature-Freeze bis 1.0, [`release-1.0.md`](../release-1.0.md))
- **Ändert:** [ADR-0012](0012-bring-your-own-ai.md), Stufe 1

## Kontext

`packages/core/src/import/ai-import.ts` las die Antwort einer fremden KI als Liste von Artikeln. Seit «Mit eigener KI» am 7.11.2026 aus der App entfernt ist, ruft ihn nichts mehr auf (TD-05, Frist Ende 2026). Bis 1.0 kommen keine neuen Funktionen dazu, die Bestandesaufnahme per Foto bleibt geparkt.

## Entscheid

1. Parser und seine Tests sind gelöscht, der Export aus `@fridgeai/core` fällt weg.
2. Kommt ein Listen-Import zurück, entsteht er neu, auf der Schnittstelle v1 und mit eigenem ADR.

## Folgen

- Kein toter Code mehr im Kern; TD-05 ist erledigt.
- Die Sicherung (`fridgeai-export`) ist davon nicht berührt.
