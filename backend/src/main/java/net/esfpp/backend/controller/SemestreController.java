package net.esfpp.backend.controller;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.Semestre;
import net.esfpp.backend.service.SemestreService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/semesters")
@RequiredArgsConstructor
public class SemestreController {

    private final SemestreService semestreService;

    @GetMapping
    public ResponseEntity<List<Semestre>> getAll() {
        return ResponseEntity.ok(semestreService.getAllSemestres());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Semestre> getById(@PathVariable Long id) {
        return ResponseEntity.ok(semestreService.getSemestreById(id));
    }

    @PostMapping
    public ResponseEntity<Semestre> create(@RequestBody Semestre semestre) {
        return new ResponseEntity<>(semestreService.createSemestre(semestre), HttpStatus.CREATED); // Code 201
    }

    @PutMapping("/{id}")
    public ResponseEntity<Semestre> update(@PathVariable Long id, @RequestBody Semestre semestre) {
        return ResponseEntity.ok(semestreService.updateSemestre(id, semestre));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        semestreService.deleteSemestre(id);
        return ResponseEntity.noContent().build();
    }
}