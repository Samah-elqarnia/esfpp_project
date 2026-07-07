package net.esfpp.backend.controller;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.AnneeAcademique;
import net.esfpp.backend.service.AnneeAcadServiceImp;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/AnneeAcadimique")
@RequiredArgsConstructor
@CrossOrigin("*")
public class AnneeAcademiqueController {
    private final AnneeAcadServiceImp anneeAcadServiceImp;
    @PostMapping()
    public ResponseEntity<AnneeAcademique> CreerNouvelAnnee(){
        return ResponseEntity.ok(anneeAcadServiceImp.dupliquerAnnee());
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAnnee(@PathVariable Long id){
        anneeAcadServiceImp.deleteAnneAcadimique(id);
        return ResponseEntity.noContent().build();
    }
    @GetMapping
    public ResponseEntity<List<AnneeAcademique>> getAllAnnerAcadimique(){
        return  ResponseEntity.ok(anneeAcadServiceImp.getAllAnneeAcadimique());
    }
}
