// package com.projet.sunuagri.entity;

// import jakarta.persistence.*;
// import lombok.AllArgsConstructor;
// import lombok.Data;
// import lombok.NoArgsConstructor;

// import java.time.LocalDate;

// @Entity
// @Table(name = "alertes")
// @Data
// @NoArgsConstructor
// @AllArgsConstructor
// public class Alerte {

//     @Id
//     @GeneratedValue(strategy = GenerationType.IDENTITY)
//     private Long id;

//     @Column(nullable = false)
//     private String titre;

//     @Column(columnDefinition = "TEXT")
//     private String message;

//     @Column(nullable = false)
//     private LocalDate dateCreation;

//     @Enumerated(EnumType.STRING)
//     @Column(nullable = false)
//     private TypeAlerte type;

//     private String region;

//     @ManyToOne(fetch = FetchType.LAZY)
//     @JoinColumn(name = "maladie_id")
//     private Maladie maladie;
// }
package com.projet.sunuagri.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "alertes",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_alerte_empreinte",
            columnNames = "empreinte"
        )
    }
)
@Data
@NoArgsConstructor
public class Alerte {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 180)
    private String titre;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeAlerte type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private NiveauAlerte niveau;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SourceAlerte source;

    private String region;

    private String culture;

    // ⚠️ AJOUT DE LA RELATION MALADIE (nécessaire pour ton service)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "maladie_id")
    private Maladie maladie;

    private Double latitude;

    private Double longitude;

    private String sourceReference;

    @Column(nullable = false, length = 255)
    private String empreinte;

    @Column(nullable = false)
    private boolean active = true;

    @Column(nullable = false)
    private LocalDateTime dateCreation;

    @PrePersist
    public void avantEnregistrement() {
        if (dateCreation == null) {
            dateCreation = LocalDateTime.now();
        }
    }
}