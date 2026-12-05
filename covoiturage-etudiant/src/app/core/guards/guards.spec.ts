import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { authGuard } from './auth.guard';
import { unsavedChangesGuard } from './unsaved-changes.guard';

describe('authGuard (canActivate)', () => {
  const run = () =>
    TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url: '/driver/add' } as RouterStateSnapshot),
    );

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('redirige vers /login avec returnUrl quand personne n\'est connecté', () => {
    const result = run();
    expect(result instanceof UrlTree).toBe(true);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/login?returnUrl=%2Fdriver%2Fadd');
  });

  it('laisse passer un conducteur connecté', () => {
    TestBed.inject(AuthService).login({ id: 1, name: 'Ahmed', phone: '22345678' });
    expect(run()).toBe(true);
  });
});

describe('unsavedChangesGuard (canDeactivate)', () => {
  const call = (dirty: boolean) =>
    TestBed.runInInjectionContext(() =>
      unsavedChangesGuard(
        { hasUnsavedChanges: () => dirty },
        {} as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
        {} as RouterStateSnapshot,
      ),
    );

  afterEach(() => vi.restoreAllMocks());

  it('autorise la sortie sans demander quand il n\'y a rien à perdre', () => {
    const confirmSpy = vi.spyOn(window, 'confirm');
    expect(call(false)).toBe(true);
    expect(confirmSpy).not.toHaveBeenCalled();
  });

  it('demande confirmation et respecte la réponse', () => {
    vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    expect(call(true)).toBe(false);
    expect(call(true)).toBe(true);
  });
});
