package net.esfpp.backend;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.*;
import net.esfpp.backend.repository.*;
import net.esfpp.backend.service.AnneeAcadServiceImp;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.time.LocalDate;


@SpringBootApplication
public class BackendApplication {
    public static void main(String[] args) {
        SpringApplication.run(BackendApplication.class, args);
    }
    @Bean
    CommandLineRunner initData(
            UtilisateurRepository utilisateurRepository,
            AnneeAcademiqueRepository anneeRepository,
            SemestreRepository semestreRepository,
            FiliereRepository filiereRepository,
            ClasseRepository classeRepository,
            MatiereRepository matiereRepository,
            ProfesseurRepository professeurRepository,
            AffectationRepository affectationRepository,
            PlanificationRepository planificationRepository,
            AnneeAcadServiceImp anneeAcadServiceImp
    ) {
        return args -> {

            if (utilisateurRepository.count() > 0) {
                return;
            }

            // ==========================
            // UTILISATEUR
            // ==========================

            Utilisateur admin = Utilisateur.builder()
                    .nom("Admin")
                    .prenom("System")
                    .email("admin@test.com")
                    .motDePasse("123456")
                    .actif(true)
                    .role(Role.SUPER_ADMIN)
                    .build();

            utilisateurRepository.save(admin);

            // ==========================
            // ANNEE
            // ==========================

            AnneeAcademique annee =
                    AnneeAcademique.builder()
                            .libelle("2023-2024")
                            .dateDebut(LocalDate.of(2024, 9, 1))
                            .dateFin(LocalDate.of(2025, 7, 31))
                            .build();

            anneeRepository.save(annee);

            // ==========================
            // SEMESTRE
            // ==========================

            Semestre s1 =
                    Semestre.builder()
                            .nom(TypeSemistre.SEMISTRE_2)
                            .anneeAcademique(annee)
                            .build();
            Semestre s2 =
                    Semestre.builder()
                            .nom(TypeSemistre.SEMISTRE_1)
                            .anneeAcademique(annee)
                            .build();

            semestreRepository.save(s1);
            semestreRepository.save(s2);

            // ==========================
            // FILIERE
            // ==========================

            Filiere filiere =
                    Filiere.builder()
                            .nom("Infirmier Polyvalent")
                            .description("Formation infirmière")
                            .semestre(s1)
                            .build();

            filiereRepository.save(filiere);

            // ==========================
            // CLASSE
            // ==========================

            Classe classe =
                    Classe.builder()
                            .nom("1ère Année")
                            .niveau("A1")
                            .effectif(35)
                            .filiere(filiere)
                            .build();

            classeRepository.save(classe);

            // ==========================
            // MATIERE
            // ==========================

            Matiere java =
                    Matiere.builder()
                            .nom("java")
                            .vhg(60)
                            .description("Cours java")
                            .examenRealise(false)
                            .classe(classe)
                            .build();

            matiereRepository.save(java);
            Matiere web =
                    Matiere.builder()
                            .nom("web")
                            .vhg(60)
                            .description("Cours web")
                            .examenRealise(false)
                            .classe(classe)
                            .build();

            matiereRepository.save(web);

            // ==========================
            // PROFESSEUR
            // ==========================

            Professeur professeur =
                    Professeur.builder()
                            .nom("Ahmed")
                            .prenom("Ali")
                            .email("ahmed@test.com")
                            .telephone("0600000000")
                            .specialite("Anatomie")
                            .build();

            professeurRepository.save(professeur);

            // ==========================
            // AFFECTATION
            // ==========================

            Affectation affectation =
                    Affectation.builder()
                            .dateAffectation("2025/2026")
                            .matiere(java)
                            .professeur(professeur)
                            .build();

            affectationRepository.save(affectation);

            // ==========================
            // PLANIFICATION
            // ==========================

            Planification planification =
                    Planification.builder()
                            .date(LocalDate.of(2025, 9, 1))
                            .nbHeures(4)
                            .typeSemaine(TypeSemaine.COURS)
                            .matiere(java)
                            .build();

            planificationRepository.save(planification);

            System.out.println("Données de test créées.");




        };
    }
}

