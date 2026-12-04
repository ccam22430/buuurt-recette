# BUUURT — En-tête officiel des maquettes (validé le 23 novembre 2026)

Référence visuelle et fonctionnelle validée par le fondateur : `hab-fiche-001.html` (menu SVG corrigé, commit `ef697ad`).

## Logo officiel transparent — décision CIO du 4 décembre 2026

Le fichier commun est [`assets/buuurt-logo-officiel.png`](assets/buuurt-logo-officiel.png). Il reprend à l’octet près le PNG de 1774 × 887 px issu de Google Drive. Empreinte SHA-256 `5e95d603d5833674b073ce2ecd62e1edb2e7e564f733d6e2f12e1d6b91d60c74`. [Source officielle](https://drive.google.com/file/d/1mcXqyqOCTQiksDUGSAZMEIKw22ImTiIB/view)

Utiliser une balise `<img src="assets/buuurt-logo-officiel.png" alt="BUUURT" data-buuurt-logo>` et charger `buuurt-brand.css`. Le style réserve un emplacement proportionné au rapport 2:1, sans fond, contour ni ombre derrière la marque. La bibliothèque embarquée utilise le même fichier avec le chemin relatif depuis sa racine.

Le lettrage noir du fichier officiel présente un faible contraste sur le thème sombre. Les couleurs, les pixels et les proportions de la source ont été conservés. [Captures et recette](../diagnostics/logo-2026-12-04/README.md)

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
