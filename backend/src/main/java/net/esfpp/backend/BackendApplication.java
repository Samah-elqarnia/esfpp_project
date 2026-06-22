package net.esfpp.backend;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.*;
import net.esfpp.backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.time.LocalDate;
import java.util.Arrays;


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
            PlanificationRepository planificationRepository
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
                    .nom("Admin")
                    .prenom("System")
                    .email("admin@test.com")
                    .motDePasse("123456")
                    .actif(true)
                    // .role(Role.SUPER_ADMIN)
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
                    .nom("Semestre 1")
                    .anneeAcademique(annee)
                    .build();
            semestreRepository.save(s1);

            // ==========================
            // FILIERE
            // ==========================
            Filiere filiere = Filiere.builder()
                    .nom("Développement Informatique")
                    .description("Formation en ingénierie logicielle")
                    .semestre(s1)
                    .build();
            filiereRepository.save(filiere);

            // ==========================
            // CLASSE
            // ==========================
            Classe classe = Classe.builder()
                    .nom("1ère Année")
                    .niveau("A1")
                    .effectif(35)
                    .filiere(filiere)
                    .build();
            classeRepository.save(classe);

            // ==========================
            // MATIÈRES (Utilisation de l'entité Matiere d'origine)
            // ==========================

            // --- 1. MATIÈRE JAVA (Avec alertes) ---
            Matiere java = Matiere.builder()
                    .nom("Java")
                    .vhg(60)
                    .description("Cours Java Avancé")
                    .nombreControle(2) // 2 contrôles prévus
                    .controleRealise(Arrays.asList(true, false)) // Seulement 1 fait (Le dashboard va détecter l'alerte !)
                    .examenRealise(false) // Alerte examen !
                    .dateExamen(LocalDate.now().minusDays(2))
                    .classe(classe)
                    .build();
            matiereRepository.save(java);

            // --- 2. MATIÈRE WEB (Sans prof, mais tout est en règle) ---
            Matiere web = Matiere.builder()
                    .nom("Web")
                    .vhg(45)
                    .description("Cours Web React")
                    .nombreControle(1)
                    .controleRealise(Arrays.asList(true)) // Tout est en règle
                    .examenRealise(true)
                    .dateExamen(LocalDate.now().minusMonths(1))
                    .classe(classe)
                    .build();
            matiereRepository.save(web);

            // ==========================
            // PROFESSEURS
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

            // ==========================
            // AFFECTATION
            // ==========================
            Affectation affectation = Affectation.builder()
                    .dateAffectation(LocalDate.now())
                    .matiere(java)
                    .professeur(prof1)
                    .build();
            affectationRepository.save(affectation);

            // ==========================
            // PLANIFICATIONS (Créneaux de COURS et de CONTRÔLES)
            // ==========================

            // Un cours normal pour Java
            Planification coursJava = Planification.builder()
                    .date(LocalDate.now().minusDays(20))
                    .nbHeures(4)
                    .typeSemaine(TypeSemaine.COURS)
                    .matiere(java)
                    .build();

            // Le premier contrôle de Java (celui qui a été fait)
            Planification controleJava1 = Planification.builder()
                    .date(LocalDate.now().minusDays(15))
                    .nbHeures(2)
                    .typeSemaine(TypeSemaine.CONTROLE)
                    .matiere(java)
                    .build();

            // Le deuxième contrôle de Java (celui qui a été raté/oublié)
            Planification controleJava2 = Planification.builder()
                    .date(LocalDate.now().minusDays(5)) // Date dépassée
                    .nbHeures(2)
                    .typeSemaine(TypeSemaine.CONTROLE)
                    .matiere(java)
                    .build();

            // Le contrôle de Web (fait)
            Planification controleWeb = Planification.builder()
                    .date(LocalDate.now().minusMonths(2))
                    .nbHeures(2)
                    .typeSemaine(TypeSemaine.CONTROLE)
                    .matiere(web)
                    .build();

            planificationRepository.saveAll(Arrays.asList(coursJava, controleJava1, controleJava2, controleWeb));

            System.out.println("✅ Données de test générées : API prête pour le Data-Grid et les Alertes !");
        };
    }
}