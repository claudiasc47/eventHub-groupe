# Suivi hebdomadaire et rétrospectives — EventHub

> **Période couverte :** à partir du 6 novembre 2026  
> **Dernière mise à jour :** 18 décembre 2026
> **Équipe :** Claudia / Arnaud / Kenzo / Robin / Chloé

## Objectif du document

Ce document garde une trace de l’avancement du projet, des objectifs annoncés et atteints, des décisions prises, des difficultés rencontrées et des améliorations retenues lors des rétrospectives. Il sert de mémoire commune à l’équipe et permet de comparer les objectifs prévus aux résultats observés.

Les éléments ci-dessous reprennent les informations communiquées par l’équipe et les décisions déjà consignées dans les documents du projet. Les informations qui restent à confirmer sont signalées comme telles : elles pourront être complétées lors de la prochaine revue.

## Repères du projet

EventHub est une application de gestion d’événements et de réservations. Le périmètre technique retenu est une application React/Vite, une API NestJS et une base de données PostgreSQL. Les principales fonctionnalités du MVP concernent les utilisateurs, les événements et les réservations. Les choix d’architecture et de modèle de données sont détaillés dans les [décisions d’architecture](../docs/adr/ADR-001-architecture-spa-api-unifiee.md) et le [modèle de données](../docs/adr/ADR-002-modele-donnees-simplifie.md). Le [contrat d’API](./Contrat-API-v0.1-EventHub.md) décrit les parcours et échanges attendus entre le Front et le Back. Les [user stories et le planning](./EventHub_Epics_User_Stories_Planning.md) précisent les besoins et leur répartition ; leur priorité est synthétisée dans le [MOSCOW](./MOSCOW.md).

## Historique des comptes rendus

### Du 6 au 13 novembre 2026 — Cadrage et préparation

**Objectif de la période :** organiser le travail avant le premier sprint et établir une base commune pour le développement.

**Travaux rapportés**

- Définition des user stories et clarification des besoins à couvrir.
- Répartition des rôles et des responsabilités au sein de l’équipe.
- Création des sprints et organisation des premiers travaux.
- Création du schéma de la base de données.

**Résultats et repères**

- Le contrat d’API v0.1 a été validé par l’équipe le 13 novembre.
- Le choix d’une application Front React/Vite, d’une API NestJS unifiée et d’une base PostgreSQL a été consigné dans l’ADR-001 du 13 novembre.

**Points à compléter lors d’une prochaine revue**

- Référencer le backlog et les user stories retenues, avec leurs critères d’acceptation.
- Préciser la répartition des rôles et les responsables de chaque sujet.
- Ajouter les dates et objectifs prévus pour chaque sprint.

### Du 13 au 22 novembre 2026 — Sprint 1

**Objectif de la période :** mettre en place les fondations de l’application et démarrer les fonctionnalités cœur.

**Travaux prévus ou rapportés**

- Création et configuration de la base de données.
- Gestion des utilisateurs.
- Création d’événements.

**Décision de conception pendant le sprint**

- Le modèle relationnel a été simplifié autour de cinq tables : `users`, `locations`, `categories`, `events` et `bookings`. Cette décision est documentée dans l’ADR-002 du 20 novembre.

**Bilan**

- État d’avancement détaillé des fonctionnalités : 
        - Inscription et connexion d'un utilisateur fonctionnel (front et back)
        - Creation d'un evenement fonctionnel cote back uniquement


### 23 novembre 2026 — Objectifs de clôture du Sprint 1

**Objectif annoncé :** terminer le Sprint 1.

**Travaux visés**

- Finaliser l’envoi d’un email de confirmation après l’inscription.
- Réaliser les tests de l’application et corriger les anomalies bloquantes.
- Réaliser la page web pour la création d'evènements 

**Résultat de la journée :**

- Le parcours d’inscription fonctionne de bout en bout et le résultat attendu est visible par l’utilisateur.
- Les tests prévus sont exécutés ; leurs résultats et les éventuels échecs sont consignés.
- Les user stories du sprint sont classées comme terminées ou reportées.


## Rétrospective du Sprint 1

### Ce qui a bien fonctionné

- La coordination entre le Front et le Back a permis de commencer le développement de l’interface avec des données fictives pendant la mise en place de l’API, sans bloquer l’avancement de l’équipe.

### Ce qui a été difficile ou a ralenti l’équipe

- Le démarrage du projet et l’organisation du travail en parallèle ont rendu la coordination initiale plus exigeante, notamment pour que chacun puisse avancer sans dépendre des autres.

### Ce que nous avons appris

- Une communication plus régulière sur l’avancement, les besoins et les blocages permettrait de gagner du temps et de mieux s’entraider.

### Bilan du sprint

| Indicateur | Bilan |
| --- | --- |
| Tests automatisés recensés à la clôture | 113 cas (52 Back et 61 Front, répartis sur 17 fichiers) |
| Anomalies restantes | 0 |
| Objectif du sprint atteint ? | OUI |


