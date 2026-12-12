# Rafiq : covoiturage étudiant (Angular 22 + Tailwind CSS 4)

 Ce Projet est réalisé par Eya Driss et Asma Charfeddine T-IINFO TD1

## 1. Concept du projet

**Problème.** Beaucoup d'étudiants tunisiens font chaque semaine le même trajet entre leur ville et leur faculté (Sfax, Tunis, Sousse, Monastir...). Les solutions actuelles sont les groupes Facebook, les appels et les louages qui attendent d'être pleins. Il n'existe pas d'endroit simple pour voir les trajets disponibles et réserver une place.

**Idée.** Rafiq met en relation deux profils :

- **le passager** : il cherche un trajet (départ, arrivée, tri par prix ou par date), consulte le détail et réserve une ou plusieurs places ;
- **le conducteur** : il publie ses trajets, les modifie, les supprime et suit les places restantes.

**Principe technique.** Application front-end Angular (composants standalone, signaux) qui communique avec une fausse API REST (`json-server`) contenant trois entités liées : `drivers`, `rides` et `bookings`. Un conducteur possède plusieurs trajets (relation 1 → N) et chaque réservation pointe vers un trajet.

## 3. Fonctionnalités

**Côté passager**
- Liste des trajets avec filtres (départ, arrivée, tri, masquer les complets), synchronisés avec l'URL : on peut recharger ou partager le lien sans perdre sa recherche.
- Page de détail d'un trajet et formulaire de réservation.
- Réservation : le nombre de places diminue, un message de confirmation s'affiche et un badge dans la barre de navigation compte les réservations.
- Page « Mes réservations » avec le total à payer et l'annulation.

**Côté conducteur (espace protégé)**
- Choix du profil conducteur à la connexion.
- Liste de ses propres trajets uniquement.
- Publication, modification et suppression d'un trajet.
- Confirmation avant de quitter un formulaire modifié mais non enregistré.

**Général**
- Page 404, barre de chargement pendant les navigations, messages d'erreur si l'API est indisponible.

