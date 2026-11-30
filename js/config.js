// Tout ce qui se personnalise est ici.
export const TYPES = ['Alternance', 'Stage', 'CDI', 'CDD', 'Autre'];
export const SOURCES = ['LinkedIn', 'Indeed', 'Welcome to the Jungle', 'Hellowork', "Site de l'entreprise", 'Candidature spontanée', 'Réseau', 'Autre'];
export const DOCS = ['CV', 'Lettre de motivation', 'Portfolio', 'GitHub', 'Relevé de notes', 'Autre'];
export const STATUTS = { attente: 'En attente', accepte: 'Accepté', refuse: 'Refusé' };
export const MOTIFS = {
  attente: ['', 'Documents manquants', 'Relance à faire', 'Entretien prévu', 'Contacter sur LinkedIn', 'Test ou exercice à rendre'],
  accepte: ['', 'Contrat à signer', 'Signé'],
  refuse: ['', 'Sans réponse', 'Profil non retenu', 'Poste pourvu', 'Mauvaise annonce (ex. école qui recrute)', 'Autre'],
};
export const RELANCE_JOURS = 7; // délai de relance par défaut

// Couleurs de l'export Excel (ARGB)
export const XLSX_COULEURS = { attente: 'FFFFE699', accepte: 'FFC6E0B4', refuse: 'FFF4B0B0' };
