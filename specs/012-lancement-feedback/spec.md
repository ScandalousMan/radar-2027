# Feature Specification: Lancement public et boucle de feedback

**Feature Branch**: `012-lancement-feedback`
**Created**: 2026-12-13
**Status**: Draft
**Input**: demande d'adrien du 2026-12-13 : lancement public avant le 24 décembre 2026 avec une vraie
boucle de feedback produit ; mesure d'usage anonyme, signalement d'erreurs, micro-feedback,
rituel hebdomadaire. Numéro 012 : le 011 est pris par `011-programmes-exemplarite-radar`.

## Contexte : état réel au 2026-12-13 (étape 0)

Lignes NO-GO mises à jour le 2026-12-14 (T053), puis le 2026-12-20 (validations d’adrien).

Jeu de données publié : **version 6** (PR #50, fusionnée le 2026-12-13), 17 candidats déclarés,
k = 8, 87 questions actives.

| Point | Constat | Verdict |
|---|---|---|
| URL publique | Corrigé en clarification : `radar-2027-six.vercel.app` est le domaine de production du projet et répond 200 sans authentification. Constat initial : aucun domaine de production trouvé. `radar-2027.vercel.app` sert le site d'un tiers. Les déploiements de production répondent 302 (protection de déploiement active). | GO |
| CI `main` | Verte sur #49 (lint, types, données, tests, Storybook, build, e2e) | GO |
| Couverture | Batho 37,9 %, Villepin 40,2 %, Arthaud 42,5 %, Kazib 42,5 % ; en mode complet 10 candidats classés au plus sur 17. Ces quatre candidats finissent presque toujours en « Données insuffisantes », sans rang. La règle est la même pour tous, elle est expliquée, et les candidats concernés n'appartiennent pas à un seul camp. | GO sous condition (FR-004) |
| E2E | Les cinq parcours du Principe V sont couverts, sur un seul profil : Chromium de bureau | GO |
| Mobile | Projet e2e `mobile` à 375 px en CI ; parcours réel à 375 px sur l'adresse publique (T030, 13/12) ; aucun débordement sur les pages publiques (14/12). Aucun appareil physique essayé. | GO (14/12) |
| Accessibilité | axe en CI sur chaque page, thèmes clair et sombre ; rejoué le 14/12 sur l'adresse publique (bureau et 375 px) : aucune violation sérieuse ni critique. | GO (14/12) |
| Aperçu de partage | Titre, description et image génériques sur l'accueil et les résultats, vérifiés sur l'adresse publique (T030). Essai en messagerie validé par adrien (20/12). | GO (20/12) |
| Mentions légales | Publiées (`/mentions-legales`, `/confidentialite`) ; textes validés par adrien (20/12), avec responsable du traitement et base légale ajoutés à la confidentialité. | GO (20/12) |
| Contact du propriétaire | Lien « Contact » au pied de chaque page. | GO (13/12) |

Le gel des campagnes de recherche (010, T018) reste en vigueur : aucun constat de l'étape 0
n'est un bloquant de neutralité qui demanderait de nouvelles positions.

## Clarifications

### Session 2026-12-13

- Q: Quelle adresse publique pour le lancement ? → A: `https://radar-2027-six.vercel.app/`
  (domaine de production Vercel du projet, public, déjà servi avec les en-têtes de sécurité) ;
  domaine propre envisageable en janvier.
- Q: Quel service de mesure d'usage, hébergé en UE et sans cookie ? → A: Umami Cloud, région UE,
  offre gratuite (conditions et limites de volume à vérifier au plan).
- Q: Par quel canal le texte libre du micro-feedback doit-il partir ? → A: e-mail pré-rempli
  (`mailto:`) vers l'adresse de contact dédiée ; aucune collecte de contenu par le site.
- Q: Valides-tu les trois indicateurs cibles et leurs seuils ? → A: oui, tels que proposés
  (complétion ≥ 60 %, partage ≥ 10 %, classement jugé juste ≥ 70 % par mode).
- Q: Comment l'éditeur apparaît-il dans les mentions légales ? → A: éditeur nommé (Adrien Guémy,
  particulier, sans activité commerciale), hébergeur Vercel, contact
  radar.presidentielle.2027@gmail.com.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Prêt au lancement (Priority: P1)

