# Frontend

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.2.19.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

# Synchronisation hors ligne — SunuAgri (mobile)

## 1. Installation des dépendances

```bash
npm install @capacitor/network @ionic/storage-angular
npx cap sync
```

## 2. Enregistrement dans l'application

Dans `app.module.ts` (ou `app.config.ts` si tu es en standalone) :

```ts
import { IonicStorageModule } from '@ionic/storage-angular';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { OfflineInterceptor } from './sync-offline/offline.interceptor';

@NgModule({
  imports: [
    // ...
    IonicStorageModule.forRoot(),
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: OfflineInterceptor, multi: true },
  ],
})
export class AppModule {}
```

## 3. Utilisation côté UI (exemple : badge "en attente de sync")

```ts
constructor(private syncQueue: SyncQueueService) {}

async ngOnInit() {
  this.pendingCount = await this.syncQueue.pendingCount();
}
```

## 4. Pour le cache en lecture (GET hors ligne)

Ce mécanisme ne gère que les écritures (POST/PUT/DELETE). Pour que les
données déjà consultées (parcelles, calendrier, historique de diagnostics)
restent affichables hors ligne, il faut en plus mettre en cache les réponses
des GET — par exemple en sauvegardant la dernière réponse reçue dans
`Ionic Storage`, et en l'utilisant comme source de secours si la requête GET
échoue faute de réseau. C'est une logique à ajouter service par service
(ex. `ParcelleService`, `CalendrierService`), selon le même principe que
`SyncQueueService`.

## 5. Limites à assumer dans le mémoire (3.5 ou conclusion générale)

- Stratégie de résolution de conflit : "dernière écriture gagne" implicite
  (pas de détection de conflit si deux appareils modifient la même donnée).
- La file est traitée séquentiellement (une action à la fois) : simple et
  robuste, mais plus lent qu'un traitement en parallèle sur une longue file.
- Le cache en lecture (GET) n'est pas encore implémenté — seules les
  écritures hors ligne le sont pour l'instant.