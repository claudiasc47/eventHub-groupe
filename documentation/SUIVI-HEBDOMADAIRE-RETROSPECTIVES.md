# Suivi hebdomadaire et rétrospectives — EventHub

> **Période couverte :** à partir du 6 novembre 2026  
> **Dernière mise à jour :** 4 décembre 2026
> **Équipe :** Claudia / Arnaud / Kenzo / Robin / Chloé

## Objectif du document

Ce document garde une trace de l’avancement du projet, des objectifs annoncés et atteints, des décisions prises, des difficultés rencontrées et des améliorations retenues lors des rétrospectives. Il sert de mémoire commune à l’équipe et permet de comparer les objectifs prévus aux résultats observés.

Les éléments ci-dessous reprennent les informations communiquées par l’équipe et les décisions déjà consignées dans les documents du projet. Les informations qui restent à confirmer sont signalées comme telles : elles pourront être complétées lors de la prochaine revue.

## Repères du projet

EventHub est une application de gestion d’événements et de réservations. Le périmètre technique retenu est une application React/Vite, une API NestJS et une base de données PostgreSQL. Les principales fonctionnalités du MVP concernent les utilisateurs, les événements et les réservations. Les choix d’architecture et de modèle de données sont détaillés dans les [décisions d’architecture](../docs/adr/ADR-001-architecture-spa-api-unifiee.md) et le [modèle de données](../docs/adr/ADR-002-modele-donnees-simplifie.md). Le [contrat d’API](./Contrat-API-v0.1-EventHub.md) décrit les parcours et échanges attendus entre le Front et le Back.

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


### Du 24 Novembre au 6 Décembre — Sprint 2

**Objectif de la période :**  
Mettre en place un parcours de réservation fonctionnel et faciliter la recherche d’événements grâce à des filtres, notamment par lieu et par date.

**Travaux prévus**

- Implémenter les filtres de recherche des événements côté Back, puis les intégrer à l’interface Front.
- Permettre aux utilisateurs de réserver des places et d’annuler une réservation.
- Gérer la quantité de places réservées et mettre à jour le nombre de places restantes.

**Travaux réalisés**

- Le Back expose les filtres combinables de recherche (texte, catégorie, lieu et dates), la pagination et le tri du catalogue. Les tests du service couvrent notamment les filtres de lieu et de dates.
- Le parcours de réservation est disponible depuis le détail d’un événement publié : choix d’une quantité, confirmation et affichage des places restantes. Le Back enregistre la réservation et décrémente le stock dans une transaction.
- La page « Mes réservations » affiche les réservations du compte et permet d’annuler une réservation confirmée. L’annulation libère les places ; une réservation déjà annulée ne les libère pas une seconde fois.
- **Limite constatée dans la vérification actuelle :** la route d’accueil affiche encore un écran provisoire pour le catalogue. Le parcours de recherche côté interface n’est donc pas accessible depuis cette page dans l’état présent du dépôt.

**Décisions prises**

- Une réservation porte sur une quantité de places et est confirmée immédiatement, sans type de billet ni paiement dans le MVP ([contrat d’API](./Contrat-API-v0.1-EventHub.md), décision D4).
- Les réservations sont liées au compte connecté ; l’annulation est réservée à leur propriétaire. La mise à jour du stock est faite avec la réservation dans une transaction afin d’éviter de dépasser la capacité.
- Les filtres de dates portent sur la date de début de l’événement ; leurs bornes sont inclusives. Les filtres peuvent être combinés ([contrat d’API](./Contrat-API-v0.1-EventHub.md), section « Catalogue »).

**Difficultés, dépendances ou risques**

- Le branchement de l’interface de recherche au catalogue reste à faire dans le checkout actuel : l’écran d’accueil est encore provisoire. Cela empêche de valider le parcours de découverte depuis l’application, même si les filtres du Back sont présents.

**Prochaines étapes**

- Remplacer l’écran provisoire à l’accueil par le catalogue avec filtres et le relier à l’API avant la clôture prévue le 6 décembre.
- Vérifier en intégration le parcours catalogue → détail → réservation → annulation, ainsi que la cohérence du stock.

### Rétrospective de la période

- **À poursuivre :** s’appuyer sur le contrat d’API partagé pour faire correspondre les réponses du Back aux parcours Front.
- **À améliorer :** intégrer les écrans livrés dans le routage courant et vérifier leur accessibilité depuis le parcours utilisateur, en particulier le catalogue.
- **À creuser :** ajouter une vérification d’intégration couvrant une réservation, l’annulation et la mise à jour des places restantes.
- **Actions retenues :** Creation de test end to end pour verifier les intégrations principales et verifier l'accessibilité du site.

## Règles de mise à jour

1. Ajouter les faits au fil de l’eau ou à la fin de chaque revue, en indiquant la date.
2. Garder une trace des objectifs initiaux même lorsqu’ils changent ; ajouter la décision et sa raison au lieu de réécrire l’historique.
3. Relier autant que possible les éléments aux user stories, tickets, pull requests, tests ou documents concernés.
4. Distinguer clairement une décision validée d’une proposition ou d’un point encore à arbitrer.
5. Pour chaque action de rétrospective, indiquer un responsable, une échéance et un statut, puis vérifier son avancement à la revue suivante.
