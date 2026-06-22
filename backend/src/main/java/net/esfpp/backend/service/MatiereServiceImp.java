package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.Matiere;
import net.esfpp.backend.repository.MatiereRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MatiereServiceImp implements MatiereService {

    private final MatiereRepository matiereRepository;

    @Override
    public List<Matiere> getAllMatieres() {
        return matiereRepository.findAll();
    }

    @Override
    public Matiere getMatiereById(Long id) {
        return matiereRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Matière non trouvée avec l'ID : " + id));
    }

    @Override
    public Matiere createMatiere(Matiere matiere) {
        return matiereRepository.save(matiere);
    }

    @Override
    public Matiere updateMatiere(Long id, Matiere matiereDetails) {
        Matiere existingMatiere = getMatiereById(id);

        // Mise à jour classique des attributs
        existingMatiere.setNom(matiereDetails.getNom());
        existingMatiere.setVhg(matiereDetails.getVhg());
        existingMatiere.setDescription(matiereDetails.getDescription());
        existingMatiere.setNombreControle(matiereDetails.getNombreControle());
        existingMatiere.setExamenRealise(matiereDetails.getExamenRealise());
        existingMatiere.setDateExamen(matiereDetails.getDateExamen());
        existingMatiere.setClasse(matiereDetails.getClasse());

        // Mise à jour propre de la liste des booléens de contrôle
        if (matiereDetails.getControleRealise() != null) {
            existingMatiere.setControleRealise(matiereDetails.getControleRealise());
        }

        return matiereRepository.save(existingMatiere);
    }

    @Override
    public void deleteMatiere(Long id) {
        Matiere matiere = getMatiereById(id);
        matiereRepository.delete(matiere);
    }
}