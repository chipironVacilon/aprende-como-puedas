/*
 * Pronoun and verb dataset for the activity.
 *
 * Two blocks of entries: the subject pronouns (PRONOMS) and the two
 * conjugations (VERBES). The page and the audio generator both read this file,
 * so what is shown and what is heard can never drift apart.
 *
 * Every entry, pronoun or verb form, needs:
 *   type    - "pronom" or "forme", so both kinds can live in one list
 *   fr      - the French text, in lower case (French uses no capital here)
 *   es      - Spanish translation
 *   phrase  - one short sentence that uses it in context:
 *               fr - French sentence
 *               es - Spanish translation
 *
 * A verb form also needs:
 *   verbe   - "être" or "avoir", the verb it belongs to
 *   pronom  - the subject pronoun it goes with ("je", "tu", …)
 *   forme   - the conjugated verb alone ("suis", "es", "est", …), which is what
 *             the quiz offers as options
 *   cloze   - the example sentence with the form replaced by ___ and the
 *             subject already written ("Elle ___ à l'école.")
 *
 * `audio` is optional and renames the recording. Only "j'ai" uses it: its
 * apostrophe must not end up in a file name.
 */
const PRONOMS = [
  {
    type: "pronom",
    fr: "je",
    es: "yo",
    phrase: { fr: "Je suis prêt.", es: "Estoy listo." }
  },
  {
    type: "pronom",
    fr: "tu",
    es: "tú",
    phrase: { fr: "Tu es gentil.", es: "Tú eres simpático." }
  },
  {
    type: "pronom",
    fr: "il",
    es: "él",
    phrase: { fr: "Il est grand.", es: "Él es alto." }
  },
  {
    type: "pronom",
    fr: "elle",
    es: "ella",
    phrase: { fr: "Elle est petite.", es: "Ella es pequeña." }
  },
  {
    type: "pronom",
    fr: "nous",
    es: "nosotros / nosotras",
    phrase: { fr: "Nous sommes ici.", es: "Nosotros estamos aquí." }
  },
  {
    type: "pronom",
    fr: "vous",
    es: "vosotros / vosotras / ustedes",
    phrase: { fr: "Vous êtes sympas.", es: "Vosotros sois simpáticos." }
  },
  {
    type: "pronom",
    fr: "ils",
    es: "ellos",
    phrase: { fr: "Ils sont amis.", es: "Ellos son amigos." }
  },
  {
    type: "pronom",
    fr: "elles",
    es: "ellas",
    phrase: { fr: "Elles sont sœurs.", es: "Ellas son hermanas." }
  }
];

