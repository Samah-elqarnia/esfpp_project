
package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.dto.ChargeHoraireProfesseurDTO;
import net.esfpp.backend.entity.Matiere;
import net.esfpp.backend.entity.Planification;
import net.esfpp.backend.repository.MatiereRepository;
import net.esfpp.backend.repository.PlanificationRepository;
import net.esfpp.backend.repository.UtilisateurRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PlanificationServiceImp implements PlanificationService {
    private final PlanificationRepository planificationRepository;

    private final MatiereRepository matiereRepository;


    @Override
    public void updetAll() {
        planificationRepository.findAll().stream().forEach((elm) -> {
            if (elm.getTypeSemaine() == net.esfpp.backend.entity.TypeSemaine.COURS
                    && elm.getDate() != null
                    && elm.getDate().isBefore(LocalDate.now())
                    && !elm.isSeanceRealise()) {
                elm.setSeanceRealise(true);
                planificationRepository.save(elm);
            }
        });
    }

    @Override
    public Planification create(Planification request) {
        Matiere matiere = matiereRepository.findById(
                        request.getMatiere().getId())
                .orElseThrow(() -> new RuntimeException("Matière introuvable"));

        Planification planification =
                Planification.builder()
                        .date(request.getDate())
                        .nbHeures(request.getNbHeures())
                        .typeSemaine(request.getTypeSemaine())
                        .matiere(matiere)
                        .build();
        return planificationRepository.save(planification);
    }

    @Override
    public Planification update(Long id, Planification request) {
        Planification planification = planificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("planification n'existe pas"));

        // Only update non-null / provided fields to avoid overwriting existing data
        if (request.getMatiere() != null && request.getMatiere().getId() != null) {
            Matiere matiere = matiereRepository.findById(request.getMatiere().getId())
                    .orElseThrow(() -> new RuntimeException("Matière introuvable"));
            planification.setMatiere(matiere);
        }
        if (request.getDate() != null) {
            planification.setDate(request.getDate());
        }
        if (request.getNbHeures() != null) {
            planification.setNbHeures(request.getNbHeures());
        }
        if (request.getTypeSemaine() != null) {
            planification.setTypeSemaine(request.getTypeSemaine());
        }

        // ✅ Always persist seanceRealise (this is the main toggle field)
        planification.setSeanceRealise(request.isSeanceRealise());

        return planificationRepository.save(planification);
    }

    @Override
    public Planification toggleRealise(Long id, boolean seanceRealise) {
        Planification planification = planificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Planification introuvable"));
        planification.setSeanceRealise(seanceRealise);
        return planificationRepository.save(planification);
    }

    @Override
    public void delete(Long id) {
        Planification planification = planificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("l'utilisateur n'existe pas"));
        planificationRepository.delete(planification);
    }

}

