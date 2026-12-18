EventHub : epics, user stories et planning

1. Epics

| **ID** | **Epic** | **Description** | **User stories** |
| --- | --- | --- | --- |
| EP-01 | Authentification et comptes | Inscription, connexion et sécurisation de l'accès à la plateforme. | US-01, US-02 |
| EP-02 | Catalogue et découverte | Recherche, filtrage et visualisation des événements par les participants. | US-03, US-04 |
| EP-03 | Billetterie et réservation | Réservation de billets, gestion du délai de paiement et affichage des QR codes. | US-05, US-06, US-07 |
| EP-04 | Paiement et remboursement | Traitement des paiements, annulations et remboursements, historique et favoris. | US-08, US-09 |
| EP-05 | Gestion des événements (organisateur) | Création, modification, publication, annulation et statistiques des événements. | US-10, US-11, US-12 |
| EP-06 | Administration de la plateforme | Gestion des rôles, modération, catégories et rapports. | US-13, US-14, US-15 |
2. User stories



| **ID** | **Acteur** | **User story** | **Critères d'acceptation** |
| --- | --- | --- | --- |
| US-01 | Visiteur | En tant que visiteur, je veux créer un compte avec mon mail, mon pseudo, mon nom, mon téléphone et ma date de naissance, afin de réserver des billets. | Le mail doit être unique. Le mot de passe est stocké de manière sécurisée. Un email de confirmation est envoyé. |
| US-02 | Participant | En tant que participant, je veux me connecter avec mes identifiants, afin d'accéder à mon espace personnel. | Un jeton JWT est renvoyé en cas de succès. Un code 401 est renvoyé si les identifiants sont invalides. |
| US-03 | Participant | En tant que participant, je veux rechercher des événements et les filtrer par date, lieu, catégorie ou prix, afin de trouver ce qui m'intéresse. | Les résultats se mettent à jour après chaque filtre. Un message s'affiche si aucun événement ne correspond. |
| US-04 | Participant | En tant que participant, je veux visualiser les événements à venir dans un calendrier, afin de planifier mes sorties. | Les événements apparaissent à leur date de début. Un clic sur un événement ouvre son détail. |
| US-05 | Participant | En tant que participant, je veux choisir un type de billet et une quantité puis réserver, afin d'assister à un événement. | La réservation est refusée si le stock est insuffisant. Une réservation en attente est créée avec le statut EN_ATTENTE. |
| US-06 | Participant | En tant que participant, je veux payer ma réservation dans les 15 minutes, afin de garantir mes places. | Passé le délai, la réservation est annulée et le stock restauré. Un paiement refusé annule la réservation et notifie l'utilisateur. |
| US-07 | Participant | En tant que participant, je veux afficher mon billet avec son QR code, afin de le présenter à l'entrée. | Le billet n'est accessible qu'après paiement confirmé. Le statut du billet (valide, utilisé, annulé) est visible. |
| US-08 | Participant | En tant que participant, je veux annuler une réservation et être remboursé, afin de ne pas perdre mon argent si je ne peux pas venir. | Le remboursement est initié auprès du prestataire de paiement. Le billet passe au statut REMBOURSÉ une fois le remboursement confirmé. |
| US-09 | Participant | En tant que participant, je veux consulter mon historique de paiements et gérer mes favoris, afin de suivre mes activités et retrouver mes événements préférés. | Les paiements sont listés par date avec leur statut. Un événement ajouté aux favoris apparaît dans une liste dédiée. |
| US-10 | Organisateur | En tant qu'organisateur, je veux créer un événement avec titre, description, date, lieu, capacité et catégorie, puis le publier, afin de le rendre visible. | L'événement est en brouillon tant qu'il n'est pas publié. Le brouillon n'est visible que par son organisateur ; une fois publié, l'événement apparaît dans le catalogue. |
| US-11 | Organisateur | En tant qu'organisateur, je veux modifier ou annuler un événement, afin de tenir mon catalogue à jour. | Une modification est visible dans le catalogue dès son enregistrement. Une annulation déclenche le remboursement automatique des billets concernés. |
| US-12 | Organisateur | En tant qu'organisateur, je veux consulter les réservations et les statistiques de mes événements, afin de suivre leur succès. | Les données sont filtrées par événement. Le nombre de billets vendus et le chiffre d'affaires sont affichés. |
| US-13 | Administrateur | En tant qu'administrateur, je veux gérer les comptes et attribuer les rôles (participant, organisateur, administrateur), afin de contrôler les droits d'accès. | Un changement de rôle est effectif dès la reconnexion. Toute modification est journalisée. |
| US-14 | Administrateur | En tant qu'administrateur, je veux modérer les événements et gérer les catégories, afin de garantir la qualité du catalogue. | Un événement signalé peut être suspendu. Une catégorie utilisée ne peut pas être supprimée. |
| US-15 | Administrateur | En tant qu'administrateur, je veux générer des rapports et des statistiques sur la plateforme, afin de piloter l'activité. | Le rapport couvre une période choisie. Il peut être exporté au format CSV. |
3. Planning par sprint

