// Persistance : localStorage + fichier JSON réel (File System Access, Chrome/Vivaldi/Edge)
import { state } from './state.js';
import { $ } from './utils.js';

const JSON_TYPES = [{ accept: { 'application/json': ['.json'] } }];
const idb = (m, k, v) => new Promise((r) => {
  const q = indexedDB.open('cand', 1);
  q.onupgradeneeded = () => q.result.createObjectStore('k');
  q.onerror = () => r();
  q.onsuccess = () => {
    const s = q.result.transaction('k', 'readwrite').objectStore('k');
    const x = m === 'get' ? s.get(k) : s.put(v, k);
    x.onsuccess = () => r(x.result); x.onerror = () => r();
  };
});
export const setState = (t) => { $('#fileState').textContent = t; };

export async function save() {
  localStorage.setItem('cand', JSON.stringify(state.data));
  if (!state.handle) return setState('Données dans ce navigateur');
  try {
    const w = await state.handle.createWritable();
    await w.write(JSON.stringify(state.data, null, 2)); await w.close();
    setState('Enregistré : ' + state.handle.name);
  } catch { setState('Fichier inaccessible, clique sur « Lier un fichier »'); }
}

async function linkFile(h) {
  const t = (await (await h.getFile()).text()).trim();
  if (t) {
    let d; try { d = JSON.parse(t); } catch { d = null; }
    if (!Array.isArray(d)) return alert('Ce fichier doit contenir une liste JSON (par exemple []).');
    state.data = d;
  }
  state.handle = h; await idb('put', 'h', h); await save();
}

// Renvoie true si un fichier a été lié
export async function chooseFile() {
  if (!window.showOpenFilePicker) { alert("Ce navigateur ne permet pas le fichier lié. Utilise l'export/import JSON."); return false; }
  try {
    const old = await idb('get', 'h');
    if (old && await old.requestPermission({ mode: 'readwrite' }) === 'granted'
      && confirm('Reprendre le fichier « ' + old.name + ' » ?\nOK = oui, Annuler = en choisir un autre')) { await linkFile(old); return true; }
    if (confirm('OK = ouvrir un fichier candidatures.json existant\nAnnuler = en créer un nouveau')) {
      const [h] = await showOpenFilePicker({ types: JSON_TYPES }); await linkFile(h);
    } else {
      await linkFile(await showSaveFilePicker({ suggestedName: 'candidatures.json', types: JSON_TYPES }));
    }
    return true;
  } catch { return false; }
}

export async function restore() {
  try { state.data = JSON.parse(localStorage.getItem('cand') || '[]'); } catch { state.data = []; }
  const old = await idb('get', 'h');
  if (old && await old.queryPermission({ mode: 'readwrite' }) === 'granted') { try { await linkFile(old); return; } catch {} }
  setState(old ? 'Fichier lié : clique sur « Lier un fichier » pour le reconnecter' : 'Données dans ce navigateur');
}
