package net.esfpp.backend.controller;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.dto.ChargeHoraireProfesseurDTO;
import net.esfpp.backend.entity.Planification;
import net.esfpp.backend.service.PlanificationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/planification")
@RequiredArgsConstructor
public class PlanificationController {
    private final PlanificationService planificationService;

    @PostMapping
    public ResponseEntity<Planification> create(@RequestBody Planification request) {

        return ResponseEntity.status(HttpStatus.CREATED).body(planificationService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Planification> update(@PathVariable Long id, @RequestBody Planification request) {

        return ResponseEntity.ok(planificationService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {

        planificationService.delete(id);
        return ResponseEntity.noContent()
                .build();
    }
    @GetMapping("/charge-horaire/{id}")
    public ResponseEntity<List<ChargeHoraireProfesseurDTO>> getChargeHoraireParAnnee(@PathVariable Long id) {

        return ResponseEntity.ok(planificationService.getChargeHoraireParAnnee(id));
    }
}
