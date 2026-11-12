import { Injectable } from '@angular/core';
import { Network } from '@capacitor/network';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Surveille l'état de connexion de l'appareil (Wi-Fi, données mobiles, hors ligne)
 * et expose un flux observable que le reste de l'application peut écouter.
 */
@Injectable({ providedIn: 'root' })
export class NetworkService {
  private onlineSubject = new BehaviorSubject<boolean>(true);
  /** true = connecté, false = hors ligne */
  public online$: Observable<boolean> = this.onlineSubject.asObservable();

  constructor() {
    this.init();
  }

  private async init(): Promise<void> {
    const status = await Network.getStatus();
    this.onlineSubject.next(status.connected);

    // Réagit à chaque changement de connectivité (passage online <-> offline)
    Network.addListener('networkStatusChange', (status) => {
      this.onlineSubject.next(status.connected);
    });
  }

  get isOnline(): boolean {
    return this.onlineSubject.value;
  }
}