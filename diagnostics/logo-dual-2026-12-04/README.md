# Recette Light et Dark — 4 décembre 2026

Le fichier Light est le PNG officiel de Drive. Le fichier Dark vient de ce même PNG. Les deux propositions ont servi de références visuelles. Leur cadrage diffère du fichier officiel. [Original](https://drive.google.com/file/d/1mcXqyqOCTQiksDUGSAZMEIKw22ImTiIB/view) · [Proposition 01](https://drive.google.com/file/d/1hpJjgNPAPpB-i-D1zALs73RyuPGTV19z/view) · [Proposition 02](https://drive.google.com/file/d/1UfzQ3gGmESmscrj8a6RBeY7QNMKucwV9/view)

Le traitement local recolore uniquement les masques des six lettres noires. Les 1 573 538 valeurs alpha et 1 316 860 pixels complets sont identiques après comparaison avec l’original. Les pixels modifiés passent au blanc. Les deux fichiers mesurent 1774 × 887 px. Empreinte SHA-256 Dark `f4c85a7be60343cdc7383bd1bb9dc6479e445db0b6ad81077b8d836347a6ac84`.

La feuille commune sélectionne l’image à partir du thème courant. Chaque page active qui affiche la marque charge la feuille et précharge la variante Dark. Les anciennes archives gardent leurs ressources. Les pages qui disposent déjà d’un thème basculable affichent les deux logos. Les autres chargent Light dans leur présentation actuelle.

## Preuves

[Sponsorisation Light](sponsorisation-light-390.png) · [Sponsorisation Dark](sponsorisation-dark-390.png) · [Résultats détaillés](resultats.jsonl)

Recette à 390 × 844 avec Chromium en émulation tactile. Contrôle du chargement, de la transparence, du rapport 2:1, de la largeur de la page, des couleurs effectivement rendues et de la persistance du thème. 27 pages actives contrôlées, dont 6 avec bascule. Les 20 entrées de la bibliothèque embarquée chargent le logo commun.

Rejouer depuis la racine du dépôt servi en HTTP avec Playwright, Chromium et Pillow. Par exemple `BUUURT_URL=http://127.0.0.1:8767 python diagnostics/logo-dual-2026-12-04/recette_logo_dual.py`.
