# ADR-0099: Stufe «Einfach» für neue Personen

- **Status:** angenommen
- **Datum:** 2026-11-30
- **Entscheid von:** Alban («Jeder Mensch ist faul, der Funktionsumfang schreckt ab»; drei Stufen Einfach, Normal, Erweitert, unten bleiben fünf Felder), Claude (Umsetzung)

## Kontext

Seit ADR-0095 starten neue Personen mit «Basis». Auch die Basis zeigt auf Start eine Wertkarte, Lagerorte, Aufgaben, die Monatsbilanz und eine Frage. Für den ersten Eindruck ist das zu viel.

## Entscheid

1. **Drei Stufen** unter «Einstellungen › Funktionen», als Auswahl mit einem Satz pro Stufe: **Einfach**, **Normal** (bisher «Basis») und **Erweitert** (mit den acht Gruppen einzeln wählbar, ADR-0095).
2. **Neue Personen starten in «Einfach».** Wer Rettich schon nutzt, behält seine Stufe; ein gespeicherter Stand ohne Feld `simple` gilt als nicht einfach.
3. **Start in «Einfach»:** ein grosser Knopf «Einkauf erfassen» (Foto von Quittung oder Barcode, `/add/photo`) und «Heute retten» mit höchstens drei Artikeln, die man wie gewohnt wischt. Keine Wertkarte, keine Lagerorte, keine Aufgaben, keine Bilanz, keine Einführung.
4. **Unten bleiben die fünf Felder**, oben rechts das Zahnrad (ADR-0098). In «Einfach» ist keine Erweiterung sichtbar, wie in «Normal».
5. **Wechseln behält die Gruppen:** Wer von «Erweitert» zurück auf «Normal» oder «Einfach» geht und wieder zurück, findet seine eigene Auswahl wieder.

## Folgen

- Speicher `fridgeai:extras` trägt neu das Feld `simple` (SE-35), weiterhin nicht im Export.
- Offen für einen Folge-PR: In «Einfach» eine Quittung ohne Prüfschritt übernehmen, mit «Rückgängig» (Albans Wunsch, 30.11.2026).
