
package com.projet.sunuagri.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.projet.sunuagri.entity.Alerte;
import com.projet.sunuagri.entity.Parcelle;
import com.projet.sunuagri.entity.NiveauAlerte;
import com.projet.sunuagri.entity.SourceAlerte;
import com.projet.sunuagri.entity.TypeAlerte;
import com.projet.sunuagri.repository.AlerteRepository;
import com.projet.sunuagri.repository.ParcelleRepository;
import com.projet.sunuagri.service.MeteoAlerteService;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDate;
import java.time.LocalDateTime;
//import java.util.HexFormat;
import java.util.List;

@Service
public class MeteoAlerteServiceImpl implements MeteoAlerteService{

    private static final String API_URL =
            "https://api.open-meteo.com/v1/forecast";

    private final RestTemplate restTemplate;
    private final ParcelleRepository parcelleRepository;
    private final AlerteRepository alerteRepository;

    public MeteoAlerteServiceImpl(
        RestTemplate restTemplate,
        ParcelleRepository parcelleRepository,
        AlerteRepository alerteRepository) {

    this.restTemplate = restTemplate;
    this.parcelleRepository = parcelleRepository;
    this.alerteRepository = alerteRepository;
}

    /**
     * Récupère les prévisions météo pour toutes les parcelles
     * qui possèdent des coordonnées GPS.
     */
    @Override
    public void analyserToutesLesParcelles() {

    List<Parcelle> parcelles = parcelleRepository.findAll();

    System.out.println(
        "Début de l'analyse météo : "
        + parcelles.size() + " parcelle(s)"
    );

    for (Parcelle parcelle : parcelles) {

        if (parcelle.getLatitude() == null
                || parcelle.getLongitude() == null) {

            System.out.println(
                "Coordonnées absentes pour la parcelle "
                + parcelle.getId()
            );

            continue;
        }

        try {
            analyserParcelle(parcelle);

        } catch (Exception e) {
            System.err.println(
                "Erreur météo pour la parcelle "
                + parcelle.getId() + " : "
                + e.getMessage()
            );
        }
    }

    System.out.println("Fin de l'analyse météo.");
}

    /**
     * Interroge Open-Meteo pour une parcelle.
     */
    private void analyserParcelle(Parcelle parcelle) {

        String url = UriComponentsBuilder
                .fromHttpUrl(API_URL)
                .queryParam("latitude", parcelle.getLatitude())
                .queryParam("longitude", parcelle.getLongitude())
                .queryParam(
                        "hourly",
                        "temperature_2m,"
                        + "precipitation_probability,"
                        + "precipitation,"
                        + "weather_code,"
                        + "wind_speed_10m"
                )
                .queryParam("forecast_hours", 24)
                .queryParam("timezone", "auto")
                .build()
                .encode()
                .toUriString();

        JsonNode response = restTemplate.getForObject(
                url,
                JsonNode.class
        );

        if (response == null
                || response.path("hourly").isMissingNode()) {

            throw new IllegalStateException(
                    "Réponse Open-Meteo invalide"
            );
        }

        JsonNode hourly = response.path("hourly");

        double maxTemperature = maxValue(
                hourly.path("temperature_2m")
        );

        double maxPrecipitationProbability = maxValue(
                hourly.path("precipitation_probability")
        );

        double totalPrecipitation = sumValues(
                hourly.path("precipitation")
        );

        double maxWindSpeed = maxValue(
                hourly.path("wind_speed_10m")
        );

        boolean risqueOrage = contientOrage(
                hourly.path("weather_code")
        );

        // Vérification des différents risques
        verifierPluie(
                parcelle,
                maxPrecipitationProbability,
                totalPrecipitation
        );

        verifierChaleur(parcelle, maxTemperature);

        verifierVent(parcelle, maxWindSpeed);

        if (risqueOrage) {
            creerAlerte(
                    parcelle,
                    "Risque d'orage",
                    "Des conditions orageuses sont prévues "
                    + "dans les prochaines 24 heures. "
                    + "Surveillez les cultures et évitez "
                    + "les travaux exposés pendant l'orage.",
                    NiveauAlerte.ELEVE,
                    "ORAGE"
            );
        }
    }

