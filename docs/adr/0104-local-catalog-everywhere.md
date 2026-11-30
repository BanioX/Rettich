# ADR-0104: Mitgelieferter Schweizer Katalog auf allen Wegen und mit vollen Fakten

- **Status:** angenommen (ergänzt [ADR-0045](0045-retailer-catalog.md) und [ADR-0096](0096-open-food-facts-switch.md))
- **Datum:** 2026-11-30
- **Entscheid von:** Alban Hyseni («lade alles, was möglich ist von Open Food Facts, und biete echten Mehrwert»), Umsetzung Antigravity

## Kontext

Neue Personen starten seit ADR-0096 mit ausgeschaltetem Open-Food-Facts-Schalter. Gleichzeitig lagen drei Lücken im Code:

1. `retail-ch.json` wurde mitgeliefert, aber von der App nirgends geladen (TD-16).
2. `products.search` (die Namenssuche beim Erfassen unter «Was ist es?») fragte den mitgelieferten Katalog nicht ab (TD-17) – mit ausgeschaltetem Schalter kamen ausser eigenen Produkten null Treffer.
3. Ein Treffer aus dem mitgelieferten Katalog enthielt weder Nährwerte noch Nutri-Score, Allergene, Fertigprodukt-Hinweis oder Bildpfad und lag ausserhalb von `cachedCatalog`, sodass `inventory.addItem` die Fakten nicht am Produkt speicherte; rein französische Produktnamen überschrieben deutsche Quittungszeilen (TD-14).

## Entscheid

1. **Beide Katalogquellen überall aktiv:** `shippedCatalog` lädt sowohl die Open-Food-Facts-Dateien als auch `retail-ch.json` einmal bei Bedarf und teilt sie zwischen Namenssuche, Barcode-Scan, Etiketten-Leser und Quittungs-Abgleich. Auch Produkte ohne Barcode (`aldi:…`, `spar:…`) sind durchsuchbar.
2. **Volle Produktfakten offline (`meta`):** Eine Katalogzeile trägt optional ein kompaktes `meta`-Objekt mit kompletten Nährwerten pro 100 g/ml (`u`), Nutri-Score (`n`), Fertigprodukt-Status (`r`), Allergenen (`a`), relativem Bildpfad (`i`) und Scan-Häufigkeit (`s`). `cachedCatalog` umfasst `shipped.lookup`, sodass `inventory.addItem` alle Fakten lokal am Produkt speichert; ein Packungsbild wird weiterhin nur geladen, wenn der Schalter «Open Food Facts» eingeschaltet ist.
3. **Laden-Gewichtung und deutsche Quittungsnamen:** `localCatalogSearch` sortiert bei gleicher Wortübereinstimmung nach realer Schweizer Scan-Häufigkeit. `rankReceiptHits` bevorzugt Produkte des erkannten Ladens, und `preferGermanReceiptName` behält den deutschen Quittungsnamen, wenn der Katalog nur einen französischen Namen kennt (TD-14).

## Folgen

- Auch ohne Netz und ohne eingeschaltetes Open Food Facts liefert Rettich sofort Schweizer Produkttreffer, Kategorien, Packungsgrössen, Nährwerte, Nutri-Score und Allergene auf dem Gerät.
