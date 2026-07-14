// Contenu original — écoute et prononciation, québécois d'abord (EU en comparaison).

export type MinimalPair = { a: string; b: string; ipaA: string; ipaB: string; focus: string; tip: string };

export const MINIMAL_PAIRS: MinimalPair[] = [
  { a: "tu", b: "tout", ipaA: "t͡sy", ipaB: "tʊt", focus: "Affrication + u/ou", tip: "Au Québec, t devient « ts » devant u et i. Et « ou » fermé devient souvent [ʊ] en syllabe fermée." },
  { a: "dis", b: "du", ipaA: "d͡zi", ipaB: "d͡zy", focus: "Affrication d → dz", tip: "d devient « dz » devant i et u : dzire, dzur, lundzi." },
  { a: "patte", b: "pâte", ipaA: "pat", ipaB: "pɑːt", focus: "a / â (distinction conservée au QC)", tip: "Le québécois garde la différence : pâte est long et postérieur [ɑː]. En France, souvent fusionné." },
  { a: "brin", b: "brun", ipaA: "bʁɛ̃", ipaB: "bʁœ̃", focus: "in / un (distinction conservée au QC)", tip: "Le [œ̃] de « brun » vit toujours au Québec; à Paris, il a presque disparu." },
  { a: "mettre", b: "maître", ipaA: "mɛtʁ", ipaB: "mɛːtʁ", focus: "è / ê (longueur)", tip: "La voyelle longue de « maître » [ɛː] reste distinctive au Québec, parfois diphtonguée [aɪ̯]." },
  { a: "pomme", b: "paume", ipaA: "pɔm", ipaB: "poːm", focus: "o ouvert / o fermé long", tip: "« Paume » a un o long fermé. Écoute la durée autant que le timbre." },
  { a: "petit", b: "petite", ipaA: "pət͡si", ipaB: "pət͡sɪt", focus: "i relâché [ɪ] en syllabe fermée", tip: "Devant consonne finale, i se relâche : petite, vite, ville → [ɪ]." },
  { a: "vu", b: "vous", ipaA: "vy", ipaB: "vu", focus: "u / ou", tip: "Arrondis les lèvres pour les deux, mais la langue est en avant pour [y], en arrière pour [u]." },
  { a: "jus", b: "joue", ipaA: "ʒy", ipaB: "ʒu", focus: "u / ou", tip: "Même contraste, avec la fricative ʒ devant." },
  { a: "fée", b: "fait", ipaA: "fe", ipaB: "fɛ", focus: "é / è", tip: "é fermé (bouche presque fermée) contre è ouvert. Beaucoup de mots en -ai(t) se prononcent [ɛ] au Québec." },
  { a: "poil", b: "poêle", ipaA: "pwal", ipaB: "pwɑːl", focus: "wa / wâ", tip: "« Poêle » (le rond du four) a le a postérieur long, souvent [pwɑːl] ou [pwɔːl] à Montréal." },
  { a: "côte", b: "cotte", ipaA: "koːt", ipaB: "kɔt", focus: "ô long / o bref", tip: "« Côte » (la rue qui monte!) garde son o long fermé au Québec." },
  { a: "gêne", b: "gaine", ipaA: "ʒɛːn", ipaB: "ʒɛn", focus: "ê long", tip: "Longueur distinctive : la gêne dure plus longtemps que la gaine." },
  { a: "riz", b: "rue", ipaA: "ʁi", ipaB: "ʁy", focus: "i / u", tip: "Passe de [i] à [y] en arrondissant seulement les lèvres, sans bouger la langue." },
  { a: "dessus", b: "dessous", ipaA: "dəsy", ipaB: "dəsu", focus: "u / ou (piège classique)", tip: "Le contraire de ce qu'on veut dire, c'est une lettre : su = en haut, sou = en bas." },
  { a: "six", b: "sise", ipaA: "sɪs", ipaB: "siːz", focus: "i relâché / i long", tip: "« Six » seul se dit [sɪs] au Québec; la voyelle est brève et relâchée." },
];

export type Dictee = { level: string; text: string; hint: string };

export const DICTEES: Dictee[] = [
  { level: "A1", text: "Bonjour, je m'appelle Nadia et j'habite à Montréal.", hint: "Attention à l'apostrophe : j'habite." },
  { level: "A1", text: "Il fait froid aujourd'hui. Je mets ma tuque et mes mitaines.", hint: "Tuque et mitaines : vocabulaire d'hiver d'ici." },
  { level: "A1", text: "Le métro est à côté du dépanneur, près de chez moi.", hint: "« Dépanneur » = petit magasin de coin au Québec." },
  { level: "A1", text: "Nous prenons l'autobus soixante-sept pour aller au marché.", hint: "Les nombres s'écrivent en lettres dans une dictée." },
  { level: "A2", text: "Hier soir, j'ai soupé avec mes voisins et nous avons jasé longtemps.", hint: "Souper = repas du soir; jaser = bavarder." },
  { level: "A2", text: "Elle est allée à la pharmacie parce qu'elle avait mal à la gorge.", hint: "Allée s'accorde avec elle : auxiliaire être." },
  { level: "A2", text: "Peux-tu magasiner les cadeaux avec moi samedi après-midi?", hint: "Magasiner = faire les magasins." },
  { level: "A2", text: "Mon propriétaire va réparer le chauffage avant l'hiver.", hint: "Un seul p à réparer; deux à propriétaire? Non — un seul aussi!" },
  { level: "B1", text: "Quand j'étais petite, nous passions nos étés au bord du fleuve Saint-Laurent.", hint: "Imparfait pour l'habitude : passions." },
  { level: "B1", text: "Il faudrait que tu remplisses le formulaire avant vendredi prochain.", hint: "Subjonctif après « il faudrait que »." },
  { level: "B1", text: "Les cours de francisation m'ont beaucoup aidée à me sentir chez moi ici.", hint: "Aidée s'accorde avec m' (une femme) placé avant." },
  { level: "B2", text: "Bien que le coût de la vie ait augmenté, la métropole demeure attrayante pour les nouveaux arrivants.", hint: "Subjonctif passé après « bien que » : ait augmenté." },
];