    @Override
    public void analyserParcelle(Long parcelleId) {
        Parcelle parcelle = parcelleRepository.findById(parcelleId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Parcelle introuvable : " + parcelleId));

        if (parcelle.getLatitude() == null || parcelle.getLongitude() == null) {
            throw new IllegalArgumentException(
                    "Les coordonnées GPS de cette parcelle sont absentes.");
        }

        analyserParcelle(parcelle);
    }

    /**
     * Risque de fortes précipitations.
     * Seuils indicatifs à ajuster.
     */
    private void verifierPluie(
            Parcelle parcelle,
            double probabilite,
            double quantite) {

        if (probabilite >= 70 && quantite >= 20) {

            creerAlerte(
                    parcelle,
                    "Risque de fortes pluies",
                    "Les prévisions indiquent une probabilité "
                    + "de pluie de " + probabilite
                    + "% et environ " + quantite
                    + " mm de précipitations sur 24 heures. "
                    + "Surveillez le drainage et les zones "
                    + "où l'eau peut stagner.",
                    quantite >= 50
                            ? NiveauAlerte.ELEVE
                            : NiveauAlerte.MODERE,
                    "FORTES_PLUIES"
            );
        }
    }

    /**
     * Risque de forte chaleur.
     */
    private void verifierChaleur(
            Parcelle parcelle,
            double temperature) {

        if (temperature >= 38) {

            creerAlerte(
                    parcelle,
                    "Risque de forte chaleur",
                    "La température pourrait atteindre "
                    + temperature + " °C. "
                    + "Surveillez le stress hydrique des cultures "
                    + "et adaptez l'irrigation selon leurs besoins.",
                    temperature >= 42
                            ? NiveauAlerte.ELEVE
                            : NiveauAlerte.MODERE,
                    "FORTE_CHALEUR"
            );
        }
    }

    /**
     * Risque de vents forts.
     * Vitesse exprimée en km/h.
     */
    private void verifierVent(
            Parcelle parcelle,
            double vitesseVent) {

        if (vitesseVent >= 50) {

            creerAlerte(
                    parcelle,
                    "Risque de vents forts",
                    "Des vents pouvant atteindre "
                    + vitesseVent + " km/h sont prévus. "
                    + "Surveillez les cultures hautes "
                    + "et les installations agricoles.",
                    vitesseVent >= 70
                            ? NiveauAlerte.ELEVE
                            : NiveauAlerte.MODERE,
                    "VENTS_FORTS"
            );
        }
    }

    /**
     * Codes météo WMO :
     * 95, 96 et 99 correspondent aux orages.
     */
    private boolean contientOrage(JsonNode codes) {

        if (!codes.isArray()) {
            return false;
        }

        for (JsonNode code : codes) {

            int valeur = code.asInt(-1);

            if (valeur == 95
                    || valeur == 96
                    || valeur == 99) {

                return true;
            }
        }

        return false;
    }

    private double maxValue(JsonNode values) {

        double max = Double.NEGATIVE_INFINITY;

        if (!values.isArray()) {
            return 0;
        }

        for (JsonNode value : values) {

            if (!value.isNull() && value.isNumber()) {
                max = Math.max(max, value.asDouble());
            }
        }

        return max == Double.NEGATIVE_INFINITY ? 0 : max;
    }

    private double sumValues(JsonNode values) {

        double total = 0;

        if (!values.isArray()) {
            return 0;
        }

        for (JsonNode value : values) {

            if (!value.isNull() && value.isNumber()) {
                total += value.asDouble();
            }
        }

        return total;
    }

    /**
     * Crée une alerte uniquement si elle n'existe pas déjà
     * pour cette parcelle, cette journée et ce risque.
     */
    private void creerAlerte(
        Parcelle parcelle,
        String titre,
        String message,
        NiveauAlerte niveau,
        String codeRisque) {

    String empreinte = genererEmpreinte(
            parcelle.getId(),
            codeRisque,
            LocalDate.now().toString()
    );

    if (alerteRepository.existsByEmpreinte(empreinte)) {
        return;
    }

    Alerte alerte = new Alerte();

    alerte.setTitre(titre);
    alerte.setMessage(message);
    alerte.setType(TypeAlerte.METEOROLOGIQUE);
    alerte.setNiveau(niveau);
    alerte.setSource(SourceAlerte.OPEN_METEO);

    alerte.setRegion(parcelle.getLocalisation());
    alerte.setCulture(parcelle.getCulture());

    alerte.setLatitude(parcelle.getLatitude());
    alerte.setLongitude(parcelle.getLongitude());

    alerte.setSourceReference("Open-Meteo");

    alerte.setEmpreinte(empreinte);

    // ⚠️ SUPPRIMÉ : setDateDebut et setDateFin
    // La dateCreation sera remplie automatiquement par @PrePersist

    alerte.setActive(true);

    alerteRepository.save(alerte);

    System.out.println(
            "Nouvelle alerte créée : "
            + titre + " - Parcelle "
            + parcelle.getId()
    );
}

    private String genererEmpreinte(
        Long parcelleId,
        String risque,
        String date) {

    try {
        String valeur = parcelleId + "-" + risque + "-" + date;

        MessageDigest digest = MessageDigest.getInstance("SHA-256");

        // On récupère le tableau de bytes
        byte[] hashBytes = digest.digest(valeur.getBytes(StandardCharsets.UTF_8));

        // On convertit en String hexadécimale (compatible Java 11)
        StringBuilder sb = new StringBuilder();
        for (byte b : hashBytes) {
            sb.append(String.format("%02x", b));
        }
        
        // On retourne le résultat
        return sb.toString();

    } catch (Exception e) {
        throw new IllegalStateException(
                "Impossible de générer l'empreinte",
                e
        );
    }
}
}
