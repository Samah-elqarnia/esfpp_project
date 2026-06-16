package net.esfpp.backend.service;

import net.esfpp.backend.entity.Matiere;

import java.util.List;

public interface MatiereService {
     List<Matiere> getAllMatieres();
     Matiere getMatiereById(Long id);

     Matiere createMatiere(Matiere matiere);
     Matiere updateMatiere(Long id, Matiere matiereDetails);

     void deleteMatiere(Long id);
}
