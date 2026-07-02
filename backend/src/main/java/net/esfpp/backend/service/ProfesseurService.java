package net.esfpp.backend.service;

import net.esfpp.backend.entity.Professeur;

import java.util.List;

public interface ProfesseurService {

    List<Professeur> getAllProfesseur();

    Professeur getProfesseurById(Long id);

    Professeur createProfesseur(Professeur professeur);

    Professeur updateProfesseur(Long id, Professeur professeur);

    void deleteProfesseur(Long id);

    List<Professeur> getProfesseursByFilters(Long filiereId, Long promotionId, Long anneeId);
}
