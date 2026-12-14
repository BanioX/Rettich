# ADR-0111: Nur Entsorgtes zählt

- **Status:** angenommen
- **Datum:** 2026-12-14
- **Entscheid von:** Alban («es interessiert eigentlich nur das Entsorgte»), Umsetzung Claude
- **Löst teilweise ab:** [ADR-0039](0039-rescue-confirmed.md), [ADR-0042](0042-rescue-reward.md), [ADR-0084](0084-rescue-ritual.md)

## Kontext

Seit ADR-0039 zählte Rettich «Gerettet», wenn du bei Ware kurz vor Ablauf bestätigt hast, dass sie ohne Rettich im Abfall gelandet wäre. ADR-0042 belohnte das mit Betrag, Monatssumme und Food Fact, ADR-0084 mit einem Moment auf Start. Das hat dir bei jedem «Verwertet» eine Frage gestellt, die nur du beantworten konntest, und eine Zahl erzeugt, die geschätzt ist. Alban will sie nicht: Es zählt, was im Abfall landet.

## Entscheid

1. Beim Abschliessen als «Verwertet» fragt die App nichts mehr («Ohne Rettich im Abfall gelandet?» entfällt in Töpfen, Artikelseite und Wischen). Die UI sendet kein Feld `rescued` mehr; es wird `eaten` ohne Rettungsmarke gespeichert.
2. Der Moment auf Start (`RescueMoment`), die Meldungen «Gerettet: …» und «Diesen Monat gerettet: …», der Food Fact als Belohnung und die zugehörigen Animationen sind entfernt. Nach «Verwertet» bleibt die ruhige Statuszeile «Joghurt: als verwertet gespeichert.»
3. Die Karte «Bilanz» auf Start zeigt nur noch die zwei Kreise «Verwertet» und «Entsorgt» und den Link zum Journal. Die Wischleiste auf Start heisst «Verwertet» wie überall.
4. Auszüge und PDF zeigen Entsorgt und Verwertet, keine Rettungssummen, keine Rettungsquote. Das Journal markiert keine Rettung mehr.
5. Die Texte dazu sind aus dem Textkatalog entfernt, die Einführungstexte sagen «was im Abfall landet».

## Folgen

- Weniger Fragen, weniger geschätzte Zahlen, weniger Code.
- Der Kern ändert sich nicht: `rescued`, `savedRappen` und die Rettungs-Ereignisse bleiben im Vertrag lesbar, damit alte Sicherungen (zum Beispiel aus 0.24.0) wieder hereinkommen. Der Kern rechnet und speichert sie weiter (Schuld TD-25).
- Die geparkten Funktionen «Klimabilanz» und «Abzeichen» (ADR-0101) bauen auf Rettungen. Ihr Code bleibt, kompiliert und besteht seine Tests, bleibt aber geparkt; ihre Zukunft wird gesondert entschieden. Neue Rettungen entstehen in der UI nicht mehr, ihre E2E-Tests lesen eine Rettung aus einer alten Sicherung.
- Die Liste «Heute retten», Einfrier-Tipps und Rezeptvorschläge bleiben; ihre Wortwahl wird später angepasst.
- ADR-0039, ADR-0042 und ADR-0084 bleiben als Verlauf stehen. ADR-0033 und die Zählregel dort bleiben im Kern bestehen, solange der Vertrag v1 gilt.
