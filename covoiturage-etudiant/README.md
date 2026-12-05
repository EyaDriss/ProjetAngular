# Rafiq — covoiturage étudiant (Angular 22 + Tailwind CSS 4)

Application de covoiturage entre étudiants tunisiens : trouver un trajet, réserver des places, proposer un trajet.
Projet Angular réalisé selon le barème du cours (TP1 à TP7).

## Lancer le projet

Prérequis : Node.js 20+ (ou plus récent) et Angular CLI (`npm i -g @angular/cli`, facultatif : `npx ng` suffit).

```bash
npm install          # une seule fois
npm run api          # terminal 1 : json-server sur http://localhost:3000
ng serve             # terminal 2 : application sur http://localhost:4200
```

| Commande | Rôle |
|---|---|
| `npm run api:reset` | Repart des données de départ (`db.seed.json`) puis lance json-server |
| `ng test` | Lance les 51 tests unitaires (Vitest) |
| `ng build` | Build de production dans `dist/` |

`npm run api` décale automatiquement dans le futur les trajets dont la date est passée, pour que la démo reste cohérente le jour de la présentation.
Si l'API n'est pas lancée, l'application affiche un message clair au lieu de planter.
Si tu viens d'une ancienne version du projet, lance une fois `npm run api:reset` (la base contient maintenant une entité `drivers`).

## Fonctionnalités

- **Trajets** : liste avec filtres (départ, arrivée, tri, masquer les complets) **synchronisés avec l'URL**, détail, réservation.
- **Réservation** : décrémente les places, toast, badge dans la navbar ; **Mes réservations** avec total et annulation.
- **Espace conducteur** (protégé) : on choisit son profil conducteur, puis on voit **ses** trajets, on en publie, modifie ou supprime.
- **Page 404**, barre de chargement pendant les navigations.

## Où trouver chaque point du barème

| Critère | Où dans le code |
|---|---|
| **Composants (min. 4)** | 14 composants : `Navbar`, `Toast`, `NavigationProgress`, `NotFound`, `Login`, `RideList`, `RideCard`, `SeatsBadge`, `BookButton`, `RideDetail`, `BookingForm`, `RideForm`, `MyBookings`, `DriverLayout`, `DriverRides` |
| **Composants imbriqués** | `RideList` → `RideCard` → `SeatsBadge` + `BookButton` ; `RideDetail` → `BookingForm` + `SeatsBadge`. Parent → enfant avec `input()`, enfant → parent avec `output()` (`reserve`, `pressed`, `booked`) |
| **Services partagés** | `core/services/` : `RideService`, `BookingService`, `DriverService`, `AuthService`, `NavigationService`, `NotificationService`. Tous en `providedIn: 'root'`. **Un service qui appelle un service** : `BookingService` → `RideService` + `NotificationService` ; `AuthService` et `NavigationService` → `NotificationService` |
| **Services HTTP (json-server)** | `RideService`, `BookingService`, `DriverService` : GET, GET par id, GET filtré (`?from=Sfax`), POST, PATCH, DELETE sur `rides`, `bookings`, `drivers` |
| **Formulaires + validation** | **Template-driven** : `BookingForm` (`ngModel`, `ngForm`, `ngModelGroup`, `required`, `minlength`, `pattern`, `min`, `max`). **Reactive** : `RideForm` (`FormBuilder`, `FormGroup`, `Validators`, validators personnalisés, création **et** modification, `reset()`). **Formulaire entre deux entités** : dans `RideForm`, la liste déroulante « Conducteur » est alimentée par `DriverService` ; le trajet enregistre `driverId` (relation Driver 1 → N Ride). Formulaire simple : filtres de `RideList`, formulaire de `Login` |
| **Routing (TP7)** | Voir le tableau ci-dessous |
| **Pipes** | Personnalisés : `seatsLeft`, `priceTnd`, `timeUntil`, `initials`. Prédéfinis : `date` (locale `fr`), `async` |
| **Directives** | Personnalisées : `appFullRide` (`host`), `appHighlight` (`@HostListener`). Prédéfinies : `ngClass`, `ngStyle`, `@if` / `@for` / `@empty` / `@let`, `ngModel`, `formGroup`… |
| **Design** | Tailwind CSS 4 : palette « louage » dans `styles.css` (`@theme`), responsive, états hover / focus / disabled, toasts, barre de chargement |
| **Clarté du code** | Dossiers `core/` (modèles, services, guards, resolvers), `shared/`, `features/` ; interfaces TypeScript ; logique métier dans les services |
| **Tests** | 51 tests : pipes, validators, directives, services HTTP, guards, resolvers, événements du routeur, query params, composants |

### TP7 Routage : objectif par objectif

