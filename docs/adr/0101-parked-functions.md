# ADR-0101: Abzeichen, Retten als Ritual und Klimabilanz geparkt; «Wissen» kurz in «Einfach»

- **Status:** angenommen
- **Datum:** 2026-11-30
- **Entscheid von:** Alban («Es braucht die Entschlackungskur des Jahres»: keine Abzeichen, kein Ritual, kein Abfallsack, keine Klimabilanz; «Wissen» in «Einfach» zu voll), Claude (Umsetzung)

## Kontext

Abzeichen (ADR-0054), Retten als Ritual mit Korb und Abfallsack (ADR-0084) und die Klimabilanz (ADR-0057) sind gebaut und getestet. Für den Alltag lenken sie ab: Niemand erfasst Lebensmittel zum Spass.

## Entscheid

1. **Geparkt, nicht gelöscht.** `app/parked.ts` kennt drei Funktionen: `achievements`, `ritual`, `climate`. Geparkt heisst: kein Einstieg mehr sichtbar, in keiner Stufe. Code, Tests und Daten bleiben; die Seiten öffnen sich über alte Links weiter.
2. **Was verschwindet:** auf Start die Abzeichen, die Klimakarte und das Ziehen in Korb und Abfallsack (Wischen bleibt, ohne Moment zum Feiern); die Meldung über neue Abzeichen; unter «Mehr» die Klimabilanz und die Abzeichen; unter «Wissen» ihre Erklärungen; in den PDF-Auszügen der Klimablock.
3. **Zurückholen:** Im Code den Standard in `isParked` ändern. Für Entwicklung und E2E holt der Geräteschlüssel `fridgeai:unpark` («all» oder eine Liste) sie zurück; die E2E-Suite setzt ihn, damit ihre Specs weiter prüfen.
4. **«Wissen» in «Einfach»** zeigt nur «Haltbarkeit A–Z». «Wusstest du?», «Kurz erklärt» und «Rettich im Alltag» kommen ab «Normal».

## Folgen

- Die Stufen bleiben (ADR-0099); die Gruppe «Auswertung» umfasst sichtbar nur noch die Auszüge und die Wirkung seit Beginn.
- `docs/flaechen.md` führt Abzeichen weiter als Fläche, solange sie geparkt sind, ohne neue Pflicht.
