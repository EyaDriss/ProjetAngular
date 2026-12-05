import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FullRideDirective } from './full-ride.directive';
import { HighlightDirective } from './highlight.directive';

@Component({
  imports: [FullRideDirective, HighlightDirective],
  template: `<div id="a" [appFullRide]="full()" appHighlight highlightColor="#ff0000"></div>`,
})
class HostComponent {
  full = signal(true);
}

describe('Directives personnalisées', () => {
  it('appFullRide grise l\'élément quand la condition est vraie', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement.querySelector('#a') as HTMLElement;
    expect(el.classList).toContain('grayscale');

    fixture.componentInstance.full.set(false);
    fixture.detectChanges();
    expect(el.classList).not.toContain('grayscale');
  });

  it('appHighlight applique un contour au survol puis le retire', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement.querySelector('#a') as HTMLElement;
    el.dispatchEvent(new Event('mouseenter'));
    expect(el.style.boxShadow).not.toBe('');
    el.dispatchEvent(new Event('mouseleave'));
    expect(el.style.boxShadow).toBe('');
  });
});
