import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { HttpClient } from '@angular/common/http';
import { NetworkService } from './network.service';
import { firstValueFrom } from 'rxjs';

/** Une action en attente de synchronisation (ex: ajout d'une entrée de carnet) */
export interface QueuedAction {
  id: string;            // identifiant local temporaire (uuid)
  method: 'POST' | 'PUT' | 'DELETE';
  url: string;            // endpoint cible, ex: /api/entrees-carnet
  body?: any;
  createdAt: string;      // date de création locale, pour affichage et tri
}

const QUEUE_KEY = 'sync_queue';

/**
 * Gère la file d'attente des actions effectuées hors ligne (création d'une
 * parcelle, d'une entrée de carnet, etc.) et les rejoue automatiquement
 * dès qu'une connexion redevient disponible.
 */
@Injectable({ providedIn: 'root' })
export class SyncQueueService {
  private storage: Storage | null = null;
  private syncing = false;

  constructor(
    private ionicStorage: Storage,
    private http: HttpClient,
    private network: NetworkService
  ) {
    this.init();
  }

  private async init(): Promise<void> {
    this.storage = await this.ionicStorage.create();

    // Dès que la connexion revient, on tente de vider la file d'attente
    this.network.online$.subscribe((online) => {
      if (online) {
        this.processQueue();
      }
    });
  }

  /** Ajoute une action à la file (appelé par l'intercepteur en cas d'échec réseau) */
  async enqueue(action: Omit<QueuedAction, 'id' | 'createdAt'>): Promise<void> {
    const queue = await this.getQueue();
    const entry: QueuedAction = {
      ...action,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    queue.push(entry);
    await this.storage?.set(QUEUE_KEY, queue);
  }

  async getQueue(): Promise<QueuedAction[]> {
    const queue = await this.storage?.get(QUEUE_KEY);
    return queue ?? [];
  }

  /** Nombre d'actions en attente — utile pour afficher un badge à l'utilisateur */
  async pendingCount(): Promise<number> {
    const queue = await this.getQueue();
    return queue.length;
  }

  /** Rejoue les actions de la file dans l'ordre, une par une */
  async processQueue(): Promise<void> {
    if (this.syncing) return; // évite les synchronisations concurrentes
    this.syncing = true;

    try {
      let queue = await this.getQueue();

      while (queue.length > 0 && this.network.isOnline) {
        const action = queue[0];
        try {
          await firstValueFrom(
            this.http.request(action.method, action.url, { body: action.body })
          );
          // succès : on retire l'action traitée de la file
          queue = queue.slice(1);
          await this.storage?.set(QUEUE_KEY, queue);
        } catch (error) {
          // échec (ex: serveur indisponible) : on arrête ici et on réessaiera
          // au prochain passage en ligne, sans perdre les actions suivantes
          console.warn('Échec de synchronisation, nouvelle tentative plus tard', error);
          break;
        }
      }
    } finally {
      this.syncing = false;
    }
  }
}