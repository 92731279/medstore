// Informations de l'entreprise affichées sur tout le site et dans les pages légales.
// ⚠ Boutique de DÉMONSTRATION : toutes les valeurs ci-dessous sont fictives.
// Avant une mise en ligne réelle, remplacez-les (et faites relire les pages légales par un professionnel).
export const site = {
  name: "MedStore",
  tagline: "Équipement médical et fournitures de santé en Tunisie",
  demo: process.env.NEXT_PUBLIC_DEMO !== "false",
  legalName: "MedStore Démo (société fictive)",
  taxId: "Matricule fiscal : 0000000/A/M/000 (fictif)",
  city: "12 rue de la Liberté",
  address: "12 rue de la Liberté, 1002 Tunis",
  pickupLabel: "Agence MedStore (démo) — 12 rue de la Liberté, 1002 Tunis. Du lundi au samedi, 8h30–18h.",
  phone: "+216 71 000 000",
  email: "contact@medstore.example",
  // Numéro WhatsApp au format international sans « + » (fictif pour la démo).
  whatsapp: "21692731279",
  hours: "Du lundi au samedi, 8h30–18h",
  host: "Hébergement : à compléter (nom et adresse de l'hébergeur)",
};
