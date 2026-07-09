package net.esfpp.backend.controller;


import lombok.RequiredArgsConstructor;
import net.esfpp.backend.dto.FiliereDto;
import net.esfpp.backend.entity.Filiere;
import net.esfpp.backend.service.FiliereService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/filieres")
@RequiredArgsConstructor
@CrossOrigin("*")
public class FiliereController {
    private final FiliereService filiereService;

    @GetMapping
    public ResponseEntity<List<FiliereDto>> getAll(@RequestParam(defaultValue = "") String annee) {
        return ResponseEntity.ok(filiereService. getAllFilieres(annee));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Filiere> getById(@PathVariable Long id) {
        return ResponseEntity.ok(filiereService.getFiliereById(id));
    }



    @PostMapping
    public ResponseEntity<Filiere> create(@RequestBody Filiere filiere) {
        ResponseEntity.ok(filiereService.createFiliere(filiere));
        return new ResponseEntity<>(filiereService.createFiliere(filiere), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Filiere> update(@PathVariable Long id, @RequestBody Filiere filiere) {
        return ResponseEntity.ok(filiereService.updateFiliere(id, filiere));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        filiereService.deleteFiliere(id);
        return ResponseEntity.noContent().build();
    }
}
