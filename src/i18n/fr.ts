// Textes de l'interface, en français. Les traductions (anglais, espagnol) reprendront la même forme.
export const fr = {
  appli: {
    nom: "AF Pro",
    accroche: "Préparation indépendante aux sélections Cadets Air France",
    nonOfficielle: "AF Pro est indépendante et n'est pas affiliée à Air France.",
  },
  nav: {
    carnet: "Carnet",
    cours: "Cours",
    anglais: "Anglais",
    resultats: "Résultats",
    profil: "Profil",
    programme: "Programme",
    psy0: "PSY0",
    psy1: "PSY1",
    psy2: "PSY2",
    culture: "Culture aéro",
    admin: "Administration",
    navigationPrincipale: "Navigation principale",
  },
  comptes: {
    nonConfigure:
      "Les comptes ne sont pas encore branchés : l'adresse et la clé Supabase manquent dans la configuration.",
    email: "Adresse e-mail",
    motDePasse: "Mot de passe",
    motDePasseAide: "8 caractères au moins.",
    nouveauMotDePasse: "Nouveau mot de passe",
    connexionTitre: "Connexion",
    connexionBouton: "Se connecter",
    inscriptionTitre: "Créer un compte",
    inscriptionBouton: "Créer mon compte",
    oubliTitre: "Mot de passe oublié",
    oubliBouton: "Recevoir le lien",
    oubliEnvoye:
      "Si un compte existe pour cette adresse, un e-mail vient de partir. Ouvre le lien dans ce même navigateur.",
    nouveauTitre: "Choisir un nouveau mot de passe",
    nouveauBouton: "Enregistrer",
    inscriptionEnvoyee:
      "Compte créé. Un e-mail de confirmation vient de partir : ouvre le lien dans ce même navigateur pour activer ton compte.",
    pasDeCompte: "Pas encore de compte ?",
    dejaUnCompte: "Déjà un compte ?",
    oubli: "Mot de passe oublié ?",
    google: "Continuer avec Google",
    ou: "ou",
    deconnexion: "Se déconnecter",
    erreurIdentifiants: "Adresse ou mot de passe incorrect, ou adresse pas encore confirmée.",
    erreurEmail: "Adresse e-mail invalide.",
    erreurMotDePasse: "Le mot de passe doit faire 8 caractères au moins.",
    erreurGenerique: "Une erreur est survenue. Réessaie dans un instant.",
    erreurLien:
      "Ce lien n'a pas pu être utilisé dans ce navigateur, ou il a expiré. Si tu confirmais ton adresse, elle l'est peut-être déjà : essaie de te connecter. Sinon, demande un nouveau lien.",
    adresseConfirmee: "Ton adresse est confirmée. Connecte-toi pour commencer.",
    erreurNavigateur:
      "Ce lien a été ouvert dans un autre navigateur que celui de ta demande. Refais la demande ici, puis ouvre le nouvel e-mail dans ce même navigateur.",
    consentement: "En créant un compte, tu acceptes les conditions d'utilisation et la politique de confidentialité.",
  },
  aVenir: {
    etiquette: "À venir",
    phase: (n: number) => `Construit en phase ${n}`,
  },
  profil: {
    titre: "Profil et paramètres",
    prenom: "Prénom",
    situation: "Où en es-tu ?",
    situations: {
      decouverte: "Je découvre les Cadets Air France",
      preparation: "Je prépare activement les sélections",
      en_selection: "J'ai commencé ou passé certaines étapes",
    },
    theme: "Apparence",
    themes: { systeme: "Comme l'appareil", clair: "Claire", sombre: "Sombre" },
    enregistrer: "Enregistrer",
    enregistre: "Enregistré.",
    donnees: "Tes données",
    exporter: "Télécharger toutes mes données (JSON)",
    suppressionTitre: "Supprimer mon compte",
    suppressionTexte:
      "Ton compte, tes imports, tes tentatives et tes échéances seront effacés définitivement. Cette action ne peut pas être annulée.",
    suppressionConfirmation: "Écris SUPPRIMER pour confirmer",
    suppressionBouton: "Supprimer définitivement",
    suppressionRefusee: "Écris exactement SUPPRIMER pour confirmer.",
  },
} as const;

export type Textes = typeof fr;
