package net.esfpp.backend.controller;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.AnneeAcademique;
import net.esfpp.backend.service.AnneeAcadServiceImp;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/AnneeAcadimique")
@RequiredArgsConstructor
public class AnneeAcademiqueController {
    private final AnneeAcadServiceImp anneeAcadServiceImp;
    @PostMapping()
    public ResponseEntity<AnneeAcademique> CreerNouvelAnnee(){
        return ResponseEntity.ok(anneeAcadServiceImp.dupliquerAnnee());
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAnnee(@PathVariable Long id){
        return ResponseEntity.noContent().build();
    }
}
