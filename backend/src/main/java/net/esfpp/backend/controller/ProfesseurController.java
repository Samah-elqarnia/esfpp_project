package net.esfpp.backend.controller;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.Professeur;
import net.esfpp.backend.service.ProfesseurService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/professeurs")
@RequiredArgsConstructor
@CrossOrigin("*")
public class ProfesseurController {

    private final ProfesseurService professeurService;

    @GetMapping
    public ResponseEntity<?> getAllProf(
            @RequestParam(required = false) Long filiereId,
            @RequestParam(required = false) Long promotionId,
            @RequestParam(required = false) Long anneeId) {
        try {
            if (filiereId != null || promotionId != null || anneeId != null) {
                return ResponseEntity.ok(professeurService.getProfesseursByFilters(filiereId, promotionId, anneeId));
            }
            return ResponseEntity.ok(professeurService.getAllProfesseur());
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getProfById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(professeurService.getProfesseurById(id));
        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }

    @PostMapping
    public ResponseEntity<?> createProf(@RequestBody Professeur professeur) {
        try{
            return ResponseEntity.ok(professeurService.createProfesseur(professeur));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }

    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateProf(@PathVariable Long id, @RequestBody Professeur professeur) {
        try{
            return ResponseEntity.ok(professeurService.updateProfesseur(id, professeur));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }

    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        try {
            professeurService.deleteProfesseur(id);
        } catch (RuntimeException e) {
            throw new RuntimeException(e);
        }

    }
}
