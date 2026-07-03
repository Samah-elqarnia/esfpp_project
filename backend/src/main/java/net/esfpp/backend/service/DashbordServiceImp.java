package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.dto.*;
import net.esfpp.backend.entity.Matiere;
import net.esfpp.backend.entity.Planification;
import net.esfpp.backend.entity.Professeur;
import net.esfpp.backend.entity.TypeSemaine;
import net.esfpp.backend.repository.AffectationRepository;
import net.esfpp.backend.repository.MatiereRepository;
import net.esfpp.backend.repository.PlanificationRepository;
import net.esfpp.backend.repository.ProfesseurRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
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

    private void autoUpdatePastCours() {
        if (planificationRepository != null) {
            planificationRepository.findAll().stream()
                    .filter(p -> p.getTypeSemaine() == TypeSemaine.COURS
                            && p.getDate() != null
                            && p.getDate().isBefore(LocalDate.now())
                            && !p.isSeanceRealise())
                    .forEach(p -> {
                        p.setSeanceRealise(true);
                        planificationRepository.save(p);
                    });
        }
    }

    // ==========================================
    // MODULE 2 : ALERTES PÉDAGOGIQUES
    // ==========================================

    @Override
    public List<AlerteDTO> getAlertesExamens(Long filiereId, Long promotionId, Long anneeId) {
        autoUpdatePastCours();
        // Re-use the same filtered query as the data-grid — semestreId/professeurId not needed for alerts
        List<Matiere> matieres = (filiereId != null || promotionId != null || anneeId != null)
                ? matiereRepository.findAllWithFilters(filiereId, promotionId, null, anneeId, null)
                : matiereRepository.findAll();
        List<AlerteDTO> alertes = new ArrayList<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");

        for (Matiere m : matieres) {
            // On cherche s'il y a une planification d'examen en retard (date passée et non réalisée)
            LocalDate dateExamenRetard = null;
            if (m.getPlanifications() != null) {
                dateExamenRetard = m.getPlanifications().stream()
                        .filter(p -> p.getTypeSemaine() == TypeSemaine.EXAMEN)
                        .filter(p -> p.getDate() != null && p.getDate().isBefore(LocalDate.now()))
                        .filter(p -> !p.isSeanceRealise())
                        .map(Planification::getDate)
                        .findFirst()
                        .orElse(null);
            }

            if (dateExamenRetard != null) {
                alertes.add(new AlerteDTO(
                        m.getNom(),
                        "L'examen final prévu le " + dateExamenRetard.format(formatter) + " est en retard."
                ));
            }
        }
        return alertes;
    }

    @Override
    public List<AlerteDTO> getAlertesControles(Long filiereId, Long promotionId, Long anneeId) {
        autoUpdatePastCours();
        List<Matiere> matieres = (filiereId != null || promotionId != null || anneeId != null)
                ? matiereRepository.findAllWithFilters(filiereId, promotionId, null, anneeId, null)
                : matiereRepository.findAll();
        List<AlerteDTO> alertes = new ArrayList<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");

        for (Matiere m : matieres) {
            if (m.getPlanifications() != null) {
                // On récupère toutes les dates de contrôles qui sont DÉJÀ PASSÉES dans le calendrier et non réalisées
                List<LocalDate> datesControlesPasses = m.getPlanifications().stream()
                        .filter(p -> p.getTypeSemaine() == TypeSemaine.CONTROLE)
                        .filter(p -> p.getDate() != null && p.getDate().isBefore(LocalDate.now()))
                        .filter(p -> !p.isSeanceRealise())
                        .map(Planification::getDate)
                        .sorted()
                        .collect(Collectors.toList());

                if (!datesControlesPasses.isEmpty()) {
                    LocalDate dateEnRetard = datesControlesPasses.get(0); // Le plus ancien non réalisé
                    alertes.add(new AlerteDTO(
                            m.getNom(),
                            "Le contrôle continu prévu le " + dateEnRetard.format(formatter) + " n'a pas été réalisé."
                    ));
                }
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
        autoUpdatePastCours();
        List<Matiere> matieres = matiereRepository.findAllWithFilters(filiereId, promotionId, semestreId, anneeId, professeurId);

        return matieres.stream().map(m -> {

            List<Long> professeurIds = new ArrayList<>();
            String nomProfesseur = "Sans Professeur";
            if (m.getAffectations() != null && !m.getAffectations().isEmpty()) {
                nomProfesseur = m.getAffectations().stream()
                        .map(a -> {
                            if (a.getProfesseur() != null) {
                                professeurIds.add(a.getProfesseur().getId());
                                return a.getProfesseur().getNom();
                            }
                            return "";
                        })
                        .filter(nom -> !nom.isEmpty())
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
                                .seanceRealise(p.isSeanceRealise())
                                .build())
                        .collect(Collectors.toList());
            }

            // ── Compute vHGRealise live from planifications ──────────────────────
            // A séance counts as réalisée if seanceRealise=true OR its date is in the past.
            int vHGRealise = 0;
            if (m.getPlanifications() != null) {
                vHGRealise = m.getPlanifications().stream()
                        .filter(p -> p.getNbHeures() != null
                                && p.getTypeSemaine() != TypeSemaine.VACANCE
                                && (p.isSeanceRealise()
                                    || (p.getDate() != null && p.getDate().isBefore(LocalDate.now()))))
                        .mapToInt(p -> p.getNbHeures())
                        .sum();
            }

            int vhg = m.getVhg() != null ? m.getVhg() : 0;
            double pourcentageRealise = (vhg > 0) ? (vHGRealise * 100.0 / vhg) : 0.0;

            return MatiereDetailDTO.builder()
                    .id(m.getId())
                    .nomMatiere(m.getNom())
                    .nomClasse(m.getClasse() != null ? m.getClasse().getNom() : "Non définie")
                    .vhg(vhg)
                    .professeur(nomProfesseur)
                    .professeurIds(professeurIds)
                    .statutExamen(statutExamen)
                    .nombreControlesFaits(controlesFaits)
                    .vHGRealise(vHGRealise)
                    .pourcentageRealise(pourcentageRealise)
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
                    .nomProfesseur(prof.getNom())
                    .heuresAssignees(heures)
                    .build());
        }

        return chargesHoraires;
    }

}
