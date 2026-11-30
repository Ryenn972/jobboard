import { state } from './state.js';
import { TYPES, SOURCES, DOCS, STATUTS, MOTIFS, RELANCE_JOURS } from './config.js';
import { $, esc, today, addDays, fmt, opts } from './utils.js';
import { save } from './storage.js';
import { render } from './render.js';

const f = $('#form');
const FIELDS = ['nom', 'type', 'source', 'dateCandid', 'datePost', 'interet', 'statut', 'dateRelance', 'entreprise', 'adresse', 'lien', 'contactNom', 'contact', 'remuneration', 'teletravail', 'dateReponse', 'tags', 'notes'];
const docBoxes = () => document.querySelectorAll('[name=docs]');
const setMotifs = (v = '') => { f.motif.innerHTML = MOTIFS[f.statut.value].map((m) => `<option value="${esc(m)}">${m || '—'}</option>`).join(''); f.motif.value = v; };

export function openForm(c) {
  state.editId = c?.id || null; f.reset(); $('#err').hidden = true;
  $('#dlgTitle').textContent = c ? 'Modifier la candidature' : 'Nouvelle candidature';
  if (c) {
    FIELDS.forEach((k) => { f[k].value = c[k] ?? ''; });
    docBoxes().forEach((x) => { x.checked = c.docs.includes(x.value); }); $('#noDoc').checked = !c.docs.length;
  } else { f.dateCandid.value = today(); f.dateRelance.value = addDays(today(), RELANCE_JOURS); f.statut.value = 'attente'; }
  setMotifs(c?.motif);
  $('#hist').textContent = c?.historique?.length ? 'Historique : ' + c.historique.map((h) => `${fmt(h.date)} ${STATUTS[h.vers]}`).join(' · ') : '';
  $('#dlg').showModal();
}

function submit(e) {
  const docs = [...document.querySelectorAll('[name=docs]:checked')].map((x) => x.value);
  if (!docs.length && !$('#noDoc').checked) { e.preventDefault(); $('#err').textContent = 'Choisis les documents envoyés, ou coche « Aucun document ».'; $('#err').hidden = false; return; }
  const v = Object.fromEntries(new FormData(f)); delete v.docs; v.interet = +v.interet; v.docs = docs;
  const old = state.data.find((c) => c.id === state.editId);
  if (old) {
    if (old.statut !== v.statut) {
      v.historique = [...(old.historique || []), { date: today(), de: old.statut, vers: v.statut }];
      if (v.statut !== 'attente' && !v.dateReponse) v.dateReponse = today();
    } else v.historique = old.historique || [];
    Object.assign(old, v);
  } else { v.id = Date.now().toString(36); v.historique = [{ date: today(), de: null, vers: v.statut }]; state.data.push(v); }
  save(); render();
}

export function initForm() {
  f.type.innerHTML = opts(TYPES); f.source.innerHTML = opts(SOURCES);
  f.statut.innerHTML = Object.entries(STATUTS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  $('#docs').innerHTML = DOCS.map((d) => `<label class="check"><input type="checkbox" name="docs" value="${esc(d)}"> ${esc(d)}</label>`).join('');
  f.statut.onchange = () => setMotifs();
  f.dateCandid.onchange = () => { if (!f.dateRelance.value && f.dateCandid.value) f.dateRelance.value = addDays(f.dateCandid.value, RELANCE_JOURS); };
  $('#noDoc').onchange = (e) => { if (e.target.checked) docBoxes().forEach((c) => { c.checked = false; }); };
  docBoxes().forEach((c) => { c.onchange = () => { if (c.checked) $('#noDoc').checked = false; }; });
  $('#cancel').onclick = () => $('#dlg').close();
  f.onsubmit = submit;
}