| **Sprint** | **Epics** | **User stories** | **Objectif du sprint** |
| --- | --- | --- | --- |
| Sprint 1 | EP-01, EP-05 | US-01, US-02, US-10 | Un organisateur peut créer un événement, un utilisateur peut s'inscrire et se connecter |
| Sprint 2 | EP-02, EP-03 (début) | US-03, US-04, US-05 | Un participant peut trouver un événement et réserver des billets |
| Sprint 3 | EP-03 (fin), EP-04, EP-05 (fin) | US-06, US-07, US-08, US-09, US-11 | Paiement dans le délai, billet avec QR code, remboursement |
| Sprint 4 | EP-05 (fin), EP-06 | US-12, US-13, US-14, US-15 | Statistiques, administration, finalisation et tests |

4. Tâches du Sprint 1

Sprint 1 : US-01, US-02, US-10. Fondations : Utilisateurs et Événements, API Gateway, Docker Compose et chaîne de tests.

| **ID** | **Tâche** | **US liée** | **Responsable**  |
| --- | --- | --- | --- |
| T-01 | Initialiser le dépôt GitHub, la structure des branches et la règle de Squash Merge | Transverse | Tout le monde |
| T-04 | Mettre en place la configuration TypeORM ou Prisma et les fichiers .env pour chaque base | Transverse | Back |
| T-06 | Mettre en place l'API Gateway avec le routage /users et /events | Transverse | Back |
| T-07 | Créer l'entité User (mail unique, pseudo, nom, téléphone, date de naissance, mot de passe haché, rôle) | US-01 | Back |
| T-08 | Implémenter POST /users/register avec validation des DTO et hachage du mot de passe | US-01 | Back |
| T-09 | Envoyer l'email de confirmation à l'inscription (provisoirement, via un fournisseur de test ou un log) | US-01 | Back |
| T-10 | Implémenter POST /auth/login avec génération d'un JWT | US-02 | Back |
| T-11 | Ajouter le guard JWT dans l'API unique (ADR-001): 401 si le token est absent ou invalide | US-02 | Back |
| T-12 | Créer les entités Event, Category et Location, puis les DTO associés | US-10 | Back |
| T-13 | Implémenter POST /events (brouillon par défaut) et PATCH /events/{id} avec { status: "PUBLISHED" } | US-10 | Back |
| T-14 | Vérifier via GET /events que seul un événement publié est visible par les participants | US-10 | Back |
| T-15 | Écrire les tests unitaires (Jest) et contrôleurs Utilisateurs et Événements | US-01, US-02, US-10 | Back |
| T-16 | Écrire la collection Postman des trois parcours (inscription, connexion, création d'événement) | US-01, US-02, US-10 | Front ou Back |
| T-17 | Démarrer le front (React et TypeScript) avec les pages d'inscription, de connexion et de création d'événement | US-01, US-02, US-10 | Front |
5. Tâches du Sprint 2

Sprint 2 : US-03, US-04, US-05. Découverte et réservation jusqu'au statut EN_ATTENTE.

| **ID** | **Tâche** | **US liée** | **Responsable**  |
| --- | --- | --- | --- |
| T-18 | Générer la Billetterie (NestJS) avec la structure src/ | Transverse | Back |
| T-19 | Créer les entités Ticket, TicketType (code, nom, prix, quantité) et Reservation (statut) | US-05 | Back |
| T-20 | Ajouter les filtres au GET /events : date, lieu, catégorie, prix, avec pagination | US-03 | Back |
| T-21 | Appeler GET /events/:id depuis la Billetterie avant chaque réservation pour vérifier la capacité et le statut de l'événement | US-05 | Back |
| T-22 | Implémenter la page de recherche avec les champs de filtre et la liste de résultats | US-03 | Front |
| T-23 | Gérer l'état « aucun résultat » et la mise à jour des résultats après chaque filtre | US-03 | Front |
| T-24 | Ajouter GET /events/:id et l'affichage du détail d'un événement | US-04 | Back |
| T-25 | Implémenter la vue calendrier (grille mensuelle, événements placés à leur date de début) | US-04 | Front |
| T-26 | Rendre les événements du calendrier cliquable vers la page de détail | US-04 | Front |
| T-27 | Implémenter POST /tickets/book : vérification du stock, création de la réservation EN_ATTENTE, refus si stock insuffisant | US-05 | Back |
| T-28 | Implémenter le sélecteur de type de billet et de quantité sur la page de détail, puis l'appel à POST /tickets/book | US-05 | Front |
| T-29 | Retourner l'identifiant de réservation et la date limite de paiement (15 minutes) pour que le front enchaîne vers la page de paiement | US-05 | Back |
| T-30 | Écrire les tests unitaires (Jest) et des filtres d'événements | US-03, US-05 | Back |
| T-31 | Mettre à jour la collection Postman avec les parcours recherche, calendrier et réservation | US-03, US-04, US-05 | Front ou Back |
6. Tâches du Sprint 3

Sprint 3 : US-06, US-07, US-08, US-09, US-11

| **ID** | **Tâche** | **US liée** | **Responsable**  |
| --- | --- | --- | --- |
| T-34 | Implémenter la tâche planifiée (@nestjs/schedule) dans la Billetterie qui annule les réservations EN_ATTENTE de plus de 15 minutes et restaure le stock | US-06 | Back |
| T-35 | Implémenter POST /payments avec vérification du montant et de la devise, retour d'un statut explicite et clé d'idempotence | US-06 | Back |
| T-36 | Appeler la Billetterie depuis le Paiement pour confirmer la réservation (PATCH /tickets/reservations/:id/confirm), déduire le stock et générer le billet | US-06 | Back |
| T-37 | Gérer le paiement refusé : annulation de la réservation côté Billetterie, puis appel à POST /notifications | US-06 | Back |
| T-38 | Implémenter le POST /notifications interne (email et push, avec fournisseur de test ou log) | US-06, US-08 | Back |
| T-39 | Page de paiement avec compte à rebours de 15 minutes et gestion de l'expiration | US-06 | Front |
| T-40 | Générer le QR code à la confirmation du billet et exposer GET /tickets/:id | US-07 | Back |
| T-41 | Page « Mes billets » avec QR code, statut (valide, utilisé, annulé) et contrôle que le billet appartient à l'utilisateur connecté | US-07 | Front |
| T-42 | Implémenter POST /tickets/:id/cancel qui appelle directement POST /payments/:id/refund | US-08 | Back |
| T-43 | Passer le billet en REMBOURSÉ après confirmation du remboursement, et en ERREUR_REMBOURSEMENT en cas d'échec | US-08 | Back |
| T-44 | Page d'annulation de réservation avec demande de remboursement | US-08 | Front |
| T-45 | Implémenter GET /payments/history (liste par date avec statut) et GET /users/me/favorites | US-09 | Back |
| T-46 | Page historique des paiements et liste des favoris | US-09 | Front |
| T-47 | Implémenter PATCH /events/:id et POST /events/:id/cancel, qui appelle la Billetterie puis le Paiement pour annuler les billets et lancer les remboursements | US-11 | Back |
| T-48 | Page de modification et d'annulation d'un événement pour l'organisateur | US-11 | Front |
| T-49 | Tests Jest des Paiement, Notifications et des appels de remboursement, plus collection Postman des parcours paiement et remboursement | Transverse | Front ou Back |

7. Tâches du Sprint 4

Sprint 4 : US-12, US-13, US-14, US-15. Administration et finalisation, appels REST directs.

| **ID** | **Tâche** | **US liée** | **Responsable**  |
| --- | --- | --- | --- |
| T-50 | Implémenter GET /events/:id/stats dans la Billetterie (billets vendus, chiffre d'affaires) en interrogeant le Paiement | US-12 | Back |
| T-51 | Page statistiques de l'organisateur avec filtre par événement et indicateurs (billets vendus, chiffre d'affaires) | US-12 | Front |
| T-52 | Ajouter le rôle à l'entité User et implémenter PATCH /users/:id/role réservé aux administrateurs | US-13 | Back |
| T-53 | Mettre à jour le guard de l'API Gateway pour lire le rôle dans le JWT et contrôler l'accès aux routes admin | US-13 | Back |
| T-55 | Page de gestion des utilisateurs et des rôles pour l'administrateur | US-13 | Front |
| T-56 | Implémenter PATCH /events/:id/suspend pour suspendre un événement signalé, et GET /events?statut=signale pour lister les événements à modérer | US-14 | Back |
| T-57 | Implémenter le CRUD des catégories (/categories) avec refus de suppression si la catégorie est utilisée | US-14 | Back |
| T-58 | Page de modération des événements et de gestion des catégories | US-14 | Front |
| T-59 | Implémenter GET /reports?from=&to= avec filtre sur la période et export CSV | US-15 | Back |
| T-60 | Ajouter un bouton d'export CSV et un sélecteur de période dans la page administrateur | US-15 | Front |
| T-61 | Tests Jest des nouvelles fonctionnalités (rôles, catégories, rapports) et tests de la gestion des droits dans le guard | Transverse | Back |
| T-63 | Mise à jour de la documentation : README, guide d'installation (docker compose up), et mise à jour du PDF et des diagrammes pour les appels REST directs | Transverse | Tout le monde |
| T-64 | Préparation de la restitution de 3 minutes par équipe (schéma d'architecture, tableau écrans et endpoints, dépendances Front/Back) | Transverse | Tout le monde |

