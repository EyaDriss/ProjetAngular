import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  beforeEach(() => localStorage.clear());

  it('connecte, mémorise puis déconnecte un conducteur', () => {
    const auth = TestBed.inject(AuthService);
    expect(auth.isLoggedIn()).toBe(false);
    auth.login({ id: 2, name: 'Salma', phone: '55123456' });
    expect(auth.isLoggedIn()).toBe(true);
    expect(localStorage.getItem('rafiq.driver')).toContain('Salma');
    auth.logout();
    expect(auth.isLoggedIn()).toBe(false);
    expect(localStorage.getItem('rafiq.driver')).toBeNull();
  });

  it('ignore une session mémorisée invalide', () => {
    localStorage.setItem('rafiq.driver', '{"foo":1}');
    expect(TestBed.inject(AuthService).currentDriver()).toBeNull();
  });
});