Un visiteur qui reçoit le lien sur son téléphone ouvre une adresse publique stable. Il fait le
questionnaire, voit ses résultats, partage un aperçu lisible et trouve qui édite le site et
comment le joindre.

**Why this priority**: sans adresse publique, mentions légales ni contact, aucun lancement n'est
possible. Cette histoire couvre seulement les NO-GO de l'étape 0.

**Independent Test**: depuis un navigateur non connecté, sur un écran de 375 px, ouvrir
l'adresse publique, parcourir accueil → sujets → questionnaire court → résultats → partage,
puis ouvrir les mentions légales et le moyen de contact.

**Acceptance Scenarios**:

1. **Given** un visiteur sans compte d'hébergeur, **When** il ouvre l'adresse publique, **Then**
   il voit l'accueil du radar (aucune redirection vers une connexion ni vers un site tiers).
2. **Given** un écran de 375 px, **When** le visiteur fait un parcours complet, **Then** aucun
   contenu ne déborde horizontalement et toutes les commandes restent atteignables.
3. **Given** un lien d'accueil ou de résultats collé dans une messagerie, **When** l'aperçu se
   génère, **Then** il affiche un titre, une description et une image génériques, sans aucune
   information sur les réponses ni sur le classement.
4. **Given** n'importe quelle page, **When** le visiteur cherche qui édite le site, **Then** un
   lien de pied de page mène aux mentions légales, à la politique de confidentialité et au moyen
   de contact.
5. **Given** un candidat en « Données insuffisantes », **When** le visiteur lit cette section,
   **Then** il comprend que la cause est le nombre de positions publiques sourcées, et non un
   jugement, et il voit le taux de couverture du candidat.

---

### User Story 2 - Mesure d'usage anonyme (Priority: P1)

Le propriétaire veut savoir où les visiteurs abandonnent et s'ils partagent. Il ne collecte
aucune réponse, aucun score, aucun identifiant.

**Why this priority**: sans mesure, le lancement ne produit aucun apprentissage, et le soft
launch doit déjà mesurer.

