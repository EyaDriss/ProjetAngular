import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DriverService } from '../../../core/services/driver.service';
import { RideFormComponent } from './ride-form.component';

describe('RideFormComponent (reactive, relation Driver → Ride)', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    TestBed.inject(DriverService).drivers.set([
      { id: 1, name: 'Ahmed Ben Salah', phone: '22345678' },
      { id: 2, name: 'Salma Trabelsi', phone: '55123456' },
    ]);
  });

  function create() {
    const fixture = TestBed.createComponent(RideFormComponent);
    fixture.detectChanges();
    return fixture;
  }

  const valid = {
    from: 'Sfax', to: 'Tunis', date: '2099-01-01T08:00', seats: 3, price: 15, driverId: 2, notes: '',
  };

  it('est invalide au départ et refuse l\'envoi', () => {
    const fixture = create();
    const form = fixture.componentInstance['form'];
    expect(form.invalid).toBe(true);
    fixture.componentInstance['submit']();
    expect(form.controls.from.touched).toBe(true);
    TestBed.inject(HttpTestingController).expectNone('http://localhost:3000/rides');
  });

  it('signale un départ identique à l\'arrivée', () => {
    const form = create().componentInstance['form'];
    form.patchValue({ from: 'Sfax', to: 'Sfax' });
    expect(form.hasError('sameCity')).toBe(true);
  });

  it('exige de choisir un conducteur dans la liste déroulante', () => {
    const form = create().componentInstance['form'];
    form.setValue({ ...valid, driverId: 0 });
    expect(form.controls.driverId.invalid).toBe(true);
    form.controls.driverId.setValue(1);
    expect(form.valid).toBe(true);
  });

  it('publie le trajet en POST avec driverId et la copie du nom et du téléphone', () => {
    const fixture = create();
    fixture.componentInstance['form'].setValue(valid);
    fixture.componentInstance['submit']();
    const req = TestBed.inject(HttpTestingController).expectOne('http://localhost:3000/rides');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toMatchObject({
      driverId: 2, driver: 'Salma Trabelsi', phone: '55123456', totalSeats: 3, seats: 3,
    });
  });

  it('signale les modifications non enregistrées (utilisé par le guard canDeactivate)', () => {
    const fixture = create();
    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(false);
    fixture.componentInstance['form'].controls.from.markAsDirty();
    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(true);
  });
});
