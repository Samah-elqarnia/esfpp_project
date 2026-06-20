package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.dto.ChargeHoraireProfesseurDTO;
import net.esfpp.backend.entity.Matiere;
import net.esfpp.backend.entity.Planification;
import net.esfpp.backend.repository.MatiereRepository;
import net.esfpp.backend.repository.PlanificationRepository;
import net.esfpp.backend.repository.UtilisateurRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PlanificationServiceImp implements PlanificationService{
    private final PlanificationRepository planificationRepository;

    private final MatiereRepository matiereRepository;

    private final UtilisateurRepository utilisateurRepository;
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
        Planification planification = planificationRepository.findById(id).
                orElseThrow(()->new RuntimeException("planification n'estste pas "));

        Matiere matiere = matiereRepository.findById(request.getMatiere().getId())
                        .orElseThrow(() -> new RuntimeException("Matière introuvable"));

        planification.setDate(
                request.getDate());

        planification.setNbHeures(
                request.getNbHeures());

        planification.setTypeSemaine(
                request.getTypeSemaine());

        planification.setMatiere(matiere);

        return planificationRepository.save(planification);
    }

    @Override
    public void delete(Long id) {
        Planification planification = planificationRepository.findById(id)
                .orElseThrow(()-> new RuntimeException("l'utilisateur n'existe pas"));

        planificationRepository.delete(planification);
    }
    @Override
    public List<ChargeHoraireProfesseurDTO> getChargeHoraireParAnnee(Long id) {

        //return planificationRepository.getChargeHoraireParAnnee(id);
        return null;
    }
}
