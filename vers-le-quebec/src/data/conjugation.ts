// Contenu porté du « Passé composé trainer » + tables multi-temps.

export const VANDERTRAMP = [
  { verb: "devenir", pp: "devenu", en: "to become" },
  { verb: "revenir", pp: "revenu", en: "to come back" },
  { verb: "monter", pp: "monté", en: "to go up", switcher: true },
  { verb: "rester", pp: "resté", en: "to stay" },
  { verb: "sortir", pp: "sorti", en: "to go out", switcher: true },
  { verb: "venir", pp: "venu", en: "to come" },
  { verb: "aller", pp: "allé", en: "to go" },
  { verb: "naître", pp: "né", en: "to be born" },
  { verb: "descendre", pp: "descendu", en: "to go down", switcher: true },
  { verb: "entrer", pp: "entré", en: "to enter", switcher: true },
  { verb: "rentrer", pp: "rentré", en: "to go home", switcher: true },
  { verb: "tomber", pp: "tombé", en: "to fall" },
  { verb: "retourner", pp: "retourné", en: "to return", switcher: true },
  { verb: "arriver", pp: "arrivé", en: "to arrive" },
  { verb: "mourir", pp: "mort", en: "to die" },
  { verb: "partir", pp: "parti", en: "to leave" },
  { verb: "passer", pp: "passé", en: "to pass by", switcher: true },
];

export const SWITCHER_EXAMPLES = [
  { etre: "Je suis sorti hier soir.", avoir: "J'ai sorti les poubelles.", rule: "Avec un complément d'objet direct → avoir." },
  { etre: "Elle est montée au troisième étage.", avoir: "Elle a monté ses boîtes au troisième.", rule: "Monter quelque chose → avoir." },
  { etre: "Nous sommes passés par le parc La Fontaine.", avoir: "Nous avons passé une belle soirée.", rule: "Passer du temps → avoir." },
  { etre: "Ils sont rentrés tard.", avoir: "Ils ont rentré l'auto dans le garage.", rule: "Rentrer quelque chose → avoir." },
  { etre: "Je suis descendu à la station Berri-UQAM.", avoir: "J'ai descendu l'escalier en courant.", rule: "Descendre quelque chose (ou un lieu traversé) → avoir." },
];

export const PDO_RULES = [
  { rule: "Avec AVOIR, le participe passé s'accorde avec le complément d'objet direct SEULEMENT s'il est placé AVANT le verbe.", ex: "Les pommes? Je les ai achetées au marché. / J'ai acheté les pommes." },
  { rule: "Avec ÊTRE (verbes de mouvement/état), le participe s'accorde avec le SUJET.", ex: "Marie est arrivée. Ses parents sont arrivés. Ses sœurs sont arrivées." },
  { rule: "Avec les verbes pronominaux, accord avec le pronom réfléchi s'il est objet direct.", ex: "Elle s'est lavée. MAIS Elle s'est lavé les mains (les mains = COD après)." },
  { rule: "« En » ne déclenche jamais l'accord.", ex: "Des tourtières? J'en ai mangé deux." },
];

export const SAVOIR_CONNAITRE = [
  { fr: "Je ___ nager depuis l'âge de six ans.", answer: "sais", why: "Savoir + infinitif = compétence apprise." },
  { fr: "Tu ___ le quartier Rosemont?", answer: "connais", why: "Connaître + nom de lieu/personne = familiarité." },
  { fr: "Elle ___ que le cours commence à neuf heures.", answer: "sait", why: "Savoir + que + fait/information." },
  { fr: "Nous ___ un bon plombier pas cher.", answer: "connaissons", why: "Connaître quelqu'un." },
  { fr: "Vous ___ où est la station Snowdon?", answer: "savez", why: "Savoir + question indirecte (où, quand, comment...)." },
  { fr: "Ils ___ bien la musique québécoise.", answer: "connaissent", why: "Connaître un domaine, une œuvre." },
  { fr: "Je ne ___ pas encore conduire en hiver.", answer: "sais", why: "Compétence : savoir + infinitif." },
  { fr: "On ___ cette chanson de Cœur de pirate par cœur.", answer: "connaît", why: "Connaître une chanson (familiarité), même si on la « sait » par cœur à l'oral!" },
];

export type VerbTable = { verb: string; en: string; tense: string; forms: [string, string, string, string, string, string] };
const P = ["je", "tu", "il/elle", "nous", "vous", "ils/elles"];
export const PRONOUNS = P;

