// import { ApplicationConfig, isDevMode } from '@angular/core'; // ⚠️ AJOUTER isDevMode ICI
// import { provideRouter, RouteReuseStrategy } from '@angular/router';
// import { provideHttpClient, withInterceptors } from '@angular/common/http';
// import { provideServiceWorker } from '@angular/service-worker';

// import {
//   IonicRouteStrategy,
//   provideIonicAngular
// } from '@ionic/angular/standalone';

// import { routes } from './app.routes';
// import { jwtInterceptor } from './core/interceptors/auth.interceptor';

// export const appConfig: ApplicationConfig = {
//   providers: [
//     { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },

//     provideIonicAngular({
//       mode: 'md',
//     }),

//     provideRouter(routes),

//     provideHttpClient(
//       withInterceptors([
//         jwtInterceptor
//       ])
//     ),

//     // Service Worker pour le mode hors-ligne
//     provideServiceWorker('ngsw-worker.js', {
//       enabled: !isDevMode(), 
//       registrationStrategy: 'registerWhenStable:30000'
//     })
//   ]
// };
import { ApplicationConfig } from '@angular/core';
import { provideRouter, RouteReuseStrategy } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { routes } from './app.routes';
import { jwtInterceptor } from './core/interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular({ mode: 'md' }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([jwtInterceptor]))
  ]
};