import { Pipe, PipeTransform } from '@angular/core';

/** « Ahmed Ben Salah » -> « AB » (pour l'avatar du conducteur). */
@Pipe({ name: 'initials' })
export class InitialsPipe implements PipeTransform {
  transform(fullName: string | null | undefined): string {
    if (!fullName) {
      return '?';
    }
    return fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }
}
