package net.esfpp.backend.service;

import jakarta.transaction.Transactional;
import net.esfpp.backend.entity.AnneeAcademique;

import java.util.List;

public interface AnneeAcadService {
    AnneeAcademique dupliquerAnnee() ;
    List<AnneeAcademique> getAllAnneeAcadimique();
    void deleteAnneAcadimique(Long id);
}
