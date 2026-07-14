// Contenu porté de la suite « prépositions » (niveau B1) — exercices interactifs + fiche imprimable.

export type PrepItem = { prompt: string; answer: string; options: string[]; explain: string };

export const PREP_A_DE: PrepItem[] = [
  { prompt: "J'apprends ___ conduire en hiver.", answer: "à", options: ["à", "de", "—"], explain: "Apprendre à + infinitif." },
  { prompt: "Elle a décidé ___ suivre le cours du soir.", answer: "de", options: ["à", "de", "—"], explain: "Décider de + infinitif." },
  { prompt: "On commence ___ comprendre l'accent d'ici!", answer: "à", options: ["à", "de", "—"], explain: "Commencer à + infinitif." },
  { prompt: "Il a fini ___ remplir sa demande de résidence.", answer: "de", options: ["à", "de", "—"], explain: "Finir de + infinitif." },
  { prompt: "Je rêve ___ visiter la Gaspésie cet été.", answer: "de", options: ["à", "de", "—"], explain: "Rêver de + infinitif ou nom." },
  { prompt: "Elle aide sa voisine ___ pelleter l'entrée.", answer: "à", options: ["à", "de", "—"], explain: "Aider quelqu'un à + infinitif." },
  { prompt: "Nous essayons ___ parler français au travail.", answer: "de", options: ["à", "de", "—"], explain: "Essayer de + infinitif." },
  { prompt: "Tu réussis ___ prononcer « écureuil »? Bravo!", answer: "à", options: ["à", "de", "—"], explain: "Réussir à + infinitif. (Le mot le plus difficile du français!)" },
  { prompt: "J'ai oublié ___ composter mon billet... euh, ma carte OPUS.", answer: "de", options: ["à", "de", "—"], explain: "Oublier de + infinitif." },
  { prompt: "Ils continuent ___ magasiner un logement à Verdun.", answer: "à", options: ["à", "de", "—"], explain: "Continuer à (ou de) + infinitif — à est le plus courant." },
  { prompt: "Je veux ___ déménager avant le premier juillet.", answer: "—", options: ["à", "de", "—"], explain: "Vouloir + infinitif direct, sans préposition." },
  { prompt: "Elle hésite ___ accepter la job de soir.", answer: "à", options: ["à", "de", "—"], explain: "Hésiter à + infinitif." },
  { prompt: "On a besoin ___ pratiquer notre oral.", answer: "de", options: ["à", "de", "—"], explain: "Avoir besoin de + infinitif ou nom." },
  { prompt: "Il s'habitue ___ l'hiver québécois, tranquillement.", answer: "à", options: ["à", "de", "—"], explain: "S'habituer à + nom." },
  { prompt: "Je me souviens ___ ma première tempête de neige.", answer: "de", options: ["à", "de", "—"], explain: "Se souvenir de + nom." },
  { prompt: "Elle pense ___ ses parents restés au pays.", answer: "à", options: ["à", "de", "—"], explain: "Penser à quelqu'un (songer). Penser de = donner une opinion." },
];

