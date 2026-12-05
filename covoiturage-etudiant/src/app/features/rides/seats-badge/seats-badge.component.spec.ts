import { TestBed } from '@angular/core/testing';
import { SeatsBadgeComponent } from './seats-badge.component';

describe('SeatsBadgeComponent', () => {
  function render(seats: number, total: number): HTMLElement {
    const fixture = TestBed.createComponent(SeatsBadgeComponent);
    fixture.componentRef.setInput('seats', seats);
    fixture.componentRef.setInput('total', total);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('affiche « Complet » quand il ne reste aucune place', () => {
    expect(render(0, 4).textContent).toContain('Complet');
  });

  it('affiche le nombre de places restantes', () => {
    expect(render(3, 4).textContent).toContain('3 places restantes');
  });

  it('remplit la barre selon les places réservées', () => {
    const bar = render(1, 4).querySelector<HTMLElement>('.h-full');
    expect(bar?.style.width).toBe('75%');
  });
});
