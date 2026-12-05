import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Ride } from '../models/ride.model';
import { BookingService } from './booking.service';
import { RideService } from './ride.service';

const ride: Ride = {
  id: 1, from: 'Sfax', to: 'Tunis', date: '2099-01-01T08:00',
  seats: 3, totalSeats: 4, price: 18, driverId: 1, driver: 'Ahmed', phone: '22345678',
};

describe('BookingService', () => {
  let service: BookingService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(BookingService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('crée la réservation puis décrémente les places du trajet', () => {
    TestBed.inject(RideService).rides.set([ride]);
    let result: unknown;
    service.book(ride, { passenger: 'Nour', phone: '93445566', seats: 2 }).subscribe((b) => (result = b));

    const post = http.expectOne('http://localhost:3000/bookings');
    expect(post.request.method).toBe('POST');
    expect(post.request.body.seats).toBe(2);
    post.flush({ ...post.request.body, id: 10 });

    const patch = http.expectOne('http://localhost:3000/rides/1');
    expect(patch.request.method).toBe('PATCH');
    expect(patch.request.body).toEqual({ seats: 1 });
    patch.flush({ ...ride, seats: 1 });

    expect(result).toBeTruthy();
    expect(service.bookings().length).toBe(1);
    expect(TestBed.inject(RideService).rides()[0].seats).toBe(1);
  });

  it('refuse de réserver plus de places que disponible, sans appel HTTP', () => {
    let failed = false;
    service.book(ride, { passenger: 'Nour', phone: '93445566', seats: 5 }).subscribe({ error: () => (failed = true) });
    expect(failed).toBe(true);
    http.expectNone('http://localhost:3000/bookings');
  });

  it('calcule le total payé avec un computed()', () => {
    service.bookings.set([
      { id: 1, rideId: 1, from: 'a', to: 'b', date: '', unitPrice: 10, passenger: 'x', phone: '', seats: 2, createdAt: '' },
      { id: 2, rideId: 1, from: 'a', to: 'b', date: '', unitPrice: 5, passenger: 'y', phone: '', seats: 1, createdAt: '' },
    ]);
    expect(service.totalPaid()).toBe(25);
    expect(service.totalSeats()).toBe(3);
  });
});
