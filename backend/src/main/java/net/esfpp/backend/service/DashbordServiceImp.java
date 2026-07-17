package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.dto.*;
import net.esfpp.backend.entity.*;
import net.esfpp.backend.repository.AffectationRepository;
import net.esfpp.backend.repository.FiliereRepository;
import net.esfpp.backend.repository.MatiereRepository;
import net.esfpp.backend.repository.PlanificationRepository;
import net.esfpp.backend.repository.ProfesseurRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.TemporalAdjusters;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashbordServiceImp implements DashbordService {
    private final MatiereRepository matiereRepository;
    private final ProfesseurRepository professeurRepository;
    private final AffectationRepository affectationRepository;
    private final PlanificationRepository planificationRepository;
    private final FiliereRepository filiereRepository;

    // ── Optimized: single batch UPDATE instead of loading all + saving one by one ──
    private void autoUpdatePastCours() {
        planificationRepository.batchMarkPastAsRealise(TypeSemaine.COURS, LocalDate.now());
    }

    /**
     * Two-query pattern: fetches matières with planifications first, then
     * affectations+professeur second. Both run in the same transaction so
     * Hibernate's L1 cache merges the loaded collections automatically.
     * The first query result is the one we return (fully hydrated after both run).
     */
    private List<Matiere> fetchMatieresOptimized(Long filiereId, Long promotionId,
                                                  Long semestreId, Long anneeId, Long professeurId) {
        List<Matiere> result = matiereRepository.findAllWithFiltersFetchPlanifications(
                filiereId, promotionId, semestreId, anneeId, professeurId);
        // Second query — Hibernate L1 cache will hydrate affectations on the same entities
        matiereRepository.findAllWithFiltersFetchAffectations(
                filiereId, promotionId, semestreId, anneeId, professeurId);
        return result;
    }

    // ── Shared helper: convert a Matiere entity to MatiereDetailDTO ──
    private MatiereDetailDTO toMatiereDetailDTO(Matiere m) {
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

        // ── Compute vHGRealise live from planifications ──
        int vHGRealise = 0;
        if (m.getPlanifications() != null) {
            vHGRealise = m.getPlanifications().stream()
                    .filter(p -> p.getNbHeures() != null
                            && p.getTypeSemaine() != TypeSemaine.VACANCE
                            && (p.isSeanceRealise()
                                || (p.getDate() != null && p.getDate().isBefore(LocalDate.now()))))
                    .mapToInt(Planification::getNbHeures)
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
    }

    // ==========================================
    // MODULE 2 : ALERTES PÉDAGOGIQUES
    // ==========================================

    @Override
    @Transactional
    public List<AlerteDTO> getAlertesExamens(Long filiereId, Long promotionId, Long anneeId) {
        autoUpdatePastCours();
        // Two-query pattern to avoid multiple bags error
        List<Matiere> matieres = fetchMatieresOptimized(filiereId, promotionId, null, anneeId, null);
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
    @Transactional
    public List<AlerteDTO> getAlertesControles(Long filiereId, Long promotionId, Long anneeId) {
        autoUpdatePastCours();
        // Two-query pattern to avoid multiple bags error
        List<Matiere> matieres = fetchMatieresOptimized(filiereId, promotionId, null, anneeId, null);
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
    @Transactional
    public List<MatiereDetailDTO> getMatieresDataGrid(
            Long filiereId, Long promotionId, Long semestreId, Long anneeId, Long professeurId) {
        autoUpdatePastCours();
        // Two-query pattern to avoid multiple bags error
        List<Matiere> matieres = fetchMatieresOptimized(filiereId, promotionId, semestreId, anneeId, professeurId);
        return matieres.stream().map(this::toMatiereDetailDTO).collect(Collectors.toList());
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

    // ==========================================
    // MODULE 5 : LOGIGRAMS ENSEIGNANT
    // ==========================================

    @Override
    @Transactional
    public TeacherLogigramDTO getTeacherLogigrams(Long professeurId, Long anneeId) {
        autoUpdatePastCours();

        Professeur prof = professeurRepository.findById(professeurId)
                .orElseThrow(() -> new RuntimeException("Professeur introuvable avec l'id " + professeurId));

        // Two-query pattern: fetch planifications first, then affectations
        List<Matiere> matieres = matiereRepository.findAllByProfesseurIdFetchPlanifications(professeurId, anneeId);
        matiereRepository.findAllByProfesseurIdFetchAffectations(professeurId, anneeId);

        // Group matières by filière
        Map<Long, List<Matiere>> groupedByFiliere = matieres.stream()
                .filter(m -> m.getClasse() != null && m.getClasse().getFiliere() != null)
                .collect(Collectors.groupingBy(
                        m -> m.getClasse().getFiliere().getId(),
                        LinkedHashMap::new,
                        Collectors.toList()
                ));

        List<FiliereLogigramDTO> filiereLogigrams = groupedByFiliere.entrySet().stream()
                .map(entry -> {
                    Filiere filiere = entry.getValue().get(0).getClasse().getFiliere();
                    List<MatiereDetailDTO> matiereDetails = entry.getValue().stream()
                            .map(this::toMatiereDetailDTO)
                            .collect(Collectors.toList());

                    return FiliereLogigramDTO.builder()
                            .filiereId(filiere.getId())
                            .nomFiliere(filiere.getNom())
                            .matieres(matiereDetails)
                            .build();
                })
                .collect(Collectors.toList());

        return TeacherLogigramDTO.builder()
                .professeurId(prof.getId())
                .nomProfesseur(prof.getNom())
                .filieres(filiereLogigrams)
                .build();
    }

    // ==========================================
    // MODULE 6 : STATUT DES FILIÈRES
    // ==========================================

    @Override
    @Transactional
    public List<FiliereStatusDTO> getFilieresStatus(Long anneeId) {
        autoUpdatePastCours();

        // Single query is fine here — only fetches planifications (one bag)
        List<Matiere> allMatieres = matiereRepository.findAllByAnneeWithPlanifications(anneeId);

        // Calculate the current week boundaries (Monday to Sunday)
        LocalDate today = LocalDate.now();
        LocalDate weekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate weekEnd = weekStart.plusDays(6);

        // Group by filière and compute status
        Map<Long, List<Matiere>> groupedByFiliere = allMatieres.stream()
                .filter(m -> m.getClasse() != null && m.getClasse().getFiliere() != null)
                .collect(Collectors.groupingBy(
                        m -> m.getClasse().getFiliere().getId(),
                        LinkedHashMap::new,
                        Collectors.toList()
                ));

        return groupedByFiliere.entrySet().stream()
                .map(entry -> {
                    Filiere filiere = entry.getValue().get(0).getClasse().getFiliere();
                    List<Matiere> filiereMatieres = entry.getValue();

                    long pendingExams = 0;
                    long pendingControles = 0;
                    long evaluationsThisWeek = 0;

                    for (Matiere m : filiereMatieres) {
                        if (m.getPlanifications() == null) continue;

                        for (Planification p : m.getPlanifications()) {
                            if (p.getDate() == null || p.getTypeSemaine() == null) continue;

                            // Pending: past date + not réalisé
                            if (p.getDate().isBefore(today) && !p.isSeanceRealise()) {
                                if (p.getTypeSemaine() == TypeSemaine.EXAMEN) {
                                    pendingExams++;
                                } else if (p.getTypeSemaine() == TypeSemaine.CONTROLE) {
                                    pendingControles++;
                                }
                            }

                            // Evaluations this week (both CONTROLE and EXAMEN)
                            if ((p.getTypeSemaine() == TypeSemaine.CONTROLE || p.getTypeSemaine() == TypeSemaine.EXAMEN)
                                    && !p.getDate().isBefore(weekStart) && !p.getDate().isAfter(weekEnd)) {
                                evaluationsThisWeek++;
                            }
                        }
                    }

                    List<String> niveaux = filiere.getClasses() != null ? filiere.getClasses().stream()
                            .map(Classe::getNiveau)
                            .filter(Objects::nonNull)
                            .map(String::trim)
                            .filter(n -> !n.isEmpty())
                            .distinct()
                            .sorted()
                            .collect(Collectors.toList()) : new ArrayList<>();

                    return FiliereStatusDTO.builder()
                            .filiereId(filiere.getId())
                            .nomFiliere(filiere.getNom())
                            .pendingExams(pendingExams)
                            .pendingControles(pendingControles)
                            .evaluationsThisWeek(evaluationsThisWeek)
                            .hasIssues(pendingExams > 0 || pendingControles > 0)
                            .niveaux(niveaux)
                            .build();
                })
                .collect(Collectors.toList());
    }
}
