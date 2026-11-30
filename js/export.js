import { state } from './state.js';
import { STATUTS } from './config.js';
import { download } from './utils.js';
import { toRows } from './rows.js';
import { buildWorkbook } from './xlsx.js';
import { save } from './storage.js';
import { render } from './render.js';

export async function exportXlsx() {
  if (!state.data.length) return alert('Rien à exporter.');
  if (!window.ExcelJS) return alert('Bibliothèque Excel non chargée (connexion requise). Utilise le CSV.');
  const buf = await buildWorkbook(window.ExcelJS, state.data).xlsx.writeBuffer();
  download('candidatures.xlsx', new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
}
export function exportCsv() {
  const r = toRows(state.data); if (!r.length) return;
  const h = Object.keys(r[0]);
  const csv = [h, ...r.map((o) => h.map((k) => o[k]))].map((l) => l.map((x) => `"${String(x ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n');
  download('candidatures.csv', '\ufeff' + csv, 'text/csv');
}
export const exportJson = () => download('candidatures.json', JSON.stringify(state.data, null, 2), 'application/json');

export function exportIcs() {
  const l = state.data.filter((c) => c.statut === 'attente' && c.dateRelance);
  if (!l.length) return alert('Aucune relance prévue.');
  const clean = (s) => String(s).replace(/[,;]/g, ' ');
  const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  const ev = l.map((c) => ['BEGIN:VEVENT', `UID:${c.id}@candidatures`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${c.dateRelance.replace(/-/g, '')}`,
    `SUMMARY:Relancer : ${clean(c.nom)}${c.entreprise ? ' (' + clean(c.entreprise) + ')' : ''}`,
    'BEGIN:VALARM', 'TRIGGER:PT9H', 'ACTION:DISPLAY', 'DESCRIPTION:Relance', 'END:VALARM', 'END:VEVENT'].join('\r\n')).join('\r\n');
  download('relances.ics', `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Candidatures//FR\r\n${ev}\r\nEND:VCALENDAR`, 'text/calendar');
}

export async function importJson(file) {
  try {
    const d = JSON.parse(await file.text()); if (!Array.isArray(d)) throw 0;
    if (confirm(`Remplacer les données actuelles par ces ${d.length} candidatures ?`)) { state.data = d; await save(); render(); }
  } catch { alert('Fichier JSON invalide.'); }
}
