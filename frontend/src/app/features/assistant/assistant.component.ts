import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicSharedModule } from '../../shared/ionic-shared.module';
import { AssistantService } from '../../core/services/assistant.service';
import { Message } from '../../core/models/conversation.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-assistant',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicSharedModule, RouterLink],
  templateUrl: './assistant.component.html',
  styleUrls: ['./assistant.component.scss'],
})
export class AssistantComponent implements OnInit, AfterViewChecked {
  @ViewChild('scrollArea') scrollArea?: ElementRef<HTMLElement>;

  messages: Message[] = [];
  saisie = '';
  enTrainDecrire = false;
  erreur = '';

  suggestions = [
    'Comment traiter le mildiou ?',
    'Quand semer le mil ?',
    'Comment améliorer ma récolte ?',
  ];

  constructor(private assistantService: AssistantService) {}

  ngOnInit() {
    this.chargerHistorique();
  }

  ngAfterViewChecked() {
    this.scrollBas();
  }

  // Charge l'historique depuis le backend
  private chargerHistorique(): void {
    this.assistantService.getMessages().subscribe({
      next: (m) => {
        this.messages = m;
        this.erreur = '';
      },
      error: (err) => {
        console.error('Erreur chargement historique:', err);
        // On garde le message d'accueil local si le serveur ne répond pas
        if (this.messages.length === 0) {
          this.messages = [
            {
              type: 'ASSISTANT',
              contenu: 'Bonjour 👋 Je suis l\'assistant SunuAgri. Comment puis-je t\'aider ?'
            } as any
          ];
        }
        this.erreur = 'Historique indisponible (hors-ligne)';
      }
    });
  }

  envoyer(texte?: string) {
    const contenu = (texte ?? this.saisie).trim();

    if (!contenu || this.enTrainDecrire) {
      return;
    }

    this.saisie = '';
    this.enTrainDecrire = true;
    this.erreur = '';

    // Ajout optimiste du message utilisateur
    this.messages = [
      ...this.messages,
      { type: 'USER', contenu } as any
    ];

    this.assistantService.envoyerMessage(contenu).subscribe({
      next: (reponse) => {
        // Le service a normalement déjà ajouté la réponse à this.messages
        // Mais si ce n'est pas le cas, on recharge :
        this.chargerHistorique();
        this.enTrainDecrire = false;
      },
      error: (err) => {
        console.error('Erreur assistant :', err);
        this.enTrainDecrire = false;
        this.erreur = 'Le serveur SunuAgri ou Ollama ne répond pas.';
        
        // Ajouter un message d'erreur visible dans le chat
        this.messages = [
          ...this.messages,
          {
            type: 'ASSISTANT',
            contenu: 'Désolé, je rencontre actuellement un problème pour répondre. Vérifie que le serveur SunuAgri et Ollama sont bien démarrés.'
          } as any
        ];
      }
    });
  }

  // Réessayer après une erreur
  reessayer(): void {
    this.erreur = '';
    this.chargerHistorique();
  }

  private scrollBas() {
    const el = this.scrollArea?.nativeElement;
    if (el) el.scrollTop = el.scrollHeight;
  }
}