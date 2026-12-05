import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { RideListComponent } from './ride-list.component';

describe('RideListComponent (query params)', () => {
  function setup(params: Record<string, string>) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap(params) } } },
      ],
    });
    const fixture = TestBed.createComponent(RideListComponent);
    fixture.detectChanges();
    return fixture;
  }

  afterEach(() => vi.useRealTimers());

  it('initialise les filtres depuis l\'URL (?from=Sfax&sort=price&available=true)', () => {
    const fixture = setup({ from: 'Sfax', sort: 'price', available: 'true' });
    expect(fixture.componentInstance['filters'].getRawValue()).toEqual({
      from: 'Sfax', to: '', sort: 'price', onlyAvailable: true,
    });
    TestBed.inject(HttpTestingController).match(() => true);
  });

  it('ignore un tri inconnu dans l\'URL', () => {
    const fixture = setup({ sort: 'n-importe-quoi' });
    expect(fixture.componentInstance['filters'].controls.sort.value).toBe('date');
    TestBed.inject(HttpTestingController).match(() => true);
  });

  it('réécrit les filtres dans l\'URL après le debounce (valeur vide = paramètre retiré)', () => {
    vi.useFakeTimers();
    const fixture = setup({});
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture.componentInstance['filters'].patchValue({ from: 'Tunis', sort: 'seats' });
    vi.advanceTimersByTime(300);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate.mock.calls[0][1]?.queryParams).toEqual({
      from: 'Tunis', to: null, sort: 'seats', available: null,
    });
    TestBed.inject(HttpTestingController).match(() => true);
  });
});
