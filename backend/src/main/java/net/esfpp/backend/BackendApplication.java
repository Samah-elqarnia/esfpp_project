package net.esfpp.backend;

import net.esfpp.backend.entity.*;
import net.esfpp.backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Arrays;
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
            PlanificationRepository planificationRepository
    ) {
        return args -> {

            if (utilisateurRepository.count() > 0) {
                System.out.println("Données déjà présentes. Initialisation ignorée.");
                return;
            }

            // ==========================
            // 1. UTILISATEUR & ANNÉE & SEMESTRES
            // ==========================
            utilisateurRepository.save(Utilisateur.builder().nom("Directeur").prenom("ESFPP").email("admin@esfpp.ma").motDePasse("123456").actif(true).build());

            AnneeAcademique annee = AnneeAcademique.builder().libelle("2025-2026").dateDebut(LocalDate.of(2025, 9, 1)).dateFin(LocalDate.of(2026, 7, 31)).build();
            anneeRepository.save(annee);

            Semestre s1 = Semestre.builder().nom(TypeSemistre.SEMISTRE_1).dateDebut(LocalDate.of(2025, 9, 1)).dateFin(LocalDate.of(2026, 1, 31)).build();
            Semestre s2 = Semestre.builder().nom(TypeSemistre.SEMISTRE_2).dateDebut(LocalDate.of(2026, 2, 1)).dateFin(LocalDate.of(2026, 7, 31)).build();
            semestreRepository.saveAll(Arrays.asList(s1, s2));

            // ==========================
            // 2. FILIÈRE & CLASSES
            // ==========================
            Filiere rea = Filiere.builder().nom("Infirmier en réanimation").description("Niveau: Technicien Spécialisé").anneeAcademique(annee).build();
            filiereRepository.save(rea);

            Classe rea1 = Classe.builder().nom("1ère année").niveau("A1").effectif(30).filiere(rea).build();
            Classe rea2 = Classe.builder().nom("2ème année").niveau("A2").effectif(25).filiere(rea).build();
            Classe rea3 = Classe.builder().nom("3ème année").niveau("A3").effectif(20).filiere(rea).build();
            classeRepository.saveAll(Arrays.asList(rea1, rea2, rea3));

            // ==========================
            // 3. PROFESSEURS (Extraits de tes fichiers)
            // ==========================
            Professeur pBenabbou = Professeur.builder().nom("Benabbou").prenom("").email("benabbou@esfpp.ma").telephone("0600000001").specialite("Sciences Humaines").build();
            Professeur pChahraoui = Professeur.builder().nom("Chahraoui").prenom("").email("chahraoui@esfpp.ma").telephone("0600000002").specialite("Droit").build();
            Professeur pKhalfi = Professeur.builder().nom("Khalfi").prenom("Abdelmajid").email("khalfi@esfpp.ma").telephone("0600000003").specialite("Soins Infirmiers").build();
            Professeur pTahiri = Professeur.builder().nom("Tahiri").prenom("Docteur").email("tahiri@esfpp.ma").telephone("0600000004").specialite("Anatomie").build();
            Professeur pKerazi = Professeur.builder().nom("Kerazi").prenom("Hajar").email("kerazi@esfpp.ma").telephone("0600000005").specialite("Anesthésie").build();
            Professeur pZamzami = Professeur.builder().nom("Zamzami").prenom("Docteur").email("zamzami@esfpp.ma").telephone("0600000006").specialite("Chirurgie").build();
            Professeur pFatima = Professeur.builder().nom("Ezzahra").prenom("Fatima").email("fatima@esfpp.ma").telephone("0600000007").specialite("Réanimation").build();
            Professeur pAdam = Professeur.builder().nom("Kamal").prenom("Adam").email("adam@esfpp.ma").telephone("0600000008").specialite("Recherche").build();

            professeurRepository.saveAll(Arrays.asList(pBenabbou, pChahraoui, pKhalfi, pTahiri, pKerazi, pZamzami, pFatima, pAdam));

            // ==========================
            // 4. MATIÈRES (RÉA 1, RÉA 2, RÉA 3)
            // ==========================
            List<Matiere> matieres = new ArrayList<>();

            // --- RÉA 1 ---
            Matiere m1 = Matiere.builder().nom("Ethique professionnelle").vhg(30).semistre1(true).semistre2(false).nombreControle(1).controleRealise(new ArrayList<>(Arrays.asList(true))).examenRealise(true).vHGRealise(30).pourcentageRealise(100.0).classe(rea1).build();
            Matiere m2 = Matiere.builder().nom("Psychologie").vhg(30).semistre1(true).semistre2(false).nombreControle(1).controleRealise(new ArrayList<>(Arrays.asList(false))).examenRealise(false).vHGRealise(10).pourcentageRealise(33.0).classe(rea1).build(); // En retard
            Matiere m3 = Matiere.builder().nom("Droit").vhg(30).semistre1(false).semistre2(true).nombreControle(1).controleRealise(new ArrayList<>(Arrays.asList(false))).examenRealise(false).vHGRealise(0).pourcentageRealise(0.0).classe(rea1).build();
            Matiere m4 = Matiere.builder().nom("Soins infirmiers de base").vhg(150).semistre1(true).semistre2(true).nombreControle(3).controleRealise(new ArrayList<>(Arrays.asList(true, true, false))).examenRealise(false).vHGRealise(100).pourcentageRealise(66.6).classe(rea1).build();
            Matiere m5 = Matiere.builder().nom("Anatomie et physiologie").vhg(95).semistre1(true).semistre2(true).nombreControle(2).controleRealise(new ArrayList<>(Arrays.asList(true, false))).examenRealise(false).vHGRealise(45).pourcentageRealise(47.3).classe(rea1).build();
            matieres.addAll(Arrays.asList(m1, m2, m3, m4, m5));

            // --- RÉA 2 ---
            Matiere m6 = Matiere.builder().nom("Pharmacologie anesthésique").vhg(80).semistre1(true).semistre2(false).nombreControle(2).controleRealise(new ArrayList<>(Arrays.asList(true, true))).examenRealise(true).vHGRealise(80).pourcentageRealise(100.0).classe(rea2).build();
            Matiere m7 = Matiere.builder().nom("Pathologie chirurgicale").vhg(50).semistre1(true).semistre2(true).nombreControle(2).controleRealise(new ArrayList<>(Arrays.asList(true, false))).examenRealise(false).vHGRealise(25).pourcentageRealise(50.0).classe(rea2).build();
            Matiere m8 = Matiere.builder().nom("Anesthésie selon le type de chirurgie").vhg(120).semistre1(true).semistre2(true).nombreControle(4).controleRealise(new ArrayList<>(Arrays.asList(true, true, false, false))).examenRealise(false).vHGRealise(60).pourcentageRealise(50.0).classe(rea2).build();
            matieres.addAll(Arrays.asList(m6, m7, m8));

            // --- RÉA 3 ---
            Matiere m9 = Matiere.builder().nom("Urgences et secours").vhg(40).semistre1(true).semistre2(false).nombreControle(1).controleRealise(new ArrayList<>(Arrays.asList(true))).examenRealise(true).vHGRealise(40).pourcentageRealise(100.0).classe(rea3).build();
            Matiere m10 = Matiere.builder().nom("Méthodologie de recherche").vhg(70).semistre1(false).semistre2(true).nombreControle(2).controleRealise(new ArrayList<>()).examenRealise(false).vHGRealise(0).pourcentageRealise(0.0).classe(rea3).build();
            Matiere m11 = Matiere.builder().nom("Matériel d'anesthésie réanimation").vhg(90).semistre1(true).semistre2(true).nombreControle(2).controleRealise(new ArrayList<>(Arrays.asList(true, false))).examenRealise(false).vHGRealise(45).pourcentageRealise(50.0).classe(rea3).build();
            // On laisse m11 sans professeur intentionnellement
            matieres.addAll(Arrays.asList(m9, m10, m11));

            matiereRepository.saveAll(matieres);

            // ==========================
            // 5. AFFECTATIONS
            // ==========================
            List<Affectation> affectations = new ArrayList<>();
            affectations.add(Affectation.builder().dateAffectation(String.valueOf(LocalDate.now())).matiere(m1).professeur(pBenabbou).build());
            affectations.add(Affectation.builder().dateAffectation(String.valueOf(LocalDate.now())).matiere(m2).professeur(pBenabbou).build());
            affectations.add(Affectation.builder().dateAffectation(String.valueOf(String.valueOf(LocalDate.now()))).matiere(m3).professeur(pChahraoui).build());
            affectations.add(Affectation.builder().dateAffectation(String.valueOf(LocalDate.now())).matiere(m4).professeur(pKhalfi).build());
            affectations.add(Affectation.builder().dateAffectation(String.valueOf(LocalDate.now())).matiere(m5).professeur(pTahiri).build());

            affectations.add(Affectation.builder().dateAffectation(String.valueOf(LocalDate.now())).matiere(m6).professeur(pKerazi).build());
            affectations.add(Affectation.builder().dateAffectation(String.valueOf(LocalDate.now())).matiere(m7).professeur(pZamzami).build());
            affectations.add(Affectation.builder().dateAffectation(String.valueOf(LocalDate.now())).matiere(m8).professeur(pKerazi).build());

            affectations.add(Affectation.builder().dateAffectation(String.valueOf(LocalDate.now())).matiere(m9).professeur(pFatima).build());
            affectations.add(Affectation.builder().dateAffectation(String.valueOf(LocalDate.now())).matiere(m10).professeur(pAdam).build());
            // m11 (Matériel d'anesthésie) n'a pas d'affectation pour tester le KPI

            affectationRepository.saveAll(affectations);

            // ==========================
            // 6. PLANIFICATIONS (Génération d'alertes)
            // ==========================
            List<Planification> planifications = new ArrayList<>();

            // Un contrôle en retard pour "Psychologie" (m2)
            planifications.add(Planification.builder().date(LocalDate.now().minusDays(5)).nbHeures(2).typeSemaine(TypeSemaine.CONTROLE).matiere(m2).build());

            // Un examen en retard pour "Soins infirmiers de base" (m4)
            planifications.add(Planification.builder().date(LocalDate.now().minusDays(2)).nbHeures(4).typeSemaine(TypeSemaine.EXAMEN).matiere(m4).build());

            // Planifications normales pour tester le calendrier sur les autres
            planifications.add(Planification.builder().date(LocalDate.now().minusMonths(1)).nbHeures(4).typeSemaine(TypeSemaine.COURS).matiere(m4).build());
            planifications.add(Planification.builder().date(LocalDate.now().plusDays(10)).nbHeures(2).typeSemaine(TypeSemaine.CONTROLE).matiere(m8).build());

            planificationRepository.saveAll(planifications);

            System.out.println("✅ Données Massives (Réa 1, 2, 3) générées ! Le Dashboard Frontend va être superbe.");
        };
    }
}