package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.dto.AlerteDTO;
import net.esfpp.backend.dto.ChargeHoraireProfesseurDTO;
import net.esfpp.backend.dto.DashboardDetailsDTO;
import net.esfpp.backend.entity.Matiere;
import net.esfpp.backend.entity.Professeur;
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
    private final ProfesseurRepository professeurRepository;
    private final AffectationRepository affectationRepository;
    private final PlanificationRepository planificationRepository;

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


    @Override
    public DashboardDetailsDTO getDashboardDetails(Long filiereId, Long semestreId) {

        long nbProfesseurs;
        if (filiereId == null && semestreId == null) {
            // Si aucun filtre n'est appliqué, on affiche tous les profs inscrits dans l'école
            nbProfesseurs = professeurRepository.count();
        } else {
            // S'il y a un filtre, on ne compte que les profs qui enseignent VRAIMENT dans cette filière/semestre
            nbProfesseurs = affectationRepository.countDistinctProfesseursFiltre(filiereId, semestreId);
        }

        // 2. Affectations et Planifications avec filtres !
        long nbAffectations = affectationRepository.countAffectationsFiltre(filiereId, semestreId);
        long nbPlanifications = planificationRepository.countPlanificationsFiltre(filiereId, semestreId);

        // ... LE RESTE DU CODE RESTE EXACTEMENT LE MÊME ...

        long nbMatieres = matiereRepository.findAllWithFilters(filiereId, semestreId).size();
        long matieresSansProf = matiereRepository.countMatieresSansProfFiltre(filiereId, semestreId);
        long examensNonRealises = matiereRepository.countExamensNonRealisesFiltre(filiereId, semestreId);
        long heuresTotales = matiereRepository.sumVolumeHoraireGlobalFiltre(filiereId, semestreId);

        // Calcul des contrôles non réalisés (seulement sur les matières filtrées)
        long controlesNonRealises = 0;
        List<Matiere> matieresFiltrees = matiereRepository.findAllWithFilters(filiereId, semestreId);
        for (Matiere m : matieresFiltrees) {
            long controlesFaits = 0;
            if (m.getControleRealise() != null) {
                controlesFaits = m.getControleRealise().stream().filter(b -> b != null && b).count();
            }
            if (m.getNombreControle() > controlesFaits) {
                controlesNonRealises += (m.getNombreControle() - controlesFaits);
            }
        }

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

    @Override
    public List<ChargeHoraireProfesseurDTO> getChargeHoraireGlobale() {
        // 1. Récupérer tous les profs
        List<Professeur> professeurs = professeurRepository.findAll();

        // 2. Préparer notre liste de réponse
        List<ChargeHoraireProfesseurDTO> chargesHoraires = new ArrayList<>();

        // 3. Boucler sur chaque prof pour calculer ses heures
        for (Professeur prof : professeurs) {
            long heures = affectationRepository.sumChargeHoraireByProfesseurId(prof.getId());

            // On construit le DTO et on l'ajoute à la liste
            chargesHoraires.add(ChargeHoraireProfesseurDTO.builder()
                    .professeurId(prof.getId())
                    .nomProfesseur(prof.getNom())
                    .heuresAssignees(heures)
                    .build());
        }

        return chargesHoraires;
    }
}
