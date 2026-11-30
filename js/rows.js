// Transforme les candidatures en lignes à plat (CSV / Excel). Module pur, sans DOM.
import { STATUTS } from './config.js';
export const DATE_COLS = ['Date candidature', 'Date annonce', 'Date réponse', 'Relance prévue'];

export function toRows(data, excel = false) {
  const d = (v) => (excel && v ? new Date(v) : v || '');
  return data.map((c) => ({
    'Intitulé': c.nom, 'Type': c.type, 'Source': c.source, 'Entreprise': c.entreprise, 'Adresse': c.adresse,
    'Statut': STATUTS[c.statut], 'Précision': c.motif,
    'Date candidature': d(c.dateCandid), 'Date annonce': d(c.datePost), 'Date réponse': d(c.dateReponse), 'Relance prévue': d(c.dateRelance),
    'Intérêt (1-5)': c.interet, 'Documents': c.docs.join(', ') || 'Aucun',
    'Lien': c.lien, 'Contact': c.contactNom, 'Mail / tél': c.contact, 'Rémunération': c.remuneration, 'Télétravail': c.teletravail,
    'Tags': c.tags, 'Notes': c.notes,
    'Historique': (c.historique || []).map((h) => `${h.date} : ${STATUTS[h.vers]}`).join(' | '),
  }));
}