### Du 24 novembre au 6 décembre 2026 — Sprint 2

**Objectif de la période :**  
Permettre aux participants de trouver un événement et de réserver des places depuis l’application.

**Travaux prévus**

- **US-03 :** implémenter les filtres de recherche côté Back et les intégrer à l’interface Front.
- **US-04 :** afficher les événements dans un calendrier et permettre l’accès à leur détail.
- **US-05 :** réserver une quantité de places et pouvoir annuler une réservation.

**Travaux réalisés**

- **US-03 — recherche d’événements :** nous avons ajouté les filtres par texte, catégorie, lieu et dates, ainsi que la pagination et le tri. Les critères de recherche restent visibles dans l’adresse de la page.
- **US-04 — calendrier :** nous avons réalisé une vue mensuelle qui permet d’ouvrir la page de détail d’un événement ([PR #127](https://github.com/claudiasc47/eventHub-groupe/pull/127)).
- **US-05 — réservation :** un participant peut réserver une quantité de places pour un événement publié. La réservation est confirmée immédiatement et le nombre de places restantes est mis à jour. La page « Mes réservations » permet aussi d’annuler une réservation.
- Nous avons ajouté des tests E2E pour vérifier la réservation, la concurrence sur la dernière place et l’annulation. Ces tests sont lancés dans la CI ([PR #130](https://github.com/claudiasc47/eventHub-groupe/pull/130)).

**Décisions prises**

- La réservation est liée au compte connecté et porte sur une quantité de places. Elle est confirmée dès sa création.
- Seul le propriétaire peut annuler une réservation. Les places sont rendues disponibles lors de l’annulation.
- Les filtres de dates utilisent la date de début de l’événement et peuvent être combinés.

**Difficultés, dépendances ou risques**

- Nous devions vérifier que les changements de stock restent corrects lorsque plusieurs réservations sont faites en même temps.

**Prochaines étapes**

- Continuer à tester le parcours complet : catalogue, détail, réservation et annulation.
- Vérifier la cohérence du nombre de places après plusieurs réservations et annulations.

### Rétrospective de la période

- **Ce qui a bien fonctionné :** l’équipe a pu avancer sur le catalogue, le calendrier et les réservations en parallèle. Les tests E2E vérifient les principaux cas du parcours.
- **Ce qui a été difficile :** il a fallu s’assurer que l’interface et l’API géraient les réservations et les places restantes de la même façon.
- **Ce que nous avons appris :** tester le parcours complet aide à repérer les problèmes qui ne sont pas visibles en vérifiant chaque fonctionnalité séparément.
- **Actions retenues :** poursuivre les tests du parcours complet et vérifier systématiquement le stock après une réservation ou une annulation.

| Indicateur | Bilan |
| --- | --- |
| US-03 — recherche et filtres | Réalisée |
| US-04 — calendrier | Réalisée |
| US-05 — réservation et annulation | Réalisée |
| Objectif du sprint atteint ? | OUI |

### Avancement observé en Sprint 3 — 11 décembre

- **Modération et catégories :** les administrateurs peuvent suspendre ou rétablir un événement et gérer les catégories ([PR #134](https://github.com/claudiasc47/eventHub-groupe/pull/134)).
- **Signalements :** le Back dispose d’un modèle de données et d’une liste agrégée destinée à aider les administrateurs à repérer les événements concernés ([PR #132](https://github.com/claudiasc47/eventHub-groupe/pull/132)). La création d’un signalement par un participant, depuis l’API et l’interface, reste à compléter.
- **Storybook :** nous avons documenté 8 composants avec 46 stories, incluant les thèmes clair et sombre, des formats mobiles et des vérifications d’accessibilité. Les tests et la construction Storybook passent selon la [PR #133](https://github.com/claudiasc47/eventHub-groupe/pull/133).

**Prochaines étapes**

- Terminer le parcours de signalement depuis l’interface participant.
- Résoudre les conflits de la PR Storybook, puis l’intégrer.

## Règles de mise à jour

1. Ajouter les faits au fil de l’eau ou à la fin de chaque revue, en indiquant la date.
2. Garder une trace des objectifs initiaux même lorsqu’ils changent ; ajouter la décision et sa raison au lieu de réécrire l’historique.
3. Relier autant que possible les éléments aux user stories, tickets, pull requests, tests ou documents concernés.
4. Distinguer clairement une décision validée d’une proposition ou d’un point encore à arbitrer.
5. Pour chaque action de rétrospective, indiquer un responsable, une échéance et un statut, puis vérifier son avancement à la revue suivante.

### 18 décembre 2026 — Point d’avancement

**Objectif du point :** finaliser la validation de Storybook et poursuivre le développement Front afin de réserver du temps aux tests.
