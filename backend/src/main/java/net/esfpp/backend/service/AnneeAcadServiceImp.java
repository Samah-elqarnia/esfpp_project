package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.*;
import net.esfpp.backend.repository.*;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.swing.*;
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
public class AnneeAcadServiceImp implements AnneeAcadService{
    private final AnneeAcademiqueRepository anneeAcademiqueRepository;
    private final SemestreRepository semestreRepository;
    private final FiliereRepository filiereRepository;
    private final ClasseRepository classeRepository;
    private final MatiereRepository matiereRepository;
    private final AffectationRepository affectationRepository;
    private final PlanificationRepository planificationRepository;

    // géniration créer nouvelle label
    private String genererNouveauLibelle(String ancienLibelle) {

        String[] parties = ancienLibelle.split("-");

        int debut = Integer.parseInt(parties[0]);
        int fin = Integer.parseInt(parties[1]);

        return (debut + 1) + "-" + (fin + 1);
    }
    //création de 1er lundi
    private LocalDate premierLundi(){
        return LocalDate.of(LocalDate.now().getYear(), // année courante
                9,                         // septembre
                1                          // premier jour du mois
        ).with(TemporalAdjusters.firstInMonth(DayOfWeek.MONDAY));
    }
    public AnneeAcademique dupliquerAnnee() {
        LocalDate premierLundi = this.premierLundi();

        AnneeAcademique ancienneAnnee = anneeAcademiqueRepository.findTopByOrderByIdDesc().orElseThrow(() -> new RuntimeException("Aucune année académique trouvée"));
        // désactive cette années
        ancienneAnnee.setActive(false);
        // 1. Nouvelle année
        AnneeAcademique nouvelleAnnee = new AnneeAcademique();
        nouvelleAnnee.setLibelle(genererNouveauLibelle(ancienneAnnee.getLibelle()));
        nouvelleAnnee.setDateDebut(premierLundi);
        nouvelleAnnee.setDateFin(premierLundi.plusWeeks(46));

        nouvelleAnnee = anneeAcademiqueRepository.save(nouvelleAnnee);

        // ==========================
        // MAPS
        // ==========================

        Map<Long, Filiere> filiereMap = new HashMap<>();
        Map<Long, Classe> classeMap = new HashMap<>();
        Map<Long, Matiere> matiereMap = new HashMap<>();


        // ==========================
        // FILIERES
        // ==========================

        List<Filiere> anciennesFilieres = filiereRepository.findByAnneeAcademiqueId(ancienneAnnee.getId());

        for (Filiere ancienne : anciennesFilieres) {


            Filiere nouvelle = new Filiere();

            nouvelle.setNom(ancienne.getNom());
            nouvelle.setDescription(ancienne.getDescription());

            nouvelle.setAnneeAcademique(nouvelleAnnee);

            nouvelle = filiereRepository.save(nouvelle);
            filiereMap.put(ancienne.getId(), nouvelle);
        }

        // ==========================
        // CLASSES
        // ==========================

        List<Classe> anciennesClasses = classeRepository.findAll();

        for (Classe ancienne : anciennesClasses) {

            if (!filiereMap.containsKey(ancienne.getFiliere().getId()))
                continue;

            Classe nouvelle = new Classe();

            nouvelle.setNom(ancienne.getNom());

            nouvelle.setFiliere(filiereMap.get(ancienne.getFiliere().getId()));
            nouvelle.setNiveau(ancienne.getNiveau());
            nouvelle.setEffectif(ancienne.getEffectif());

            nouvelle = classeRepository.save(nouvelle);
            filiereMap.get(ancienne.getFiliere().getId()).getClasses().add(nouvelle);

            classeMap.put(ancienne.getId(), nouvelle);
        }

        // ==========================
        // MATIERES
        // ==========================

        List<Matiere> anciennesMatieres = matiereRepository.findAll();

        for (Matiere ancienne : anciennesMatieres) {

            if (!classeMap.containsKey(ancienne.getClasse().getId()))
                continue;

            Matiere nouvelle = new Matiere();

            nouvelle.setNom(ancienne.getNom());
            nouvelle.setDescription(ancienne.getDescription());
            nouvelle.setVhg(ancienne.getVhg());

            nouvelle.setNombreControle(ancienne.getNombreControle());
            nouvelle.setSemistre2(ancienne.isSemistre2());
            nouvelle.setSemistre1(ancienne.isSemistre1());
            nouvelle.setNombreControle(ancienne.getNombreControle());

            nouvelle.setObjectifs(new ArrayList<>(ancienne.getObjectifs()));

            nouvelle.setClasse(classeMap.get(ancienne.getClasse().getId()));
            nouvelle.setExamenRealise(false);

            nouvelle = matiereRepository.save(nouvelle);
            classeMap.get(ancienne.getClasse().getId()).getMatieres().add(nouvelle);

            matiereMap.put(ancienne.getId(), nouvelle);
        }

        // ==========================
        // AFFECTATIONS
        // ==========================

        List<Affectation> anciennesAffectations = affectationRepository.findAll();

        for (Affectation ancienne :
                anciennesAffectations) {

            if (!matiereMap.containsKey(ancienne.getMatiere().getId()))
                continue;

            Affectation nouvelle = new Affectation();

            nouvelle.setDateAffectation(ancienne.getDateAffectation());

            nouvelle.setStatut(ancienne.getStatut());

            nouvelle.setProfesseur(ancienne.getProfesseur());

            nouvelle.setMatiere(matiereMap.get(ancienne.getMatiere().getId()));

            nouvelle=affectationRepository.save(nouvelle);
            matiereMap.get(ancienne.getMatiere().getId()).getAffectations().add(nouvelle);
        }

        // ==========================
        // PLANIFICATIONS
        // ==========================

        List<Planification> anciennesPlanifications = planificationRepository.findAll();

        for (Planification ancienne : anciennesPlanifications) {

            if (!matiereMap.containsKey(ancienne.getMatiere().getId()))
                continue;

            Planification nouvelle = new Planification();

            if (ancienne.getDate() != null && ancienneAnnee.getDateDebut() != null) {
                long weekOffset = java.time.temporal.ChronoUnit.WEEKS.between(ancienneAnnee.getDateDebut(), ancienne.getDate());
                nouvelle.setDate(premierLundi.plusWeeks(weekOffset));
            } else {
                nouvelle.setDate(premierLundi);
            }

            nouvelle.setNbHeures(ancienne.getNbHeures());

           nouvelle.setTypeSemaine(ancienne.getTypeSemaine());

            nouvelle.setMatiere(matiereMap.get(ancienne.getMatiere().getId()));
            nouvelle.setSeanceRealise(false);

            nouvelle=planificationRepository.save(nouvelle);
            matiereMap.get(ancienne.getMatiere().getId()).getPlanifications().add(nouvelle);
        }


        return anneeAcademiqueRepository.findById(nouvelleAnnee.getId()).orElseThrow();
    }

    @Override
    public List<AnneeAcademique> getAllAnneeAcadimique() {
        return anneeAcademiqueRepository.findAll(Sort.by(Sort.Direction.DESC, "id"));
    }


    @Override
    public void deleteAnneAcadimique(Long id) {

        AnneeAcademique a = anneeAcademiqueRepository.findById(id).orElseThrow();
        anneeAcademiqueRepository.delete(a);
        if(a.isActive() && anneeAcademiqueRepository.findTopByOrderByIdDesc()!=null){
            a=anneeAcademiqueRepository.findTopByOrderByIdDesc().orElseThrow();
            a.setActive(true);
            anneeAcademiqueRepository.save(a);
        }

    }


}
