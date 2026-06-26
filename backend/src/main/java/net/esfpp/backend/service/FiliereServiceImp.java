package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.Filiere;
import net.esfpp.backend.repository.FiliereRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FiliereServiceImp implements FiliereService{
    private final FiliereRepository filiereRepository;

    @Override
    public List<Filiere> getAllFilieres() {
        return filiereRepository.findAll();
    }

    @Override
    public Filiere getFiliereById(Long id) {
        return filiereRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Filière non trouvée avec l'ID : " + id));
    }

    @Override
    public Filiere createFiliere(Filiere filiere) {
        return filiereRepository.save(filiere);
    }

    @Override
    public Filiere updateFiliere(Long id, Filiere filiereDetails) {
        Filiere existingFiliere = getFiliereById(id);
        existingFiliere.setNom(filiereDetails.getNom());
        existingFiliere.setDescription(filiereDetails.getDescription());

        return filiereRepository.save(existingFiliere);
    }

    @Override
    public void deleteFiliere(Long id) {
        filiereRepository.deleteById(id);
    }
}
