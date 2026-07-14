import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

type Vocab = { fr: string; en: string; ipaQc?: string; ipaEu?: string; note?: string };
type U = {
  order: number; level: string; title: string; description: string; objectives: string[];
  vocab: Vocab[];
  grammar: { title: string; points: string[]; examples: { fr: string; en: string }[] };
  dialogue: { title: string; lines: { who: string; fr: string; en: string }[] };
};

const UNITS: U[] = [
  {
    order: 1, level: "A1", title: "Premiers contacts",
    description: "Saluer, se présenter et choisir entre tu et vous dans la vie montréalaise.",
    objectives: ["Se présenter (nom, origine, quartier)", "Saluer selon le contexte", "Distinguer tu et vous"],
    vocab: [
      { fr: "Bonjour / Salut", en: "Hello / Hi", note: "« Bonjour » sert aussi pour dire au revoir au Québec!" },
      { fr: "Allo", en: "Hi (casual)", ipaQc: "alo", note: "Salutation très courante, pas seulement au téléphone." },
      { fr: "Je m'appelle...", en: "My name is..." },
      { fr: "Je viens de...", en: "I come from..." },
      { fr: "J'habite à...", en: "I live in..." },
      { fr: "Enchanté(e)", en: "Nice to meet you" },
      { fr: "Bienvenue", en: "Welcome / You're welcome", ipaQc: "bjɛ̃vny", note: "Réponse à « merci » au Québec." },
      { fr: "À tantôt", en: "See you later", ipaQc: "a tɑ̃to", note: "Tantôt = tout à l'heure (passé ou futur proche)." },
    ],
    grammar: {
      title: "Tu ou vous?",
      points: [
        "Au Québec, le « tu » vient vite : entre collègues, voisins, souvent même avec des inconnus de son âge.",
        "Gardez « vous » pour les personnes âgées, les situations officielles (banque, immigration) et les premiers contacts professionnels.",
        "Verbes clés au présent : je suis / tu es / vous êtes; je m'appelle / vous vous appelez.",
      ],
      examples: [
        { fr: "Salut! Moi c'est Sami. Tu restes dans le coin?", en: "Hi! I'm Sami. Do you live around here?" },
        { fr: "Bonjour madame, je m'appelle Lina Torres. Enchantée.", en: "Hello ma'am, my name is Lina Torres. Pleased to meet you." },
      ],
    },
    dialogue: {
      title: "Dans le corridor de l'immeuble",
      lines: [
        { who: "Marc", fr: "Allo! T'es le nouveau voisin?", en: "Hi! Are you the new neighbour?" },
        { who: "Sami", fr: "Oui, salut! Je m'appelle Sami, j'arrive du Maroc.", en: "Yes, hi! I'm Sami, I just arrived from Morocco." },
        { who: "Marc", fr: "Bienvenue à Montréal! Moi c'est Marc, apparte 4.", en: "Welcome to Montreal! I'm Marc, apartment 4." },
        { who: "Sami", fr: "Merci! À tantôt, Marc.", en: "Thanks! See you later, Marc." },
      ],
    },
  },
  {
    order: 2, level: "A1", title: "En ville à Montréal",
    description: "Se déplacer en métro et en autobus, nommer les lieux et demander son chemin.",
    objectives: ["Utiliser le vocabulaire du transport (STM, OPUS)", "Demander et comprendre un itinéraire simple", "Nommer les lieux du quartier"],
    vocab: [
      { fr: "le métro", en: "the subway", ipaQc: "metʁo" },
      { fr: "l'autobus (le bus)", en: "the bus" },
      { fr: "la carte OPUS", en: "OPUS transit card" },
      { fr: "une station", en: "a station" },
      { fr: "un arrêt", en: "a (bus) stop" },
      { fr: "le dépanneur", en: "corner store", ipaQc: "depanœʁ", note: "Institution québécoise : petit magasin de coin." },
      { fr: "à côté de / proche de", en: "next to / near" },
      { fr: "tourner à gauche / à droite", en: "turn left / right" },
    ],
    grammar: {
      title: "Où? Les prépositions de lieu",
      points: [
        "à + lieu précis : à la station Berri-UQAM, au parc, à l'épicerie.",
        "dans / sur / sous / devant / derrière / entre pour situer.",
        "Question clé : « C'est où, ...? » ou « Où est ...? »",
      ],
      examples: [
        { fr: "La pharmacie est entre le dépanneur et la banque.", en: "The pharmacy is between the corner store and the bank." },
        { fr: "Tu descends à la station Jean-Talon, pis tu marches deux minutes.", en: "You get off at Jean-Talon station, then walk two minutes." },
      ],
    },
    dialogue: {
      title: "Perdu sur le Plateau",
      lines: [
        { who: "Sami", fr: "Excusez-moi, la station Mont-Royal, c'est où?", en: "Excuse me, where is Mont-Royal station?" },
        { who: "Passante", fr: "C'est proche! Tu continues tout droit, pis tu tournes à gauche sur Berri.", en: "It's close! Keep going straight, then turn left on Berri." },
        { who: "Sami", fr: "À gauche sur Berri. Merci beaucoup!", en: "Left on Berri. Thanks a lot!" },
        { who: "Passante", fr: "Bienvenue! Bonne journée.", en: "You're welcome! Have a good day." },
      ],
    },
  },
  {
    order: 3, level: "A1", title: "À l'épicerie",
    description: "Acheter des aliments, comprendre les quantités, les prix et les taxes.",
    objectives: ["Nommer les aliments de base", "Utiliser les quantités et les nombres", "Comprendre le total avec les taxes"],
    vocab: [
      { fr: "l'épicerie", en: "grocery store", ipaQc: "episʁi", note: "Faire l'épicerie = faire les courses." },
      { fr: "un panier / un chariot", en: "a basket / a cart" },
      { fr: "les légumes / les fruits", en: "vegetables / fruits" },
      { fr: "une pinte de lait", en: "a quart/litre of milk", note: "On dit souvent « une pinte » pour le format de 1 ou 2 L." },
      { fr: "une douzaine d'œufs", en: "a dozen eggs" },
      { fr: "en spécial", en: "on sale", note: "« C'est en spécial cette semaine. »" },
      { fr: "la caisse", en: "the checkout" },
      { fr: "les taxes (TPS, TVQ)", en: "taxes (GST, QST)", note: "Ajoutées à la caisse : environ 15 %." },
    ],
    grammar: {
      title: "Les articles partitifs : du, de la, des",
      points: [
        "du pain, de la salade, de l'eau, des pommes — pour une quantité non comptée.",
        "Après une quantité précise : un kilo DE tomates, beaucoup DE riz.",
        "À la négative : pas DE lait, pas D'œufs.",
      ],
      examples: [
        { fr: "Je voudrais du fromage en grains pour la poutine.", en: "I'd like some cheese curds for the poutine." },
        { fr: "Il n'y a plus de bananes en spécial.", en: "There are no more bananas on sale." },
      ],
    },
    dialogue: {
      title: "À la caisse",
      lines: [
        { who: "Caissier", fr: "Bonjour! Avez-vous trouvé tout ce que vous cherchiez?", en: "Hello! Did you find everything you were looking for?" },
        { who: "Lina", fr: "Oui, merci. Les pommes sont en spécial, c'est ça?", en: "Yes, thanks. The apples are on sale, right?" },
        { who: "Caissier", fr: "Exact, 1,99 $ la livre. Ça fait 23,47 $ avec les taxes.", en: "Right, $1.99 a pound. That's $23.47 with tax." },
        { who: "Lina", fr: "Je paie par carte de débit, s'il vous plaît.", en: "I'll pay by debit card, please." },
      ],
    },
  },
  {
    order: 4, level: "A1", title: "Mon logement",
    description: "Décrire son appartement, comprendre un bail et la culture du 1er juillet.",
    objectives: ["Nommer les pièces et les meubles", "Lire une petite annonce (3½, 4½)", "Poser des questions sur un logement"],
    vocab: [
      { fr: "un logement / un appartement", en: "housing / an apartment" },
      { fr: "un 3½, un 4½", en: "one-bedroom, two-bedroom apt", note: "Le ½ = la salle de bain. Un 4½ = salon + cuisine + 2 chambres + bain." },
      { fr: "le bail", en: "the lease", ipaQc: "bɑj" },
      { fr: "le propriétaire / le locataire", en: "landlord / tenant" },
      { fr: "chauffé, éclairé", en: "heating/electricity included" },
      { fr: "le déménagement", en: "the move", note: "Le 1er juillet, presque tout le Québec déménage!" },
      { fr: "la chambre / le salon / la cuisine", en: "bedroom / living room / kitchen" },
      { fr: "le sous-sol", en: "the basement" },
    ],
    grammar: {
      title: "Il y a + les adjectifs de description",
      points: [
        "Il y a un grand salon. Il n'y a pas de lave-vaisselle.",
        "L'adjectif s'accorde : un appartement lumineux, une cuisine lumineuse.",
        "Questions utiles : C'est chauffé? C'est à combien? C'est libre quand?",
      ],
      examples: [
        { fr: "C'est un 4½ chauffé, éclairé, proche du métro.", en: "It's a two-bedroom with heat and electricity included, near the metro." },
        { fr: "Il y a une grande fenêtre dans la chambre.", en: "There's a big window in the bedroom." },
      ],
    },
    dialogue: {
      title: "Visite d'un 4½ à Verdun",
      lines: [
        { who: "Proprio", fr: "Entrez! Le salon est ici, la cuisine est au fond.", en: "Come in! The living room is here, the kitchen is at the back." },
        { who: "Sami", fr: "C'est lumineux! Le loyer, c'est combien par mois?", en: "It's bright! How much is the rent per month?" },
        { who: "Proprio", fr: "1 250 $, pas chauffé. Libre le premier juillet.", en: "$1,250, heating not included. Free July 1st." },
        { who: "Sami", fr: "Parfait. Est-ce que je peux voir le bail?", en: "Perfect. May I see the lease?" },
      ],
    },
  },
  {
    order: 5, level: "A1", title: "L'hiver et la météo",
    description: "Parler de la météo, s'habiller pour l'hiver et survivre à sa première tempête.",
    objectives: ["Décrire la météo au présent", "Nommer les vêtements d'hiver", "Comprendre un avertissement météo simple"],
    vocab: [
      { fr: "Il fait froid / frette", en: "It's cold / freezing", ipaQc: "fʁɛt", note: "Frette = très froid, familier." },
      { fr: "une tempête de neige", en: "a snowstorm" },
      { fr: "la poudrerie", en: "blowing snow", ipaQc: "pudʁəʁi", note: "Mot bien de chez nous." },
      { fr: "une tuque", en: "a winter hat (beanie)", ipaQc: "t͡sʏk" },
      { fr: "des mitaines", en: "mittens" },
      { fr: "un manteau d'hiver", en: "a winter coat" },
      { fr: "des bottes", en: "boots" },
      { fr: "déneiger / pelleter", en: "to clear snow / to shovel" },
    ],
    grammar: {
      title: "Il fait... / Il y a... / Il neige",
      points: [
        "Il fait + adjectif : il fait froid, il fait beau, il fait -20.",
        "Il y a + nom : il y a du vent, il y a de la poudrerie.",
        "Verbes météo : il neige, il pleut, il gèle.",
      ],
      examples: [
        { fr: "Il fait -25 avec le facteur vent : habille-toi comme il faut!", en: "It's -25 with the wind chill: dress properly!" },
        { fr: "Il neige depuis à matin, faut pelleter l'entrée.", en: "It's been snowing since this morning, we have to shovel the entrance." },
      ],
    },
    dialogue: {
      title: "Première tempête",
      lines: [
        { who: "Marc", fr: "As-tu vu dehors? Trente centimètres!", en: "Did you see outside? Thirty centimetres!" },
        { who: "Sami", fr: "C'est ma première tempête! J'ai acheté une tuque pis des mitaines.", en: "It's my first storm! I bought a tuque and mittens." },
        { who: "Marc", fr: "Bon réflexe. Le bus va être en retard, c'est garanti.", en: "Good call. The bus will be late, guaranteed." },
        { who: "Sami", fr: "Pas grave, je vais marcher. C'est beau, la neige!", en: "No problem, I'll walk. Snow is beautiful!" },
      ],
    },
  },
  {
    order: 6, level: "A1", title: "La famille et les amis",
    description: "Présenter sa famille, décrire les personnes et exprimer la possession.",
    objectives: ["Présenter les membres de sa famille", "Décrire quelqu'un (physique, caractère)", "Utiliser mon/ma/mes, son/sa/ses"],
    vocab: [
      { fr: "les parents / les enfants", en: "parents / children" },
      { fr: "le mari / la femme / le conjoint / la conjointe", en: "husband / wife / partner", note: "« Conjoint(e) » est très courant au Québec." },
      { fr: "le frère / la sœur", en: "brother / sister" },
      { fr: "la blonde / le chum", en: "girlfriend / boyfriend", ipaQc: "ʃɔm", note: "Très québécois : ma blonde, mon chum." },
      { fr: "les beaux-parents", en: "in-laws" },
      { fr: "gentil(le) / drôle / sérieux(-euse)", en: "kind / funny / serious" },
      { fr: "grand(e) / petit(e)", en: "tall / short" },
      { fr: "la garderie", en: "daycare", note: "Les CPE : centres de la petite enfance." },
    ],
    grammar: {
      title: "Les possessifs",
      points: [
        "mon/ma/mes — ton/ta/tes — son/sa/ses — notre/nos — votre/vos — leur/leurs.",
        "Devant une voyelle : MON amie, TON école (même au féminin).",
        "Le possessif s'accorde avec la chose possédée, pas avec le possesseur : sa mère (à lui ou à elle).",
      ],
      examples: [
        { fr: "Ma conjointe travaille à Laval; ses parents habitent encore à Bogota.", en: "My partner works in Laval; her parents still live in Bogota." },
        { fr: "Mon amie Fatima garde nos enfants le jeudi.", en: "My friend Fatima watches our kids on Thursdays." },
      ],
    },
    dialogue: {
      title: "Photos de famille",
      lines: [
        { who: "Lina", fr: "C'est qui sur la photo?", en: "Who's in the photo?" },
        { who: "Sami", fr: "Ma sœur Yasmine et son chum. Ils habitent encore à Rabat.", en: "My sister Yasmine and her boyfriend. They still live in Rabat." },
        { who: "Lina", fr: "Elle a l'air gentille! Ils vont venir vous visiter?", en: "She looks nice! Are they coming to visit you?" },
        { who: "Sami", fr: "Oui, l'été prochain. Ma mère aussi, j'espère.", en: "Yes, next summer. My mother too, I hope." },
      ],
    },
  },
  {
    order: 7, level: "A2", title: "Au restaurant",
    description: "Commander, comprendre le trio déjeuner-dîner-souper et laisser un pourboire.",
    objectives: ["Commander un repas au complet", "Distinguer déjeuner / dîner / souper", "Calculer le pourboire (15 %)"],
    vocab: [
      { fr: "le déjeuner", en: "breakfast (QC)", note: "Au Québec : matin. En France : midi!" },
      { fr: "le dîner", en: "lunch (QC)", note: "Repas du midi au Québec." },
      { fr: "le souper", en: "supper/dinner (QC)", ipaQc: "supe" },
      { fr: "l'entrée / le plat principal / le dessert", en: "starter / main / dessert" },
      { fr: "la facture / l'addition", en: "the bill", note: "« La facture, s'il vous plaît! »" },
      { fr: "le pourboire", en: "the tip", note: "15 % avant taxes, la norme." },
      { fr: "un breuvage", en: "a beverage", ipaQc: "bʁœvaʒ", note: "« Un breuvage avec ça? »" },
      { fr: "une table pour deux", en: "a table for two" },
    ],
    grammar: {
      title: "Le conditionnel de politesse + les quantités",
      points: [
        "Je voudrais / j'aimerais + nom ou infinitif : formule magique au resto.",
        "Est-ce que je pourrais avoir...? pour demander poliment.",
        "un verre de, une assiette de, un peu de, encore de.",
      ],
      examples: [
        { fr: "J'aimerais le saumon, avec une salade au lieu des frites, s'il vous plaît.", en: "I'd like the salmon, with salad instead of fries, please." },
        { fr: "Est-ce qu'on pourrait avoir la facture, s'il vous plaît?", en: "Could we have the bill, please?" },
      ],
    },
    dialogue: {
      title: "Souper au resto du coin",
      lines: [
        { who: "Serveuse", fr: "Bonsoir! Un breuvage pour commencer?", en: "Good evening! A drink to start?" },
        { who: "Lina", fr: "Une eau pétillante, s'il vous plaît. Et je voudrais la soupe en entrée.", en: "Sparkling water, please. And I'd like the soup as a starter." },
        { who: "Serveuse", fr: "Excellent choix. Et comme plat principal?", en: "Excellent choice. And for the main?" },
        { who: "Lina", fr: "Le poulet, s'il vous plaît. On partage un dessert après!", en: "The chicken, please. We'll share a dessert after!" },
      ],
    },
  },
  {
    order: 8, level: "A2", title: "La santé",
    description: "Décrire ses symptômes, prendre rendez-vous et naviguer clinique, RAMQ et pharmacie.",
    objectives: ["Décrire la douleur et les symptômes", "Prendre un rendez-vous médical", "Comprendre les consignes de la pharmacie"],
    vocab: [
      { fr: "la carte soleil (RAMQ)", en: "Quebec health card", note: "La carte d'assurance maladie, jaune comme le soleil." },
      { fr: "un rendez-vous", en: "an appointment", ipaQc: "ʁɑ̃d͡zevu" },
      { fr: "avoir mal à la tête / à la gorge / au ventre", en: "to have a headache / sore throat / stomachache" },
      { fr: "la fièvre", en: "fever" },
      { fr: "une ordonnance / une prescription", en: "a prescription" },
      { fr: "la pharmacie", en: "pharmacy" },
      { fr: "une clinique sans rendez-vous", en: "walk-in clinic" },
      { fr: "le 811 (Info-Santé)", en: "811 health hotline", note: "Un(e) infirmier(-ère) répond 24/7." },
    ],
    grammar: {
      title: "Avoir mal à + les parties du corps",
      points: [
        "avoir mal à la / au / aux : j'ai mal à la tête, au dos, aux jambes.",
        "Depuis + durée : j'ai de la fièvre depuis deux jours.",
        "Impératif des consignes : prenez, buvez, reposez-vous, évitez.",
      ],
      examples: [
        { fr: "J'ai mal à la gorge depuis hier et je fais de la fièvre.", en: "My throat has hurt since yesterday and I have a fever." },
        { fr: "Prenez un comprimé toutes les huit heures, avec de la nourriture.", en: "Take one tablet every eight hours, with food." },
      ],
    },
    dialogue: {
      title: "À la clinique sans rendez-vous",
      lines: [
        { who: "Secrétaire", fr: "Votre carte soleil, s'il vous plaît. C'est pour quoi aujourd'hui?", en: "Your health card, please. What's it for today?" },
        { who: "Sami", fr: "J'ai mal à la gorge depuis trois jours, pis j'ai de la fièvre.", en: "My throat has hurt for three days, and I have a fever." },
        { who: "Secrétaire", fr: "D'accord. L'attente est d'environ une heure, ça vous va?", en: "Okay. The wait is about an hour, is that alright?" },
        { who: "Sami", fr: "Oui, pas de problème. Merci.", en: "Yes, no problem. Thank you." },
      ],
    },
  },
  {
    order: 9, level: "A2", title: "Le travail : premiers pas",
    description: "Parler de son métier, comprendre un horaire et lire une petite annonce d'emploi.",
    objectives: ["Nommer les métiers et les milieux de travail", "Parler de son horaire", "Comprendre une offre d'emploi simple"],
    vocab: [
      { fr: "une job / un emploi", en: "a job", ipaQc: "dʒɔb", note: "« Une job » au féminin, très oral québécois." },
      { fr: "un quart de travail", en: "a (work) shift", note: "Quart de jour, de soir, de nuit." },
      { fr: "le salaire", en: "salary/wage" },
      { fr: "à temps plein / à temps partiel", en: "full-time / part-time" },
      { fr: "un(e) collègue", en: "a colleague" },
      { fr: "le patron / la patronne", en: "the boss", ipaQc: "patʁɔ̃" },
      { fr: "une entrevue", en: "an interview (QC)", note: "En France : un entretien." },
      { fr: "postuler", en: "to apply" },
    ],
    grammar: {
      title: "Le présent des verbes en -ER + les questions d'horaire",
      points: [
        "travailler : je travaille, tu travailles, on travaille... (tous pareils à l'oral sauf nous/vous).",
        "commencer à + heure, finir à + heure : Je commence à 7 h, je finis à 15 h.",
        "Questions : Tu travailles où? Tu fais quoi dans la vie? C'est quoi ton horaire?",
      ],
      examples: [
        { fr: "Je travaille à temps partiel dans un entrepôt, de soir.", en: "I work part-time in a warehouse, evening shift." },
        { fr: "Elle commence sa nouvelle job lundi prochain.", en: "She starts her new job next Monday." },
      ],
    },
    dialogue: {
      title: "Entre deux quarts",
      lines: [
        { who: "Collègue", fr: "Tu fais quoi dans la vie, à part la francisation?", en: "What do you do for a living, besides French classes?" },
        { who: "Lina", fr: "Je suis infirmière de formation. Ici, je travaille comme préposée pour l'instant.", en: "I'm a nurse by training. Here, I work as an orderly for now." },
        { who: "Collègue", fr: "L'Ordre reconnaît les diplômes étrangers, tu sais. Ça vaut la peine d'appliquer.", en: "The professional order recognizes foreign diplomas, you know. It's worth applying." },
        { who: "Lina", fr: "C'est mon plan! Je pratique mon français pour l'examen.", en: "That's my plan! I'm practicing my French for the exam." },
      ],
    },
  },
  {
    order: 10, level: "A2", title: "Les services",
    description: "Ouvrir un compte, appeler Hydro-Québec et régler ses affaires au téléphone.",
    objectives: ["Ouvrir un compte de banque", "Comprendre une facture (Hydro, cellulaire)", "Gérer un appel de service"],
    vocab: [
      { fr: "un compte de banque (compte chèque)", en: "a bank (chequing) account" },
      { fr: "un virement Interac", en: "an Interac e-transfer", note: "LE moyen de payer entre particuliers." },
      { fr: "une facture", en: "a bill" },
      { fr: "Hydro-Québec", en: "the electricity utility", note: "On dit « l'Hydro » : « As-tu payé l'Hydro? »" },
      { fr: "un forfait (cellulaire, internet)", en: "a (phone/internet) plan" },
      { fr: "le service à la clientèle", en: "customer service" },
      { fr: "patienter / rester en ligne", en: "to hold / stay on the line" },
      { fr: "un numéro de dossier", en: "a file/account number" },
    ],
    grammar: {
      title: "Les formules du téléphone",
      points: [
        "J'appelle pour... / C'est au sujet de... pour annoncer la raison.",
        "Pouvez-vous répéter plus lentement, s'il vous plaît? — votre bouclier.",
        "Épeler son nom : lettre par lettre, avec « A comme Amérique »." ,
      ],
      examples: [
        { fr: "Bonjour, j'appelle au sujet de ma facture d'Hydro : le montant me semble trop élevé.", en: "Hello, I'm calling about my Hydro bill: the amount seems too high." },
        { fr: "Mon nom, c'est Diaz : D-I-A-Z, comme Zorro à la fin.", en: "My name is Diaz: D-I-A-Z, like Zorro at the end." },
      ],
    },
    dialogue: {
      title: "Appel au fournisseur internet",
      lines: [
        { who: "Agent", fr: "Service à la clientèle, bonjour. Comment puis-je vous aider?", en: "Customer service, hello. How can I help you?" },
        { who: "Sami", fr: "Bonjour, mon internet coupe tout le temps depuis lundi.", en: "Hello, my internet keeps cutting out since Monday." },
        { who: "Agent", fr: "Je vais vérifier votre dossier. Votre numéro de compte, s'il vous plaît?", en: "I'll check your file. Your account number, please?" },
        { who: "Sami", fr: "Un instant... C'est le 4-5-2-9-8-8. Pouvez-vous parler un peu plus lentement, s'il vous plaît?", en: "One moment... It's 4-5-2-9-8-8. Could you speak a bit more slowly, please?" },
      ],
    },
  },
  {
    order: 11, level: "A2", title: "Raconter au passé",
    description: "Le passé composé pour raconter sa fin de semaine, son parcours et ses découvertes.",
    objectives: ["Former le passé composé avec avoir et être", "Choisir le bon auxiliaire (DR & MRS VANDERTRAMP)", "Raconter un événement passé"],
    vocab: [
      { fr: "hier / avant-hier", en: "yesterday / the day before" },
      { fr: "la fin de semaine passée", en: "last weekend (QC)", note: "France : le week-end dernier." },
      { fr: "d'abord / ensuite / après / finalement", en: "first / then / after / finally" },
      { fr: "déménager", en: "to move (housing)" },
      { fr: "rencontrer", en: "to meet" },
      { fr: "visiter", en: "to visit (a place)" },
      { fr: "arriver / partir", en: "to arrive / to leave" },
      { fr: "rester", en: "to stay" },
    ],
    grammar: {
      title: "Passé composé : avoir ou être?",
      points: [
        "La majorité des verbes : AVOIR + participe passé (j'ai mangé, on a visité).",
        "Les 17 verbes de mouvement/état (DR & MRS VANDERTRAMP) : ÊTRE, et le participe s'accorde avec le sujet (elle est arrivée).",
        "Les pronominaux : toujours ÊTRE (je me suis levé(e)).",
      ],
      examples: [
        { fr: "Samedi, on est allés au marché Jean-Talon, pis on a acheté plein de légumes.", en: "Saturday we went to Jean-Talon market, and we bought lots of vegetables." },
        { fr: "Elle est arrivée au Québec en 2023 et elle a commencé la francisation tout de suite.", en: "She arrived in Quebec in 2023 and started French classes right away." },
      ],
    },
    dialogue: {
      title: "Lundi matin, au cours",
      lines: [
        { who: "Prof", fr: "Alors, qu'est-ce que vous avez fait en fin de semaine?", en: "So, what did you do this weekend?" },
        { who: "Sami", fr: "Je suis monté au mont Royal avec des amis. On a pris des photos du belvédère.", en: "I went up Mount Royal with friends. We took photos from the lookout." },
        { who: "Prof", fr: "Très bien! « Je suis monté » — bel auxiliaire être!", en: "Very good! 'Je suis monté' — nice use of être!" },
        { who: "Sami", fr: "Merci! Après, on a mangé une poutine. Évidemment.", en: "Thanks! After, we ate a poutine. Obviously." },
      ],
    },
  },
  {
    order: 12, level: "A2", title: "Sorties et loisirs",
    description: "Inviter, accepter, refuser poliment et profiter des festivals et des saisons.",
    objectives: ["Inviter quelqu'un et répondre à une invitation", "Parler de ses loisirs", "Utiliser le futur proche (aller + infinitif)"],
    vocab: [
      { fr: "sortir / une sortie", en: "to go out / an outing" },
      { fr: "un spectacle / un show", en: "a show", ipaQc: "ʃoʊ" },
      { fr: "un festival", en: "a festival", note: "Montréal, capitale des festivals : Jazz, Juste pour rire, Osheaga..." },
      { fr: "patiner / le patinage", en: "to skate / skating" },
      { fr: "glisser / la glissade", en: "to slide / sledding" },
      { fr: "le chalet", en: "the cottage/cabin", note: "« Aller au chalet » : institution nationale." },
      { fr: "Ça te tente-tu?", en: "Do you feel like it?", note: "Tenter = donner envie. Le « -tu » de question, très QC." },
      { fr: "C'est plate", en: "It's boring", ipaQc: "sɛ plat", note: "Plate = ennuyant ou dommage." },
    ],
    grammar: {
      title: "Le futur proche + inviter",
      points: [
        "aller + infinitif : Je vais patiner samedi. On va souper chez Marc.",
        "Inviter : Ça te tente de...? / Veux-tu venir...? / On pourrait...",
        "Refuser poliment : J'aimerais ça, mais je peux pas, je travaille. Une autre fois, promis!",
      ],
      examples: [
        { fr: "Ça te tente-tu de venir glisser au parc Jarry dimanche?", en: "Do you feel like coming sledding at Jarry Park on Sunday?" },
        { fr: "On va aller voir un show gratuit au Quartier des spectacles.", en: "We're going to see a free show at the Quartier des spectacles." },
      ],
    },
    dialogue: {
      title: "Invitation de fin de semaine",
      lines: [
        { who: "Marc", fr: "On organise une sortie au chalet samedi. Ça te tente-tu?", en: "We're planning a trip to the cottage Saturday. You in?" },
        { who: "Sami", fr: "Mets-en! Je vais apporter de quoi manger.", en: "Totally! I'll bring some food." },
        { who: "Marc", fr: "Parfait. On va partir vers neuf heures, avant le trafic.", en: "Perfect. We'll leave around nine, before traffic." },
        { who: "Sami", fr: "Correct. Est-ce qu'il faut apporter des patins?", en: "Alright. Should we bring skates?" },
      ],
    },
  },
  {
    order: 13, level: "B1", title: "Hier et autrefois",
    description: "Choisir entre l'imparfait et le passé composé pour raconter avec nuance.",
    objectives: ["Former l'imparfait", "Opposer description (imparfait) et action (passé composé)", "Raconter un souvenir"],
    vocab: [
      { fr: "autrefois / dans le temps", en: "in the past / back in the day" },
      { fr: "un souvenir", en: "a memory" },
      { fr: "pendant que", en: "while" },
      { fr: "tout à coup / soudainement", en: "suddenly" },
      { fr: "d'habitude", en: "usually" },
      { fr: "quand j'étais jeune", en: "when I was young" },
      { fr: "il faisait beau", en: "the weather was nice" },
      { fr: "ça arrivait souvent", en: "it happened often" },
    ],
    grammar: {
      title: "Imparfait vs passé composé",
      points: [
        "Imparfait = le décor : description, habitude, action en cours (il neigeait, on habitait, je regardais).",
        "Passé composé = l'événement : action ponctuelle qui fait avancer l'histoire (le téléphone a sonné).",
        "Formation de l'imparfait : radical de « nous » au présent + -ais, -ais, -ait, -ions, -iez, -aient.",
      ],
      examples: [
        { fr: "Je marchais sur Sainte-Catherine quand j'ai croisé mon ancien prof.", en: "I was walking on Sainte-Catherine when I ran into my old teacher." },
        { fr: "Quand j'étais petit, on passait nos étés au bord du fleuve.", en: "When I was little, we spent our summers by the river." },
      ],
    },
    dialogue: {
      title: "Souvenirs d'arrivée",
      lines: [
        { who: "Lina", fr: "Tu te souviens de ta première journée ici?", en: "Do you remember your first day here?" },
        { who: "Sami", fr: "Tellement! Il neigeait, je comprenais rien, pis mon taxi s'est perdu.", en: "Totally! It was snowing, I understood nothing, and my taxi got lost." },
        { who: "Lina", fr: "Moi, il faisait 30 degrés. Je pensais que le Canada était toujours froid!", en: "For me, it was 30 degrees. I thought Canada was always cold!" },
        { who: "Sami", fr: "On a bien changé depuis, hein?", en: "We've come a long way since, eh?" },
      ],
    },
  },
  {
    order: 14, level: "B1", title: "Études et formation",
    description: "Parler de son parcours scolaire, des équivalences et de la formation continue.",
    objectives: ["Décrire son parcours d'études", "Comprendre le système scolaire québécois (cégep!)", "S'informer sur une formation"],
    vocab: [
      { fr: "le cégep", en: "CEGEP (pre-university college)", ipaQc: "seʒɛp", note: "Unique au Québec, entre le secondaire et l'université." },
      { fr: "un diplôme", en: "a diploma/degree" },
      { fr: "une équivalence", en: "a (credential) equivalency" },
      { fr: "un baccalauréat (bac)", en: "a bachelor's degree", note: "Attention : en France, le bac = fin du secondaire!" },
      { fr: "une attestation (AEC, DEP)", en: "a certificate (vocational)" },
      { fr: "s'inscrire", en: "to register/enroll" },
      { fr: "la formation continue", en: "continuing education" },
      { fr: "un prêt et bourses", en: "student loans and grants" },
    ],
    grammar: {
      title: "Depuis, pendant, il y a",
      points: [
        "depuis + durée/date : action qui continue (J'étudie le français depuis huit mois).",
        "pendant + durée : période fermée (J'ai étudié pendant trois ans).",
        "il y a + durée : point dans le passé (Je suis arrivé il y a deux ans).",
      ],
      examples: [
        { fr: "J'ai fait mon bac en génie il y a dix ans, et je fais évaluer mes diplômes depuis mars.", en: "I did my engineering degree ten years ago, and my credentials have been under evaluation since March." },
        { fr: "Elle suit une AEC en comptabilité pendant les soirs de semaine.", en: "She's taking an accounting certificate on weeknights." },
      ],
    },
    dialogue: {
      title: "Au bureau d'orientation",
      lines: [
        { who: "Conseillère", fr: "Vous avez étudié en quoi, dans votre pays?", en: "What did you study in your country?" },
        { who: "Lina", fr: "En sciences infirmières. J'ai pratiqué pendant six ans à Bogota.", en: "Nursing. I practiced for six years in Bogota." },
        { who: "Conseillère", fr: "Parfait. Avec une équivalence et un cours d'appoint au cégep, vous pourriez faire l'examen de l'Ordre.", en: "Perfect. With an equivalency and a bridging course at CEGEP, you could take the professional exam." },
        { who: "Lina", fr: "Combien de temps ça prend, d'habitude?", en: "How long does that usually take?" },
      ],
    },
  },
  {
    order: 15, level: "B1", title: "Chercher un emploi",
    description: "Rédiger un CV à la québécoise, écrire une lettre et se préparer à l'entrevue.",
    objectives: ["Adapter son CV au marché québécois", "Rédiger un courriel de candidature", "Répondre aux questions d'entrevue de base"],
    vocab: [
      { fr: "un CV (curriculum vitæ)", en: "a resume", note: "Au Québec : pas de photo, pas d'âge, pas d'état civil." },
      { fr: "une lettre de présentation", en: "a cover letter" },
      { fr: "une offre d'emploi", en: "a job posting" },
      { fr: "les compétences", en: "skills" },
      { fr: "l'expérience pertinente", en: "relevant experience" },
      { fr: "un stage", en: "an internship" },
      { fr: "les références", en: "references" },
      { fr: "embaucher / engager", en: "to hire" },
    ],
    grammar: {
      title: "Les verbes d'action au passé pour le CV + le courriel formel",
      points: [
        "Au CV : participes ou noms d'action — géré une équipe de cinq personnes, coordonné les livraisons.",
        "Courriel formel : Objet clair; Madame, Monsieur; Je vous remercie de l'attention portée à ma candidature.",
        "Se présenter en 30 secondes : présent + passé composé + objectif.",
      ],
      examples: [
        { fr: "J'ai coordonné une équipe de dix personnes et amélioré les délais de 20 %.", en: "I coordinated a team of ten and improved turnaround by 20%." },
        { fr: "Vous trouverez ci-joint mon CV ainsi que ma lettre de présentation.", en: "Please find attached my resume and cover letter." },
      ],
    },
    dialogue: {
      title: "Simulation d'entrevue",
      lines: [
        { who: "Recruteuse", fr: "Parlez-moi de vous en quelques mots.", en: "Tell me about yourself in a few words." },
        { who: "Sami", fr: "Je suis technicien en informatique, avec cinq ans d'expérience en soutien aux utilisateurs.", en: "I'm an IT technician with five years of user-support experience." },
        { who: "Recruteuse", fr: "Pourquoi voulez-vous travailler chez nous?", en: "Why do you want to work with us?" },
        { who: "Sami", fr: "Votre équipe est bilingue et j'aime résoudre des problèmes concrets. Pis je veux pratiquer mon français à la job!", en: "Your team is bilingual and I like solving concrete problems. And I want to practice my French on the job!" },
      ],
    },
  },
  {
    order: 16, level: "B1", title: "Opinions et discussions",
    description: "Donner son avis, nuancer, comparer et réagir avec les bons connecteurs.",
    objectives: ["Exprimer l'accord et le désaccord poliment", "Comparer (plus... que, autant... que)", "Justifier une opinion"],
    vocab: [
      { fr: "à mon avis / selon moi", en: "in my opinion" },
      { fr: "je trouve que / je pense que", en: "I find that / I think that" },
      { fr: "t'as raison / t'as pas tort", en: "you're right / you're not wrong" },
      { fr: "je suis d'accord / pas d'accord", en: "I agree / disagree" },
      { fr: "par contre / par exemple", en: "on the other hand / for example" },
      { fr: "ça dépend", en: "it depends" },
      { fr: "franchement", en: "honestly/frankly" },
      { fr: "mettons", en: "let's say", ipaQc: "mɛtɔ̃", note: "« Mettons que t'as raison... » : très oral québécois." },
    ],
    grammar: {
      title: "Comparatifs et superlatifs",
      points: [
        "plus/moins/aussi + adjectif + que : L'hiver est plus long ici qu'en France.",
        "plus de / moins de / autant de + nom : Il y a autant de festivals que de fins de semaine!",
        "Irréguliers : bon → meilleur; bien → mieux. Le meilleur bagel, c'est à Saint-Viateur (débat éternel).",
      ],
      examples: [
        { fr: "Franchement, le métro est plus fiable que l'autobus, mais moins flexible.", en: "Honestly, the metro is more reliable than the bus, but less flexible." },
        { fr: "À mon avis, c'est la meilleure poutine en ville. — Mettons!", en: "In my opinion it's the best poutine in town. — If you say so!" },
      ],
    },
    dialogue: {
      title: "Débat de ruelle : hiver ou été?",
      lines: [
        { who: "Marc", fr: "Moi je te le dis : l'hiver, c'est la plus belle saison.", en: "I'm telling you: winter is the most beautiful season." },
        { who: "Lina", fr: "Franchement? Je suis pas d'accord. L'été, il y a plus de festivals, plus de terrasses...", en: "Honestly? I disagree. In summer there are more festivals, more patios..." },
        { who: "Marc", fr: "T'as pas tort. Par contre, le patinage sur le canal, ça bat tout.", en: "You're not wrong. On the other hand, skating on the canal beats everything." },
        { who: "Lina", fr: "Mettons. Mais à -30, mon opinion gèle.", en: "Let's say. But at -30, my opinion freezes." },
      ],
    },
  },
  {
    order: 17, level: "B1", title: "Le subjonctif au quotidien",
    description: "Il faut que, je veux que, avant que : le subjonctif sans douleur.",
    objectives: ["Former le subjonctif présent des verbes courants", "Utiliser les déclencheurs fréquents", "Distinguer indicatif et subjonctif"],
    vocab: [
      { fr: "il faut que", en: "it's necessary that" },
      { fr: "je veux que / j'aimerais que", en: "I want / I'd like (someone) to" },
      { fr: "avant que", en: "before" },
      { fr: "pour que", en: "so that" },
      { fr: "bien que", en: "although" },
      { fr: "à condition que", en: "provided that" },
      { fr: "il est important que", en: "it's important that" },
      { fr: "jusqu'à ce que", en: "until" },
    ],
    grammar: {
      title: "Le subjonctif présent",
      points: [
        "Base : radical de « ils » au présent + -e, -es, -e, -ions, -iez, -ent (que je finisse, que tu prennes).",
        "Irréguliers à connaître : que je sois, que j'aie, que j'aille, que je fasse, que je puisse, que je sache.",
        "Déclencheur = volonté, nécessité, émotion, doute + QUE + autre sujet. Sinon : infinitif (Il faut partir / Il faut que tu partes).",
      ],
      examples: [
        { fr: "Il faut que tu remplisses le formulaire avant vendredi.", en: "You have to fill out the form before Friday." },
        { fr: "J'aimerais que mes enfants soient à l'aise dans les deux langues.", en: "I'd like my kids to be comfortable in both languages." },
      ],
    },
    dialogue: {
      title: "Course contre la paperasse",
      lines: [
        { who: "Lina", fr: "Il faut que j'aille chercher mon attestation avant que le bureau ferme!", en: "I have to go get my certificate before the office closes!" },
        { who: "Sami", fr: "Veux-tu que je t'accompagne? Faut que tu prennes la 55 nord.", en: "Want me to come with you? You have to take the 55 north." },
        { who: "Lina", fr: "Oui! Pourvu qu'il n'y ait pas trop de trafic.", en: "Yes! Let's hope there isn't too much traffic." },
        { who: "Sami", fr: "Bien qu'on soit vendredi... bonne chance.", en: "Although it's Friday... good luck." },
      ],
    },
  },
  {
    order: 18, level: "B1", title: "Parler québécois",
    description: "Expressions d'ici, registres de langue et différences avec le français européen.",
    objectives: ["Comprendre les expressions québécoises fréquentes", "Passer du registre familier au registre standard", "Reconnaître les faux amis QC/EU"],
    vocab: [
      { fr: "c'est correct", en: "it's fine/okay", ipaQc: "se kɔʁɛk" },
      { fr: "pantoute", en: "not at all", ipaQc: "pɑ̃tʊt", note: "« Pas en tout » contracté." },
      { fr: "avoir de la misère à", en: "to have trouble with", note: "J'ai de la misère à comprendre les Gaspésiens." },
      { fr: "niaiser", en: "to kid/waste time", ipaQc: "njɛze", note: "« Tu me niaises-tu? » = tu me fais marcher?" },
      { fr: "être tanné(e)", en: "to be fed up", note: "Chu tanné de l'hiver!" },
      { fr: "un char", en: "a car (informal)", ipaQc: "ʃɑɔ̯ʁ" },
      { fr: "magasiner", en: "to shop" },
      { fr: "présentement", en: "currently", note: "Standard au Québec, là où l'Europe dit « actuellement »." },
    ],
    grammar: {
      title: "Registres et marqueurs oraux",
      points: [
        "Le « -tu » interrogatif : Tu viens-tu? Ça marche-tu? (familier, jamais à l'écrit formel).",
        "Contractions orales : je suis → chu; il → y; elle → a (A veut pas venir).",
        "Savoir monter en registre : « Chu ben tanné » → « Je suis vraiment fatigué de cette situation » selon le contexte.",
      ],
      examples: [
        { fr: "Tu me niaises-tu? Y fait encore tempête?", en: "Are you kidding me? Another storm?" },
        { fr: "Présentement, j'ai de la misère avec les numéros de téléphone à l'oral.", en: "Currently, I have trouble with phone numbers spoken aloud." },
      ],
    },
    dialogue: {
      title: "Cours de québécois 101, entre amis",
      lines: [
        { who: "Marc", fr: "Répète après moi : « Y mouille à siaux ».", en: "Repeat after me: 'It's raining buckets'." },
        { who: "Sami", fr: "Y mouille à siaux! Ça veut dire quoi, un siau?", en: "Y mouille à siaux! What's a 'siau'?" },
        { who: "Marc", fr: "Un seau, une chaudière. Pis si t'es tanné de la pluie, tu dis : chu tanné pantoute... non, attends, juste « chu tanné »!", en: "A bucket. And if you're fed up with the rain, you say: 'chu tanné pantoute'... no wait, just 'chu tanné'!" },
        { who: "Sami", fr: "Haha! C'est correct, je commence à comprendre.", en: "Haha! It's fine, I'm starting to get it." },
      ],
    },
  },
  {
    order: 19, level: "B2", title: "Au travail au Québec",
    description: "Réunions, courriels professionnels et normes du travail : être efficace en français.",
    objectives: ["Participer activement à une réunion", "Rédiger des courriels professionnels nuancés", "Connaître ses droits (normes du travail)"],
    vocab: [
      { fr: "une réunion (un meeting)", en: "a meeting" },
      { fr: "un échéancier", en: "a timeline/deadline schedule" },
      { fr: "un livrable", en: "a deliverable" },
      { fr: "faire le suivi", en: "to follow up" },
      { fr: "les normes du travail (CNESST)", en: "labour standards" },
      { fr: "les heures supplémentaires (du temps sup)", en: "overtime" },
      { fr: "un congé férié / payé", en: "a statutory / paid holiday" },
      { fr: "une rencontre d'équipe", en: "a team meeting" },
    ],
    grammar: {
      title: "La voix passive et le conditionnel professionnel",
      points: [
        "Passif pour l'objectivité : Le rapport sera remis vendredi. La décision a été prise hier.",
        "Conditionnel diplomatique : Il faudrait revoir l'échéancier. Serait-il possible de devancer la rencontre?",
        "Structurer une intervention : J'aimerais revenir sur... / Pour résumer... / Si je comprends bien...",
      ],
      examples: [
        { fr: "Serait-il possible de reporter le livrable au jeudi 12? L'équipe aurait besoin de deux jours de plus.", en: "Would it be possible to push the deliverable to Thursday the 12th? The team would need two more days." },
        { fr: "Les heures supplémentaires sont payées à temps et demi après quarante heures.", en: "Overtime is paid at time and a half after forty hours." },
      ],
    },
    dialogue: {
      title: "Réunion d'équipe du lundi",
      lines: [
        { who: "Gestionnaire", fr: "On fait le tour des dossiers. Sami, où est-ce qu'on est rendus avec la migration?", en: "Let's go around the files. Sami, where are we at with the migration?" },
        { who: "Sami", fr: "Les tests sont terminés. Par contre, il faudrait décaler la mise en production d'une journée.", en: "Testing is done. However, we'd need to shift the production launch by one day." },
        { who: "Gestionnaire", fr: "Noté. Peux-tu faire le suivi avec le client et m'envoyer un courriel récapitulatif?", en: "Noted. Can you follow up with the client and send me a recap email?" },
        { who: "Sami", fr: "Absolument, ce sera fait avant midi.", en: "Absolutely, it'll be done before noon." },
      ],
    },
  },
  {
    order: 20, level: "B2", title: "Se loger et consommer : vos droits",
    description: "Bail, augmentation de loyer, plaintes et protection du consommateur.",
    objectives: ["Contester une hausse de loyer (TAL)", "Formuler une plainte écrite efficace", "Comprendre garanties et remboursements"],
    vocab: [
      { fr: "le Tribunal administratif du logement (TAL)", en: "rental board" },
      { fr: "une hausse de loyer", en: "a rent increase" },
      { fr: "un avis de renouvellement", en: "a renewal notice" },
      { fr: "contester / refuser", en: "to contest / refuse" },
      { fr: "une mise en demeure", en: "a formal notice" },
      { fr: "la garantie légale", en: "the legal warranty" },
      { fr: "un remboursement", en: "a refund" },
      { fr: "porter plainte", en: "to file a complaint" },
    ],
    grammar: {
      title: "L'écrit formel : plainte et mise en demeure",
      points: [
        "Structure : faits datés → problème → demande précise → délai → conséquence.",
        "Connecteurs formels : par la présente, à défaut de, dans un délai de dix jours, conformément à.",
        "Ton ferme mais neutre : jamais d'insultes; des faits, des dates, des montants.",
      ],
      examples: [
        { fr: "Par la présente, je refuse l'augmentation de loyer proposée de 8 % et souhaite reconduire le bail aux conditions actuelles.", en: "I hereby refuse the proposed 8% rent increase and wish to renew the lease under current conditions." },
        { fr: "À défaut d'une réparation dans un délai de dix jours, je m'adresserai au TAL.", en: "Failing a repair within ten days, I will apply to the rental board." },
      ],
    },
    dialogue: {
      title: "Consultation au comité logement",
      lines: [
        { who: "Intervenante", fr: "Vous avez reçu l'avis quand, exactement?", en: "When exactly did you receive the notice?" },
        { who: "Lina", fr: "Le 15 février. La hausse est de cent vingt dollars par mois, ça me semble énorme.", en: "February 15th. The increase is $120 a month, which seems huge." },
        { who: "Intervenante", fr: "Vous avez un mois pour refuser par écrit. Le propriétaire devra alors s'adresser au TAL.", en: "You have one month to refuse in writing. The landlord will then have to apply to the board." },
        { who: "Lina", fr: "Parfait. Pouvez-vous vérifier ma lettre avant que je l'envoie?", en: "Perfect. Can you check my letter before I send it?" },
      ],
    },
  },
  {
    order: 21, level: "B2", title: "La santé, niveau avancé",
    description: "Expliquer des symptômes nuancés, comprendre un diagnostic et défendre ses besoins.",
    objectives: ["Décrire précisément douleur, durée, intensité", "Comprendre les explications d'un spécialiste", "Poser des questions de clarification médicales"],
    vocab: [
      { fr: "une douleur aiguë / sourde / lancinante", en: "sharp / dull / throbbing pain" },
      { fr: "des étourdissements", en: "dizziness" },
      { fr: "un engourdissement", en: "numbness" },
      { fr: "une référence (en spécialité)", en: "a (specialist) referral" },
      { fr: "un suivi", en: "a follow-up" },
      { fr: "des effets secondaires", en: "side effects" },
      { fr: "une prise de sang", en: "a blood test" },
      { fr: "à jeun", en: "fasting (on an empty stomach)" },
    ],
    grammar: {
      title: "Nuancer l'intensité et la fréquence",
      points: [
        "Échelles : légèrement, modérément, intensément; sur une échelle de un à dix.",
        "Fréquence fine : par intermittence, en continu, surtout le matin, après l'effort.",
        "Clarifier : Qu'est-ce que ça implique concrètement? Y a-t-il des alternatives? Quels sont les risques si j'attends?",
      ],
      examples: [
        { fr: "C'est une douleur sourde, environ quatre sur dix, surtout en fin de journée et après l'effort.", en: "It's a dull pain, about four out of ten, mostly at day's end and after exertion." },
        { fr: "Avant d'accepter, j'aimerais comprendre les effets secondaires possibles du traitement.", en: "Before agreeing, I'd like to understand the treatment's possible side effects." },
      ],
    },
    dialogue: {
      title: "Chez la physiothérapeute",
      lines: [
        { who: "Physio", fr: "Décrivez-moi la douleur : c'est plutôt aigu ou plutôt sourd?", en: "Describe the pain: more sharp or more dull?" },
        { who: "Sami", fr: "Sourd, avec des élancements par intermittence quand je monte les escaliers.", en: "Dull, with intermittent shooting pain when I climb stairs." },
        { who: "Physio", fr: "Depuis combien de temps, et est-ce que ça irradie vers la jambe?", en: "For how long, and does it radiate down the leg?" },
        { who: "Sami", fr: "Trois semaines. Ça descend parfois jusqu'au genou, avec un léger engourdissement.", en: "Three weeks. It sometimes goes down to the knee, with slight numbness." },
      ],
    },
  },
  {
    order: 22, level: "B2", title: "Société et culture québécoises",
    description: "Histoire en raccourci, Révolution tranquille, laïcité, langue : comprendre les débats d'ici.",
    objectives: ["Situer les grands repères historiques du Québec", "Comprendre les enjeux de société actuels", "Participer à une discussion culturelle"],
    vocab: [
      { fr: "la Nouvelle-France", en: "New France" },
      { fr: "la Révolution tranquille", en: "the Quiet Revolution", note: "Années 1960 : modernisation éclair de l'État et de la société." },
      { fr: "la loi 101 (Charte de la langue française)", en: "Bill 101", note: "1977 : le français, langue officielle et commune." },
      { fr: "un référendum", en: "a referendum" },
      { fr: "la laïcité", en: "secularism" },
      { fr: "le patrimoine", en: "heritage" },
      { fr: "une chanson à répondre", en: "a call-and-response folk song" },
      { fr: "la Saint-Jean (Fête nationale)", en: "Quebec's national holiday (June 24)" },
    ],
    grammar: {
      title: "Le discours rapporté et les temps du récit",
      points: [
        "Rapporter : Il a dit que + imparfait/conditionnel (Il a dit que le Québec changeait vite).",
        "Le passé pour l'histoire : passé composé pour les événements, imparfait pour le contexte, plus-que-parfait pour l'antériorité.",
        "Présenter un fait de société : On observe que... / Selon plusieurs, ... / Ce débat remonte à...",
      ],
      examples: [
        { fr: "Avant la Révolution tranquille, l'Église jouait un rôle central; en dix ans, tout avait changé.", en: "Before the Quiet Revolution, the Church played a central role; within ten years, everything had changed." },
        { fr: "Ma collègue m'a expliqué que la Saint-Jean était bien plus qu'un simple congé.", en: "My colleague explained that Saint-Jean is much more than a day off." },
      ],
    },
    dialogue: {
      title: "Autour d'un feu, le 24 juin",
      lines: [
        { who: "Marc", fr: "Sais-tu pourquoi on fête la Saint-Jean avec des feux?", en: "Do you know why we celebrate Saint-Jean with bonfires?" },
        { who: "Lina", fr: "J'ai lu que la tradition venait des fêtes du solstice, bien avant la Nouvelle-France.", en: "I read the tradition came from solstice celebrations, well before New France." },
        { who: "Marc", fr: "Exact! Pis depuis les années 70, c'est devenu la fête de tous les Québécois.", en: "Right! And since the 70s, it's become the holiday of all Quebecers." },
        { who: "Lina", fr: "Bon. Apprends-moi une chanson à répondre, qu'on fasse ça comme il faut.", en: "Alright. Teach me a call-and-response song, let's do this properly." },
      ],
    },
  },
  {
    order: 23, level: "B2", title: "Argumenter avec nuance",
    description: "Connecteurs, concession et hypothèses : construire un point de vue solide.",
    objectives: ["Structurer une argumentation (thèse, arguments, concession)", "Maîtriser les hypothèses avec si", "Nuancer sans se contredire"],
    vocab: [
      { fr: "d'une part... d'autre part", en: "on one hand... on the other" },
      { fr: "néanmoins / toutefois", en: "nevertheless / however" },
      { fr: "certes..., mais", en: "admittedly..., but" },
      { fr: "en revanche", en: "on the other hand" },
      { fr: "par conséquent", en: "consequently" },
      { fr: "à supposer que", en: "supposing that" },
      { fr: "dans la mesure où", en: "insofar as" },
      { fr: "il n'en demeure pas moins que", en: "the fact remains that" },
    ],
    grammar: {
      title: "Les hypothèses avec si",
      points: [
        "Si + présent → futur : Si tu pratiques chaque jour, tu vas progresser.",
        "Si + imparfait → conditionnel présent : Si les loyers baissaient, plus de familles resteraient en ville.",
        "Si + plus-que-parfait → conditionnel passé : Si j'avais commencé plus tôt, j'aurais fini la francisation cette année.",
      ],
      examples: [
        { fr: "Certes, le télétravail isole parfois; il n'en demeure pas moins qu'il facilite la conciliation travail-famille.", en: "Admittedly, remote work can isolate; the fact remains that it eases work-family balance." },
        { fr: "Si la Ville investissait davantage dans le déneigement des trottoirs, les aînés sortiraient plus l'hiver.", en: "If the city invested more in sidewalk snow clearing, seniors would go out more in winter." },
      ],
    },
    dialogue: {
      title: "Café-débat : les pistes cyclables",
      lines: [
        { who: "Lina", fr: "D'une part, les nouvelles pistes sécurisent les cyclistes; d'autre part, certains commerçants s'inquiètent du stationnement.", en: "On one hand, the new bike paths protect cyclists; on the other, some merchants worry about parking." },
        { who: "Marc", fr: "Certes. Mais si on regardait les chiffres, on verrait que l'achalandage a augmenté sur Saint-Denis.", en: "Admittedly. But if we looked at the numbers, we'd see foot traffic increased on Saint-Denis." },
        { who: "Lina", fr: "Dans la mesure où c'est vrai, la Ville devrait le communiquer bien mieux.", en: "Insofar as that's true, the city should communicate it much better." },
        { who: "Marc", fr: "Par conséquent... on est d'accord? C'est louche.", en: "Consequently... we agree? Suspicious." },
      ],
    },
  },
  {
    order: 24, level: "B2", title: "L'entrevue d'embauche et le réseautage",
    description: "Se vendre avec authenticité, déjouer les questions pièges et bâtir son réseau.",
    objectives: ["Répondre aux questions pièges (défauts, trous de CV)", "Négocier salaire et conditions", "Relancer après une entrevue et réseauter"],
    vocab: [
      { fr: "une question piège", en: "a trick question" },
      { fr: "un défaut / une qualité", en: "a weakness / a strength" },
      { fr: "la fourchette salariale", en: "the salary range" },
      { fr: "les avantages sociaux", en: "benefits" },
      { fr: "le réseautage", en: "networking" },
      { fr: "une relance", en: "a follow-up (message)" },
      { fr: "un 5 à 7", en: "a happy-hour networking event", note: "L'institution sociale-professionnelle québécoise." },
      { fr: "se démarquer", en: "to stand out" },
    ],
    grammar: {
      title: "La méthode STAR + le conditionnel de négociation",
      points: [
        "STAR : Situation, Tâche, Action, Résultat — racontez un exemple précis plutôt qu'une qualité abstraite.",
        "Négocier au conditionnel : Je viserais une fourchette entre X et Y, selon les avantages sociaux.",
        "Relance efficace : remercier + rappeler un moment fort de l'entrevue + réaffirmer l'intérêt, en cinq lignes.",
      ],
      examples: [
        { fr: "Dans mon dernier poste (situation), je devais réduire les erreurs de commande (tâche); j'ai mis en place une double vérification (action), et les erreurs ont chuté de 40 % (résultat).", en: "In my last role (situation), I had to reduce order errors (task); I set up a double check (action), and errors dropped 40% (result)." },
        { fr: "Compte tenu de mon expérience, je viserais entre 62 000 et 68 000, à discuter selon les avantages.", en: "Given my experience, I'd aim for 62–68k, to discuss depending on benefits." },
      ],
    },
    dialogue: {
      title: "Au 5 à 7 des technos",
      lines: [
        { who: "Inconnue", fr: "Pis, qu'est-ce qui t'amène ici à soir?", en: "So, what brings you here tonight?" },
        { who: "Sami", fr: "Je me lance : je cherche un poste en soutien TI, idéalement dans une équipe francophone.", en: "Here goes: I'm looking for an IT support role, ideally on a francophone team." },
        { who: "Inconnue", fr: "Ça tombe bien, on agrandit notre équipe. Envoie-moi ton CV, je fais le pont avec la gestionnaire.", en: "Good timing, we're growing our team. Send me your resume, I'll connect you with the manager." },
        { who: "Sami", fr: "Avec grand plaisir! Je vous écris une relance demain matin, promis.", en: "With pleasure! I'll send a follow-up tomorrow morning, promise." },
      ],
    },
  },
];