**Independent Test**: faire trois parcours (abandon au questionnaire, mode court jusqu'au
partage, mode complet jusqu'aux résultats), puis lire le tableau agrégé. On y trouve les
compteurs attendus, et aucune requête sortante ne contient de fragment, de réponse, de score ni
d'identifiant.

**Acceptance Scenarios**:

1. **Given** un visiteur, **When** il passe par les étapes accueil → sujets → questionnaire
   commencé → questionnaire terminé → résultats affichés → partage, **Then** chaque étape
   atteinte incrémente un compteur agrégé, ventilé par mode (court ou complet) dès que le mode
   est connu.
2. **Given** un visiteur qui ouvre un lien de résultats partagé, **When** la page s'affiche,
   **Then** elle compte comme « résultats ouverts depuis un partage » et non comme un parcours
   terminé.
3. **Given** n'importe quel événement envoyé, **When** on inspecte son contenu, **Then** il
   contient seulement le nom de l'étape, le mode, la page sans fragment ni query string, la
   version du jeu de données, une classe d'écran grossière, l'identifiant public du site et son
   nom d'hôte ; le pays est déduit par le service. Il ne contient
   ni cookie, ni identifiant persistant, ni réponse, ni sujet choisi, ni score, ni rang.
4. **Given** un navigateur qui bloque la mesure ou signale « ne pas suivre », **When** le
   visiteur utilise le site, **Then** tout fonctionne à l'identique.

---

### User Story 3 - Retours qualitatifs (Priority: P2)

Un visiteur voit une position qui lui paraît fausse et la signale en deux clics. Après ses
résultats, il dit en un clic si le classement lui semble juste.

**Why this priority**: c'est l'entrée de la boucle produit. Le soft launch peut cependant
commencer avec un canal direct vers les testeurs.

**Independent Test**: depuis une position affichée, cliquer « Signaler une erreur », puis
vérifier que le formulaire de signalement est pré-rempli avec la question, le candidat, la
valeur affichée, la source et la version, sans aucune réponse du visiteur. Après les résultats,
cliquer « Oui », « En partie » ou « Non » et vérifier le compteur agrégé.

**Acceptance Scenarios**:

1. **Given** une position affichée (résultats, détail candidat ou comparaison), **When** le
   visiteur clique « Signaler une erreur », **Then** un signalement pré-rempli s'ouvre dans un
   nouvel onglet avec l'identifiant de la question, le candidat, la valeur, l'URL de la source
   et la version du jeu, et un champ libre pour la correction proposée et une source.
2. **Given** un signalement pré-rempli, **When** on l'inspecte, **Then** il ne contient ni la
   réponse du visiteur, ni ses sujets, ni son score, ni le fragment d'URL.
3. **Given** la page de résultats, **When** le visiteur répond à « Le classement vous semble-t-il
   juste ? » (Oui / En partie / Non), **Then** la réponse incrémente un compteur agrégé lié au
   mode, et un champ de texte libre facultatif lui est proposé.
4. **Given** un retour (signalement ou micro-feedback), **When** il est traité, **Then** il ne
   modifie jamais une position sans source et relecture, et il ne pondère aucun score.

---

### User Story 4 - Boucle produit hebdomadaire (Priority: P2)

Chaque semaine, en 30 minutes, le propriétaire trie les signalements, lance les corrections dans
le pipeline existant (recherche 008, relecture), publie une nouvelle version si besoin et met à
jour un journal des changements public.

**Why this priority**: c'est ce qui transforme les retours en améliorations visibles. Le rituel
n'a de matière qu'après le soft launch.

**Independent Test**: à partir de deux signalements fictifs, suivre la procédure écrite. On
obtient un tri étiqueté, une correction passée par la relecture, une version publiée et une
entrée de journal visible sur le site.

**Acceptance Scenarios**:

1. **Given** des signalements ouverts, **When** le rituel commence, **Then** une procédure écrite
   dit, pour chacun : qualifier (erreur de position, source manquante, formulation de question,
   bug, hors périmètre), décider, et renvoyer vers le pipeline de recherche et de relecture si
   une position est en cause.
2. **Given** une version publiée après corrections, **When** un visiteur ouvre la page « Journal
   des changements », **Then** il voit la date, la version et les positions ou questions
   modifiées, avec un lien vers le signalement d'origine.
3. **Given** la semaine écoulée, **When** le rituel se termine, **Then** les 3 indicateurs cibles
   sont relevés et consignés.

### Edge Cases

- Un visiteur recharge la page de résultats ou revient en arrière : un même parcours ne doit pas
  être compté deux fois comme « terminé » (au mieux par session d'onglet, sans identifiant
  persistant).
- Un lien partagé est ouvert puis refait : il passe de « ouvert depuis un partage » à un
  nouveau parcours.
- Le service de mesure est indisponible ou bloqué : aucune erreur visible, aucun ralentissement
  perceptible.
- Un signalement vise une position d'une ancienne version (lien partagé ancien) : la version
  figure dans le signalement et le tri en tient compte.
- Un signalement contient des données personnelles saisies par le visiteur dans le champ libre :
  la procédure de tri prévoit de les masquer.
- Campagne de signalements orientée (même camp, en masse) : un volume de signalements ne vaut
  jamais preuve ; seule une source vérifiée modifie une position.
- Le texte libre du micro-feedback contient des propos injurieux ou des données personnelles :
  non publié, traité selon la politique de confidentialité.

## Requirements *(mandatory)*

### Functional Requirements

**Prêt au lancement (P1)**

- **FR-001**: Le site DOIT être accessible sans authentification sur une adresse publique stable,
  rattachée au projet et servie depuis `main` : `https://radar-2027-six.vercel.app/` pour le
  soft launch et l'ouverture. Un domaine propre pourra la remplacer en janvier, avec une
  redirection permanente de l'ancienne adresse.
- **FR-002**: Les parcours e2e du Principe V DOIVENT aussi passer sur un profil mobile (375 px,
  tactile), et un contrôle d'accessibilité automatique DOIT couvrir accueil, sujets,
  questionnaire, résultats, méthodologie et nouvelles pages, sans violation sérieuse ni
  critique.
- **FR-003**: L'accueil et les résultats DOIVENT fournir un aperçu de partage (titre,
  description, image statique générique). L'aperçu des résultats NE DOIT révéler aucune réponse
  ni aucun classement.
