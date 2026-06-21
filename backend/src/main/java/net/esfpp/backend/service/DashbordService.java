package net.esfpp.backend.service;

import net.esfpp.backend.dto.AlerteDTO;
import net.esfpp.backend.dto.ChargeHoraireProfesseurDTO;
import net.esfpp.backend.dto.DashboardDetailsDTO;

import java.util.List;

public interface DashbordService {

        List<AlerteDTO> getAlertesExamens();
        List<AlerteDTO> getAlertesControles();

        DashboardDetailsDTO getDashboardDetails(Long filiereId, Long semestreId);

        List<ChargeHoraireProfesseurDTO> getChargeHoraireGlobale();
}
