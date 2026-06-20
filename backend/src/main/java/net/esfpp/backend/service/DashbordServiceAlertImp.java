package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.dto.AlerteDTO;
import net.esfpp.backend.entity.Matiere;
import net.esfpp.backend.repository.AffectationRepository;
import net.esfpp.backend.repository.MatiereRepository;
import net.esfpp.backend.repository.PlanificationRepository;
import net.esfpp.backend.repository.ProfesseurRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashbordServiceAlertImp implements DashbordService{
    private final MatiereRepository matiereRepository;

    @Override
    public List<AlerteDTO> getAlertesExamens() {
        List<Matiere> matieresEnRetard = matiereRepository.findExamensEnRetard();


        return matieresEnRetard.stream()
                .map(m-> new AlerteDTO(m.getNom(),"Examen non réalisé (Date dépassée)"))
                .collect(Collectors.toList());
    }

    @Override
    public List<AlerteDTO> getAlertesControles() {
        List<Matiere> matieres = matiereRepository.findControlesPotentiellementEnRetard();
        List<AlerteDTO> alertes = new ArrayList<>();

        for (Matiere m : matieres) {
            // Logique : Si la liste controleRealise est vide ou contient des "false", c'est une alerte
            long controlesFaits = 0;
            if (m.getControleRealise() != null) {
                controlesFaits = m.getControleRealise().stream().filter(b -> b).count();
            }

            if (controlesFaits < m.getNombreControle()) {
                alertes.add(new AlerteDTO(m.getNom(), "Contrôle manquant ou non réalisé"));
            }
        }
        return alertes;
    }
}
