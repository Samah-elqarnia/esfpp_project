package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.*;
import net.esfpp.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional
@RequiredArgsConstructor
public class AnneeAcadServiceImp {
    private final AnneeAcademiqueRepository anneeAcademiqueRepository;
    private final SemestreRepository semestreRepository;
    private final FiliereRepository filiereRepository;
    private final ClasseRepository classeRepository;
    private final MatiereRepository matiereRepository;
    private final AffectationRepository affectationRepository;
    private final PlanificationRepository planificationRepository;
    private String genererNouveauLibelle(String ancienLibelle) {

        String[] parties = ancienLibelle.split("-");

        int debut = Integer.parseInt(parties[0]);
        int fin = Integer.parseInt(parties[1]);

        return (debut + 1) + "-" + (fin + 1);
    }
    public AnneeAcademique dupliquerAnnee() {
        LocalDate premierLundi = LocalDate.of(LocalDate.now().getYear(), // année courante
                9,                         // septembre
                1                          // premier jour du mois
        ).with(TemporalAdjusters.firstInMonth(DayOfWeek.MONDAY));

        AnneeAcademique ancienneAnnee = anneeAcademiqueRepository.findTopByOrderByIdDesc()
                            .orElseThrow(() -> new RuntimeException("Aucune année académique trouvée"));

        // 1. Nouvelle année
        AnneeAcademique nouvelleAnnee = new AnneeAcademique();
        nouvelleAnnee.setLibelle(genererNouveauLibelle(ancienneAnnee.getLibelle()));

        nouvelleAnnee = anneeAcademiqueRepository.save(nouvelleAnnee);

        // ==========================
        // MAPS
        // ==========================

        Map<Long, Semestre> semestreMap = new HashMap<>();
        Map<Long, Filiere> filiereMap = new HashMap<>();
        Map<Long, Classe> classeMap = new HashMap<>();
        Map<Long, Matiere> matiereMap = new HashMap<>();

        // ==========================
        // SEMESTRES
        // ==========================

        List<Semestre> anciensSemestres = semestreRepository.findByAnneeAcademiqueId(ancienneAnnee.getId());

        for (Semestre ancien : anciensSemestres) {

            Semestre nouveau = new Semestre();

            nouveau.setNom(ancien.getNom());
            nouveau.setAnneeAcademique(nouvelleAnnee);
            if(ancien.getNom().equals("s1")){
                nouveau.setDateDebut(premierLundi);
                nouveau.setDateFin(premierLundi.plusWeeks(25));
            }


            nouveau = semestreRepository.save(nouveau);

            semestreMap.put(
                    ancien.getId(),
                    nouveau);
        }

        // ==========================
        // FILIERES
        // ==========================

        List<Filiere> anciennesFilieres = filiereRepository.findAll();

        for (Filiere ancienne : anciennesFilieres) {

            if (!semestreMap.containsKey(
                    ancienne.getSemestre().getId()))
                continue;

            Filiere nouvelle = new Filiere();

            nouvelle.setNom(ancienne.getNom());
            nouvelle.setDescription(
                    ancienne.getDescription());

            nouvelle.setSemestre(
                    semestreMap.get(
                            ancienne.getSemestre().getId()));

            nouvelle = filiereRepository.save(nouvelle);

            filiereMap.put(
                    ancienne.getId(),
                    nouvelle);
        }

        // ==========================
        // CLASSES
        // ==========================

        List<Classe> anciennesClasses = classeRepository.findAll();

        for (Classe ancienne : anciennesClasses) {

            if (!filiereMap.containsKey(
                    ancienne.getFiliere().getId()))
                continue;

            Classe nouvelle = new Classe();

            nouvelle.setNom(ancienne.getNom());

            nouvelle.setFiliere(
                    filiereMap.get(
                            ancienne.getFiliere().getId()));

            nouvelle = classeRepository.save(nouvelle);

            classeMap.put(
                    ancienne.getId(),
                    nouvelle);
        }

        // ==========================
        // MATIERES
        // ==========================

        List<Matiere> anciennesMatieres = matiereRepository.findAll();

        for (Matiere ancienne : anciennesMatieres) {

            if (!classeMap.containsKey(
                    ancienne.getClasse().getId()))
                continue;

            Matiere nouvelle = new Matiere();

            nouvelle.setNom(ancienne.getNom());
            nouvelle.setDescription(
                    ancienne.getDescription());
            nouvelle.setVhg(
                    ancienne.getVhg());

            //nouvelle.setControle(ancienne.getControle());

            //nouvelle.setExamen(ancienne.getExamen());

            nouvelle.setObjectifs(new ArrayList<>(ancienne.getObjectifs()));

            nouvelle.setClasse(classeMap.get(ancienne.getClasse().getId()));

            nouvelle = matiereRepository.save(nouvelle);

            matiereMap.put(
                    ancienne.getId(),
                    nouvelle);
        }

        // ==========================
        // AFFECTATIONS
        // ==========================

        List<Affectation> anciennesAffectations =
                affectationRepository.findAll();

        for (Affectation ancienne :
                anciennesAffectations) {

            if (!matiereMap.containsKey(
                    ancienne.getMatiere().getId()))
                continue;

            Affectation nouvelle =
                    new Affectation();

            nouvelle.setDateAffectation(
                    ancienne.getDateAffectation());

            nouvelle.setStatut(
                    ancienne.getStatut());

            nouvelle.setProfesseur(
                    ancienne.getProfesseur());

            nouvelle.setMatiere(
                    matiereMap.get(
                            ancienne.getMatiere().getId()));

            affectationRepository.save(
                    nouvelle);
        }

        // ==========================
        // PLANIFICATIONS
        // ==========================

        List<Planification> anciennesPlanifications = planificationRepository.findAll();

        for (Planification ancienne :
                anciennesPlanifications) {

            if (!matiereMap.containsKey(
                    ancienne.getMatiere().getId()))
                continue;

            Planification nouvelle =
                    new Planification();

            nouvelle.setDate(
                    ancienne.getDate());

            nouvelle.setNbHeures(
                    ancienne.getNbHeures());

           // nouvelle.setTitre(ancienne.getTitre());

           // nouvelle.setDescription(ancienne.getDescription());

            nouvelle.setMatiere(
                    matiereMap.get(
                            ancienne.getMatiere().getId()));

            planificationRepository.save(nouvelle);
        }


        return nouvelleAnnee;
    }
}
