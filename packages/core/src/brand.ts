/**
 * The brand in one place (ADR-0112): every surface reads its name and claim from here. Technical
 * names stay as they are: database `fridgeai`, keys `fridgeai:*`, packages `@fridgeai/*` and the
 * repository «Rettich» (ADR-0032, ADR-0112).
 */
export const brand = {
  /** The product, in running text and titles. */
  name: 'Onestrand Food',
  /** The house, in wide capitals only in the word mark. */
  house: 'ONESTRAND',
  /** The word mark (splash, «Über», README banner): wide capitals, letter spacing 0.32 em. */
  wordmark: 'ONESTRAND FOOD',
  claim: {
    de: 'Wirf kein Geld in den Abfall.',
    en: "Don't throw money in the bin.",
  },
  /** The start of file names: exports, reports, calendar entries. */
  filePrefix: 'onestrand-food',
  /** Where the source is offered to everyone who uses the app (GNU AGPLv3, section 13; ADR-0102). */
  source: 'https://github.com/BanioX/Rettich',
  /** The copyright line the attribution notice in NOTICE asks every deployment to keep. */
  copyright: '© 2026 Alban Hyseni',
} as const;
