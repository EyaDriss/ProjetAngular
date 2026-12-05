import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Ride } from '../../../core/models/ride.model';
import { BookingFormComponent } from './booking-form.component';

const ride: Ride = {
  id: 1, from: 'Sfax', to: 'Tunis', date: '2099-01-01T08:00',
  seats: 2, totalSeats: 4, price: 18, driverId: 1, driver: 'Ahmed', phone: '22345678',
};

describe('BookingFormComponent (template-driven)', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] }),
  );

  it('n\'envoie rien tant que le formulaire est invalide et affiche les erreurs', async () => {
    const fixture = TestBed.createComponent(BookingFormComponent);
    fixture.componentRef.setInput('ride', ride);
    fixture.detectChanges();
    await fixture.whenStable();

    const html = fixture.nativeElement as HTMLElement;
    html.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(html.textContent).toContain('Le nom est obligatoire.');
    expect(html.textContent).toContain('Le téléphone est obligatoire.');
    TestBed.inject(HttpTestingController).expectNone('http://localhost:3000/bookings');
  });
});
