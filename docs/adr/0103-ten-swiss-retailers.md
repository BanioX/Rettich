# ADR-0103: Zehn Schweizer Lebensmittelhändler statt fünf

- **Status:** angenommen (ergänzt [ADR-0037](0037-shop-names.md))
- **Datum:** 2026-11-30
- **Entscheid von:** Alban Hyseni (alle relevanten Schweizer Läden abdecken), Umsetzung Antigravity

## Kontext

Bisher kannte Rettich auf Quittungen, in der Ladenauswahl, im Preisgedächtnis und in den PDF-Auszügen nur die fünf grössten Ketten (Coop, Migros, Denner, Aldi, Lidl). Im Schweizer Alltag wird aber ebenso regelmässig im Dorf oder Quartier bei Volg, Spar, Landi, Manor Food und Alnatura sowie bei Migrolino, VOI und Coop Pronto eingekauft.

## Entscheid

1. **`RetailerSchema`** umfasst neu zehn Schweizer Lebensmittelhändler (`coop`, `migros`, `denner`, `aldi`, `lidl`, `volg`, `spar`, `landi`, `manor`, `alnatura`) plus `other`. Alle bestehenden Exporte und Datenbankeinträge bleiben unverändert gültig.
2. **Unterformate auf Quittungen:** `migrolino` und `voi` zählen zu `migros`, `coop pronto` zu `coop`, `eurospar` zu `spar` und `prima` zu `volg`. `alnatura` und `denner` werden vor `migros` geprüft, weil auf deren Quittungen im Fuss oft eine Migros-Genossenschaft steht.
3. **Schlichte Buchstaben-Kacheln** (`ShopBadge`, `shopMark` im PDF) folgen streng den Marken-Leitplanken aus ADR-0037: nur ein einzelner Buchstabe und Grundfarben neben dem ausgeschriebenen Namen, nie geschützte Bildmarken (keine Ähre, keine Tanne, keine Blume).
4. **Eigenmarken-Wörter** (`HOUSE_BRANDS`) decken die Handelsmarken aller zehn Ketten ab, damit der Produktabgleich auf dem Gerät nicht an Hausmarken hängenbleibt.

## Folgen

- Quittungen, Preisgedächtnis, Artikelzeilen und PDF-Auszüge zeigen für alle zehn Ketten den passenden Laden.