| Objectif | Implémentation |
|---|---|
| `routerLink` et `router-outlet` | `Navbar`, `App`, `DriverLayout` ; `routerLinkActive` ; lien relatif `['../edit', id]` dans `DriverRides` |
| Paramètres de route | `rides/:id` et `driver/edit/:id` (`ActivatedRoute`) |
| **Query params** | `RideList` : `/rides?from=Sfax&to=Tunis&sort=price&available=true` (lus dans `route.snapshot.queryParamMap`, réécrits avec `router.navigate([], { queryParams, queryParamsHandling: 'merge' })`) ; lien `[queryParams]` dans `RideDetail` |
| Routes enfants | `/driver` → `rides`, `add`, `edit/:id` (`DriverLayout` + `router-outlet` imbriqué) |
| Page 404 | `**` → `NotFound` |
| **Événements du routeur** | `NavigationService` : `NavigationStart`, `NavigationEnd`, `NavigationCancel`, `NavigationError`, `NavigationSkipped` → signal `navigating` affiché par `NavigationProgress` |
| Lazy loading | `loadChildren` vers `features/driver/driver.routes.ts` |
| **Guard** | `authGuard` (`canActivate`) sur `/driver` : redirige vers `/login?returnUrl=…` ; `unsavedChangesGuard` (`canDeactivate`) sur `add` et `edit/:id` : confirmation si le formulaire est modifié |
| **Resolver** | `rideResolver` (`rides/:id`, `driver/edit/:id`) et `driversResolver` (`login`, `driver/add`, `driver/edit/:id`) : données chargées avant l'affichage de la page |

Aussi : `redirectTo` avec `pathMatch: 'full'`, `title` par route, adresse de retour `returnUrl` filtrée (adresses internes uniquement).

## Scénario de démonstration (4 minutes)

1. **Liste** `/rides` : filtre « sfax », tri par prix → regarde l'URL se mettre à jour (query params) ; recharge la page, les filtres sont conservés.
2. **Détail** : clic sur « Réserver » (resolver) → formulaire vide (erreurs), puis réservation : toast, places mises à jour, badge de la navbar.
3. **Espace conducteur** : clic → redirigé vers `/login` (guard) → choisis « Ahmed Ben Salah » → tu reviens sur `/driver/rides` avec ses 2 trajets.
4. **Modifier** un trajet : change un champ puis « Annuler » → confirmation (guard `canDeactivate`). Change le conducteur dans la liste déroulante et enregistre.
5. **Nouveau trajet** : conducteur présélectionné, erreurs (départ = arrivée, date passée…), publication.
6. **Se déconnecter** puis ouvrir `/driver/add` : retour au login. URL inconnue : page 404.

## Questions de cours : réponses courtes

- **`input()` / `output()`** : `input()` reçoit une donnée du parent (signal en lecture seule) ; `output()` émet un événement vers le parent (`emit`). Ancienne syntaxe : `@Input` / `@Output` + `EventEmitter`.
- **Injection de dépendances** : Angular demande l'instance à un injecteur, qui garde un conteneur d'instances et la crée à la première demande ; elle est ensuite fournie au constructeur ou à `inject()`.
- **`providedIn: 'root'`** : une instance unique partagée dans toute l'application. Un service déclaré dans `providers` d'un composant crée une nouvelle instance limitée à son sous-arbre. `platform` : partagé entre applications ; `any` : une instance par injecteur.
- **Template-driven vs Reactive** : template-driven = formulaire décrit dans le HTML (`ngModel`), simple ; reactive = modèle décrit en TypeScript (`FormGroup`, `FormControl`), validators personnalisés et tests plus faciles.
- **Routing** : `provideRouter(routes)` associe un `path` à un composant ; `<router-outlet>` l'affiche ; `routerLink` navigue ; `ActivatedRoute` donne l'URL, ses paramètres, ses query params et ses données ; `loadChildren` charge des routes à la demande ; `**` attrape les URL inconnues.
- **Guard** : fonction qui autorise ou refuse une navigation. `canActivate` : peut-on entrer dans la route ? (renvoie `true` ou un `UrlTree` de redirection). `canDeactivate` : peut-on la quitter ?
- **Resolver** : fonction qui charge les données avant l'activation de la route ; le composant les lit dans `route.data`. Avantage : la page ne s'affiche pas à moitié vide.
- **Query params vs paramètres de route** : `rides/:id` identifie une ressource (obligatoire) ; `?from=Sfax` filtre ou trie (facultatif, partageable).
- **Pipe pur / impur** : un pipe pur ne se recalcule que si son entrée change (cas de tous les pipes de ce projet) ; un pipe impur est réévalué à chaque détection de changements.
- **Signal vs Observable** : un signal est une valeur réactive synchrone, lue avec `()` ; un Observable est un flux asynchrone (HTTP, événements) qui doit être souscrit ; `toSignal` fait le pont.
