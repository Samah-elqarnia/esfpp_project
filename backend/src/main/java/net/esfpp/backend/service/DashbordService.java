package net.esfpp.backend.service;

import net.esfpp.backend.dto.AlerteDTO;
import net.esfpp.backend.dto.ChargeHoraireProfesseurDTO;
import net.esfpp.backend.dto.DashboardDetailsDTO;
import net.esfpp.backend.dto.MatiereDetailDTO;

import java.util.List;

public interface DashbordService {

        // Module 2 : Alertes Pédagogiques
        List<AlerteDTO> getAlertesExamens();
        List<AlerteDTO> getAlertesControles();

        // Module 3 : Data-Grid (Le tableau détaillé avec filtres et noms des profs)
        List<MatiereDetailDTO> getMatieresDataGrid(
                Long filiereId, Long promotionId, Long semestreId, Long anneeId, Long professeurId);

        // Module 4 : Charge Horaire Globale par Professeur
        List<ChargeHoraireProfesseurDTO> getChargeHoraireGlobale();

        DashboardDetailsDTO getDashboardDetails(
                Long filiereId, Long promotionId, Long semestreId, Long anneeId, Long professeurId);
}
