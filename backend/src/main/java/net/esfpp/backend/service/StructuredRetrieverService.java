package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.*;
import net.esfpp.backend.repository.*;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StructuredRetrieverService {

    private final MatiereRepository matiereRepository;
    private final FiliereRepository filiereRepository;
    private final ProfesseurRepository professeurRepository;
    private final PlanificationRepository planificationRepository;
    private final AffectationRepository affectationRepository;

    public String retrieveStructuredContext(String question, Long anneeId) {
        StringBuilder context = new StringBuilder();

        String lowerQuestion = question.toLowerCase();

        if (containsKeywords(lowerQuestion, "avancement", "progression", "pourcentage", "réalisé")) {
            context.append(getAvancementContext(anneeId));
        }

        if (containsKeywords(lowerQuestion, "alerte", "retard", "en retard", "problème")) {
            context.append(getAlertesContext(anneeId));
        }

        if (containsKeywords(lowerQuestion, "examen", "examens", "contrôle", "contrôles")) {
            context.append(getExamensContext(anneeId));
        }

        if (containsKeywords(lowerQuestion, "professeur", "enseignant", "charge", "horaire")) {
            context.append(getProfesseursContext());
        }

        if (containsKeywords(lowerQuestion, "filière", "filières", "programme")) {
            context.append(getFilieresContext(anneeId));
        }

        if (containsKeywords(lowerQuestion, "module", "matière", "matières", "cours")) {
            context.append(getMatieresContext(anneeId));
        }

        return context.toString();
    }

    private boolean containsKeywords(String text, String... keywords) {
        return Arrays.stream(keywords).anyMatch(text::contains);
    }

    private String getAvancementContext(Long anneeId) {
        List<Matiere> matieres = anneeId != null
                ? matiereRepository.findAllByAnneeWithPlanifications(anneeId)
                : matiereRepository.findAll();

        StringBuilder sb = new StringBuilder("\n### Avancement des Modules\n");

        for (Matiere m : matieres) {
            int vhgRealise = calculateVHGRealise(m);
            int vhg = m.getVhg() != null ? m.getVhg() : 0;
            double pourcentage = vhg > 0 ? (vhgRealise * 100.0 / vhg) : 0.0;

            sb.append(String.format("- Module: %s (Classe: %s)\n",
                m.getNom(),
                m.getClasse() != null ? m.getClasse().getNom() : "N/A"));
            sb.append(String.format("  VHG: %d/%d heures (%.1f%%)\n",
                vhgRealise, vhg, pourcentage));

            String statut = pourcentage >= 80 ? "En bonne voie" :
                           pourcentage >= 50 ? "En cours" : "En retard";
            sb.append(String.format("  Statut: %s\n", statut));
        }

        return sb.toString();
    }

    private String getAlertesContext(Long anneeId) {
        List<Matiere> matieres = anneeId != null
                ? matiereRepository.findAllByAnneeWithPlanifications(anneeId)
                : matiereRepository.findAll();

        StringBuilder sb = new StringBuilder("\n### Alertes Pédagogiques\n");

        for (Matiere m : matieres) {
            List<String> alertes = new ArrayList<>();

            if (m.getPlanifications() != null) {
                long examensRetard = m.getPlanifications().stream()
                        .filter(p -> p.getTypeSemaine() == TypeSemaine.EXAMEN)
                        .filter(p -> p.getDate() != null && p.getDate().isBefore(LocalDate.now()))
                        .filter(p -> !p.isSeanceRealise())
                        .count();

                if (examensRetard > 0) {
                    alertes.add(String.format("Examen(s) en retard: %d", examensRetard));
                }

                long controlesRetard = m.getPlanifications().stream()
                        .filter(p -> p.getTypeSemaine() == TypeSemaine.CONTROLE)
                        .filter(p -> p.getDate() != null && p.getDate().isBefore(LocalDate.now()))
                        .filter(p -> !p.isSeanceRealise())
                        .count();

                if (controlesRetard > 0) {
                    alertes.add(String.format("Contrôle(s) en retard: %d", controlesRetard));
                }
            }

            if (!alertes.isEmpty()) {
                sb.append(String.format("- Module: %s\n", m.getNom()));
                alertes.forEach(a -> sb.append(String.format("  ⚠ %s\n", a)));
            }
        }

        if (sb.length() == "### Alertes Pédagogiques\n".length()) {
            sb.append("Aucune alerte en cours.\n");
        }

        return sb.toString();
    }

    private String getExamensContext(Long anneeId) {
        List<Matiere> matieres = anneeId != null
                ? matiereRepository.findAllByAnneeWithPlanifications(anneeId)
                : matiereRepository.findAll();

        StringBuilder sb = new StringBuilder("\n### Examens et Contrôles\n");

        LocalDate today = LocalDate.now();
        LocalDate nextWeek = today.plusWeeks(1);

        for (Matiere m : matieres) {
            if (m.getPlanifications() != null) {
                List<Planification> prochains = m.getPlanifications().stream()
                        .filter(p -> p.getTypeSemaine() == TypeSemaine.EXAMEN ||
                                   p.getTypeSemaine() == TypeSemaine.CONTROLE)
                        .filter(p -> p.getDate() != null)
                        .filter(p -> !p.getDate().isBefore(today))
                        .filter(p -> p.getDate().isBefore(nextWeek))
                        .sorted(Comparator.comparing(Planification::getDate))
                        .collect(Collectors.toList());

                if (!prochains.isEmpty()) {
                    sb.append(String.format("- Module: %s\n", m.getNom()));
                    prochains.forEach(p -> sb.append(String.format(
                        "  %s le %s (%s)\n",
                        p.getTypeSemaine(),
                        p.getDate(),
                        p.isSeanceRealise() ? "Réalisé" : "À venir"
                    )));
                }
            }
        }

        return sb.toString();
    }

    private String getProfesseursContext() {
        List<Professeur> professeurs = professeurRepository.findAll();

        StringBuilder sb = new StringBuilder("\n### Professeurs et Charges Horaires\n");

        for (Professeur prof : professeurs) {
            long totalVHG = affectationRepository.sumChargeHoraireByProfesseurId(prof.getId());
            int nbMatieres = prof.getAffectations() != null ? prof.getAffectations().size() : 0;

            sb.append(String.format("- %s\n", prof.getNom()));
            sb.append(String.format("  Charge totale: %d heures\n", totalVHG));
            sb.append(String.format("  Nombre de matières: %d\n", nbMatieres));
        }

        return sb.toString();
    }

    private String getFilieresContext(Long anneeId) {
        List<Filiere> filieres = anneeId != null
                ? filiereRepository.findByAnneeAcademiqueId(anneeId)
                : filiereRepository.findAll();

        StringBuilder sb = new StringBuilder("\n### Filières\n");

        for (Filiere f : filieres) {
            sb.append(String.format("- %s: %s\n", f.getNom(), f.getDescription()));
            sb.append(String.format("  Nombre de classes: %d\n",
                f.getClasses() != null ? f.getClasses().size() : 0));
        }

        return sb.toString();
    }

    private String getMatieresContext(Long anneeId) {
        List<Matiere> matieres = anneeId != null
                ? matiereRepository.findAllByAnneeWithPlanifications(anneeId)
                : matiereRepository.findAll();

        StringBuilder sb = new StringBuilder("\n### Modules et Matières\n");

        for (Matiere m : matieres) {
            sb.append(String.format("- %s (VHG: %d heures)\n",
                m.getNom(),
                m.getVhg() != null ? m.getVhg() : 0));

            if (m.getClasse() != null) {
                sb.append(String.format("  Classe: %s\n", m.getClasse().getNom()));
            }

            if (m.getAffectations() != null && !m.getAffectations().isEmpty()) {
                String profs = m.getAffectations().stream()
                        .map(a -> a.getProfesseur() != null ? a.getProfesseur().getNom() : "N/A")
                        .collect(Collectors.joining(", "));
                sb.append(String.format("  Professeur(s): %s\n", profs));
            }
        }

        return sb.toString();
    }

    private int calculateVHGRealise(Matiere matiere) {
        if (matiere.getPlanifications() == null) return 0;

        return matiere.getPlanifications().stream()
                .filter(p -> p.getNbHeures() != null)
                .filter(p -> p.getTypeSemaine() != TypeSemaine.VACANCE)
                .filter(p -> p.isSeanceRealise() ||
                           (p.getDate() != null && p.getDate().isBefore(LocalDate.now())))
                .mapToInt(Planification::getNbHeures)
                .sum();
    }
}
