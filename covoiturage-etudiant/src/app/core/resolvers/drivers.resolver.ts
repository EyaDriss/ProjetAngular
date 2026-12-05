import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, of } from 'rxjs';
import { Driver } from '../models/driver.model';
import { DriverService } from '../services/driver.service';

/** Resolver : précharge la liste des conducteurs pour les listes déroulantes. */
export const driversResolver: ResolveFn<Driver[]> = () =>
  inject(DriverService)
    .getAll()
    .pipe(catchError(() => of([])));
