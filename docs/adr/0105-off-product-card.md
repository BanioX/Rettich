# ADR-0105: Produktkarte im Stil von Open Food Facts auf dem Handy

- **Status:** angenommen (ergänzt [ADR-0016](0016-open-food-facts.md), [ADR-0095](0095-essentials-and-extras.md) und [ADR-0104](0104-local-catalog-everywhere.md))
- **Datum:** 2026-11-30
- **Entscheid von:** Alban Hyseni («auf dem Handy ähnlich anzeigen wie bei Open Food Facts, damit sich Nutzer sofort wohl fühlen»), Umsetzung Antigravity

## Kontext

Bisher zeigte `ProductFacts` nur eine Texttabelle, ein einzelnes Nutri-Score-Schild und eine Kommaliste der Allergene – und war ausserhalb von «Erweitert» (`extras.nutrition`) komplett ausgeblendet, selbst wenn ein Produkt gescannt oder im Katalog gefunden wurde. Wer Open Food Facts kennt, erwartet auf einen Blick die vertrauten Orientierungshilfen: die fünfstufige Nutri-Score-Skala A–E, die Verarbeitungsstufe NOVA 1–4, die Nährwert-Ampel (wenig / mittel / viel), klare Chips für Bio, Vegan, Vegetarisch, Glutenfrei und Laktosefrei sowie hervorgehobene Allergene und den direkten Link zum Produkt.

## Entscheid

1. **Datenmodell und Katalog erweitert (`novaGroup`, `labels`):** `Product`, `ProductInfo`, `InventoryItemView`, `ProductLookup` und `CatalogProduct` (`meta.v`, `meta.l`) führen optional `novaGroup` (`1 | 2 | 3 | 4`) und `labels` (`'bio' | 'vegan' | 'vegetarian' | 'gluten-free' | 'lactose-free'`). Geschützte Dritt-Gütesiegel werden nie als Grafik verwendet; Rettich zeigt reine Sachbegriffe als Text-Chips.
2. **Eigene Produktkarte (`ProductFacts`), eingeklappt und barrierefrei:**
   - **Kopfzeile:** Titel «Nährwerte und Allergene» sowie kompakte Pillen für Nutri-Score und NOVA.
   - **Geöffnet:** Eigenschafts-Chips (ohne doppeltes «Vegetarisch» neben «Vegan»), vollständige 5-Buchstaben-Skala A–E mit hervorgehobener Stufe, NOVA-Stufe 1–4 mit Erklärung, Nährwert-Ampel für Fett, gesättigte Fettsäuren, Zucker und Salz (öffentliche Grenzwerte getrennt nach 100 g und 100 ml, immer mit Punkt und Wort «wenig», «mittel» oder «viel» statt Farbe allein), Allergen-Chips, Nährwerttabelle und direkter Produktlink `https://world.openfoodfacts.org/product/<gtin>` mit ODbL-Quellenangabe.
   - Kompletter eigener Code ohne Übernahme fremden GPL-/AGPL-Codes; alle Farbkombinationen halten im Hell- und Dunkelmodus mindestens 4,5:1 Kontrast ein.
3. **Ruhige Abstufung in den drei Modi:**
   - **Einfach:** `ProductFacts` bleibt ausgeblendet, damit die Artikelseite sich ganz auf Haltbarkeit und Verwerten konzentriert.
   - **Normal:** `ProductFacts` erscheint eingeklappt genau dann, wenn echte Produktfakten vorliegen (`hasRealProductFacts`, also nicht bloss der allgemeine BLV-Kategoriedurchschnitt).
   - **Erweitert:** `ProductFacts` erscheint immer, einschliesslich BLV-Schätzung bei Frischware und Foto-Leser für fehlende Tabellen.

## Folgen

- Gescannte und aus dem Schweizer Katalog gewählte Produkte zeigen schon im Modus «Normal» die vertraute Open-Food-Facts-Übersicht offline auf dem Handy, ohne «Einfach» oder handgetippte Frischware zu überladen.
