import { Injectable, computed, inject, signal } from '@angular/core';
import { Driver } from '../models/driver.model';
import { NotificationService } from './notification.service';

const STORAGE_KEY = 'rafiq.driver';

/**
 * Session « conducteur » simplifiée (pas de mot de passe : on choisit son profil).
 * Sert de base au guard `authGuard` qui protège l'espace conducteur.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly notif = inject(NotificationService);

  readonly currentDriver = signal<Driver | null>(this.restore());
  readonly isLoggedIn = computed(() => this.currentDriver() !== null);

  login(driver: Driver): void {
    this.currentDriver.set(driver);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(driver));
    } catch {
      // stockage indisponible : la session vit seulement en mémoire
    }
    this.notif.success(`Connecté en tant que ${driver.name}.`);
  }

  logout(): void {
    this.currentDriver.set(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // rien à faire
    }
    this.notif.info('Tu es déconnecté.');
  }

  private restore(): Driver | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const value = raw ? (JSON.parse(raw) as Partial<Driver>) : null;
      return value && typeof value.id === 'number' && typeof value.name === 'string' && typeof value.phone === 'string'
        ? (value as Driver)
        : null;
    } catch {
      return null;
    }
  }
}
