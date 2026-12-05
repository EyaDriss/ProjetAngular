import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Dates en français dans le pipe `date`.
registerLocaleData(localeFr);

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