export const VERB_TABLES: VerbTable[] = [
  { verb: "être", en: "to be", tense: "présent", forms: ["suis", "es", "est", "sommes", "êtes", "sont"] },
  { verb: "avoir", en: "to have", tense: "présent", forms: ["ai", "as", "a", "avons", "avez", "ont"] },
  { verb: "aller", en: "to go", tense: "présent", forms: ["vais", "vas", "va", "allons", "allez", "vont"] },
  { verb: "faire", en: "to do/make", tense: "présent", forms: ["fais", "fais", "fait", "faisons", "faites", "font"] },
  { verb: "pouvoir", en: "can", tense: "présent", forms: ["peux", "peux", "peut", "pouvons", "pouvez", "peuvent"] },
  { verb: "vouloir", en: "to want", tense: "présent", forms: ["veux", "veux", "veut", "voulons", "voulez", "veulent"] },
  { verb: "venir", en: "to come", tense: "présent", forms: ["viens", "viens", "vient", "venons", "venez", "viennent"] },
  { verb: "prendre", en: "to take", tense: "présent", forms: ["prends", "prends", "prend", "prenons", "prenez", "prennent"] },
  { verb: "finir", en: "to finish", tense: "présent", forms: ["finis", "finis", "finit", "finissons", "finissez", "finissent"] },
  { verb: "parler", en: "to speak", tense: "présent", forms: ["parle", "parles", "parle", "parlons", "parlez", "parlent"] },
  { verb: "être", en: "to be", tense: "imparfait", forms: ["étais", "étais", "était", "étions", "étiez", "étaient"] },
  { verb: "avoir", en: "to have", tense: "imparfait", forms: ["avais", "avais", "avait", "avions", "aviez", "avaient"] },
  { verb: "faire", en: "to do/make", tense: "imparfait", forms: ["faisais", "faisais", "faisait", "faisions", "faisiez", "faisaient"] },
  { verb: "aller", en: "to go", tense: "futur simple", forms: ["irai", "iras", "ira", "irons", "irez", "iront"] },
  { verb: "être", en: "to be", tense: "futur simple", forms: ["serai", "seras", "sera", "serons", "serez", "seront"] },
  { verb: "avoir", en: "to have", tense: "futur simple", forms: ["aurai", "auras", "aura", "aurons", "aurez", "auront"] },
  { verb: "aller", en: "to go", tense: "passé composé", forms: ["suis allé(e)", "es allé(e)", "est allé(e)", "sommes allé(e)s", "êtes allé(e)(s)", "sont allé(e)s"] },
  { verb: "manger", en: "to eat", tense: "passé composé", forms: ["ai mangé", "as mangé", "a mangé", "avons mangé", "avez mangé", "ont mangé"] },
  { verb: "faire", en: "to do/make", tense: "passé composé", forms: ["ai fait", "as fait", "a fait", "avons fait", "avez fait", "ont fait"] },
  { verb: "se lever", en: "to get up", tense: "passé composé", forms: ["me suis levé(e)", "t'es levé(e)", "s'est levé(e)", "nous sommes levé(e)s", "vous êtes levé(e)(s)", "se sont levé(e)s"] },
];

export type PcDrill = { prompt: string; answer: string; explain: string };
export const PC_DRILLS: PcDrill[] = [
  { prompt: "Hier, je (aller) ___ au marché Atwater.", answer: "suis allé", explain: "Aller → être. « suis allée » si tu es une femme." },
  { prompt: "Elle (naître) ___ à Laval en 1998.", answer: "est née", explain: "Naître → être, accord féminin : née." },
  { prompt: "Nous (manger) ___ une poutine après le cours.", answer: "avons mangé", explain: "Manger → avoir, pas d'accord (COD après)." },
  { prompt: "Ils (sortir) ___ les vidanges ce matin.", answer: "ont sorti", explain: "Switcher! Sortir + COD (les vidanges) → avoir." },
  { prompt: "Tu (rester) ___ chez vous en fin de semaine?", answer: "es resté", explain: "Rester → être. « es restée » au féminin." },
  { prompt: "Les lettres? Je les (écrire) ___ hier soir.", answer: "ai écrites", explain: "COD « les » (les lettres, fém. pl.) AVANT le verbe → écrites." },
  { prompt: "Vous (monter) ___ vos meubles au deuxième?", answer: "avez monté", explain: "Switcher : monter quelque chose → avoir." },
  { prompt: "Elles (partir) ___ tôt pour éviter le trafic.", answer: "sont parties", explain: "Partir → être, accord : parties." },
  { prompt: "On (passer) ___ une super soirée au festival.", answer: "a passé", explain: "Passer du temps → avoir." },
  { prompt: "Ma sœur (tomber) ___ en patinant au parc.", answer: "est tombée", explain: "Tomber → être, accord féminin." },
  { prompt: "Je (se lever) ___ à six heures pour la job.", answer: "me suis levé", explain: "Pronominal → être. « me suis levée » au féminin." },
  { prompt: "Des bagels de Saint-Viateur? On en (acheter) ___ une douzaine.", answer: "a acheté", explain: "« En » ne déclenche jamais l'accord." },
];
