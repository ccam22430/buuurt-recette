# BUUURT — En-tête officiel des maquettes (validé le 23 novembre 2026)

Référence visuelle et fonctionnelle validée par le fondateur : `hab-fiche-001.html` (menu SVG corrigé, commit `ef697ad`).

## Logos Light et Dark — décision CIO du 4 décembre 2026

- [Logo Light](assets/buuurt-logo-light.png) · lettrage noir, PNG officiel de 1774 × 887 px, identique au [fichier Google Drive](https://drive.google.com/file/d/1mcXqyqOCTQiksDUGSAZMEIKw22ImTiIB/view).
- [Logo Dark](assets/buuurt-logo-dark.png) · les six lettres sont blanches. L’image conserve le canal alpha du fichier officiel, la silhouette, les maisons, l’arbre, le soulignement et les éléments décoratifs.

Utiliser une balise `<img src="assets/buuurt-logo-light.png" alt="BUUURT" data-buuurt-logo>`. Charger `buuurt-brand.css` et précharger le PNG Dark. La feuille commune applique le logo Dark lorsque la racine porte `data-refonte-dark`. La largeur, la hauteur, l’emplacement, le texte alternatif et le fond transparent sont communs aux deux variantes. Le changement de thème ne reconstruit pas l’écran.

[Captures et contrôles](../diagnostics/logo-dual-2026-12-04/README.md)

## Signature graphique — décision CIO du 4 décembre 2026

Les deux PNG officiels et leurs proportions sont conservés. [Décision précédente sur les logos Light et Dark](../diagnostics/logo-dual-2026-12-04/README.md)

La feuille commune [buuurt-identite.css](buuurt-identite.css) fournit les accents, les fonds neutres, les couleurs de texte, les bordures de contrôle et le focus pour les deux thèmes. Les valeurs brutes proviennent du PNG Light officiel. Les variantes plus sombres en Light et plus lumineuses en Dark améliorent le contraste sans recoloration du logo.

| Couleur source | Valeur | Usage |
| --- | --- | --- |
| Rose | `#FA0259` | Favoris, actions, chevrons, sélections et notifications |
| Bleu | `#006CDA` | Calendrier et éléments contextuels |
| Vert | `#6BC101` | Boussole et confirmations existantes |
| Jaune | `#FCCF01` | Jeu et progression |
| Turquoise | `#00C6D5` | Segment terminal de la ligne |

La ligne multicolore de 2 px occupe le séparateur existant sous le quartier. Le [motif](assets/buuurt-motif.png) conserve les pixels des trois traits roses de l’original, découpés dans un cadre de 320 × 379 px. Il est réservé à certains titres, dont l’accueil, le tableau de bord et l’identité du commerce dans le pop-up. Les titres d’annonces restent neutres. Les pictogrammes complètent les libellés existants. Les annonces sponsorisées gardent leur libellé et leur traitement neutre. Les couleurs des données géographiques et des états commerciaux restent définies par leurs composants.

[Scénarios et résultats](../diagnostics/identite-2026-12-04/README.md)

## Contrat obligatoire

- Menu : trois traits SVG indépendants, de même longueur et épaisseur, centrés ; bouton arrondi 37 × 37 px, liseré gris clair ; cliquable.
- Logo : logo officiel BUUURT centré, sans substitution.
- Langue : globe noir fin, code de langue NL / EN / FR, sélecteur fonctionnel, liseré gris arrondi ; respecter la langue et le comportement propres à la page.
- Notifications : vraie cloche SVG fine, liseré gris, compteur rouge numérique seulement si supérieur à zéro, ouverture au clic.
- Les écrans sans en-tête mobile ne doivent pas recevoir d'en-tête artificiel.
- Ne pas recopier les SVG, les styles ou la logique dans chaque nouvelle page : utiliser `buuurt-shared-header.js`.

## Implémentation

- `buuurt-shared-header.js` est le composant commun et l'unique source de vérité de l'en-tête.
- `buuurt-theme.js` charge automatiquement le composant sur les nouvelles pages de revue qui utilisent le thème et possèdent un en-tête mobile.
- Pour les pages qui n'utilisent pas `buuurt-theme.js`, ajouter `<script src="buuurt-shared-header.js"></script>` avant `</body>`.
- Conserver les actions existantes de navigation, le contenu des pages et les sélecteurs de langue. Le panneau de notifications est une simulation de revue, pas une connexion à un service réel.
- Les pages à plusieurs écrans internes doivent appliquer la même règle à chaque en-tête ; ne pas ajouter de commandes à un écran qui n'en prévoit pas.

## Contrôles de non-régression

1. Vérifier visuellement le menu SVG, le globe, le logo, la cloche et les alignements sur mobile.
2. Cliquer sur menu, sélecteur de langue et cloche ; vérifier que les fonctions propres à l'écran restent opérationnelles.
3. Vérifier le compteur avec `?notifications=3` et `?notifications=0`.
4. Vérifier FR, NL et EN, les écrans étroits et les écrans à plusieurs langues.
5. Vérifier GitHub Pages après publication ; une mise à jour du dépôt seule ne prouve pas le rendu public.

Cette règle concerne la bibliothèque de maquettes, pas l'application BUUURT en production.
