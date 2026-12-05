import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { driversResolver } from './core/resolvers/drivers.resolver';
import { rideResolver } from './core/resolvers/ride.resolver';
import { LoginComponent } from './features/auth/login/login.component';
import { MyBookingsComponent } from './features/bookings/my-bookings/my-bookings.component';
import { RideDetailComponent } from './features/rides/ride-detail/ride-detail.component';
import { RideListComponent } from './features/rides/ride-list/ride-list.component';
import { NotFoundComponent } from './shared/components/not-found/not-found.component';

export const routes: Routes = [
  { path: '', redirectTo: '/rides', pathMatch: 'full' },
  // Query params : /rides?from=Sfax&to=Tunis&sort=price&available=true
  { path: 'rides', component: RideListComponent, title: 'Trajets · Rafiq' },
  // Resolver : le trajet est chargé avant l'affichage de la page.
  {
    path: 'rides/:id',
    component: RideDetailComponent,
    resolve: { ride: rideResolver },
    title: 'Détail du trajet · Rafiq',
  },
  { path: 'my-bookings', component: MyBookingsComponent, title: 'Mes réservations · Rafiq' },
  {
    path: 'login',
    component: LoginComponent,
    resolve: { drivers: driversResolver },
    title: 'Connexion conducteur · Rafiq',
  },
  {
    // Guard canActivate : espace réservé à un conducteur connecté + lazy loading.
    path: 'driver',
    canActivate: [authGuard],
    title: 'Espace conducteur · Rafiq',
    loadChildren: () => import('./features/driver/driver.routes').then((m) => m.DRIVER_ROUTES),
  },
  { path: '**', component: NotFoundComponent, title: 'Page introuvable · Rafiq' },
];
