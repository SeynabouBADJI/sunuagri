import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SyncQueueService {
  private readonly QUEUE_KEY = 'sunuagri_sync_queue';

  constructor(private http: HttpClient) {
    // On écoute l'événement "online" du navigateur
    window.addEventListener('online', () => {
      console.log('🌐 Réseau rétabli, synchronisation...');
      this.synchroniser();
    });
  }

  // Ajouter une action à la file d'attente
  ajouterAuQueue(url: string, data: any): void {
    const queue = this.getQueue();
    queue.push({ url, data });
    localStorage.setItem(this.QUEUE_KEY, JSON.stringify(queue));
    console.log('📥 Action sauvegardée en attente de synchronisation');
  }

  // Récupérer la file d'attente
  private getQueue(): any[] {
    const queueStr = localStorage.getItem(this.QUEUE_KEY);
    return queueStr ? JSON.parse(queueStr) : [];
  }

  // Envoyer tout ce qui est en attente au serveur
  public synchroniser(): void {
    const queue = this.getQueue();
    if (queue.length === 0) return;

    let actionsReussies = 0;

    queue.forEach((action, index) => {
      // On envoie la requête au serveur
      this.http.post(action.url, action.data).subscribe({
        next: () => {
          actionsReussies++;
          console.log(`✅ Synchronisé : ${action.url}`);
          // Si c'est la dernière action, on vide la queue
          if (actionsReussies === queue.length) {
            localStorage.removeItem(this.QUEUE_KEY);
            console.log('🎉 Toutes les actions ont été synchronisées !');
          }
        },
        error: (err) => {
          console.error('❌ Échec de synchronisation :', err);
          // Si ça échoue (ex: token expiré), on garde dans la queue
        }
      });
    });
  }
}