async function main() {
  console.log("Nettoyage…");
  await prisma.eventRsvp.deleteMany();
  await prisma.event.deleteMany();
  await prisma.chatMessage.deleteMany();
  await prisma.chatSession.deleteMany();
  await prisma.recording.deleteMany();
  await prisma.dialectEntry.deleteMany();
  await prisma.mediaItem.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.rtcSignal.deleteMany();
  await prisma.practiceCall.deleteMany();
  await prisma.message.deleteMany();
  await prisma.thread.deleteMany();
  await prisma.homeworkSubmission.deleteMany();
  await prisma.sessionBooking.deleteMany();
  await prisma.availabilitySlot.deleteMany();
  await prisma.progress.deleteMany();
  await prisma.card.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.unit.deleteMany();
  await prisma.speakerProfile.deleteMany();
  await prisma.teacherProfile.deleteMany();
  await prisma.user.deleteMany();

  console.log("Curriculum : 24 unités…");
  for (const u of UNITS) {
    await prisma.unit.create({
      data: {
        order: u.order, level: u.level, title: u.title, description: u.description, objectives: u.objectives,
        lessons: {
          create: [
            { order: 1, title: "Vocabulaire", kind: "VOCAB", content: { items: u.vocab } as any },
            { order: 2, title: u.grammar.title, kind: "GRAMMAR", content: u.grammar as any },
            { order: 3, title: u.dialogue.title, kind: "DIALOGUE", content: u.dialogue as any },
          ],
        },
      },
    });
  }

  console.log("Cartes modèles (FSRS)…");
  for (const u of UNITS) {
    for (const v of u.vocab.slice(0, 3)) {
      await prisma.card.create({
        data: { front: v.fr, back: v.en, ipaQc: v.ipaQc || null, ipaEu: v.ipaEu || null, note: v.note || null, tag: `Unité ${u.order}` },
      });
    }
  }

  console.log("Comptes démo…");
  const hash = await bcrypt.hash("demo1234", 10);

  const learner = await prisma.user.create({
    data: {
      email: "apprenant@demo.ca", passwordHash: hash, name: "Sami Benali", roles: ["LEARNER"], dialect: "QC",
      level: "A2", learningStyle: "AUDITORY", dailyGoalMin: 15, motivation: "Immigration et travail au Québec",
      streak: 3, xp: 140, onboarded: true, lastActiveAt: new Date(),
    },
  });

  const teacher1 = await prisma.user.create({
    data: {
      email: "prof@demo.ca", passwordHash: hash, name: "Marie-Ève Tremblay", roles: ["LEARNER", "TEACHER"], dialect: "QC", onboarded: true, level: "C2",
      teacherProfile: {
        create: {
          headline: "Prof de francisation depuis 12 ans — accent de Montréal, patience infinie",
          bio: "J'enseigne la francisation aux nouveaux arrivants depuis 2014. Spécialiste de la prononciation québécoise (affrication, voyelles relâchées) et de la préparation aux entrevues d'embauche. On travaille avec de vrais documents d'ici : baux, offres d'emploi, formulaires.",
          specialties: ["Prononciation québécoise", "Préparation à l'entrevue", "Français au travail", "A1 à B2"],
          hourlyRateCad: 40, trialRateCad: 15, yearsExperience: 12, verified: true, rating: 4.9, ratingCount: 87,
          availability: {
            create: [
              { weekday: 1, startMinute: 17 * 60, endMinute: 20 * 60 },
              { weekday: 2, startMinute: 17 * 60, endMinute: 20 * 60 },
              { weekday: 3, startMinute: 17 * 60, endMinute: 20 * 60 },
              { weekday: 4, startMinute: 17 * 60, endMinute: 20 * 60 },
              { weekday: 5, startMinute: 17 * 60, endMinute: 20 * 60 },
              { weekday: 6, startMinute: 9 * 60, endMinute: 12 * 60 },
            ],
          },
        },
      },
    },
  });

  await prisma.user.create({
    data: {
      email: "prof2@demo.ca", passwordHash: hash, name: "Karim Haddad", roles: ["LEARNER", "TEACHER"], dialect: "QC", onboarded: true, level: "C2",
      teacherProfile: {
        create: {
          headline: "Grammaire sans larmes : subjonctif, passé composé et écrits professionnels",
          bio: "Ancien réviseur linguistique devenu prof. J'adore décortiquer la grammaire en schémas clairs. Corrections détaillées de devoirs écrits et audio sous 24 h. Cours en français, explications possibles en arabe et en anglais.",
          specialties: ["Grammaire B1-B2", "Écrits professionnels", "Correction de devoirs"],
          hourlyRateCad: 32, trialRateCad: 12, yearsExperience: 6, verified: true, rating: 4.7, ratingCount: 41,
          availability: {
            create: [
              { weekday: 0, startMinute: 10 * 60, endMinute: 14 * 60 },
              { weekday: 2, startMinute: 9 * 60, endMinute: 12 * 60 },
              { weekday: 4, startMinute: 18 * 60, endMinute: 21 * 60 },
              { weekday: 6, startMinute: 13 * 60, endMinute: 17 * 60 },
            ],
          },
        },
      },
    },
  });

  await prisma.user.create({
    data: {
      email: "locuteur@demo.ca", passwordHash: hash, name: "Jean-Philippe Gagnon", roles: ["LEARNER", "SPEAKER"], dialect: "QC", onboarded: true, level: "C2",
      speakerProfile: {
        create: {
          region: "Montréal (Rosemont)",
          intro: "Salut! Moi c'est JP. Je jase de hockey, de bouffe, de musique pis de la vie de quartier. Pas de jugement, on prend ça relax. Appelle-moi n'importe quand que je suis en ligne!",
          interests: ["Hockey", "Cuisine", "Musique québécoise", "Vie de quartier"],
          isOnline: false, totalCalls: 23, totalMinutes: 312, rating: 4.8, ratingCount: 19,
        },
      },
    },
  });


  await prisma.user.create({
    data: {
      email: "prof3@demo.ca", passwordHash: hash, name: "Sophie Bélanger", roles: ["LEARNER", "TEACHER"], dialect: "QC", onboarded: true, level: "C2",
      teacherProfile: {
        create: {
          headline: "Coaching d'accent et grands débutants — patience garantie",
          bio: "Native de Québec, j'accompagne les débutants complets et je fais du coaching d'accent (voyelles relâchées, affrication, prosodie). Approche douce, beaucoup d'oral, zéro jugement.",
          specialties: ["Coaching d'accent", "Grands débutants", "A1-A2"],
          hourlyRateCad: 31, trialRateCad: 12, yearsExperience: 7, verified: true, rating: 5.0, ratingCount: 96,
          availability: {
            create: [
              { weekday: 1, startMinute: 9 * 60, endMinute: 12 * 60 },
              { weekday: 3, startMinute: 9 * 60, endMinute: 12 * 60 },
              { weekday: 5, startMinute: 13 * 60, endMinute: 16 * 60 },
            ],
          },
        },
      },
    },
  });

  await prisma.user.create({
    data: {
      email: "prof4@demo.ca", passwordHash: hash, name: "Julien Moreau", roles: ["LEARNER", "TEACHER"], dialect: "FR", onboarded: true, level: "C2",
      teacherProfile: {
        create: {
          headline: "Français européen : grammaire limpide et français des affaires",
          bio: "Lyonnais d'origine, spécialiste de la grammaire et du français professionnel. Idéal si tu vises l'accent métropolitain ou que tu veux comparer les deux variétés en profondeur.",
          specialties: ["Français européen", "Grammaire", "Français des affaires"],
          hourlyRateCad: 24, trialRateCad: 10, yearsExperience: 9, verified: true, rating: 4.8, ratingCount: 178,
          availability: {
            create: [
              { weekday: 2, startMinute: 12 * 60, endMinute: 15 * 60 },
              { weekday: 4, startMinute: 12 * 60, endMinute: 15 * 60 },
              { weekday: 6, startMinute: 10 * 60, endMinute: 13 * 60 },
            ],
          },
        },
      },
    },
  });

  console.log("Contenu hérité de Bilingue : comparaisons, immersion, bibliothèque, rencontres…");
  await prisma.dialectEntry.createMany({
    data: [
      { meaning: "car", qcWord: "un char", qcIpa: "[œ̃ ʃɑːʁ]", qcNote: "Mot de tous les jours pour l'auto; « voiture » est compris mais plus formel.", frWord: "une voiture", frIpa: "[yn vwa.tyʁ]", frNote: "En France, « char » = char d'assaut ou char de parade.", diffWord: true, category: "vocabulary" },
      { meaning: "meals (breakfast/lunch/dinner)", qcWord: "déjeuner · dîner · souper", qcNote: "Le Québec garde les noms anciens — déjeuner = le matin.", frWord: "petit-déj · déjeuner · dîner", frNote: "En France, déjeuner = le midi. Piège classique!", diffWord: true, category: "vocabulary" },
      { meaning: "It's cold!", qcWord: "Y fait frette!", qcIpa: "[i fɛ fʁɛt]", qcNote: "« frette » au lieu de « froid »; « il » devient souvent « y ».", frWord: "Il fait froid !", frIpa: "[il fɛ fʁwa]", frNote: "Forme métropolitaine standard.", diffWord: false, category: "expression" },
      { meaning: "shopping", qcWord: "magasiner", qcIpa: "[ma.ɡa.zi.ne]", qcNote: "Verbe créé à partir de « magasin ».", frWord: "faire du shopping", frNote: "La France emprunte le mot anglais.", diffWord: true, category: "vocabulary" },
      { meaning: "long-vowel diphthongs", qcWord: "père → « paèr »", qcIpa: "[paɛʁ]", qcNote: "Les voyelles longues québécoises se diphtonguent souvent.", frWord: "père", frIpa: "[pɛːʁ]", frNote: "Voyelle unique, plus plate et soutenue.", diffWord: false, category: "phonetics" },
      { meaning: "right now", qcWord: "là, là", qcNote: "Doubler « là » ajoute urgence et emphase.", frWord: "tout de suite", frNote: "Formulation standard en France.", diffWord: true, category: "expression" },
      { meaning: "girlfriend / boyfriend", qcWord: "ma blonde · mon chum", qcIpa: "[ʃɔm]", qcNote: "Les mots affectifs d'ici, tous registres confondus.", frWord: "ma copine · mon copain", frNote: "« Blonde » en France ne parle que de la couleur des cheveux.", diffWord: true, category: "vocabulary" },
      { meaning: "email", qcWord: "un courriel", qcNote: "Terme officiel de l'OQLF, universellement utilisé.", frWord: "un mail / e-mail", frNote: "La France préfère l'anglicisme; « courriel » y est compris mais rare.", diffWord: true, category: "vocabulary" },
      { meaning: "winter hat", qcWord: "une tuque", qcIpa: "[t͡sʏk]", qcNote: "LE mot de l'hiver québécois.", frWord: "un bonnet", frNote: "En France, « tuque » n'évoque rien.", diffWord: true, category: "vocabulary" },
      { meaning: "the weekend", qcWord: "la fin de semaine", qcNote: "Usage recommandé au Québec.", frWord: "le week-end", frNote: "L'anglicisme est la norme en France.", diffWord: true, category: "vocabulary" },
      { meaning: "soft drink", qcWord: "une liqueur", qcNote: "Au Québec, une liqueur = une boisson gazeuse. Surprise garantie ailleurs!", frWord: "un soda", frNote: "En France, « liqueur » = alcool sucré.", diffWord: true, category: "vocabulary" },
      { meaning: "question with -tu", qcWord: "Tu viens-tu?", qcIpa: "[t͡sy vjɛ̃ t͡sy]", qcNote: "Le « -tu » interrogatif, marqueur oral typique (familier).", frWord: "Tu viens ?", frNote: "Intonation montante seulement.", diffWord: false, category: "grammar" },
    ],
  });

  await prisma.mediaItem.createMany({
    data: [
      { kind: "music", title: "Les étoiles filantes", creator: "Les Cowboys Fringants", dialect: "QC", level: "B1", icon: "🎸" },
      { kind: "music", title: "La Vie en rose", creator: "Édith Piaf", dialect: "FR", level: "A2", icon: "🌹" },
      { kind: "video", title: "Infoman — l'actualité", creator: "Radio-Canada", dialect: "QC", level: "B2", icon: "📺" },
      { kind: "video", title: "Karambolage", creator: "ARTE", dialect: "FR", level: "B1", icon: "🎬" },
      { kind: "music", title: "Dégénérations", creator: "Mes Aïeux", dialect: "QC", level: "B1", icon: "🪕" },
      { kind: "music", title: "Formidable", creator: "Stromae", dialect: "FR", level: "B1", icon: "🎤" },
    ],
  });

  await prisma.resource.createMany({
    data: [
      { title: "Bescherelle — La conjugaison", author: "Hatier", kind: "book", dialect: "FR", icon: "📖" },
      { title: "Le Petit Robert", author: "Le Robert", kind: "reference", dialect: "FR", icon: "📕" },
      { title: "Usito — dictionnaire québécois", author: "Université de Sherbrooke", kind: "website", dialect: "QC", url: "https://usito.usherbrooke.ca", icon: "🌐" },
      { title: "TV5 Monde — Apprendre", author: "tv5monde.com", kind: "website", dialect: "BOTH", url: "https://apprendre.tv5monde.com", icon: "💻" },
      { title: "Le grand dictionnaire terminologique", author: "Office québécois de la langue française", kind: "website", dialect: "QC", url: "https://gdt.oqlf.gouv.qc.ca", icon: "🏛️" },
      { title: "Le Petit Nicolas", author: "Sempé & Goscinny", kind: "reader", dialect: "FR", icon: "📗" },
    ],
  });

  const day = (n: number) => new Date(Date.now() + n * 86400000);
  await prisma.event.createMany({
    data: [
      { title: "Café-causette · jasette en français", location: "Café Olimpico, Mile End, Montréal", dialect: "QC", level: "Tous niveaux", startsAt: day(3), capacity: 15 },
      { title: "Apéro parisien — soirée français européen", location: "En ligne · Zoom", dialect: "FR", level: "B1+", startsAt: day(6), capacity: 30 },
      { title: "Atelier joual et expressions d'ici", location: "Bibliothèque du Plateau, Montréal", dialect: "QC", level: "B2", startsAt: day(10), capacity: 12 },
    ],
  });

  console.log("Seed terminé.");
  console.log("Comptes : apprenant@ / prof@ / prof2@ / prof3@ / prof4@ / locuteur@demo.ca — mot de passe : demo1234");
  void learner; void teacher1;
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
