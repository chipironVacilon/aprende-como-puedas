/*
 * Days-of-the-week dataset for the activity.
 *
 * Every entry needs:
 *   n       - 1 to 7, the place of the day in the French week
 *   fr      - the day in French, written in lower case (French days are not
 *             capitalised and they are all masculine)
 *   es      - Spanish translation
 *   short   - the abbreviation a French calendar shows
 *   phrase  - one short sentence that uses the day in context:
 *               fr  - French sentence (with "le", which means "every …")
 *               es  - Spanish translation
 *
 * The audio generator (scripts/generate-audio.mjs) records words and
 * sentences from this file, and the page shows the same text, so the two can
 * never drift apart.
 */
const DAYS = [
  {
    n: 1,
    fr: "lundi",
    es: "lunes",
    short: "lun.",
    phrase: { fr: "Le lundi, je vais à l'école.", es: "El lunes voy al colegio." }
  },
  {
    n: 2,
    fr: "mardi",
    es: "martes",
    short: "mar.",
    phrase: { fr: "Le mardi, j'ai natation.", es: "El martes tengo natación." }
  },
  {
    n: 3,
    fr: "mercredi",
    es: "miércoles",
    short: "mer.",
    phrase: { fr: "Le mercredi, je joue au foot.", es: "El miércoles juego al fútbol." }
  },
  {
    n: 4,
    fr: "jeudi",
    es: "jueves",
    short: "jeu.",
    phrase: { fr: "Le jeudi, j'ai musique.", es: "El jueves tengo música." }
  },
  {
    n: 5,
    fr: "vendredi",
    es: "viernes",
    short: "ven.",
    phrase: { fr: "Le vendredi, je lis un livre.", es: "El viernes leo un libro." }
  },
  {
    n: 6,
    fr: "samedi",
    es: "sábado",
    short: "sam.",
    phrase: { fr: "Le samedi, je vais au parc.", es: "El sábado voy al parque." }
  },
  {
    n: 7,
    fr: "dimanche",
    es: "domingo",
    short: "dim.",
    phrase: { fr: "Le dimanche, je vois mes grands-parents.", es: "El domingo veo a mis abuelos." }
  }
];

if (typeof module !== "undefined" && module.exports) module.exports = DAYS;
