package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.dto.*;
import net.esfpp.backend.entity.Matiere;
import net.esfpp.backend.entity.Professeur;
import net.esfpp.backend.entity.TypeSemaine;
import net.esfpp.backend.repository.AffectationRepository;
import net.esfpp.backend.repository.MatiereRepository;
import net.esfpp.backend.repository.PlanificationRepository;
import net.esfpp.backend.repository.ProfesseurRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashbordServiceImp implements DashbordService{
    private final MatiereRepository matiereRepository;
    private final ProfesseurRepository professeurRepository;
    private final AffectationRepository affectationRepository;
    private final PlanificationRepository planificationRepository;

    // ==========================================
    // MODULE 2 : ALERTES PÉDAGOGIQUES
    // ==========================================

    @Override
    public List<AlerteDTO> getAlertesExamens() {
        List<Matiere> matieres = matiereRepository.findAll();
        List<AlerteDTO> alertes = new ArrayList<>();

        for (Matiere m : matieres) {
            // 1. On cherche s'il y a un créneau "EXAMEN" planifié dans le passé
            boolean examenPlanifiePasse = false;
            if (m.getPlanifications() != null) {
                examenPlanifiePasse = m.getPlanifications().stream()
                        .anyMatch(p -> p.getTypeSemaine() == TypeSemaine.EXAMEN
                                && p.getDate() != null
                                && p.getDate().isBefore(LocalDate.now()));
            }

            // 2. Si la date de l'examen est passée MAIS qu'il n'est pas validé = ALERTE !
            if (examenPlanifiePasse && (m.getExamenRealise() == null || !m.getExamenRealise())) {
                alertes.add(new AlerteDTO(m.getNom(), "Examen en retard par rapport au planning"));
            }
        }
        return alertes;
    }

    @Override
    public List<AlerteDTO> getAlertesControles() {
        List<Matiere> matieres = matiereRepository.findAll();
        List<AlerteDTO> alertes = new ArrayList<>();

        for (Matiere m : matieres) {
            // 1. On compte combien de contrôles ont été validés (true)
            long controlesFaits = 0;
            if (m.getControleRealise() != null) {
                controlesFaits = m.getControleRealise().stream().filter(b -> b != null && b).count();
            }

            // 2. On compte combien de créneaux "CONTROLE" étaient prévus dans le passé
            long controlesPlanifiesPasses = 0;
            if (m.getPlanifications() != null) {
                controlesPlanifiesPasses = m.getPlanifications().stream()
                        .filter(p -> p.getTypeSemaine() == TypeSemaine.CONTROLE
                                && p.getDate() != null
                                && p.getDate().isBefore(LocalDate.now()))
                        .count();
            }

            // 3. Si on a fait moins de contrôles que ce qui était planifié = ALERTE !
            if (controlesFaits < controlesPlanifiesPasses) {
                alertes.add(new AlerteDTO(m.getNom(), "Contrôle en retard par rapport au planning semestriel"));
            }
        }
        return alertes;
    }

    // ==========================================
    // MODULE 3 : DATA-GRID (LISTE DÉTAILLÉE)
    // ==========================================

    @Override
    public List<MatiereDetailDTO> getMatieresDataGrid(
            Long filiereId, Long promotionId, Long semestreId, Long anneeId, Long professeurId) {

        List<Matiere> matieres = matiereRepository.findAllWithFilters(filiereId, promotionId, semestreId, anneeId, professeurId);

        return matieres.stream().map(m -> {

            String nomProfesseur = "Sans Professeur";
            if (m.getAffectations() != null && !m.getAffectations().isEmpty()) {
                nomProfesseur = m.getAffectations().stream()
                        .map(a -> a.getProfesseur().getNom() + " " + a.getProfesseur().getPrenom())
                        .collect(Collectors.joining(", "));
            }

            String statutExamen = (m.getExamenRealise() != null && m.getExamenRealise()) ? "Réalisé" : "Non Réalisé";

            long controlesFaits = 0;
            if (m.getControleRealise() != null) {
                controlesFaits = m.getControleRealise().stream().filter(b -> b != null && b).count();
            }

            // Extraction des planifications pour dessiner le calendrier sur le Front !
            List<PlanificationDTO> planificationsList = new ArrayList<>();
            if (m.getPlanifications() != null) {
                planificationsList = m.getPlanifications().stream()
                        .map(p -> PlanificationDTO.builder()
                                .id(p.getId())
                                .date(p.getDate())
                                .nbHeures(p.getNbHeures())
                                .typeSemaine(p.getTypeSemaine() != null ? p.getTypeSemaine().name() : "NON_DEFINI")
                                .build())
                        .collect(Collectors.toList());
            }

            return MatiereDetailDTO.builder()
                    .id(m.getId())
                    .nomMatiere(m.getNom())
                    .nomClasse(m.getClasse() != null ? m.getClasse().getNom() : "Non définie")
                    .vhg(m.getVhg())
                    .professeur(nomProfesseur)
                    .statutExamen(statutExamen)
                    .nombreControlesFaits(controlesFaits)
                    .planifications(planificationsList)
                    .build();

        }).collect(Collectors.toList());
    }

    // ==========================================
    // MODULE 4 : CHARGE HORAIRE PAR PROFESSEUR
    // ==========================================

    @Override
    public List<ChargeHoraireProfesseurDTO> getChargeHoraireGlobale() {
        List<Professeur> professeurs = professeurRepository.findAll();
        List<ChargeHoraireProfesseurDTO> chargesHoraires = new ArrayList<>();

        for (Professeur prof : professeurs) {
            long heures = affectationRepository.sumChargeHoraireByProfesseurId(prof.getId());

            chargesHoraires.add(ChargeHoraireProfesseurDTO.builder()
                    .professeurId(prof.getId())
                    .nomProfesseur(prof.getNom() + " " + prof.getPrenom())
                    .heuresAssignees(heures)
                    .build());
        }

        return chargesHoraires;
    }


    @Override
    public DashboardDetailsDTO getDashboardDetails(
            Long filiereId, Long promotionId, Long semestreId, Long anneeId, Long professeurId) {

        // 1. Calcul du nombre de professeurs
        long nbProfesseurs;
        if (professeurId != null) {
            nbProfesseurs = 1;
        } else if (filiereId == null && promotionId == null && semestreId == null && anneeId == null) {
            nbProfesseurs = professeurRepository.count();
        } else {
            nbProfesseurs = affectationRepository.countDistinctProfesseursFiltre(filiereId, promotionId, semestreId, anneeId);
        }

        // 2. Calculs via tes méthodes SQL (JPQL)
        long nbAffectations = affectationRepository.countAffectationsFiltre(filiereId, promotionId, semestreId, anneeId, professeurId);
        long nbPlanifications = planificationRepository.countPlanificationsFiltre(filiereId, promotionId, semestreId, anneeId, professeurId);
        long matieresSansProf = matiereRepository.countMatieresSansProfFiltre(filiereId, promotionId, semestreId, anneeId, professeurId);
        long examensNonRealises = matiereRepository.countExamensNonRealisesFiltre(filiereId, promotionId, semestreId, anneeId, professeurId);
        long heuresTotales = matiereRepository.sumVolumeHoraireGlobalFiltre(filiereId, promotionId, semestreId, anneeId, professeurId);

        // 3. Calculs via Java pour le reste
        List<net.esfpp.backend.entity.Matiere> matieresFiltrees = matiereRepository.findAllWithFilters(filiereId, promotionId, semestreId, anneeId, professeurId);
        long nbMatieres = matieresFiltrees.size();

        long controlesNonRealises = 0;
        for (net.esfpp.backend.entity.Matiere m : matieresFiltrees) {
            long controlesFaits = 0;
            if (m.getControleRealise() != null) {
                controlesFaits = m.getControleRealise().stream().filter(b -> b != null && b).count();
            }
            // Si le nombre de contrôles exigés est supérieur à ce qui est fait
            if (m.getNombreControle() > controlesFaits) {
                controlesNonRealises += (m.getNombreControle() - controlesFaits);
            }
        }

        // 4. Construction et renvoi du DTO final
        return DashboardDetailsDTO.builder()
                .nbProfesseurs(nbProfesseurs)
                .nbMatieres(nbMatieres)
                .nbAffectations(nbAffectations)
                .nbPlanifications(nbPlanifications)
                .matieresSansProf(matieresSansProf)
                .controlesNonRealises(controlesNonRealises)
                .examensNonRealises(examensNonRealises)
                .heuresTotales(heuresTotales)
                .build();
    }
}
