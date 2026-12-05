import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RideService } from './ride.service';

describe('RideService', () => {
  let service: RideService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(RideService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('charge les trajets dans le signal partagé', () => {
    service.load();
    expect(service.loading()).toBe(true);
    http.expectOne('http://localhost:3000/rides').flush([{ id: 1, seats: 2 }, { id: 2, seats: 0 }]);
    expect(service.rides().length).toBe(2);
    expect(service.availableCount()).toBe(1);
    expect(service.loading()).toBe(false);
  });

  it('expose un message clair si l\'API est éteinte', () => {
    service.load();
    http.expectOne('http://localhost:3000/rides').error(new ProgressEvent('error'));
    expect(service.error()).toContain('npm run api');
  });

  it('retire un trajet supprimé de la liste', () => {
    service.rides.set([{ id: 1 } as never, { id: 2 } as never]);
    service.remove(1).subscribe();
    http.expectOne('http://localhost:3000/rides/1').flush({});
    expect(service.rides().map((r) => r.id)).toEqual([2]);
  });
});
