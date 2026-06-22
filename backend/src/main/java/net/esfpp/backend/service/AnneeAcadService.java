package net.esfpp.backend.service;

import jakarta.transaction.Transactional;
import net.esfpp.backend.entity.AnneeAcademique;

public interface AnneeAcadService {
    AnneeAcademique dupliquerAnnee() ;
    void deleteAnneAcadimique(Long id);
}
