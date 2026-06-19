package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.dto.DashbordAlertResponse;
import net.esfpp.backend.entity.Matiere;
import net.esfpp.backend.repository.AffectationRepository;
import net.esfpp.backend.repository.MatiereRepository;
import net.esfpp.backend.repository.PlanificationRepository;
import net.esfpp.backend.repository.ProfesseurRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
@Service
@RequiredArgsConstructor
public class DashbordServiceAlertImp implements DashbordService{
    private final ProfesseurRepository professeurRepository;

    private final MatiereRepository matiereRepository;

    private final AffectationRepository affectationRepository;

    private final PlanificationRepository planificationRepository;
    @Override
    public List<DashbordAlertResponse> getAlertes() {
        List<DashbordAlertResponse> alertes = new ArrayList<>();

        List<Matiere> matieresSansProf = matiereRepository.findMatieresSansProfesseur();

        for(Matiere matiere : matieresSansProf){

            alertes.add(DashbordAlertResponse.builder().type("AFFECTATION").message(
                                            "La matière "
                                            + matiere.getNom()
                                            + " n'a pas de professeur affecté")
                                            .build()
            );
        }

        return alertes;
    }
}
