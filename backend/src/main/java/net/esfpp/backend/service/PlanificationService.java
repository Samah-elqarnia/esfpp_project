package net.esfpp.backend.service;

import net.esfpp.backend.dto.ChargeHoraireProfesseurDTO;
import net.esfpp.backend.entity.Planification;

import java.util.List;

public interface PlanificationService {

    Planification create(Planification request);
    Planification update(Long id, Planification request);
    void delete(Long id);
    List<ChargeHoraireProfesseurDTO> getChargeHoraireParAnnee(Long id);
}
