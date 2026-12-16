export type ExercicePsy0 = {
  slug: string;
  titre: string;
  famille: string;
  resume: string;
  objectif: string;
  format: string;
  methode: string[];
  pieges: string[];
  entrainement: string[];
  miniDefi: string;
  mesure: string;
  source: string;
};

const sourceSelection = "https://www.pilotest.com/fr/selections/preparez-la-preselection-pilotes-cadets-air-france";

/** Contenus d'entraînement MyCadet : le catalogue Pilotest varie selon les sessions. */
export const EXERCICES_PSY0: ExercicePsy0[] = [
  {
    slug: "dominos", titre: "Dominos", famille: "Logique · numérique", resume: "Comparer des dominos et tester des règles simples sans s'enfermer dans une hypothèse.",
    objectif: "Repérer une relation stable entre plusieurs pièces. Il peut s'agir d'une évolution du nombre de points, d'une alternance, d'une symétrie ou de deux règles qui se croisent. Une bonne méthode commence par décrire ce qui change avant de chercher pourquoi.",
    format: "Le catalogue de préparation Pilotest classe Dominos dans les tests numériques et intellectuels associés au PSY0. La règle précise d'une question peut varier : les pistes ci-dessous sont une méthode de recherche, pas une liste de règles garanties.",
    methode: ["Lis les deux moitiés séparément : compte les points de chaque côté, puis note aussi le total. Cela évite de perdre une alternance gauche/droite.", "Teste d'abord une seule dimension à la fois : variation du total, variation de chaque moitié, puis alternance une pièce sur deux.", "Si une piste explique les premières pièces mais pas la suivante, abandonne-la vite. Une règle utile doit rendre compte de toute la suite et de la réponse proposée.", "Vérifie la pièce retenue dans les deux sens : elle doit prolonger la suite sans créer une exception spéciale."],
    pieges: ["Additionner les deux côtés trop tôt et manquer leur échange.", "Inventer une règle compliquée pour sauver une hypothèse qui ne colle pas.", "Se fier à une ressemblance visuelle globale sans comparer les nombres."],
    entrainement: ["Après chaque erreur, écris la règle que tu avais testée et l'indice qui la réfute.", "Fais quelques séries sans chrono pour apprendre à discriminer les familles de règles, puis ajoute un temps limite.", "Sur une série courte, compare ton score quand tu changes d'hypothèse après quelques secondes au score obtenu en t'obstinant."],
    miniDefi: "Sur une suite d'entraînement, annonce à voix basse ce que tu observes (par exemple « total constant, côtés alternés ») avant de choisir une réponse.",
    mesure: "Note la proportion de réponses justes et le temps moyen. Une progression solide garde la précision quand le temps baisse.", source: sourceSelection,
  },
  {
    slug: "grilles-de-calculs", titre: "Grilles de calculs", famille: "Calcul · attention", resume: "Vérifier des égalités rapidement, en détectant les erreurs de calcul et de priorité.",
    objectif: "Une grille rassemble plusieurs égalités dont certaines sont fausses. Il faut contrôler les deux côtés de chaque égalité, repérer toutes les erreurs et valider avant la fin du temps. La page Pilotest décrit actuellement des grilles de neuf calculs, jusqu'à quatre faux, avec validation à chaque grille.",
    format: "Règles et timing consultables sur Pilotest; ils peuvent changer. Le bon réflexe n'est pas de recalculer laborieusement chaque expression, mais de choisir un contrôle adapté à sa forme.",
    methode: ["Fais un premier balayage des impossibilités immédiates : carré négatif, résultat manifestement trop grand, signe incohérent.", "Pour une égalité restante, calcule les deux membres séparément et compare-les. Ne transforme pas l'expression si cela augmente le risque d'erreur.", "Respecte l'ordre des opérations : parenthèses, puissances, multiplications/divisions, additions/soustractions.", "À la fin, recompte les cases signalées, vérifie les cas incertains et appuie sur Valider. Intègre cette validation à ta routine."],
    pieges: ["Vérifier un seul côté de l'égalité.", "Lire 2 × 5² comme (2 × 5)².", "Supposer qu'une grille contient forcément un certain nombre de cases fausses.", "Oublier la validation et perdre une grille pourtant bien traitée."],
    entrainement: ["Travaille séparément les priorités opératoires, les carrés usuels, les fractions simples et les signes.", "Classe les erreurs en trois familles : calcul mental, lecture de l'expression, oubli de validation.", "Si le format le permet, fais une passe rapide pour les erreurs évidentes puis une passe de vérification des autres cases."],
    miniDefi: "Pour chaque égalité, estime d'abord si les ordres de grandeur peuvent correspondre. Si oui, calcule exactement; si non, passe à la suivante.",
    mesure: "Compte les grilles entièrement justes, le nombre d'erreurs de priorité et les validations oubliées. La vitesse seule ne suffit pas.", source: "https://www.pilotest.com/fr/tests/grille_calculs",
  },
  {
    slug: "pair-ou-impair", titre: "Pair ou impair", famille: "Numérique · attention", resume: "Classer un nombre sans se laisser ralentir par ses chiffres inutiles.",
    objectif: "La parité d'un entier est déterminée par son chiffre des unités. C'est une tâche élémentaire qui devient difficile quand le rythme accélère ou qu'elle s'ajoute à d'autres tâches.",
    format: "Pilotest classe cette épreuve parmi les exercices PSY0 numériques, d'attention et spatiaux. Le format détaillé et la cadence dépendent de la version affichée.",
    methode: ["Déplace ton regard directement vers le dernier chiffre; ignore le reste du nombre.", "Associe immédiatement les terminaisons 0, 2, 4, 6, 8 à pair, et 1, 3, 5, 7, 9 à impair.", "Garde la même règle mentale tout au long de la série. N'ajoute pas une étape de calcul qui ne sert pas.", "Si le test combine parité et autre tâche, vérifie d'abord les consignes et les priorités de réponse propres à cette version."],
    pieges: ["Lire le nombre entier au lieu de son unité.", "Confondre le chiffre affiché avec sa position dans le nombre.", "Laisser une réponse précédente influencer le choix suivant."],
    entrainement: ["Fais une minute de classement oral à rythme confortable, puis augmente la cadence par petits paliers.", "Alterne une série de nombres courts et une série de nombres longs : le dernier chiffre doit rester le repère.", "Arrête la série dès que la précision chute fortement; récupère puis reprends."],
    miniDefi: "Lis une suite de nombres à l'envers et ne prononce que « pair » ou « impair » en regardant le dernier chiffre.",
    mesure: "Compare les erreurs par tranche de 20 réponses et repère à partir de quelle cadence elles augmentent.", source: sourceSelection,
  },
  {
    slug: "airways", titre: "Airways", famille: "Attention · stratégie", resume: "Surveiller plusieurs zones et intervenir assez tôt, sans détourner d'avions inutilement.",
    objectif: "Des avions circulent dans des couloirs et des boutons permettent d'en dérouter. La version décrite par Pilotest impose de garder chaque groupe de couloirs sous des limites de trafic tout en réduisant les déroutements. Les compteurs de chaque groupe sont des informations de pilotage à utiliser activement.",
    format: "Règles décrites sur la page Airways de Pilotest : les avions bleus et violets suivent des directions différentes; les groupes affichent des seuils de fluidité. Les détails d'interface peuvent évoluer.",
    methode: ["Au début, repère où se trouvent les compteurs et quelles limites s'appliquent à chaque groupe.", "Fais un balayage régulier des groupes dans le même ordre. Compare l'occupation actuelle au seuil, plutôt que de suivre un seul avion.", "Traite en priorité le groupe qui se rapproche d'une limite, puis reviens au balayage global.", "Ne déroute que lorsqu'une action est nécessaire pour respecter les contraintes. Chaque intervention superflue peut coûter au score stratégique."],
    pieges: ["Fixer un seul couloir et perdre de vue un autre groupe.", "Attendre que la limite soit dépassée avant d'agir.", "Dérouter par réflexe sans vérifier le compteur ni l'effet de l'action."],
    entrainement: ["Commence par apprendre la disposition de l'écran sans chrono.", "Pendant une série, verbalise discrètement « groupe haut, groupe bas… » pour stabiliser le balayage.", "Après la correction, classe chaque intervention : nécessaire, tardive ou évitable."],
    miniDefi: "Sur un schéma d'entraînement, cache les avions et regarde seulement les compteurs. Identifie quel groupe demanderait ton attention en premier.",
    mesure: "Suis ensemble les blocages, les déroutements inutiles et les erreurs de seuil; une bonne stratégie améliore ces indicateurs sans ralentir tout le balayage.", source: "https://www.pilotest.com/fr/tests/airways",
  },
  {
    slug: "formes-et-couleurs", titre: "Formes et couleurs", famille: "Attention · règles conditionnelles", resume: "Choisir la bonne règle d'abord, puis ignorer les caractéristiques qui ne comptent plus.",
    objectif: "La page Pilotest actuelle décrit deux règles tirées au sort. Un premier critère renvoie à une règle, puis un second critère détermine la réponse. L'erreur classique est de regarder le mauvais attribut après avoir identifié la règle.",
    format: "Description et cadence consultables sur Pilotest; la version récente utilise des formes, couleurs et règles qui varient d'une partie à l'autre. Entraîne-toi au clavier quand l'interface le demande.",
    methode: ["Mémorise le sélecteur de règle : par exemple, « couleur verte → règle 1; couleur rose → règle 2 ».", "À chaque stimulus, applique mentalement deux étapes : identifier le sélecteur, puis lire uniquement l'attribut utile de la règle choisie.", "Prononce une formule brève dans ta tête : « couleur → règle; forme → touche » ou « couleur → règle; remplissage → touche ».", "Après plusieurs réponses, réinitialise ton attention sur la règle; ne laisse pas la séquence précédente dicter la prochaine réponse."],
    pieges: ["Utiliser la forme comme réponse alors qu'elle servait seulement à choisir la règle.", "Continuer à appliquer la règle précédente après un changement de critère.", "Répondre au feeling en mélangeant couleur, forme et remplissage."],
    entrainement: ["Avant le chrono, récite les deux règles en une phrase courte chacune.", "Entraîne-toi à identifier la règle sans répondre, puis ajoute la réponse à l'exercice.", "Après chaque erreur, note quelle étape a échoué : mauvais sélecteur ou mauvaise lecture de l'attribut."],
    miniDefi: "Invente deux règles à deux étapes avec des formes et des couleurs de papier, puis entraîne-toi à annoncer d'abord le numéro de règle et ensuite la réponse.",
    mesure: "Distingue les erreurs de règle des erreurs de touche. Si les premières dominent, raccourcis la phrase de rappel; si les secondes dominent, travaille la réponse au clavier.", source: "https://www.pilotest.com/fr/tests/formes",
  },
  {
    slug: "memory-2-back-couleurs", titre: "Memory 2 Back couleurs", famille: "Mémoire · attention", resume: "Comparer l'élément actuel avec celui de deux positions auparavant, sans mémoriser toute la série.",
    objectif: "Dans un exercice de type 2-back, la décision dépend d'une comparaison avec l'élément présenté deux étapes avant. Pour une version couleur-forme, vérifie dans les consignes si les deux dimensions doivent correspondre ou si une seule suffit.",
    format: "Pilotest identifie une variante PSY0 en couleurs. La description précise de la règle de comparaison affichée dans ta partie fait foi; ne transpose pas automatiquement les consignes d'une ancienne variante numérique.",
    methode: ["À chaque élément, compare-le à celui de deux positions avant, pas simplement au précédent.", "Garde une petite fenêtre glissante de deux éléments récents : compare, réponds, puis remplace l'élément le plus ancien.", "Encode de façon constante, par exemple « bleu-cercle ». Une étiquette courte peut être plus stable qu'une image mentale riche.", "Si tu perds le fil, recale-toi sur les éléments actuels et reprends au prochain affichage; ne tente pas de reconstruire toute la séquence."],
    pieges: ["Comparer avec l'élément précédent au lieu de celui deux rangs avant.", "Confondre égalité de forme avec égalité de forme et couleur.", "Garder trop d'éléments en mémoire et mélanger leur ordre."],
    entrainement: ["Commence avec des séries lentes et nomme chaque item de manière constante.", "Fais des séries courtes pour apprendre la fenêtre glissante; ajoute ensuite la durée et la cadence.", "Repère si les erreurs surviennent au changement de couleur, de forme, ou après une distraction."],
    miniDefi: "Lis une suite de symboles inventés. À chaque troisième symbole, compare-le au premier; au suivant, compare-le au deuxième, et ainsi de suite.",
    mesure: "Note les réponses manquées et les fausses alarmes séparément. Cela révèle si tu compares trop tard ou si tu réponds trop vite.", source: sourceSelection,
  },
  {
    slug: "billes", titre: "Billes", famille: "Spatial · planification", resume: "Planifier une suite minimale de déplacements tout en respectant les capacités des tubes.",
    objectif: "Des billes sont empilées dans des tubes. Seule la bille du dessus peut être déplacée et un tube ne peut pas dépasser sa capacité. Il faut transformer le départ en arrivée avec le moins de mouvements possible. Pilotest précise les capacités de ses trois tubes et le format du test sur sa page.",
    format: "Règles et exemple animable sur Pilotest. Les capacités et le nombre de questions indiqués sur le site peuvent changer avec les versions.",
    methode: ["Compare d'abord départ et arrivée tube par tube. Les billes déjà à la bonne place et dans le bon ordre n'ont pas besoin de bouger.", "Repère les billes qui doivent sortir temporairement pour libérer celles qui sont bloquées; une bille peut être déplacée seulement si elle est au sommet.", "Planifie la séquence en respectant les places libres à chaque étape, surtout dans le tube le plus étroit.", "Compte les coups avant de valider, puis vérifie que chaque mouvement est légal. Chercher la fin puis remonter peut aider, mais contrôle le plan dans le sens réel."],
    pieges: ["Déplacer une bille qui n'est pas accessible au sommet.", "Remplir un tube intermédiaire et créer un blocage.", "Oublier que l'ordre des billes dans un tube compte.", "Croire qu'une trajectoire courte est minimale sans compter les mouvements."],
    entrainement: ["Rejoue les corrections animées en prédisant le mouvement suivant avant de l'afficher.", "Dessine les états intermédiaires plutôt que de retenir toute la configuration en mémoire.", "Une fois à l'aise, essaie de réduire les détours en identifiant les déplacements provisoires indispensables."],
    miniDefi: "Avec trois colonnes de jetons dessinées sur une feuille, écris les états après chaque mouvement et barre toute séquence qui dépasse une capacité.",
    mesure: "Note la justesse, le nombre de mouvements prévu et les blocages rencontrés. Le but est de planifier plus sûrement, pas seulement d'aller vite.", source: "https://www.pilotest.com/fr/tests/billes",
  },
  {
    slug: "cubes-2d-3d", titre: "Cubes 2D/3D", famille: "Spatial · pliage mental", resume: "Passer d'un patron à un cube et vérifier les faces voisines, opposées et leur orientation.",
    objectif: "Ces exercices demandent de relier un patron plat à un solide plié, ou l'inverse. Les relations d'adjacence et l'orientation d'un symbole sont souvent plus discriminantes qu'une impression d'ensemble.",
    format: "La version d'entraînement Pilotest s'intitule « Cubes 2D/3D - psy0 Air France ». Utilise les consignes propres à l'exercice pour savoir si tu dois comparer le patron, le cube ou une orientation particulière.",
    methode: ["Choisis une face repère distinctive et imagine-la comme le dessus du cube.", "Repère quelles faces partagent un bord avec cette face, puis lesquelles ne peuvent pas lui être voisines après pliage.", "Plie mentalement une bande ou un coin à la fois; ne fais pas tourner simultanément tout le cube et le motif.", "Quand deux faces sont correctement placées, vérifie le sens du symbole : un motif peut être tourné ou inversé même si sa face est la bonne."],
    pieges: ["Confondre une rotation du solide avec un miroir du patron.", "Oublier l'ordre cyclique des faces autour d'un coin.", "Choisir selon la silhouette sans contrôler l'orientation interne des marques."],
    entrainement: ["Plie réellement quelques patrons en papier pour ancrer les relations de faces.", "Travaille d'abord à reconnaître les paires de faces impossibles, puis les orientations.", "Après une erreur, reconstruis le pliage qui aurait mené à la réponse choisie."],
    miniDefi: "Dessine une croix de six carrés, marque une face d'un point dans un coin, puis plie-la et vérifie où le point se retrouve après rotation.",
    mesure: "Sépare les erreurs de voisinage des erreurs d'orientation du motif. Cette distinction indique quel exercice de pliage travailler.", source: sourceSelection,
  },
  {
    slug: "formes-glissees-ii", titre: "Formes glissées – II", famille: "Spatial · transformations", resume: "Découper une planche complexe en zones et suivre une transformation vérifiée sur l'exemple.",
    objectif: "La version II est une épreuve spatiale du catalogue Pilotest. La règle exacte peut être propre à la planche affichée : il faut la déduire des exemples et consignes de cette version plutôt que supposer une logique universelle de superposition.",
    format: "Les transformations suggérées ici sont des pistes à vérifier, pas une description officielle du mécanisme. Observe attentivement chaque exemple du test avant de généraliser.",
    methode: ["Repère ce qui change d'une figure à l'autre : position, orientation, ajout/retrait, remplissage ou recouvrement.", "Découpe les figures en zones fixes et compare les mêmes zones entre étapes.", "Teste ta règle sur toutes les transitions visibles. Une bonne hypothèse explique chacune d'elles sans exception.", "Applique ensuite la règle à la figure demandée et vérifie un détail distinctif avant de répondre."],
    pieges: ["Supposer un ET, un OU ou un XOR sans le vérifier sur l'exemple.", "Comparer la figure globalement et manquer un petit déplacement.", "Poursuivre une hypothèse élégante qui échoue sur une étape."],
    entrainement: ["Fais une première partie à vitesse réduite et dessine les transformations observées.", "Écris en quelques mots la règle choisie, puis cherche un exemple qui pourrait la réfuter.", "N'accélère que lorsque tu sais expliquer la transformation sans hésitation."],
    miniDefi: "Sur trois icônes géométriques simples, applique une rotation puis un déplacement. Demande-toi quel détail prouve chaque changement.",
    mesure: "Classe tes erreurs entre règle mal déduite, comparaison visuelle et précipitation; ne juge pas la séance au seul score.", source: sourceSelection,
  },
  {
    slug: "objets-3d", titre: "Objets 3D", famille: "Spatial · rotation mentale", resume: "Suivre un repère à travers des rotations sans confondre tourner l'objet et le refléter.",
    objectif: "Les tâches de rotation mentale évaluent la capacité à reconnaître un même objet après transformation. Un repère stable (coin marqué, encoche ou face particulière) réduit la charge mentale.",
    format: "Cette fiche décrit une stratégie spatiale générale. La mécanique et les commandes exactes sont celles de la version d'entraînement ouverte dans Pilotest.",
    methode: ["Identifie un détail asymétrique qui permet de distinguer les faces et les côtés.", "Décompose une rotation en étapes simples autour d'un axe à la fois. Après chaque étape, replace mentalement le repère.", "Élimine les options qui inversent la chiralité ou déplacent le repère de façon impossible.", "Ne reconstruis l'objet entier que si deux réponses restent possibles; souvent un seul détail suffit."],
    pieges: ["Effectuer une rotation diagonale globale sans suivre les étapes.", "Accepter un miroir parce que la forme générale paraît correcte.", "Perdre le repère de départ au milieu d'une suite de rotations."],
    entrainement: ["Tourne un objet asymétrique réel et annonce la position du repère après chaque quart de tour.", "Fais d'abord des rotations simples; combine deux axes seulement quand chacune est fiable.", "Pour chaque réponse fausse, identifie à quel moment le repère a été perdu."],
    miniDefi: "Place une gommette sur un coin d'une boîte. Tourne-la de 90 degrés, puis retrouve le coin marqué sans regarder la gommette directement.",
    mesure: "Mesure les erreurs de rotation et les confusions miroir séparément; le score par série dira si l'accélération reste maîtrisée.", source: sourceSelection,
  },
  {
    slug: "boites-a-mots", titre: "Boîtes à mots", famille: "Verbal · repérage", resume: "Lire la consigne précisément et adopter un balayage systématique adapté au format observé.",
    objectif: "Le catalogue Pilotest associe Boîtes à mots aux exercices verbaux PSY0. Comme les consignes exactes peuvent varier, commence par identifier la tâche demandée : repérer, former, classer ou compléter des mots.",
    format: "La fiche PDF de départ propose des pistes de recherche de mots, mais présente aussi des hypothèses sur la mécanique. Considère les stratégies de grille comme conditionnelles : seules les consignes affichées déterminent la tâche.",
    methode: ["Reformule la consigne en une action simple avant de commencer : « repérer un mot », « former un mot » ou autre.", "Si des mots sont cachés dans une grille, balaie ligne par ligne et garde un ordre fixe pour limiter les oublis.", "Si tu dois former un mot avec des lettres, commence par repérer voyelles, lettres rares et longueurs possibles.", "Vérifie l'orthographe et le sens demandé avant de valider; les mots proches ne sont pas forcément interchangeables."],
    pieges: ["Appliquer une technique de recherche en grille à un exercice de construction de mots.", "Relire au hasard la même zone plusieurs fois.", "Répondre avec un mot plausible qui ne respecte pas précisément la consigne."],
    entrainement: ["Fais une série courte sans chrono en décrivant ta méthode de balayage.", "Chronomètre des grilles de lettres ordinaires et compare balayage systématique et recherche libre.", "Conserve une liste des confusions fréquentes : anagramme, suffixe, lettre manquante, mot accepté."],
    miniDefi: "Choisis une grille de lettres quelconque et cherche un mot selon un parcours fixe, sans revenir sur une ligne déjà vérifiée.",
    mesure: "Note les mots manqués, les réponses fausses et le temps de recherche; un parcours plus ordonné devrait réduire les oublis avant de gagner en vitesse.", source: sourceSelection,
  },
  {
    slug: "psychomoteur-psy0", titre: "Psychomoteur PSY0", famille: "Coordination · précision", resume: "Comprendre les commandes, installer une posture stable et corriger sans gestes brusques.",
    objectif: "La présélection PSY0 comprend, selon les informations de préparation, un exercice psychomoteur. MyCadet ne suppose pas la mécanique exacte : découvre d'abord ce que la version proposée demande, puis entraîne la coordination visuelle et motrice pertinente.",
    format: "Air France annonce officiellement des tests psychotechniques et psychomoteurs pour la PSY1; sa page PSY0 publique mentionne logique, raisonnement, culture aéronautique et anglais. Le détail du psychomoteur PSY0 n'est pas précisé par Air France. Suis en priorité les consignes officielles de la session.",
    methode: ["Pendant une première tentative, apprends les commandes et les objectifs sans chercher un score cible.", "Adopte une position confortable : écran bien placé, épaules relâchées, main posée et commandes accessibles.", "Fais des corrections petites et progressives; regarde la trajectoire ou l'indicateur, puis ajuste.", "Si plusieurs flux sont présents, identifie ce qui est prioritaire selon les consignes et reviens régulièrement vérifier les autres."],
    pieges: ["Surcorriger après un écart et déclencher des oscillations.", "Se crisper sur la souris ou le clavier.", "Tenter d'apprendre une configuration de commandes supposée sans vérifier celle de l'exercice."],
    entrainement: ["Commence par des périodes courtes et fréquentes.", "Ajoute une difficulté à la fois : durée, précision ou tâche secondaire.", "Compare les conditions matérielles de tes séances pour distinguer progrès réel et changement de dispositif."],
    miniDefi: "Suis lentement une cible mobile dans un exercice de coordination ordinaire. Essaie de garder un mouvement fluide, sans à-coups, plutôt que de rattraper brutalement chaque écart.",
    mesure: "Observe la stabilité et les écarts, puis la fatigue sur la durée. Ne compare pas les performances obtenues sur des commandes ou réglages différents.", source: "https://corporate.airfrance.com/fr/pilote-de-ligne",
  },
];

export const exercicePsy0 = (slug: string) => EXERCICES_PSY0.find((exercice) => exercice.slug === slug);
