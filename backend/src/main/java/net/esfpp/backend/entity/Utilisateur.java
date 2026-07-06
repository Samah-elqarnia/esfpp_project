package net.esfpp.backend.entity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Utilisateur {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;

    private String prenom;

    @Column(unique = true)
    private String email;

    private String motDePasse;

    private Boolean actif;

    private LocalDateTime dateCreation;
    @CreationTimestamp
    private LocalDateTime createdAt;
    @UpdateTimestamp
    private LocalDateTime updatedAt;

    @Enumerated(EnumType.STRING)
    private Role role;

    @ManyToOne
    @JoinColumn(name = "created_by")
    private Utilisateur createur;

    @OneToMany(mappedBy = "createur", cascade = CascadeType.REMOVE)
    private List<Utilisateur> utilisateursCrees;
    @OneToMany
    private List<Professeur> professeurs;
    @OneToMany(mappedBy = "utilisateur", cascade = CascadeType.REMOVE)
    private List<AnneeAcademique> anneeAcademiqueList;
}
