# ADR-0107: Zurück durch das System ohne zweite Bewegung

- **Status:** angenommen
- **Datum:** 2026-11-30
- **Entscheid von:** Alban (Bildschirmaufnahme vom 30.11.2026: «Zurückwischen macht eine Millisekunde nochmal den anderen Screen auf, es fühlt sich wie laggen an»), Claude (Umsetzung)
- **Ändert:** [ADR-0088](0088-page-transitions.md) und [ADR-0091](0091-edge-swipe-back.md)

## Kontext

Die Aufnahme (Safari auf dem iPhone, 60 Bilder pro Sekunde) zeigt beim Zurückwischen von «Erfassen» zu «Wissen» oder «Start»: Die Geste von iOS schiebt die Seite sauber hinaus, die Seite dahinter steht. Kurz danach erscheint die alte Seite für wenige Bilder noch einmal.

Ursache: React Router merkt sich jeden Weg, den er mit `viewTransition` animiert hat, und spielt die View Transition beim Schritt zurück entlang dieses Wegs noch einmal ab. Das braucht mehrere Runden von React. In dieser Lücke zeigt iOS nach seiner eigenen Geste den echten Bildschirm, und der zeigt noch die alte Seite. Derselbe Fehler trat in einem anderen Projekt auf und wurde dort gleich gelöst.

## Entscheid

1. Rettich gibt React Router nie mehr die Option `viewTransition`. Eine alte Liste solcher Wege im `sessionStorage` (`remix-router-transitions`) löscht Rettich beim Start.
2. Eigene Navigationen (Links, Knöpfe) startet `withPageTransitions` selbst mit `document.startViewTransition`; darin rendert der Router mit `flushSync`. `RouterProvider` kommt dafür aus `react-router/dom`. Die Bewegungen `forward`, `back` und `tab` bleiben.
3. Ein Schritt im Verlauf, gleich woher, wechselt die Seite sofort und ohne View Transition: die Geste von iOS, die Zurück-Taste des Browsers, `navigate(-1)` und Rettichs eigene Randgeste. Nach der eigenen Randgeste gleitet die Seite dahinter mit der Web Animations API kurz herein (`takeSwipeArrival`). Die CSS-Regel `swipe` entfällt.

## Folgen

- Auf dem iPhone bewegt den Schritt zurück nur noch die Geste des Systems; im Browser am Computer springt die Seite wie in jedem Browser.
- Tests: `page-transition.test.ts` prüft, dass der Router nie `viewTransition` bekommt; `page-transitions.spec.ts` zählt im Browser die View Transitions (eine beim Tippen auf einen Tab, keine weitere beim Schritt zurück).
- Ob nichts mehr aufblitzt, bestätigt nur ein Gerät.
