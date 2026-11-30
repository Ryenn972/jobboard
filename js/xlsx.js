// Classeur Excel stylé (ExcelJS est passé en paramètre : testable sans navigateur)
import { STATUTS, XLSX_COULEURS } from './config.js';
import { toRows, DATE_COLS } from './rows.js';

const fill = (argb) => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } });
const LONGS = ['Notes', 'Historique', 'Adresse'];

export function buildWorkbook(ExcelJS, data) {
  const wb = new ExcelJS.Workbook(); wb.creator = 'Mes candidatures';
  const ws = wb.addWorksheet('Candidatures', { views: [{ state: 'frozen', ySplit: 1 }] });
  const rows = toRows(data, true), cols = Object.keys(rows[0]);

  ws.addTable({
    name: 'TableCandidatures', ref: 'A1', headerRow: true,
    style: { theme: 'TableStyleMedium2', showRowStripes: true },
    columns: cols.map((name) => ({ name, filterButton: true })),
    rows: rows.map((r) => cols.map((k) => r[k] ?? '')),
  });

  cols.forEach((c, i) => {
    const col = ws.getColumn(i + 1);
    const max = Math.max(c.length, ...rows.map((r) => String(r[c] instanceof Date ? '00/00/0000' : r[c] ?? '').length));
    col.width = Math.min(Math.max(max + 3, 12), LONGS.includes(c) ? 50 : 38);
    if (DATE_COLS.includes(c)) col.numFmt = 'dd/mm/yyyy';
    col.alignment = { vertical: 'top', wrapText: LONGS.includes(c) };
  });

  const head = ws.getRow(1); head.height = 24;
  head.eachCell((c) => { c.fill = fill('FF1F2937'); c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.alignment = { vertical: 'middle', wrapText: true }; });

  const iS = cols.indexOf('Statut') + 1, iL = cols.indexOf('Lien') + 1;
  data.forEach((c, i) => {
    const s = ws.getRow(i + 2).getCell(iS);
    s.fill = fill(XLSX_COULEURS[c.statut]); s.font = { bold: true, color: { argb: 'FF1F2937' } };
    if (c.lien) { const l = ws.getRow(i + 2).getCell(iL); l.value = { text: "Voir l'offre", hyperlink: c.lien }; l.font = { color: { argb: 'FF0563C1' }, underline: true }; }
  });

  const rs = wb.addWorksheet('Résumé');
  rs.columns = [{ width: 22 }, { width: 12 }];
  rs.addRow(['Statut', 'Nombre']).eachCell((c) => { c.fill = fill('FF1F2937'); c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; });
  Object.entries(STATUTS).forEach(([k, label]) => {
    const r = rs.addRow([label, data.filter((c) => c.statut === k).length]);
    r.getCell(1).fill = fill(XLSX_COULEURS[k]); r.getCell(1).font = { bold: true };
  });
  rs.addRow(['Total', data.length]).font = { bold: true };
  return wb;
}
