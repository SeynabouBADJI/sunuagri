
import { Component } from '@angular/core';
import {
  Router,
  RouterOutlet,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.scss']
})
export class AdminLayoutComponent {
  constructor(private router: Router) {}

  get titrePage(): string {
    return this.router.url.includes('/admin/agriculteurs')
      ? 'Gestion des agriculteurs'
      : 'Tableau de bord';
  }

  get descriptionPage(): string {
    return this.router.url.includes('/admin/agriculteurs')
      ? 'Consultez et gérez les agriculteurs inscrits'
      : 'Vue globale de la plateforme SunuAgri';
  }

  deconnexion(): void {
    localStorage.removeItem('sunuagri_token');
    localStorage.removeItem('sunuagri_utilisateur');
    this.router.navigate(['/login']);
  }
}
