package net.esfpp.backend.controller;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.Planification;
import net.esfpp.backend.service.PlanificationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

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

    /**
     * Toggle seanceRealise for a single planification.
     * Body: { "seanceRealise": true }
     */
    @PatchMapping("/{id}/realise")
    public ResponseEntity<Planification> toggleRealise(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body) {
        boolean value = Boolean.TRUE.equals(body.get("seanceRealise"));
        return ResponseEntity.ok(planificationService.toggleRealise(id, value));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        planificationService.delete(id);
        return ResponseEntity.noContent().build();
    }
}

