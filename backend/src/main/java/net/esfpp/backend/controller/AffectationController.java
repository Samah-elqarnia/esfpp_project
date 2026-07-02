package net.esfpp.backend.controller;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.dto.AffectationDto;
import net.esfpp.backend.dto.MatiersParProf;
import net.esfpp.backend.entity.Affectation;
import net.esfpp.backend.service.AffectationSeviceImp;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/affectation")
@RequiredArgsConstructor
public class AffectationController {
    private final AffectationSeviceImp affectationSeviceImp;

    @GetMapping
    public ResponseEntity<List<Affectation>> getAll() {

        return ResponseEntity.ok(affectationSeviceImp.getAllAffectation());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Affectation> getById(@PathVariable Long id) {

        return ResponseEntity.ok(affectationSeviceImp.getAffectationById(id));
    }
    @GetMapping("/professeur/")
    public ResponseEntity<MatiersParProf> getAllAffectationProf(@RequestParam  Long id, @RequestParam String annee) {

        return ResponseEntity.ok(affectationSeviceImp.getAllAffectationByProf(id,annee));
    }

    @PostMapping
    public ResponseEntity<Affectation> create(@RequestBody AffectationDto request) {

        return ResponseEntity.status(HttpStatus.CREATED).body(affectationSeviceImp.createAffectation(request));
    }
    @PutMapping("/{id}")
    public ResponseEntity<Affectation> updatt(@PathVariable  Long professeurId,@RequestBody AffectationDto request) {

        return ResponseEntity.ok(affectationSeviceImp.updetAffectation(professeurId,request));

    }

    @PutMapping("/assign")
    public ResponseEntity<?> assignOrUpdate(@RequestBody AffectationDto request) {
        try {
            Affectation result = affectationSeviceImp.assignOrUpdateAffectation(request);
            if (result == null) {
                return ResponseEntity.ok().body("{\"status\": \"deleted\"}");
            }
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {

        affectationSeviceImp.deleteAffectation(id);
        return ResponseEntity.noContent().build();
    }
}

