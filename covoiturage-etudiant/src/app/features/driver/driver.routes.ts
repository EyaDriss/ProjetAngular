import { Routes } from '@angular/router';
import { unsavedChangesGuard } from '../../core/guards/unsaved-changes.guard';
import { driversResolver } from '../../core/resolvers/drivers.resolver';
import { rideResolver } from '../../core/resolvers/ride.resolver';
import { RideFormComponent } from '../rides/ride-form/ride-form.component';
import { DriverLayoutComponent } from './driver-layout/driver-layout.component';
import { DriverRidesComponent } from './driver-rides/driver-rides.component';

/** Routes enfants chargées à la demande (lazy loading) — cf. diapo 134. */
export const DRIVER_ROUTES: Routes = [
  {
    path: '',
    component: DriverLayoutComponent,
    children: [
      { path: 'rides', component: DriverRidesComponent },
      {
        path: 'add',
        component: RideFormComponent,
        resolve: { drivers: driversResolver },
        canDeactivate: [unsavedChangesGuard],
      },
      {
        path: 'edit/:id',
        component: RideFormComponent,
        resolve: { drivers: driversResolver, ride: rideResolver },
        canDeactivate: [unsavedChangesGuard],
      },
      { path: '', redirectTo: 'rides', pathMatch: 'full' },
    ],
  },
];
