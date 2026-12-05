import { InitialsPipe } from './initials.pipe';
import { PriceTndPipe } from './price-tnd.pipe';
import { SeatsLeftPipe } from './seats-left.pipe';
import { TimeUntilPipe } from './time-until.pipe';

describe('SeatsLeftPipe', () => {
  const pipe = new SeatsLeftPipe();
  it('affiche « Complet » à 0 place', () => expect(pipe.transform(0)).toBe('Complet'));
  it('gère le singulier', () => expect(pipe.transform(1)).toBe('1 place restante'));
  it('gère le pluriel', () => expect(pipe.transform(3)).toBe('3 places restantes'));
});

describe('PriceTndPipe', () => {
  const pipe = new PriceTndPipe();
  it('ajoute l\'unité DT', () => expect(pipe.transform(12)).toBe('12 DT'));
  it('tolère une valeur absente', () => expect(pipe.transform(undefined)).toBe('0 DT'));
});

describe('InitialsPipe', () => {
  const pipe = new InitialsPipe();
  it('garde les deux premières initiales', () => expect(pipe.transform('Ahmed Ben Salah')).toBe('AB'));
  it('retourne ? sans nom', () => expect(pipe.transform('')).toBe('?'));
});

describe('TimeUntilPipe', () => {
  const pipe = new TimeUntilPipe();
  const now = new Date('2026-12-05T08:00').getTime();
  it('indique les minutes', () => expect(pipe.transform('2026-12-05T08:40', now)).toBe('Départ dans 40 min'));
  it('indique heures et minutes', () => expect(pipe.transform('2026-12-05T10:30', now)).toBe('Départ dans 2 h 30'));
  it('indique les jours', () => expect(pipe.transform('2026-12-08T08:00', now)).toBe('Départ dans 3 jours'));
  it('détecte un trajet passé', () => expect(pipe.transform('2026-12-05T07:00', now)).toBe('Déjà parti'));
});
