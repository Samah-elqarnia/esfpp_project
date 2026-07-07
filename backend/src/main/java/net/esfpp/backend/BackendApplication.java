package net.esfpp.backend;

import net.esfpp.backend.entity.AnneeAcademique;
import net.esfpp.backend.entity.Affectation;
import net.esfpp.backend.entity.Classe;
import net.esfpp.backend.entity.Filiere;
import net.esfpp.backend.entity.Matiere;
import net.esfpp.backend.entity.Permission;
import net.esfpp.backend.entity.Planification;
import net.esfpp.backend.entity.Professeur;
import net.esfpp.backend.entity.Role;
import net.esfpp.backend.entity.Semestre;
import net.esfpp.backend.entity.TypeSemaine;
import net.esfpp.backend.entity.TypeSemistre;
import net.esfpp.backend.entity.Utilisateur;
import net.esfpp.backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.EnumSet;
import java.util.List;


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
            BCryptPasswordEncoder passwordEncoder
    ) {
        return args -> {

            if (utilisateurRepository.count() > 0) {
                System.out.println("Données déjà présentes. Initialisation ignorée.");
                return;
            }

            // ==========================
            // UTILISATEUR
            // ==========================
            Utilisateur admin = Utilisateur.builder()
                    .nomComplet("Admin System")
                    .email("admin@test.com")
                    .motDePasse(passwordEncoder.encode("123456"))
                    .actif(true)
                    .role(Role.ADMIN)
                    .permissions(EnumSet.allOf(Permission.class))
                    .build();
            utilisateurRepository.save(admin);

            // ==========================
            // ANNEE
            // ==========================
            AnneeAcademique annee = AnneeAcademique.builder()
                    .libelle("2025-2026")
                    .dateDebut(LocalDate.of(2025, 9, 1))
                    .dateFin(LocalDate.of(2026, 7, 31))
                    .build();
            anneeRepository.save(annee);

            // ==========================
            // SEMESTRE
            // ==========================
            Semestre s1 = Semestre.builder()
                    .nom(TypeSemistre.SEMISTRE_1) // Utilisation du nouvel Enum
                    .dateDebut(LocalDate.of(2025, 9, 1))
                    .dateFin(LocalDate.of(2026, 1, 31))
                    .build();
            semestreRepository.save(s1);

            // ==========================
            // FILIERE
            // ==========================
            Filiere filiere = Filiere.builder()
                    .nom("Développement Informatique")
                    .description("Formation en ingénierie logicielle")
                    .anneeAcademique(annee) // Lien direct avec l'année !
                    .build();
            filiereRepository.save(filiere);

            Classe classe = Classe.builder()
                    .nom("1ère Année")
                    .niveau("A1")
                    .effectif(35)
                    .filiere(filiere)
                    .build();
            classeRepository.save(classe);

            // ==========================
            // MATIÈRES
            // ==========================
            Matiere java = Matiere.builder()
                    .nom("Java")
                    .vhg(60)
                    .description("Cours Java Avancé")
                    .semistre1(true)
                    .semistre2(false)
                    .nombreControle(2)
                    .controleRealise(new ArrayList<>(Arrays.asList(true, false)))
                    .examenRealise(false)
                    .vHGRealise(20)
                    .pourcentageRealise(33.33)
                    .classe(classe)
                    .build();
            matiereRepository.save(java);

            Matiere web = Matiere.builder()
                    .nom("Web")
                    .vhg(45)
                    .description("Cours Web React")
                    .semistre1(false)
                    .semistre2(true)
                    .nombreControle(1)
                    .controleRealise(new ArrayList<>(List.of(true)))
                    .examenRealise(true)
                    .vHGRealise(45)
                    .pourcentageRealise(100.0)
                    .classe(classe)
                    .build();
            matiereRepository.save(web);

            // ==========================
            // PROFESSEURS & AFFECTATION
            // ==========================
            Professeur prof1 = Professeur.builder()
                    .nom("Ahmed")
                    .prenom("Ali")
                    .email("ahmed@test.com")
                    .telephone("0600000000")
                    .specialite("Informatique")
                    .build();
            professeurRepository.save(prof1);

            Professeur prof2 = Professeur.builder()
                    .nom("Fatima")
                    .prenom("Zahra")
                    .email("fatima@test.com")
                    .telephone("0611111111")
                    .specialite("Base de données")
                    .build();
            professeurRepository.save(prof2);

            Affectation affectation = Affectation.builder()
                    .dateAffectation(String.valueOf(LocalDate.now()))
                    .matiere(java)
                    .professeur(prof1)
                    .build();
            affectationRepository.save(affectation);

            // ==========================
            // PLANIFICATIONS
            // ==========================
            Planification coursJava = Planification.builder()
                    .date(LocalDate.now().minusDays(20))
                    .nbHeures(4)
                    .typeSemaine(TypeSemaine.COURS)
                    .matiere(java)
                    .build();

            Planification controleJava1 = Planification.builder()
                    .date(LocalDate.now().minusDays(15))
                    .nbHeures(2)
                    .typeSemaine(TypeSemaine.CONTROLE)
                    .matiere(java)
                    .build();

            Planification controleJava2 = Planification.builder()
                    .date(LocalDate.now().minusDays(5))
                    .nbHeures(2)
                    .typeSemaine(TypeSemaine.CONTROLE)
                    .matiere(java)
                    .build();

            Planification examenJava = Planification.builder()
                    .date(LocalDate.now().minusDays(2))
                    .nbHeures(4)
                    .typeSemaine(TypeSemaine.EXAMEN)
                    .matiere(java)
                    .build();

            Planification controleWeb = Planification.builder()
                    .date(LocalDate.now().minusMonths(2))
                    .nbHeures(2)
                    .typeSemaine(TypeSemaine.CONTROLE)
                    .matiere(web)
                    .build();

            Planification examenWeb = Planification.builder()
                    .date(LocalDate.now().minusMonths(1))
                    .nbHeures(4)
                    .typeSemaine(TypeSemaine.EXAMEN)
                    .matiere(web)
                    .build();

            planificationRepository.saveAll(Arrays.asList(coursJava, controleJava1, controleJava2, examenJava, controleWeb, examenWeb));

            System.out.println("✅ Base de données initialisée avec succès !");
        };
    }
}