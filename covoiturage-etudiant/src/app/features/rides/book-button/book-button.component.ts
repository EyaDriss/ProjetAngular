import { Component, input, output } from '@angular/core';

/** Composant imbriqué (niveau 3) : le bouton remonte un événement au parent via output(). */
@Component({
  selector: 'app-book-button',
  templateUrl: './book-button.component.html',
})
export class BookButtonComponent {
  readonly disabled = input<boolean>(false);
  readonly pressed = output<void>();
}
