import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, of } from 'rxjs';
import { Ride } from '../models/ride.model';
import { RideService } from '../services/ride.service';

/**
 * Resolver : charge le trajet AVANT d'afficher la page (rides/:id et driver/edit/:id).
 * Si le trajet n'existe pas, il renvoie null et la page affiche « Trajet introuvable ».
 */
export const rideResolver: ResolveFn<Ride | null> = (route) => {
  const id = Number(route.paramMap.get('id'));
  return inject(RideService)
    .getById(id)
    .pipe(catchError(() => of(null)));
};
