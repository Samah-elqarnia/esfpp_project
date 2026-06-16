package net.esfpp.backend.controller;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.dto.DashbordAlertResponse;
import net.esfpp.backend.service.DashbordService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/Dashbord")
@RequiredArgsConstructor
public class DashbordController {
    private final DashbordService dashbordService;
    @GetMapping("/alertes")
    public ResponseEntity<List<DashbordAlertResponse>> alertesMatierSansProf() {
        return ResponseEntity.ok(dashbordService.getAlertes());
    }
}