export type ShadowPhrase = { fr: string; ipaQc: string; ipaEu: string; en: string; tip: string };

export const SHADOWING: ShadowPhrase[] = [
  { fr: "Salut! Ça va bien?", ipaQc: "salyt͡s | sa va bjɛ̃", ipaEu: "saly | sa va bjɛ̃", en: "Hi! Doing well?", tip: "Le t final de « salut » s'entend parfois à Montréal, affriqué." },
  { fr: "T'es-tu déjà allé au marché Jean-Talon?", ipaQc: "t͡se t͡sy deʒa ale o maʁʃe ʒɑ̃talɔ̃", ipaEu: "(structure typiquement québécoise)", en: "Have you ever been to Jean-Talon market?", tip: "Le « -tu » de question est un marqueur québécois : Tu veux-tu? Ça marche-tu?" },
  { fr: "Il fait frette à matin, habille-toi comme il faut.", ipaQc: "i fɛ fʁɛt a matɛ̃", ipaEu: "il fait très froid ce matin", en: "It's freezing this morning, dress properly.", tip: "Frette = très froid. « À matin » = ce matin." },
  { fr: "J'ai pris une petite bière au dépanneur.", ipaQc: "ʒe pʁi yn pət͡sɪt bjaɛ̯ʁ o depanœʁ", ipaEu: "ʒe pʁi yn pətit bjɛʁ", en: "I grabbed a beer at the corner store.", tip: "Diphtongaison possible de « bière » [bjaɛ̯ʁ] en québécois familier." },
  { fr: "On va souper chez ma tante dimanche.", ipaQc: "ɔ̃ va supe ʃe ma tɑ̃t d͡zimɑ̃ʃ", ipaEu: "ɔ̃ va dine ʃe ma tɑ̃t dimɑ̃ʃ", en: "We're having dinner at my aunt's on Sunday.", tip: "Souper (soir), dîner (midi), déjeuner (matin) : le trio québécois." },
  { fr: "C'est correct, inquiète-toi pas.", ipaQc: "se kɔʁɛk | ɛ̃kjɛt twa pɔ", ipaEu: "se kɔʁɛkt | nə tɛ̃kjɛt pa", en: "It's fine, don't worry.", tip: "« Correct » sans t final + négation sans « ne » : très oral québécois." },
  { fr: "Peux-tu me donner un coup de main pour déménager le premier juillet?", ipaQc: "pø t͡sy mə dɔne œ̃ ku d mɛ̃", ipaEu: "pø ty mə dɔne œ̃ ku də mɛ̃", en: "Can you help me move on July 1st?", tip: "Le 1er juillet, jour officiel du déménagement au Québec!" },
  { fr: "La ligne orange est arrêtée entre Berri et Jean-Talon.", ipaQc: "la lɪɲ ɔʁɑ̃ʒ ɛ aʁete", ipaEu: "la liɲ ɔʁɑ̃ʒ ɛ aʁɛte", en: "The orange line is stopped between Berri and Jean-Talon.", tip: "Phrase de métro à connaître par cœur. « Ligne » avec i relâché [ɪ]." },
  { fr: "J'aimerais prendre un rendez-vous avec le médecin, s'il vous plaît.", ipaQc: "ʒɛmʁɛ pʁɑ̃dʁ œ̃ ʁɑ̃d͡zevu", ipaEu: "ʒɛmʁɛ pʁɑ̃dʁ œ̃ ʁɑ̃devu", en: "I'd like to book an appointment with the doctor, please.", tip: "Affrication dans « rendez-vous » : d + e muet + v... écoute bien le dz léger." },
  { fr: "On se rejoint au coin de Sainte-Catherine pis Saint-Laurent.", ipaQc: "ɔ̃ sə ʁəʒwɛ̃ o kwɛ̃ | pi", ipaEu: "et = [e]", en: "Let's meet at the corner of Sainte-Catherine and Saint-Laurent.", tip: "« Pis » = et/puis à l'oral. Les noms de rues sont votre GPS culturel." },
  { fr: "Ça coûte combien avec les taxes?", ipaQc: "sa kut kɔ̃bjɛ̃ avɛk le taks", ipaEu: "idem — mais les taxes sont incluses en Europe!", en: "How much with taxes?", tip: "Au Québec, TPS + TVQ s'ajoutent à la caisse : environ 15 % de plus." },
  { fr: "Je suis en train d'apprendre le français, parlez moins vite s'il vous plaît.", ipaQc: "ʒsɥi ɑ̃ tʁɛ̃ dapʁɑ̃dʁ lə fʁɑ̃sɛ", ipaEu: "ʒə sɥi ɑ̃ tʁɛ̃ dapʁɑ̃dʁ lə fʁɑ̃sɛ", en: "I'm learning French, please speak slower.", tip: "Votre phrase-bouclier. « Chu en train d'apprendre » à l'oral relâché." },
];
