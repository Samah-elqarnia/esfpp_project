package net.esfpp.backend.controller;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.dto.*;
import net.esfpp.backend.service.DashbordService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@CrossOrigin("*")
public class DashboardController {
    private final DashbordService dashboardService;

    @GetMapping("/alertes/controles")
    public ResponseEntity<List<AlerteDTO>> getAlertesControles(
            @RequestParam(required = false) Long filiereId,
            @RequestParam(required = false) Long promotionId,
            @RequestParam(required = false) Long anneeId) {
        return ResponseEntity.ok(dashboardService.getAlertesControles(filiereId, promotionId, anneeId));
    }

    @GetMapping("/alertes/examens")
    public ResponseEntity<List<AlerteDTO>> getAlertesExamens(
            @RequestParam(required = false) Long filiereId,
            @RequestParam(required = false) Long promotionId,
            @RequestParam(required = false) Long anneeId) {
        return ResponseEntity.ok(dashboardService.getAlertesExamens(filiereId, promotionId, anneeId));
    }

    @GetMapping("/professeurs/charges-horaires")
    public ResponseEntity<List<ChargeHoraireProfesseurDTO>> getChargesHoraires() {
        return ResponseEntity.ok(dashboardService.getChargeHoraireGlobale());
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

    // ── Module 5 : Logigrams d'un enseignant sur toutes les filières ──
    @GetMapping("/teacher-logigrams")
    public ResponseEntity<TeacherLogigramDTO> getTeacherLogigrams(
            @RequestParam Long professeurId,
            @RequestParam(required = false) Long anneeId) {
        return ResponseEntity.ok(dashboardService.getTeacherLogigrams(professeurId, anneeId));
    }

    // ── Module 6 : Statut des filières ──
    @GetMapping("/filieres-status")
    public ResponseEntity<List<FiliereStatusDTO>> getFilieresStatus(
            @RequestParam(required = false) Long anneeId) {
        return ResponseEntity.ok(dashboardService.getFilieresStatus(anneeId));
    }
}