const VERBES = [
  {
    nom: "être",
    es: "ser / estar",
    note: "Sirve para decir cómo somos y dónde estamos.",
    forms: [
      {
        type: "forme",
        verbe: "être",
        pronom: "je",
        forme: "suis",
        fr: "je suis",
        es: "yo soy / estoy",
        cloze: "Je ___ en classe.",
        phrase: { fr: "Je suis en classe.", es: "Estoy en clase." }
      },
      {
        type: "forme",
        verbe: "être",
        pronom: "tu",
        forme: "es",
        fr: "tu es",
        es: "tú eres / estás",
        cloze: "Tu ___ à la maison.",
        phrase: { fr: "Tu es à la maison.", es: "Estás en casa." }
      },
      {
        type: "forme",
        verbe: "être",
        pronom: "il",
        forme: "est",
        fr: "il est",
        es: "él es / está",
        cloze: "Il ___ content.",
        phrase: { fr: "Il est content.", es: "Él está contento." }
      },
      {
        type: "forme",
        verbe: "être",
        pronom: "elle",
        forme: "est",
        fr: "elle est",
        es: "ella es / está",
        cloze: "Elle ___ à l'école.",
        phrase: { fr: "Elle est à l'école.", es: "Ella está en el colegio." }
      },
      {
        type: "forme",
        verbe: "être",
        pronom: "nous",
        forme: "sommes",
        fr: "nous sommes",
        es: "nosotros somos / estamos",
        cloze: "Nous ___ une équipe.",
        phrase: { fr: "Nous sommes une équipe.", es: "Somos un equipo." }
      },
      {
        type: "forme",
        verbe: "être",
        pronom: "vous",
        forme: "êtes",
        fr: "vous êtes",
        es: "vosotros sois / estáis",
        audio: "vous-etes",
        cloze: "Vous ___ prêts ?",
        phrase: { fr: "Vous êtes prêts ?", es: "¿Estáis listos?" }
      },
      {
        type: "forme",
        verbe: "être",
        pronom: "ils",
        forme: "sont",
        fr: "ils sont",
        es: "ellos son / están",
        cloze: "Ils ___ à la plage.",
        phrase: { fr: "Ils sont à la plage.", es: "Ellos están en la playa." }
      },
      {
        type: "forme",
        verbe: "être",
        pronom: "elles",
        forme: "sont",
        fr: "elles sont",
        es: "ellas son / están",
        cloze: "Elles ___ amies.",
        phrase: { fr: "Elles sont amies.", es: "Ellas son amigas." }
      }
    ]
  },
  {
    nom: "avoir",
    es: "tener",
    note: "Sirve para decir lo que tenemos y los años que tenemos.",
    forms: [
      {
        type: "forme",
        verbe: "avoir",
        pronom: "je",
        forme: "ai",
        fr: "j'ai",
        es: "yo tengo",
        audio: "jai",
        cloze: "J'___ un chat.",
        phrase: { fr: "J'ai un chat.", es: "Tengo un gato." }
      },
      {
        type: "forme",
        verbe: "avoir",
        pronom: "tu",
        forme: "as",
        fr: "tu as",
        es: "tú tienes",
        cloze: "Tu ___ un vélo.",
        phrase: { fr: "Tu as un vélo.", es: "Tienes una bici." }
      },
      {
        type: "forme",
        verbe: "avoir",
        pronom: "il",
        forme: "a",
        fr: "il a",
        es: "él tiene",
        cloze: "Il ___ huit ans.",
        phrase: { fr: "Il a huit ans.", es: "Él tiene ocho años." }
      },
      {
        type: "forme",
        verbe: "avoir",
        pronom: "elle",
        forme: "a",
        fr: "elle a",
        es: "ella tiene",
        cloze: "Elle ___ une sœur.",
        phrase: { fr: "Elle a une sœur.", es: "Ella tiene una hermana." }
      },
      {
        type: "forme",
        verbe: "avoir",
        pronom: "nous",
        forme: "avons",
        fr: "nous avons",
        es: "nosotros tenemos",
        cloze: "Nous ___ un chien.",
        phrase: { fr: "Nous avons un chien.", es: "Tenemos un perro." }
      },
      {
        type: "forme",
        verbe: "avoir",
        pronom: "vous",
        forme: "avez",
        fr: "vous avez",
        es: "vosotros tenéis",
        cloze: "Vous ___ des bonbons.",
        phrase: { fr: "Vous avez des bonbons.", es: "Tenéis caramelos." }
      },
      {
        type: "forme",
        verbe: "avoir",
        pronom: "ils",
        forme: "ont",
        fr: "ils ont",
        es: "ellos tienen",
        cloze: "Ils ___ des livres.",
        phrase: { fr: "Ils ont des livres.", es: "Ellos tienen libros." }
      },
      {
        type: "forme",
        verbe: "avoir",
        pronom: "elles",
        forme: "ont",
        fr: "elles ont",
        es: "ellas tienen",
        cloze: "Elles ___ des fleurs.",
        phrase: { fr: "Elles ont des fleurs.", es: "Ellas tienen flores." }
      }
    ]
  }
];

const ITEMS = [...PRONOMS, ...VERBES.flatMap((verbe) => verbe.forms)];

if (typeof module !== "undefined" && module.exports) {
  module.exports = ITEMS;
  module.exports.PRONOMS = PRONOMS;
  module.exports.VERBES = VERBES;
}
