# 🎄 Calendrier de l'Avent Kawaii — Maria Paula & Guillaume

Package prêt à l'emploi contenant le site web complet du calendrier de l'Avent interactif (24 jours, boosters de 5 cartes avec doublons, 4 niveaux de rareté, album de collection) ainsi que les 5 planches 3x3 et les 45 cartes déjà découpées.

## Structure du projet
- `index.html` : Page principale du calendrier et de l'album
- `css/style.css` : Design Noël & Love Kawaii
- `css/cards.css` : Les 4 cadres de rareté (Commune, Rare, Épique, Légendaire holographique)
- `js/cards-data.js` : Les 45 cartes avec titres, raretés et descriptions
- `js/booster.js` : Algorithme de tirage des 5 cartes par booster
- `js/app.js` : Gestion du calendrier, sauvegarde navigateur et album
- `assets/sheets/` : Les 5 planches 3x3 complètes
- `assets/cards/` : Les 45 cartes individuelles découpées (`card_01.png` à `card_45.png`)
- `scripts/slice_grids.py` : Script Python si tu souhaites redécouper de nouvelles planches

## Lancer ou héberger le site
1. **En local :** Ouvre simplement `index.html` dans ton navigateur (ou via *Live Server* dans VS Code).
2. **En ligne (gratuit) :** Glisse-dépose tout le dossier `advent-tcg` sur [Netlify Drop](https://app.netlify.com/drop) ou déploie-le sur Vercel / GitHub Pages pour obtenir un lien à envoyer à ta copine.
3. **Mode Test caché :** Double-clique sur le cœur **❤️** tout en bas de la page pour débloquer tous les jours et tester les ouvertures de boosters.
