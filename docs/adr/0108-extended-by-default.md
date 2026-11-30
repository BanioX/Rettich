# ADR-0108: Neue Personen starten in «Erweitert»

- **Status:** angenommen
- **Datum:** 2026-11-30
- **Entscheid von:** Alban («Mach zudem den Erweitert-Modus als Default an»), Claude (Umsetzung)
- **Ändert:** [ADR-0099](0099-simple-level.md), Punkt 2

## Entscheid

1. Ein Haushalt, der auf einem Gerät neu entsteht, startet in **«Erweitert»** mit allen acht Gruppen. Bisher startete er in «Einfach».
2. «Einfach» und «Normal» bleiben unter «Einstellungen › Funktionen» wählbar, wie bisher. Wer Rettich schon nutzt, behält seine Stufe.
3. Geparkte Funktionen (ADR-0101) bleiben auch in «Erweitert» verborgen.

## Folgen

- Die E2E-Specs zu «Einfach» wählen die Stufe vor dem ersten Laden selbst; ein neuer Test prüft, dass eine neue Person in «Erweitert» startet.
- Hilfetext unter «Wissen», README und Plan nachgeführt.
