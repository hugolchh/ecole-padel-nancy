// Réglages du site : c'est le seul fichier à modifier pour brancher les outils.
// Tant qu'une valeur est vide (""), l'outil correspondant n'est pas utilisé.
window.SITE_CONFIG = {
  // Adresse qui reçoit les pré-inscriptions : la fonction du site (dossier api/).
  // Vide = le formulaire ne s'envoie nulle part et le dit clairement au visiteur.
  formEndpoint: "/api/preinscription",

  // Mesure d'audience. Chargée UNIQUEMENT si le visiteur accepte le bandeau cookies.
  googleAnalyticsId: "",   // ex. "G-XXXXXXXXXX"
  clarityId: "",           // ex. "abcdefghij"
  vercelAnalytics: false,  // true une fois "Web Analytics" activé dans le tableau de bord Vercel

  // Adresse affichée sur la page de confidentialité (droit d'accès, de suppression).
  contactEmail: ""
};
