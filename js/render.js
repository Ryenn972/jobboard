import { state } from './state.js';
import { TYPES, SOURCES, STATUTS } from './config.js';
import { $, esc, today, fmt, opts } from './utils.js';

const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
const dueRelance = (c) => c.statut === 'attente' && c.dateRelance && c.dateRelance <= today();

function keepSelect(id, list, field, all) {
  const s = $(id), v = s.value;
  s.innerHTML = opts([...new Set([...list, ...state.data.map((d) => d[field])])].filter(Boolean), all); s.value = v;
}
function renderStats() {
  const n = (k) => state.data.filter((d) => d.statut === k).length, rep = n('accepte') + n('refuse');
  $('#stats').innerHTML = [['', state.data.length, 'Candidatures'], ['attente', n('attente'), 'En attente'], ['accepte', n('accepte'), 'Acceptées'], ['refuse', n('refuse'), 'Refusées'],
    ['', state.data.length ? Math.round(rep / state.data.length * 100) + ' %' : '–', 'Taux de réponse']]
    .map(([c, v, l]) => `<div class="stat ${c}"><b>${v}</b>${l}</div>`).join('');
}
function renderRelances() {
  const rel = state.data.filter(dueRelance).sort((a, b) => a.dateRelance.localeCompare(b.dateRelance));
  $('#relances').hidden = !rel.length;
  $('#relances').innerHTML = rel.length ? `<h3>À relancer (${rel.length})</h3><ul>${rel.map((c) => `<li><b>${esc(c.nom)}</b> ${c.entreprise ? '· ' + esc(c.entreprise) : ''} <span class="muted">prévu le ${fmt(c.dateRelance)}</span></li>`).join('')}</ul>` : '';
}
function filtered() {
  const q = $('#q').value.toLowerCase(), sb = $('#sortBy').value;
  const l = state.data.filter((c) => (!$('#fStatut').value || c.statut === $('#fStatut').value) && (!$('#fType').value || c.type === $('#fType').value)
    && (!$('#fSource').value || c.source === $('#fSource').value)
    && (!q || [c.nom, c.entreprise, c.adresse, c.notes, c.tags, c.contactNom].join(' ').toLowerCase().includes(q)));
  return l.sort((a, b) => {
    const x = a[sb] ?? '', y = b[sb] ?? '';
    const r = typeof x === 'number' || typeof y === 'number' ? (x || 0) - (y || 0) : String(x).localeCompare(String(y), 'fr');
    return state.desc ? -r : r;
  });
}
function card(c) {
  const hasDetails = c.lien || c.contact || c.contactNom || c.remuneration || c.teletravail || c.notes || c.historique?.length;
  return `<article class="card ${c.statut}">
    <header><div><h3>${esc(c.nom)}</h3><div class="meta">${esc(c.entreprise)}${c.adresse ? ' · ' + esc(c.adresse) : ''}</div></div>
    <div class="actions"><button class="ghost" data-e="${c.id}">Modifier</button><button class="ghost danger" data-d="${c.id}">Supprimer</button></div></header>
    <div class="badges"><span class="badge st">${STATUTS[c.statut]}${c.motif ? ' – ' + esc(c.motif) : ''}</span><span class="badge">${esc(c.type)}</span><span class="badge">${esc(c.source)}</span>
    <span class="badge" title="Intérêt">${stars(c.interet)}</span>${dueRelance(c) ? '<span class="badge warn">À relancer</span>' : ''}${(c.tags || '').split(',').filter((t) => t.trim()).map((t) => `<span class="badge">#${esc(t.trim())}</span>`).join('')}</div>
    <div class="meta">Candidature le ${fmt(c.dateCandid)}${c.datePost ? ' · annonce du ' + fmt(c.datePost) : ''}${c.dateRelance && c.statut === 'attente' ? ' · relance le ' + fmt(c.dateRelance) : ''} · Docs : ${c.docs.length ? esc(c.docs.join(', ')) : 'aucun'}</div>
    ${hasDetails ? `<details><summary>Détails</summary>
      ${c.lien ? `<p><a href="${esc(c.lien)}" target="_blank" rel="noopener">Voir l'offre</a></p>` : ''}
      ${c.contactNom || c.contact ? `<p>Contact : ${esc([c.contactNom, c.contact].filter(Boolean).join(' – '))}</p>` : ''}
      ${c.remuneration ? `<p>Rémunération : ${esc(c.remuneration)}</p>` : ''}${c.teletravail ? `<p>Télétravail : ${esc(c.teletravail)}</p>` : ''}
      ${c.notes ? `<p>${esc(c.notes)}</p>` : ''}
      <p class="muted">${(c.historique || []).map((h) => `${fmt(h.date)} : ${h.de ? STATUTS[h.de] + ' → ' : ''}${STATUTS[h.vers]}`).join('\n')}</p></details>` : ''}
  </article>`;
}
export function render() {
  if (!$('#fStatut').options.length) $('#fStatut').innerHTML = '<option value="">Tous les statuts</option>' + Object.entries(STATUTS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  keepSelect('#fType', TYPES, 'type', 'Tous les types'); keepSelect('#fSource', SOURCES, 'source', 'Toutes les sources');
  renderStats(); renderRelances();
  const l = filtered();
  $('#sortDir').textContent = state.desc ? 'Décroissant' : 'Croissant';
  $('#list').innerHTML = l.length ? l.map(card).join('')
    : `<div class="empty">${state.data.length ? 'Aucun résultat avec ces filtres.' : "Aucune candidature pour l'instant. Clique sur « Nouvelle candidature » pour commencer."}</div>`;
}
