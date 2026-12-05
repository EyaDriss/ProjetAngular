import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Ride } from '../../../core/models/ride.model';
import { RideCardComponent } from './ride-card.component';

const base: Ride = {
  id: 1, from: 'Sfax', to: 'Tunis', date: '2099-01-01T08:00',
  seats: 2, totalSeats: 4, price: 18, driverId: 1, driver: 'Ahmed Ben Salah', phone: '22345678',
};

describe('RideCardComponent (composant imbriqué)', () => {
  function create(ride: Ride) {
    const fixture = TestBed.createComponent(RideCardComponent);
    fixture.componentRef.setInput('ride', ride);
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  it('affiche le trajet, le prix et les initiales du conducteur', () => {
    const text = (create(base).nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Sfax');
    expect(text).toContain('Tunis');
    expect(text).toContain('18 DT');
    expect(text).toContain('AB');
  });

  it('remonte le trajet au parent quand on clique sur Réserver (output)', () => {
    const fixture = create(base);
    let received: Ride | undefined;
    fixture.componentInstance.reserve.subscribe((r) => (received = r));
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('app-book-button button')!.click();
    expect(received?.id).toBe(1);
  });

  it('grise la carte et désactive le bouton quand le trajet est complet', () => {
    const fixture = create({ ...base, seats: 0 });
    const html = fixture.nativeElement as HTMLElement;
    expect(html.querySelector('article')!.classList).toContain('grayscale');
    expect(html.querySelector<HTMLButtonElement>('app-book-button button')!.disabled).toBe(true);
  });
});
