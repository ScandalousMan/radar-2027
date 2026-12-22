# Research: Lancement public et boucle de feedback

**Feature**: `012-lancement-feedback` | **Date**: 2026-12-13 | **Constitution**: 1.1.1

Chaque entrée suit le format Decision / Rationale / Alternatives considered. Les numéros R1 à
R14 sont cités par le plan, les contrats et les tâches.

## R1 — Offre Umami Cloud et région UE

- **Decision**: Umami Cloud, offre **Hobby** (gratuite), compte créé en **région UE** par le
  propriétaire. Limites relevées le 2026-12-13 : 100 000 événements par mois, 1 site,
  conservation 6 mois, sans carte bancaire. La région de données se choisit à la création du
  compte et ne se change pas ensuite.
- **Rationale**: le volume attendu (soft launch de 10 testeurs, puis quelques milliers de
  visiteurs en décembre et janvier) tient largement : un parcours complet émet au plus
  8 événements, donc 100 000 événements couvrent environ 12 000 parcours complets par mois.
  6 mois de conservation suffisent pour le rituel hebdomadaire et le bilan de campagne.
- **Points à confirmer à la création du compte (tâche du propriétaire)** : la région affichée
  est bien « EU » ; l'adresse de collecte réelle (documentée `https://gateway.umami.is/api/send`,
  anciennement `cloud.umami.is`) ; l'identifiant de site. Si le volume mensuel approche 80 %
  de la limite, le rituel le signale (R13) ; le dépassement n'a aucun effet sur le site (R4).
