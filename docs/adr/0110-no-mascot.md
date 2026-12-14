# ADR-0110: Kein Maskottchen, die App zeigt Zahlen

- **Status:** angenommen
- **Datum:** 2026-12-14
- **Entscheid von:** Alban («war nur eine Spielerei», «keiner wird genötigt»), Umsetzung Claude
- **Löst ab:** [ADR-0043](0043-growing-rettich.md)

## Kontext

Seit ADR-0043 wuchs auf Start «Dein Rettich» mit jeder bestätigten Rettung im Monat: ein Blatt pro Rettung, fünf Stufen bis «Vorbild». Die Pflanze stand auf der Karte «Bilanz» und auf dem leeren Start. Mit dem Wechsel zu Onestrand Food passt eine Rübe als Figur nicht mehr zur Marke, und Alban will sie nicht: Die App soll niemanden zu etwas drängen.

## Entscheid

1. Das Maskottchen und sein Wachsen sind entfernt: `RettichGrowth`, `growthOf`, die Texte `today.growth`, die Animation `leaf-grow` und der Abschnitt im Styleguide.
2. Die Karte «Bilanz» zeigt nur noch Zahlen: die zwei Kreise «Verwertet» und «Entsorgt» und darunter, was gerettet wurde. Der leere Start zeigt die Wege hinein, die drei Schritte und den Food Fact.
3. Grundsatz für alles Weitere: Die App zeigt, was ist, und überlässt jeder Person, was sie damit macht. Keine Figur, die sich über Fortschritt freut, keine Stufen, die man erreichen soll.

## Folgen

- Weniger Code und ein Bild weniger, das bei jeder Marke nachgezogen werden müsste.
- Bestehende Daten ändern sich nicht: Die Stufen wurden nie gespeichert, sie wurden aus den Rettungen berechnet.
- Das Markenbuch verliert den Abschnitt «Maskottchen».
