// Point d'entrée : branche les boutons et lance l'appli
import { state } from './state.js';
import { $ } from './utils.js';
import { save, chooseFile, restore } from './storage.js';
import { render } from './render.js';
import { initForm, openForm } from './form.js';
import { exportXlsx, exportCsv, exportJson, exportIcs, importJson } from './export.js';

const th = localStorage.getItem('theme'); if (th) document.documentElement.dataset.theme = th;
$('#themeBtn').onclick = () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t; localStorage.setItem('theme', t);
};

['#q', '#fStatut', '#fType', '#fSource', '#sortBy'].forEach((s) => $(s).addEventListener('input', render));
$('#sortDir').onclick = () => { state.desc = !state.desc; render(); };
$('#addBtn').onclick = () => openForm();
$('#list').onclick = (e) => {
  const { e: edit, d: del } = e.target.dataset;
  if (edit) openForm(state.data.find((c) => c.id === edit));
  if (del && confirm('Supprimer cette candidature ?')) { state.data = state.data.filter((c) => c.id !== del); save(); render(); }
};
$('#fileBtn').onclick = async () => { if (await chooseFile()) render(); };
$('#xXlsx').onclick = exportXlsx; $('#xCsv').onclick = exportCsv; $('#xJson').onclick = exportJson; $('#xIcs').onclick = exportIcs;
$('#imp').onchange = async (e) => { if (e.target.files[0]) await importJson(e.target.files[0]); e.target.value = ''; };

initForm();
await restore();
render();
