import { Directive, ElementRef, HostListener, inject, input } from '@angular/core';

/**
 * Directive d'attribut personnalisée : met en évidence l'élément au survol
 * (HostListener + ElementRef, comme vu dans le TP3).
 * Usage : <article appHighlight highlightColor="#f5b700">
 */
@Directive({ selector: '[appHighlight]' })
export class HighlightDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly highlightColor = input<string>('#0e7c86');

  @HostListener('mouseenter')
  onEnter(): void {
    this.el.nativeElement.style.boxShadow = `0 0 0 2px ${this.highlightColor()}`;
  }

  @HostListener('mouseleave')
  onLeave(): void {
    this.el.nativeElement.style.boxShadow = '';
  }
}
