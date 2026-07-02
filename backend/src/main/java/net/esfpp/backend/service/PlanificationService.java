package net.esfpp.backend.service;

import net.esfpp.backend.dto.ChargeHoraireProfesseurDTO;
import net.esfpp.backend.entity.Planification;

import java.util.List;

public interface PlanificationService {

    void updetAll();
    Planification create(Planification request);
    Planification update(Long id, Planification request);
    Planification toggleRealise(Long id, boolean seanceRealise);
    void delete(Long id);
}


