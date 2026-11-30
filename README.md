# Mes candidatures

Petit site personnel pour suivre ses candidatures (alternance, stage, emploi…) à la place d'un tableur.
HTML, CSS et JavaScript pur : pas de build, pas de serveur, pas de compte.

## Fonctionnalités

- Ajout, modification et suppression de candidatures
- Statuts **En attente / Accepté / Refusé**, avec précision (documents manquants, mauvaise annonce, etc.)
- Historique des changements de statut, enregistré automatiquement
- Filtres (statut, type, source), recherche texte et tri croissant/décroissant
- Tableau de bord (totaux, taux de réponse) et bloc « À relancer »
- Exports : **Excel stylé** (.xlsx), CSV, sauvegarde JSON, relances `.ics` (agenda)
- Thème sombre / clair

## Lancer le projet

Ouvre un terminal dans le dossier du projet :

```bash
python -m http.server 8000
```

puis va sur <http://localhost:8000>. Laisse le terminal ouvert, `Ctrl+C` pour arrêter.

> Un serveur est nécessaire car le code utilise des modules JavaScript, qui ne fonctionnent pas en double-cliquant sur `index.html`.
> Évite l'extension *Live Server* : elle recharge la page quand le fichier de données change.

## Où sont stockées les données ?

| Navigateur | Stockage |
|---|---|
| Chrome, Edge, Vivaldi, Brave | Fichier JSON réel : clique sur **Lier un fichier**, choisis (ou crée) `candidatures.json`. Chaque modification y est écrite automatiquement. |
| Firefox, Safari | Stockage du navigateur (localStorage). Utilise **Sauvegarde JSON** / **Importer JSON** pour sauvegarder ou transférer. |

Les données de chaque navigateur sont indépendantes. Le fichier doit contenir une liste JSON (`[]` si vide).
Après un rechargement, il faut parfois recliquer sur **Lier un fichier** pour autoriser à nouveau l'accès.

## Données personnelles et GitHub

Les fichiers `candidatures*.json` sont exclus par le `.gitignore` : tes données ne partent pas sur GitHub.
Garde ton fichier de données **en dehors** du dépôt (par exemple dans `Documents/`) pour être tranquille.

## Structure

```
index.html          Page et formulaire
css/style.css       Styles (thèmes sombre et clair)
img/                Icône
js/
  main.js           Point d'entrée : branche les boutons
  config.js         Listes personnalisables (types, sources, statuts, couleurs Excel…)
  state.js          État partagé
  storage.js        localStorage + fichier JSON lié
  render.js         Affichage : liste, stats, relances, filtres, tri
  form.js           Formulaire et enregistrement
  export.js         Boutons d'export / import
  rows.js           Conversion des candidatures en lignes (CSV / Excel)
  xlsx.js           Construction du classeur Excel stylé
  utils.js          Fonctions utilitaires
```

## Personnaliser

Tout se règle dans `js/config.js` : types de contrat, sources, documents, motifs par statut,
délai de relance par défaut (15 jours) et couleurs des statuts dans l'Excel.
Les couleurs du site sont les variables CSS en haut de `css/style.css`.

## Export Excel

L'export utilise [ExcelJS](https://github.com/exceljs/exceljs), chargé depuis un CDN : une connexion Internet est requise
pour ce bouton (le CSV fonctionne hors ligne). Le classeur contient un tableau filtrable, des dates au format
jj/mm/aaaa, un lien cliquable vers l'offre, la colonne Statut colorée (jaune, vert, rouge) et une feuille « Résumé ».

## Publier sur GitHub

```bash
git init
git add .
git commit -m "Première version"
git branch -M main
git remote add origin https://github.com/<ton-compte>/<ton-repo>.git
git push -u origin main
```

Crée le dépôt en **privé** sur GitHub avant le `push`.
