# ADR-0098: Einstellungen hinter dem Zahnrad, geprüft an Nielsens zehn Heuristiken

- **Status:** angenommen
- **Datum:** 2026-11-29
- **Entscheid von:** Alban (Wunsch: Einstellungen oben rechts, unten fünf Felder, Designsprache nach Jakob Nielsen), Claude (Umsetzung)

## Kontext

«Mehr» mischte zwei Arten von Einträgen: was man im Alltag braucht (Nachkaufen, Journal, Check, Bilanz) und was man einrichtet (Personen, Deine Daten, Funktionen). Wer etwas einstellen wollte, musste wissen, dass es unter «Mehr» in der dritten Gruppe liegt. Die Tab-Leiste mit fünf Feldern (ADR-0031, ADR-0041) bleibt.

## Entscheid

1. **Zahnrad oben rechts** auf jedem Tab mit grossem Titel: Start, Vorrat, Wissen, Mehr. Immer dieselbe Stelle, dasselbe Zeichen, Name «Einstellungen» für Screenreader und als Tooltip. Erfassen hat keines: Dort zählt nur der Weg zum Erfassen. Im Auswahlmodus des Vorrats weicht es «Fertig», damit nur eine Aktion oben steht.
2. **Seite «Einstellungen»** (`/settings`) in zwei Gruppen: «Haushalt» mit Personen (Erweiterung «Haushalt», ADR-0095) und Deine Daten, «Auf diesem Gerät» mit Funktionen. Die Seiten liegen unter `/settings/people`, `/settings/data`, `/settings/extras`. Die alten Adressen unter `/more/…` leiten weiter, Lesezeichen bleiben gültig.
3. **Zurück führt zum Tab, auf dem das Zahnrad getippt wurde.** Der Ursprung steht im `sessionStorage` (`fridgeai:settings-from`), damit der Weg auch nach einem Besuch von «Deine Daten» stimmt. Unbekannt oder ohne Speicher: «Start».
4. **«Mehr»** behält zwei Gruppen: «Im Alltag» und «Bilanz». Kein Tab ist hervorgehoben, solange die Einstellungen offen sind: Sie gehören zu keinem.

## Nielsens zehn Heuristiken in Rettich

Gültig für neue und geänderte Oberflächen, zusätzlich zu Apples Human Interface Guidelines (ADR-0021). Die Spalte «so in Rettich» beschreibt, was gebaut ist.

| Heuristik | so in Rettich |
| --- | --- |
| 1. Sichtbarkeit des Systemstatus | Aktiver Tab hervorgehoben, «2 ausgewählt» als Live-Region, Meldungen nach jeder Aktion, Offline-Hinweis |
| 2. Übereinstimmung mit der echten Welt | Kühlschrank, Tiefkühler, Vorrat; «Verwertet» und «Entsorgt» statt Fachbegriffen; Datum als Kalendertag |
| 3. Kontrolle und Freiheit | Rückgängig auf jeder buchenden Aktion, Zurück-Link mit Ziel im Namen, Zurückwischen vom Rand |
| 4. Konsistenz und Standards | Zahnrad immer oben rechts, Tabs immer unten, ein Begriff je Sache (Glossar) |
| 5. Fehler vermeiden | Löschen nur mit Rückfrage oder Rückgängig, Quittung vor dem Übernehmen prüfen, Rot nur für Entsorgt |
| 6. Erkennen statt Erinnern | Symbole immer mit Text, Einträge mit einer Zeile, was dahinter liegt, Vorschläge aus dem Verlauf |
| 7. Flexibilität und Effizienz | Wischen, Töpfe, Tastenkürzel am Computer, Kurzbefehle, Basis und Erweitert |
| 8. Ästhetik und Minimalismus | Basis zeigt nur das Nötige, Einstellungen aus dem Alltag genommen, eine Hauptaktion je Bildschirm |
| 9. Fehler erkennen und beheben | Klare Fehlertexte mit dem nächsten Schritt, Kamera-Fallbacks (Foto, manuell) |
| 10. Hilfe und Dokumentation | «Wissen» mit Haltbarkeit A–Z und «Rettich im Alltag», Hinweise am Ort, wo sie gebraucht werden |

## Folgen

- Schnittstelle unverändert, kein neuer Datenfluss, keine Abhängigkeit.
- E2E und Unit-Tests gehen über das Zahnrad; `layout.spec` und `dark-mode.spec` prüfen `/settings` mit.
- ADR-0076 (Gruppen in «Mehr») gilt mit zwei statt drei Gruppen.
