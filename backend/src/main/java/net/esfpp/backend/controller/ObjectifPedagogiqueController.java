package net.esfpp.backend.controller;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.ObjectifPedagogique;
import net.esfpp.backend.service.ObjectifPedagogiqueService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/objectifs")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ObjectifPedagogiqueController {

    private final ObjectifPedagogiqueService objectifService;

    @GetMapping
    public ResponseEntity<List<ObjectifPedagogique>> getAll() {
        return ResponseEntity.ok(objectifService.getAllObjectifs());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ObjectifPedagogique> getById(@PathVariable Long id) {
        return ResponseEntity.ok(objectifService.getObjectifById(id));
    }

    @PostMapping
    public ResponseEntity<ObjectifPedagogique> create(@RequestBody ObjectifPedagogique objectif) {
        return new ResponseEntity<>(objectifService.createObjectif(objectif), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ObjectifPedagogique> update(@PathVariable Long id, @RequestBody ObjectifPedagogique objectif) {
        return ResponseEntity.ok(objectifService.updateObjectif(id, objectif));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        objectifService.deleteObjectif(id);
        return ResponseEntity.noContent().build();
    }
}