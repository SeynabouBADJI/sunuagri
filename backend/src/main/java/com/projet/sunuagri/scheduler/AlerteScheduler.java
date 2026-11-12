
package com.projet.sunuagri.scheduler;

import com.projet.sunuagri.service.MeteoAlerteService;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class AlerteScheduler {

    private final MeteoAlerteService meteoAlerteService;

    public AlerteScheduler(MeteoAlerteService meteoAlerteService) {
        this.meteoAlerteService = meteoAlerteService;
    }

    /**
     * Première exécution après 10 secondes.
     * Puis vérification toutes les 3 heures.
     */
    @Scheduled(
        initialDelay = 10000,
        fixedDelay = 10800000
    )
    public void verifierAlertesMeteo() {

        System.out.println(
                "Lancement automatique de la vérification météo..."
        );

        try {
            meteoAlerteService.analyserToutesLesParcelles();

        } catch (Exception e) {
            System.err.println(
                    "Erreur du traitement automatique météo : "
                    + e.getMessage()
            );
        }
    }
}
