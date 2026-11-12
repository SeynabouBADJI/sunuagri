import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';   // ← AJOUT
import { Router, RouterLink } from '@angular/router';
import { Geolocation } from '@capacitor/geolocation';
import { Capacitor } from '@capacitor/core';

import { IonicSharedModule } from '../../shared/ionic-shared.module';
import { AuthService } from '../../core/services/auth.service';
import { WeatherService } from '../../core/services/weather.service';

@Component({
  selector: 'app-accueil',
  standalone: true,
  imports: [
    CommonModule,
    IonicSharedModule,
    RouterLink
  ],
  templateUrl: './accueil.component.html',
  styleUrls: ['./accueil.component.scss']
})
export class AccueilComponent implements OnInit {

  // ====== MÉTÉO ======
  temperature = 0;
  humidity = 0;
  precipitation = 0;

  weatherIcon = 'partly-sunny-outline';
  weatherMessage = 'Chargement de la météo...';
  weatherLoading = true;
  weatherError = false;

  // Position courante
  latitude: number | null = null;
  longitude: number | null = null;
  positionLabel = 'Localisation...';

  // Fallback Dakar
  private readonly DAKAR_LAT = 14.7167;
  private readonly DAKAR_LON = -17.4677;

  constructor(
    public auth: AuthService,
    private router: Router,
    private weatherService: WeatherService,
    private http: HttpClient            // ← AJOUT
  ) {}

  ngOnInit(): void {
    this.initMeteo();
  }

  // =========================================================
  // CHARGEMENT DE LA MÉTÉO AVEC GÉOLOCALISATION
  // =========================================================

  // private async initMeteo(): Promise<void> {
  //   try {
  //     const perm = await Geolocation.checkPermissions();

  //     let status = perm.location;
  //     if (status !== 'granted') {
  //       const req = await Geolocation.requestPermissions();
  //       status = req.location;
  //     }

  //     if (status === 'granted') {
  //       const pos = await Geolocation.getCurrentPosition({
  //         enableHighAccuracy: false,
  //         timeout: 8000,
  //         maximumAge: 60000
  //       });

  //       this.latitude = pos.coords.latitude;
  //       this.longitude = pos.coords.longitude;

  //       // ⭐ NOUVEAU : récupérer le nom de la ville
  //       this.reverseGeocode(this.latitude, this.longitude);

  //     } else {
  //       this.latitude = this.DAKAR_LAT;
  //       this.longitude = this.DAKAR_LON;
  //       this.positionLabel = 'Dakar (par défaut)';
  //     }
  //   } catch (err) {
  //     console.warn('Géolocalisation indisponible, fallback Dakar', err);
  //     this.latitude = this.DAKAR_LAT;
  //     this.longitude = this.DAKAR_LON;
  //     this.positionLabel = 'Dakar (par défaut)';
  //   }

  //   this.chargerMeteo();
  // }


  
private async initMeteo(): Promise<void> {
  try {
    let latitude: number;
    let longitude: number;

    if (Capacitor.isNativePlatform()) {
      // Application mobile : conserver Capacitor
      const perm = await Geolocation.checkPermissions();
      let status = perm.location;

      if (status !== 'granted') {
        const req = await Geolocation.requestPermissions();
        status = req.location;
      }

      if (status !== 'granted') {
        throw new Error('Localisation non autorisée');
      }

      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: 60000
      });

      latitude = pos.coords.latitude;
      longitude = pos.coords.longitude;

    } else {
      // Navigateur Web : utiliser la géolocalisation du navigateur
      const pos = await new Promise<GeolocationPosition>(
        (resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: false,
            timeout: 15000,
            maximumAge: 60000
          });
        }
      );

      latitude = pos.coords.latitude;
      longitude = pos.coords.longitude;
    }

    this.latitude = latitude;
    this.longitude = longitude;
    this.positionLabel = 'Recherche de ta ville...';

    this.reverseGeocode(latitude, longitude);
    this.chargerMeteo();

  } catch (err) {
    console.error('Erreur de géolocalisation :', err);

    this.latitude = null;
    this.longitude = null;
    this.positionLabel = 'Position indisponible';
    this.weatherLoading = false;
    this.weatherError = true;
    this.weatherMessage =
      'Autorise la localisation pour obtenir la météo de ta position réelle.';
  }
}

  // =========================================================
  // REVERSE GEOCODING (Nominatim OpenStreetMap)
  // =========================================================

  private reverseGeocode(lat: number, lon: number): void {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=fr`;

    this.http.get<any>(url).subscribe({
      next: (data) => {
        const address = data?.address || {};

        // Priorité : city > town > village > municipality > county > state
        const ville =
          address.city ||
          address.town ||
          address.village ||
          address.municipality ||
          address.county ||
          address.state;

        if (ville) {
          this.positionLabel = ville;
          console.log('📍 Localité détectée :', ville);
        } else {
          this.positionLabel = 'Position actuelle';
        }
      },
      error: (err) => {
        console.warn('Reverse geocoding indisponible', err);
        this.positionLabel = 'Position actuelle';
      }
    });
  }

  chargerMeteo(): void {
    if (this.latitude === null || this.longitude === null) {
      return;
    }

    this.weatherLoading = true;
    this.weatherError = false;

    this.weatherService
      .getWeather(this.latitude, this.longitude)
      .subscribe({
        next: (data) => {
          const current = data?.current;

          if (!current) {
            console.warn('Réponse météo vide ou malformée', data);
            this.weatherError = true;
            this.weatherMessage = 'Météo momentanément indisponible.';
            this.weatherLoading = false;
            return;
          }

          this.temperature = Math.round(current.temperature_2m ?? 0);
          this.humidity = Math.round(current.relative_humidity_2m ?? 0);
          this.precipitation = current.precipitation ?? 0;

          this.weatherIcon = this.getWeatherIcon(current.weather_code);
          this.weatherMessage = this.getWeatherMessage(current.weather_code);

          this.weatherLoading = false;
        },

        error: (error) => {
          console.error('Erreur météo :', error);
          this.weatherError = true;
          this.weatherMessage = 'Météo momentanément indisponible.';
          this.weatherLoading = false;
        }
      });
  }

  // =========================================================
  // HELPERS MÉTÉO
  // =========================================================

  getWeatherIcon(code: number): string {
    if (code === 0) return 'sunny-outline';
    if (code >= 1 && code <= 3) return 'partly-sunny-outline';
    if (code >= 45 && code <= 48) return 'cloud-outline';
    if (code >= 51 && code <= 67) return 'rainy-outline';
    if (code >= 71 && code <= 77) return 'snow-outline';
    if (code >= 80 && code <= 82) return 'rainy-outline';
    if (code >= 95) return 'thunderstorm-outline';
    return 'partly-sunny-outline';
  }

  getWeatherMessage(code: number): string {
    if (code === 0) return 'Ciel dégagé.';
    if (code >= 1 && code <= 3) return 'Conditions globalement favorables.';
    if (code >= 45 && code <= 48) return 'Visibilité réduite.';
    if (code >= 51 && code <= 67) return 'Précipitations en cours.';
    if (code >= 80 && code <= 82) return 'Averses possibles.';
    if (code >= 95) return 'Risque d’orage.';
    return 'Conditions météorologiques à surveiller.';
  }

  // =========================================================
  // ACTIONS
  // =========================================================

  seDeconnecter(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  get utilisateur() {
    return this.auth.utilisateurCourant();
  }
}