export const PREP_GEO: PrepItem[] = [
  { prompt: "Je vis ___ Québec depuis deux ans.", answer: "au", options: ["au", "en", "à", "aux"], explain: "AU Québec (la province, masc.) — mais À Québec pour la ville!" },
  { prompt: "Elle travaille ___ Montréal.", answer: "à", options: ["au", "en", "à", "aux"], explain: "À + ville." },
  { prompt: "Mes parents habitent ___ Ontario.", answer: "en", options: ["au", "en", "à", "aux"], explain: "EN + province/pays commençant par une voyelle." },
  { prompt: "Il est né ___ Haïti.", answer: "en", options: ["au", "en", "à", "aux"], explain: "En Haïti (usage majoritaire, voyelle initiale)." },
  { prompt: "Nous avons de la famille ___ États-Unis.", answer: "aux", options: ["au", "en", "à", "aux"], explain: "AUX + pays pluriel." },
  { prompt: "Elle revient ___ Mexique la semaine prochaine.", answer: "du", options: ["du", "de", "des", "d'"], explain: "Revenir DU + pays masculin." },
  { prompt: "Ils arrivent ___ France demain matin.", answer: "de", options: ["du", "de", "des", "d'"], explain: "DE + pays féminin (provenance)." },
  { prompt: "On part ___ Philippines en décembre.", answer: "aux", options: ["au", "en", "à", "aux"], explain: "AUX Philippines (pluriel)." },
  { prompt: "J'étudie le français ___ Canada.", answer: "au", options: ["au", "en", "à", "aux"], explain: "AU + pays masculin commençant par consonne." },
  { prompt: "Elle vient ___ Iran.", answer: "d'", options: ["du", "de", "des", "d'"], explain: "D' + pays commençant par voyelle." },
  { prompt: "Le traversier va ___ Lévis.", answer: "à", options: ["au", "en", "à", "aux"], explain: "À + ville. Le traversier Québec–Lévis, un classique." },
  { prompt: "Il a grandi ___ Colombie-Britannique.", answer: "en", options: ["au", "en", "à", "aux"], explain: "EN + province féminine." },
];

export const PREP_FIXED: PrepItem[] = [
  { prompt: "Je paie toujours ___ carte de débit.", answer: "par", options: ["par", "en", "avec", "à"], explain: "Payer par carte / en argent comptant." },
  { prompt: "On y va ___ pied, c'est à dix minutes.", answer: "à", options: ["à", "en", "par", "de"], explain: "À pied, à vélo — mais EN auto, EN métro." },
  { prompt: "Elle voyage ___ autobus jusqu'à Sherbrooke.", answer: "en", options: ["à", "en", "par", "sur"], explain: "EN + véhicule où l'on est à l'intérieur." },
  { prompt: "Le bureau est ouvert ___ neuf heures ___ cinq heures.", answer: "de … à", options: ["de … à", "à … de", "entre … et", "depuis … à"], explain: "De ... à pour un intervalle d'horaire." },
  { prompt: "C'est un cours ___ ligne, pas en présentiel.", answer: "en", options: ["en", "sur", "à", "dans"], explain: "En ligne = online." },
  { prompt: "Il travaille ___ temps partiel au dépanneur.", answer: "à", options: ["à", "en", "de", "par"], explain: "À temps partiel / à temps plein." },
  { prompt: "Merci ___ votre patience!", answer: "de", options: ["de", "pour", "à", "par"], explain: "Merci de + nom/infinitif (pour est aussi accepté avec un nom)." },
  { prompt: "Elle est bonne ___ mathématiques.", answer: "en", options: ["en", "à", "de", "aux"], explain: "Être bon/bonne en + matière." },
  { prompt: "J'ai un rendez-vous ___ 14 h.", answer: "à", options: ["à", "en", "vers", "de"], explain: "À + heure précise." },
  { prompt: "On se voit ___ fin de semaine!", answer: "en", options: ["en", "à la", "au", "sur la"], explain: "EN fin de semaine (QC) = le week-end (EU)." },
];

export const PREP_REFERENCE = [
  { head: "Verbe + à + infinitif", items: ["apprendre à", "aider à", "commencer à", "continuer à", "hésiter à", "réussir à", "s'habituer à", "penser à (songer)"] },
  { head: "Verbe + de + infinitif", items: ["décider de", "finir de", "essayer de", "oublier de", "rêver de", "avoir besoin de", "se souvenir de", "arrêter de"] },
  { head: "Infinitif direct (aucune préposition)", items: ["vouloir", "pouvoir", "devoir", "aimer", "préférer", "aller (futur proche)", "savoir", "falloir (il faut)"] },
  { head: "Géographie", items: ["à + ville (à Montréal, à Québec-ville)", "au + pays/province masc. (au Canada, au Québec)", "en + fém. ou voyelle (en Ontario, en France)", "aux + pluriel (aux États-Unis)", "de/du/des/d' pour la provenance"] },
];
