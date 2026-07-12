package net.esfpp.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Matiere {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;

    private Integer vhg;

    private String description;
    private boolean semistre1=false;
    private boolean semistre2=true;

    @ElementCollection

    private List<Boolean> controleRealise= new ArrayList<>();

    private int nombreControle;

    private Boolean examenRealise;
    private int vHGRealise;
    private double pourcentageRealise;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    @ManyToOne
    private Classe classe;

    @OneToMany(
            mappedBy = "matiere",
            orphanRemoval = true,
            cascade = CascadeType.REMOVE
    )
    private List<ObjectifPedagogique> objectifs= new ArrayList<>();

    @OneToMany(mappedBy = "matiere", cascade = CascadeType.REMOVE)
    private List<Planification> planifications= new ArrayList<>();

    @OneToMany(mappedBy = "matiere", cascade = CascadeType.REMOVE,
            orphanRemoval = true)
    @JsonIgnore

    private List<Affectation> affectations = new ArrayList<>();
}

