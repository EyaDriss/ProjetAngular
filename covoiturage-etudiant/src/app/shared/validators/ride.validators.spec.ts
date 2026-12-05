import { FormControl, FormGroup } from '@angular/forms';
import { differentCitiesValidator, futureDateValidator } from './ride.validators';

describe('differentCitiesValidator', () => {
  const group = (from: string, to: string) => new FormGroup({ from: new FormControl(from), to: new FormControl(to) });

  it('refuse le même départ et la même arrivée (sans tenir compte de la casse)', () => {
    expect(differentCitiesValidator(group('Sfax', ' sfax '))).toEqual({ sameCity: true });
  });
  it('accepte deux villes différentes', () => {
    expect(differentCitiesValidator(group('Sfax', 'Tunis'))).toBeNull();
  });
});

describe('futureDateValidator', () => {
  it('refuse une date passée', () => {
    expect(futureDateValidator(new FormControl('2020-01-01T10:00'))).toEqual({ pastDate: true });
  });
  it('accepte une date future', () => {
    expect(futureDateValidator(new FormControl('2099-01-01T10:00'))).toBeNull();
  });
});
