import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, convertToParamMap } from '@angular/router';
import { Observable, firstValueFrom } from 'rxjs';
import { Driver } from '../models/driver.model';
import { DriverService } from '../services/driver.service';
import { driversResolver } from './drivers.resolver';
import { rideResolver } from './ride.resolver';

const state = {} as RouterStateSnapshot;
const routeWith = (id: string) => ({ paramMap: convertToParamMap({ id }) }) as ActivatedRouteSnapshot;

describe('Resolvers', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });

  it('rideResolver renvoie le trajet demandé par l\'URL', async () => {
    const result = TestBed.runInInjectionContext(() => rideResolver(routeWith('4'), state)) as Observable<unknown>;
    const promise = firstValueFrom(result);
    http.expectOne('http://localhost:3000/rides/4').flush({ id: 4, from: 'Tunis' });
    expect(await promise).toEqual({ id: 4, from: 'Tunis' });
  });

  it('rideResolver renvoie null si le trajet n\'existe pas (404)', async () => {
    const result = TestBed.runInInjectionContext(() => rideResolver(routeWith('999'), state)) as Observable<unknown>;
    const promise = firstValueFrom(result);
    http.expectOne('http://localhost:3000/rides/999').flush('not found', { status: 404, statusText: 'Not Found' });
    expect(await promise).toBeNull();
  });

  it('driversResolver précharge la liste dans DriverService', async () => {
    const drivers: Driver[] = [{ id: 1, name: 'Ahmed', phone: '22345678' }];
    const result = TestBed.runInInjectionContext(() =>
      driversResolver({} as ActivatedRouteSnapshot, state),
    ) as Observable<Driver[]>;
    const promise = firstValueFrom(result);
    http.expectOne('http://localhost:3000/drivers').flush(drivers);
    expect(await promise).toEqual(drivers);
    expect(TestBed.inject(DriverService).drivers()).toEqual(drivers);
  });

  it('driversResolver renvoie une liste vide si l\'API est éteinte', async () => {
    const result = TestBed.runInInjectionContext(() =>
      driversResolver({} as ActivatedRouteSnapshot, state),
    ) as Observable<Driver[]>;
    const promise = firstValueFrom(result);
    http.expectOne('http://localhost:3000/drivers').error(new ProgressEvent('error'));
    expect(await promise).toEqual([]);
  });
});
