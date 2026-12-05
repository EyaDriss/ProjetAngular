import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { NavigationService } from './navigation.service';

@Component({ template: '' })
class DummyComponent {}

describe('NavigationService (événements du routeur)', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'a', component: DummyComponent }])],
    }),
  );

  it('suit la navigation : fin de chargement et URL courante après NavigationEnd', async () => {
    const nav = TestBed.inject(NavigationService);
    await TestBed.inject(Router).navigateByUrl('/a');
    expect(nav.navigating()).toBe(false);
    expect(nav.currentUrl()).toBe('/a');
  });

  it('repasse à « pas de chargement » quand une navigation est annulée', async () => {
    const nav = TestBed.inject(NavigationService);
    const router = TestBed.inject(Router);
    router.resetConfig([{ path: 'b', component: DummyComponent, canActivate: [() => false] }]);
    await router.navigateByUrl('/b');
    expect(nav.navigating()).toBe(false);
    expect(nav.currentUrl()).not.toBe('/b');
  });
});
