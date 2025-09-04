import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { appRoutes } from './app.routes';
import { authInterceptor } from './shared/auth/auth.interceptor';
import { provideStoreDevtools } from '@ngrx/store-devtools';

import { AuthEffects, authFeature } from './shared/auth/state';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideStore({ [authFeature.name]: authFeature.reducer }),
    provideEffects([AuthEffects]),
    provideRouter(appRoutes),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    provideStoreDevtools({ maxAge: 25, logOnly: false }),
  ],
};
