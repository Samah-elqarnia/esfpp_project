package net.esfpp.backend.service;

import net.esfpp.backend.dto.AffectationDto;
import net.esfpp.backend.entity.Affectation;

import java.util.List;

public interface AffectationService {
    List<Affectation> getAllAffectation();
    List<Affectation> getAllAffectationByProf(Long id);
    Affectation getAffectationById(Long id);

    Affectation createAffectation(AffectationDto request);
    Affectation updetAffectation(Long id,AffectationDto request);
    void deleteAffectation(Long id);
}