- **Alternatives considered**: Umami auto-hébergé (exige un serveur et une base : contraire au
  Principe VII) ; Plausible Cloud (payant) ; Vercel Web Analytics (hébergé hors UE et non
  retenu en clarification) ; aucune mesure (le lancement n'apprendrait rien, US2).

Sources : [FAQ Umami Cloud](https://docs.umami.is/docs/cloud/faq),
[Sending stats](https://docs.umami.is/docs/api/sending-stats),
[Tracker configuration](https://docs.umami.is/docs/tracker-configuration).

- **Relevé le 2026-12-13 (T004)** : compte gratuit dédié créé par le propriétaire ; identifiant de
  site dans `src/lib/site.ts` ; adresse de collecte `https://gateway.umami.is/api/send`, lue dans
  `cloud.umami.is/script.js` (script non chargé par le site, R2). Région **UE**, confirmée par le
  propriétaire.

## R2 — Pas de script tiers : envoi direct à l'API de collecte

- **Decision**: le site **ne charge pas** le script `script.js` d'Umami. Un petit module maison
  (`src/lib/measure/`) construit lui-même chaque événement et l'envoie par `fetch` (POST JSON,
  `keepalive: true`, `credentials: 'omit'`, `referrerPolicy: 'no-referrer'`) à l'adresse de
  collecte. Aucun envoi automatique de page vue : seuls les événements du catalogue fermé
  (contracts/measurement-events.md) partent. **Révisé le 2026-12-22** : une page vue sans nom ni
  donnée précède les étapes d'affichage (contrat § 2), sinon la vue d'ensemble d'Umami reste à zéro.
- **Rationale**: c'est le seul moyen de **garantir** la liste fermée de champs du Principe II
  (1.1.0) : le script officiel envoie aussi titre, langue, référent et URL complète, et ses
  options (`data-exclude-hash`, `data-exclude-search`, `data-before-send`) dépendent de sa
  version. Le module maison est testable unitairement (propriété : aucun champ hors liste) et
  la CSP n'a besoin que d'un `connect-src`, sans `script-src` tiers.
- **Alternatives considered**: script officiel avec `data-before-send` qui filtre la charge
  utile (code tiers exécuté sur chaque page, contrôle indirect) ; envoi via `navigator.sendBeacon`
  (type `text/plain` refusé par certaines versions de l'API ; `fetch` + `keepalive` couvre le
  cas du départ de page).

## R3 — Champs envoyés (liste fermée, FR-007)

- **Decision**: la charge utile est `{ type: 'event', payload: { website, hostname, url, name,
  screen, data: { mode?, version } } }`.
  - `url` : `location.pathname` seul (jamais `search`, jamais `hash`).
  - `screen` : **classe** d'écran grossière, pas la taille réelle : `360x800` (largeur < 768),
    `768x1024` (768 à 1279), `1440x900` (≥ 1280). Umami en déduit le type d'appareil.
  - `name` : nom d'étape du catalogue fermé (R5).
  - `data.mode` : `court` ou `complet`, absent tant que le mode n'est pas connu.
  - `data.version` : version du jeu de données concernée (entier).
  - Le pays est déduit par Umami de l'adresse IP de la requête, sans que le site l'envoie.
  - Jamais : `title`, `language`, `referrer`, `id`, ni aucun autre champ de `data`.
- **Rationale**: correspond mot pour mot à FR-007 et au Principe II. Le verdict du
  micro-feedback (FR-013) est porté par le **nom** d'étape (`verdict-oui`, …) plutôt que par un
  champ supplémentaire, pour garder la liste de champs fermée.
- **Alternatives considered**: envoyer la langue (inutile, locale unique `fr`) ; taille d'écran
  exacte (empreinte plus fine sans bénéfice pour le tunnel).

## R4 — Activation, refus et pannes (FR-010)

- **Decision**: un événement part seulement si toutes ces conditions sont vraies :
  identifiant de site configuré (non vide) ; `location.hostname` figure dans la liste des hôtes
  de mesure, fixée au build (`NEXT_PUBLIC_MEASURE_HOSTS`, défaut : `radar-2027-six.vercel.app`) ;
  ni `navigator.doNotTrack === '1'` ni `navigator.globalPrivacyControl === true`. L'envoi est
  « tire et oublie » : promesse non attendue, toute erreur avalée, aucun nouvel essai, aucun
  journal console. L'appel est différé hors du chemin de rendu (`queueMicrotask`).
- **Rationale**: les prévisualisations, le développement local et la CI n'envoient rien par
  défaut ; un bloqueur, une panne ou un dépassement de quota n'a aucun effet visible.
- **Alternatives considered**: variable d'environnement obligatoire pour l'identifiant
  (contraire à la règle « aucune variable requise pour construire », `.env.example`) ;
  l'identifiant de site Umami n'est pas un secret : il vit dans `src/lib/site.ts`.

## R5 — Points d'émission du tunnel (FR-006)

- **Decision**: catalogue fermé de 10 noms (contracts/measurement-events.md) émis depuis la
  couche application, jamais depuis `src/core` ni `src/ui` :

  | Étape | Nom | Point d'émission |
  |---|---|---|
  | Accueil vu | `accueil-vu` | montage de la page d'accueil |
  | Sujets validés | `sujets-valides` | validation du choix des sujets |
  | Questionnaire commencé | `questionnaire-commence` | action `start` (mode connu) |
  | Questionnaire terminé | `questionnaire-termine` | arrivée sur la fin après la dernière réponse |
  | Résultats affichés | `resultats-affiches` | classement rendu, résultat issu de ce parcours |
  | Résultats ouverts depuis un partage | `resultats-partages-ouverts` | classement rendu, sans relais de parcours |
  | Partage déclenché | `partage` | copie réussie ou partage natif `shared` |
  | Verdict | `verdict-oui`, `verdict-en-partie`, `verdict-non` | clic du micro-feedback |

- **Rationale**: les composants de `src/ui` restent purs (Principe IV, stories inchangées) ;
  la page reçoit des rappels et appelle `track()`.
- **Alternatives considered**: émettre depuis le réducteur du questionnaire (mêle effet de bord
  et logique pure, casse les tests du réducteur).

## R6 — « Résultats affichés » contre « ouverts depuis un partage »

- **Decision**: la page de fin pose, au clic sur « Voir mes résultats », un relais en mémoire
  (même mécanisme que `src/lib/questionnaire/handoff.ts` : module JavaScript conservé par la
  navigation côté client, consommé à la première lecture). Si la page de résultats trouve ce
  relais, elle émet `resultats-affiches` ; sinon, `resultats-partages-ouverts`.
- **Rationale**: un lien ouvert depuis une messagerie est un chargement complet, sans relais.
  Aucun stockage, aucun identifiant. Cas limite assumé et documenté : un visiteur qui rouvre son
  propre lien plus tard est compté comme « ouvert depuis un partage ».
- **Alternatives considered**: marqueur dans le fragment (modifie l'URL partagée et la bijection
  du codec, Principe II) ; `sessionStorage` (stockage à des fins de mesure, interdit par FR-007).

## R7 — Ne pas compter deux fois (cas limites)

- **Decision**: chaque étape « de page » (`accueil-vu`, `resultats-*`, `questionnaire-termine`)
  est marquée dans `history.state` de l'entrée d'historique courante
  (`history.replaceState({ ...history.state, radarMeasured: [...] }, '')`). Un rechargement ou
  un retour sur la même entrée retrouve le marqueur et n'émet pas. Un nouveau lien partagé
  ouvert crée une nouvelle entrée et compte de nouveau (cas limite de la spec).
- **Rationale**: `history.state` n'est ni un cookie ni un stockage persistant : il est propre à
  l'onglet et à l'entrée, disparaît avec l'onglet, et ne quitte pas le navigateur. Le routeur de
  Next.js conserve les clés inconnues de `history.state` (à vérifier par un test e2e de
  rechargement, T-mesure).
- **Alternatives considered**: ensemble en mémoire (perdu au rechargement : double comptage) ;
  `sessionStorage` (interdit, R6).

## R8 — CSP et en-têtes

- **Decision**: `connect-src 'self' https://gateway.umami.is` (adresse confirmée en R1), rien
  d'autre. `form-action` et `script-src` inchangés. `e2e/headers.spec.ts` est mis à jour avec la
  nouvelle valeur.
- **Rationale**: une seule origine tierce, en connexion seulement.
- **Alternatives considered**: relais same-origin via une réécriture Vercel (`rewrites` vers
  Umami) : masque l'adresse IP réelle du visiteur à Umami (pays faux) et revient à faire de
  l'hébergeur un intermédiaire de collecte.

## R9 — Exemption de consentement CNIL (FR-008)

- **Decision**: aucune bannière. Conditions de l'exemption tenues et décrites dans la politique
  de confidentialité : finalité limitée à la mesure d'audience du site ; données agrégées, pas
  de suivi inter-sites ni de recoupement ; aucun cookie ni identifiant stocké dans le terminal ;
  adresses IP non conservées par Umami (empreinte de session salée côté service, point à
  confirmer dans la documentation Umami avant rédaction de la politique) ; conservation 6 mois (sous le plafond de 13 mois de la CNIL) ; possibilité
  de s'opposer (« ne pas suivre », GPC, bloqueur).
- **Vérifié le 2026-12-13** (docs.umami.is : metric-definitions, cloud/faq ; umami.is/privacy) :
  l'IP n'est pas un champ des enregistrements d'audience, mais peut figurer dans les journaux
  techniques et de sécurité ; identifiant = hachage (site, IP, User-Agent, sel renouvelé chaque
  mois) ; localisation déduite de l'IP (pays, région, ville) ; la région UE porte sur le stockage
  des statistiques, pas sur tous les traitements.
- **Rationale**: lignes directrices de la CNIL sur les traceurs, mesure d'audience exemptée.
- **Alternatives considered**: bannière de consentement (inutile, dégrade le tunnel mesuré).

## R10 — « Signaler une erreur » (FR-012, SC-004)

- **Decision**: formulaire de ticket GitHub `.github/ISSUE_TEMPLATE/signalement-position.yml`
  (dépôt **public**, vérifié le 2026-12-13), champs à identifiants stables (`question`,
  `enonce`, `candidat`, `valeur`, `source`, `version`, `correction`, `source-appui`), étiquettes
  `signalement` et `a-trier`. Le site construit le lien
  `…/issues/new?template=signalement-position.yml&title=…&question=…&…` (GitHub préremplit
  les champs d'un formulaire par paramètres de requête portant leur identifiant). Une fonction
  pure `buildReportUrl` dans `src/lib/feedback/` produit ce lien depuis la position affichée ;
  elle n'accepte aucun argument venant du parcours. Un second lien « par e-mail » (`mailto:` au
  contact, même contenu) sert le visiteur sans compte GitHub.
- **Points d'ajout** : fiche candidat de la méthodologie (lien déjà présent, migré vers le
  nouveau constructeur), fiche candidat des résultats (`QuestionDetail`) et comparaison
  (`ComparisonTable`, au niveau de la cellule ouverte). `PositionCard` garde sa prop
  `reportHref` ; `QuestionDetail` en reçoit une équivalente.
- **Rationale**: 2 clics (ouvrir, envoyer) ; trace publique et étiquetable pour le rituel ;
  aucune collecte par le site. Le champ `governance.reportIssueUrl` des versions publiées reste
  intact (versions figées) ; le nouveau constructeur ne s'en sert plus.
- **Alternatives considered**: titre seul prérempli (existant, incomplet pour SC-004) ;
  formulaire hébergé (stockage tiers, hors constitution).

## R11 — Aperçu de partage (FR-003)

- **Decision**: image statique `src/app/opengraph-image.png` (1200 × 630, convention de
  fichiers de Next.js compatible avec l'export statique) et `twitter-image.png` identique ;
  `metadataBase` = adresse publique (`src/lib/site.ts`). Titre et description génériques sur
  l'accueil et les résultats (les métadonnées de `/resultats` existent déjà). L'image est
  produite une fois par un script (`scripts/og/render.ts`, Playwright capture un gabarit HTML
  aux tokens du design system), puis commitée.
- **Rationale**: aucune information de parcours possible (fichier statique, fragment jamais vu
  par un robot d'aperçu).
- **Alternatives considered**: `ImageResponse` dynamique (fonction serveur, Principe VII).

## R12 — Mobile et accessibilité (FR-002)

- **Decision**: projet Playwright `mobile` (Chromium, viewport 375 × 812, `isMobile`,
  `hasTouch`) qui exécute les tests étiquetés `@parcours` : les cinq parcours du Principe V et
  les nouvelles pages ; vérification « aucun défilement horizontal » à chaque étape. Ajout de
  **`@axe-core/playwright`** (dépendance de développement) : un test `e2e/a11y.spec.ts` analyse
  accueil, sujets, questionnaire, fin, résultats, méthodologie, mentions légales,
  confidentialité et journal, et échoue sur toute violation `serious` ou `critical`.
- **Rationale**: le commentaire SC-006 de `e2e/questionnaire.spec.ts` réservait cet ajout à
  l'accord du propriétaire ; FR-002, validée par adrien, l'exige. Coût CI : environ + 60 % de
  durée e2e, acceptable.
- **Alternatives considered**: s'en tenir aux stories (ne couvre pas les pages composées) ;
  exécuter toute la suite en mobile (durée doublée sans gain sur les tests de données).

## R13 — Journal des changements, rituel et indicateurs (FR-016 à FR-018)

- **Decision**:
  - `data/corpus/journal.yaml` : une entrée par version publiée (version, date, résumé,
    changements, liens de signalements). Schéma zod dans `scripts/data/` ; `data:validate`
    échoue si une version publiée n'a pas d'entrée. Rempli d'abord pour v1 à v6 depuis
    l'historique git. Rendu au build par une page serveur `/journal` (lecture du fichier comme
    le glossaire, `load.server.ts`).
  - `docs/rituel-hebdomadaire.md` : procédure de 30 minutes (relever, trier, décider, corriger
    via 008 et relecture, publier, journaliser, masquer les données personnelles, consigner).
  - `docs/indicateurs.md` : définition des 3 indicateurs (SC-005) et tableau hebdomadaire.
  - Étiquettes GitHub : `signalement`, `a-trier`, `erreur-position`, `source-manquante`,
    `formulation`, `bug`, `hors-perimetre`.
- **Rationale**: tout reste versionné et relu par PR (Principe I) ; le journal suit la même
  porte que les données.
- **Alternatives considered**: journal généré depuis les messages de commit (bruit technique,
  pas de lien vers les signalements).

## R14 — Mentions légales, confidentialité, contact, pied de page (FR-005)

- **Decision**: pages statiques `/mentions-legales` (éditeur Adrien Guémy, particulier sans
  activité commerciale ; hébergeur Vercel Inc. avec son adresse postale recopiée de la page légale de Vercel à la
  rédaction ; contact ; directeur de la publication), `/confidentialite` (ce qui est mesuré,
  ce qui ne l'est jamais, durée, droits, opposition) ; contact par `mailto:` vers
  `radar.presidentielle.2027@gmail.com` affiché dans le pied de page et les deux pages. Le pied
  de page actuel pointe vers `/a-propos`, **page inexistante** (lien mort constaté) : il est
  remplacé par Méthodologie · Journal · Mentions légales · Confidentialité · Contact.
- **Rationale**: LCEN art. 6-III (identification de l'éditeur et de l'hébergeur) ; textes
  dans les messages i18n (Principe VI).
- **Alternatives considered**: page « À propos » regroupant tout (moins lisible pour qui cherche
  les mentions obligatoires).

## Taux de couverture affiché (FR-004)

- **Decision**: le bundle publié porte déjà `candidates[].coverage` (part des questions actives
  où le candidat a une position, ex. Batho 0,379 = 33/87). `InsufficientList` reçoit un champ
  `coverage` par ligne et un texte explicatif révisé ; aucune règle ni donnée ne change.
- **Rationale**: même valeur que le rapport `data/reports/couverture-v6.md`, sans calcul nouveau.
