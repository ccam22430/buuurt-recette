# Recette BUUURT V1 du 4 décembre 2026

Branche isolée `recette/refonte-2026-12-04` issue de `b4fe466`. Le lot habitant et le QR se trouvent dans [la branche de refonte des maquettes](https://github.com/ccam22430/buuurt-maquettes/tree/refonte/2026-12-04/diagnostics/refonte-2026-12-04).

## Carte de sponsorisation

COM-PUB-SPON-003 reprend les géométries, les libellés, les rayons, les états commerciaux et le modèle de sélection existants. La palette du 4 décembre et la bascule claire/sombre s’appliquent à l’écran de revue. Les frontières fines, les styles de sélection et les zones orange autorisées restent fournis par la carte existante. Leaflet 1.9.4 est livré localement pour rendre la recette indépendante du chargement du CDN. Les référentiels géographiques versionnés conservent leurs empreintes.

`recette_carte.py` vérifie les géométries rendues, les trois couleurs demandées, la sélection directe, la sélection groupée, le pincement tactile émulé, le plein écran, le changement de niveau et la persistance après rechargement. Les captures [claire](carte-clair-nl-390.png) et [sombre](carte-sombre-nl-390.png) ont été prises en Chromium à 390 × 844. La recette ouvre aussi cinq interfaces connexes et vérifie leur largeur et l’activation du thème sombre.

Le test de géométrie contrôle le rendu des fichiers existants. Il ne valide pas de nouvelles valeurs de rayon ni le parcours commercial complet. L’approbation visuelle de COM-PUB-SPON-003 reste réservée au CIO. Aucun appareil physique n’a été utilisé.

## Rejouer la recette

Démarrer un serveur HTTP local à la racine du dépôt. Exécuter avec Playwright Python et Chromium installés. Si nécessaire, renseigner l’URL complète de la carte dans `BUUURT_RECETTE_URL` et le binaire dans `CHROMIUM`.

```sh
BUUURT_RECETTE_URL='http://127.0.0.1:8765/revue/com-pub-spon-003.html?lang=nl' python diagnostics/refonte-2026-12-04/recette_carte.py
```

## Logo officiel transparent

[Décision du 4 décembre et recette graphique](../logo-2026-12-04/README.md).

## Complément du 4 décembre

La branche de recette vérifie [les deux logos par thème](../logo-dual-2026-12-04/README.md), y compris sur la carte de sponsorisation. [La recette du pop-up rouvert](https://github.com/ccam22430/buuurt-maquettes/tree/refonte/2026-12-04/diagnostics/refonte-2026-12-04) se joue sur le fil universel de la branche maquettes. La version antérieure de HAB-VIT-001 reste disponible dans ce dépôt.

## Consolidation graphique Light/Dark

[Recette de la signature graphique et preuves de non-régression](../identite-2026-12-04/README.md).
