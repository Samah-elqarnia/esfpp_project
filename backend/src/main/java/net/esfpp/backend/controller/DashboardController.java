package net.esfpp.backend.controller;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.dto.AlerteDTO;
import net.esfpp.backend.dto.ChargeHoraireProfesseurDTO;
import net.esfpp.backend.dto.DashboardDetailsDTO;
import net.esfpp.backend.dto.MatiereDetailDTO;
import net.esfpp.backend.service.DashbordService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {
    private final DashbordService dashboardService;

    @GetMapping("/alertes/controles")
    public ResponseEntity<List<AlerteDTO>> getAlertesControles() {
        return ResponseEntity.ok(dashboardService.getAlertesControles());
    }

    @GetMapping("/alertes/examens")
    public ResponseEntity<List<AlerteDTO>> getAlertesExamens() {
        return ResponseEntity.ok(dashboardService.getAlertesExamens());
    }

    @GetMapping("/professeurs/charges-horaires")
    public ResponseEntity<List<ChargeHoraireProfesseurDTO>> getChargesHoraires() {
        return ResponseEntity.ok(dashboardService.getChargeHoraireGlobale());
    }
    @GetMapping("/details")
    public ResponseEntity<DashboardDetailsDTO> getDashboardDetails(
            @RequestParam(required = false) Long filiereId,
            @RequestParam(required = false) Long promotionId,
            @RequestParam(required = false) Long semestreId,
            @RequestParam(required = false) Long anneeId,
            @RequestParam(required = false) Long professeurId) {

        return ResponseEntity.ok(dashboardService.getDashboardDetails(
                filiereId, promotionId, semestreId, anneeId, professeurId));
    }
    @GetMapping("/matieres-data")
    public ResponseEntity<List<MatiereDetailDTO>> getMatieresDataGrid(
            @RequestParam(required = false) Long filiereId,
            @RequestParam(required = false) Long promotionId,
            @RequestParam(required = false) Long semestreId,
            @RequestParam(required = false) Long anneeId,
            @RequestParam(required = false) Long professeurId) {

        return ResponseEntity.ok(dashboardService.getMatieresDataGrid(
                filiereId, promotionId, semestreId, anneeId, professeurId));
    }
}