- **FR-004**: La section « Données insuffisantes » DOIT afficher pour chaque candidat son taux de
  couverture sur la banque active et dire que la cause est le manque de positions publiques
  sourcées. Aucune donnée ni règle de classement n'est modifiée.
- **FR-005**: Le site DOIT publier des mentions légales (éditeur, hébergeur), une politique de
  confidentialité qui décrit exactement ce qui est mesuré et ce qui ne l'est pas, et un moyen de
  contacter le propriétaire, accessibles depuis le pied de page de chaque page. Éditeur nommé : Adrien Guémy, particulier, sans activité
  commerciale ; hébergeur : Vercel ; contact : radar.presidentielle.2027@gmail.com (adresse
  aussi utilisée pour le micro-feedback, FR-014).

**Mesure d'usage (P1)**

- **FR-006**: Le site DOIT émettre un événement agrégé pour chaque étape du tunnel : accueil vu,
  sujets validés, questionnaire commencé, questionnaire terminé, résultats affichés, partage
  déclenché, résultats ouverts depuis un partage. Chaque événement porte le mode dès qu'il est
  connu.
- **FR-007**: Un événement NE DOIT contenir que : nom de l'étape, mode, chemin de page sans
  fragment ni query string, version du jeu de données, classe d'écran grossière (trois valeurs
  fixes, dont le service déduit le type d'appareil) et les deux champs techniques de routage
  exigés par le service (identifiant public du site, nom d'hôte). Le pays est déduit par le
  service sans être envoyé. Il NE DOIT contenir ni cookie, ni stockage local ou de session à des
  fins de mesure (le dédoublonnage peut marquer `history.state` de l'onglet), ni identifiant
  persistant, ni réponse, ni sujet, ni score, ni rang, ni titre, langue ou référent
  (constitution 1.1.1, Principe II).
- **FR-008**: Le service de mesure (Umami Cloud, région UE, offre gratuite) DOIT être hébergé dans l'Union européenne, sans cookie, et
  exempté de consentement au sens des lignes directrices de la CNIL. Aucun bandeau de
  consentement n'est donc requis.
- **FR-009**: Le propriétaire DOIT pouvoir lire le tunnel (volumes et taux de passage par
  étape), la répartition court/complet et le taux de partage sur une période donnée.
- **FR-010**: Si la mesure est bloquée, indisponible ou refusée (« ne pas suivre »), le site
  DOIT fonctionner à l'identique.
- **FR-011**: Avant toute collecte hors navigateur, un amendement MINEUR de la constitution
  (Principes II et VII) DOIT être approuvé. Il précise exactement les champs autorisés (FR-007)
  et le périmètre (un seul service de mesure, aucun stockage de contenu utilisateur).

**Retours qualitatifs (P2)**

- **FR-012**: Chaque position affichée DOIT proposer « Signaler une erreur ». Le lien ouvre un
  signalement public pré-rempli dans le dépôt du projet avec : identifiant de question, énoncé,
  candidat, valeur affichée, URL et date de la source, version du jeu, et des champs vides
  « correction proposée » et « source à l'appui ». Il NE DOIT contenir aucune donnée du parcours
  du visiteur.
- **FR-013**: La page de résultats DOIT proposer, après le classement, « Le classement vous
  semble-t-il juste ? » en un clic (Oui / En partie / Non). Le clic est compté comme événement
  agrégé (FR-007), avec le mode.
- **FR-014**: Après le clic, un champ de texte libre facultatif DOIT être proposé. Son canal
  d'envoi est un e-mail pré-rempli vers l'adresse de contact du propriétaire (objet : verdict
  et mode ; corps vide à compléter). Le site ne transmet ni ne stocke ce texte, et l'e-mail ne
  contient ni réponse, ni score, ni fragment d'URL.
- **FR-015**: Aucun retour (signalement, micro-feedback, volume) NE DOIT modifier une position
  sans source vérifiée et relecture humaine (Principe I), ni pondérer un score.

**Boucle produit (P2)**

- **FR-016**: Une procédure de rituel hebdomadaire de 30 minutes DOIT être écrite dans le dépôt :
  triage avec étiquettes, renvoi vers le pipeline 008 et la relecture, publication, journal,
  relevé des indicateurs.
- **FR-017**: Le site DOIT exposer une page publique « Journal des changements », alimentée à
  chaque publication de version : date, version, éléments modifiés, lien vers le signalement
  d'origine.
- **FR-018**: Trois indicateurs cibles DOIVENT être définis, avec leur valeur cible et leur mode
  de relevé (voir SC-005).

### Key Entities

- **Événement d'usage** : étape du tunnel, mode, chemin, version du jeu ; agrégé, sans
  identifiant.
- **Signalement** : position visée (question, candidat, valeur, source, version), correction
  proposée, source proposée, étiquette de tri, décision, lien vers la correction.
- **Micro-feedback** : verdict (Oui / En partie / Non), mode ; texte libre facultatif selon le
  canal retenu.
- **Entrée de journal** : version, date, liste des changements, signalements liés.
- **Indicateur cible** : nom, définition, valeur cible, valeur relevée par semaine.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Le 18 décembre 2026 au plus tard, chaque ligne NO-GO de l'étape 0 passe à GO, vérifié
  sur l'adresse publique par un navigateur non connecté, sur bureau et sur mobile.
- **SC-002**: Au soft launch, au moins 10 testeurs couvrant au moins 4 sensibilités politiques
  différentes finissent un parcours, et au moins 7 d'entre eux donnent un retour.
- **SC-003**: Aucune requête sortante observée pendant les e2e ne contient de fragment d'URL,
  de réponse, de score ni d'identifiant persistant (test automatisé bloquant en CI).
- **SC-004**: Un visiteur signale une erreur de position en 2 clics au plus, et le signalement
  pré-rempli est complet dans 100 % des cas testés.
- **SC-005**: Trois indicateurs cibles, validés par adrien le 2026-12-13 :
  1. **Taux de complétion** (questionnaire terminé ÷ questionnaire commencé) ≥ 60 % ;
  2. **Taux de partage** (partages ÷ résultats affichés) ≥ 10 % ;
  3. **Confiance perçue** (« Oui » + « En partie ») ÷ réponses au micro-feedback ≥ 70 %,
     relevée séparément en court et en complet.
- **SC-006**: Chaque semaine après l'ouverture, le rituel tient en 30 minutes ou moins, et tout
  signalement reçu est trié en moins de 7 jours.
- **SC-007**: L'ouverture publique a lieu le 22 décembre 2026 (au plus tard le 23).

## Assumptions

- Calendrier retenu : P1 (US1 + US2) livré et en production le 17 décembre ; soft launch du 17
  au 20 auprès de 10 testeurs ; correctifs et « Signaler une erreur » (US3, partie 1) le 21 ;
  ouverture publique le mardi 22 décembre. Le micro-feedback et le journal des changements
  peuvent arriver après le 22 sans bloquer l'ouverture. Amplification en janvier 2027.
- Pendant le soft launch, les testeurs font leurs retours par un canal direct (message ou
  formulaire hors site). Ce canal n'exige aucun développement.
- Le dépôt du projet est public ou le deviendra au lancement (« Signaler une erreur » ouvre un
  signalement public). Si le dépôt reste privé, le signalement passe par le moyen de contact.
- L'éditeur est une personne physique, sans activité commerciale (plan Hobby compatible).
- La mesure d'usage repose sur un service tiers européen sans cookie. Aucune fonction serveur
  ni aucun stockage hébergé chez l'hébergeur du site n'est ajouté.
- Le gel des campagnes de recherche (010 T018) s'applique : aucune nouvelle position n'est
  recherchée avant le lancement, sauf bloquant de neutralité.
- Le taux de couverture affiché (FR-004) reprend la valeur du rapport de couverture de la
  version publiée.
