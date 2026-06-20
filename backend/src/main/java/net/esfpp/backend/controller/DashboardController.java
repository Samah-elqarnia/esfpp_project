package net.esfpp.backend.controller;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.dto.AlerteDTO;
import net.esfpp.backend.service.DashbordService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/Dashbord")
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
}