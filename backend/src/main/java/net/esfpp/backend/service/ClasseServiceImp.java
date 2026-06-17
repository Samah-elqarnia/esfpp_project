package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.Classe;
import net.esfpp.backend.repository.ClasseRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ClasseServiceImp implements ClasseService {
    private final ClasseRepository classeRepository;

    @Override
    public List<Classe> getAllClasses() {
        return classeRepository.findAll();
    }

    @Override
    public Classe getClasseById(Long id) {
        return classeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Classe non trouvée avec l'ID : " + id));
    }

    @Override
    public Classe createClasse(Classe classe) {
        return classeRepository.save(classe);
    }

    @Override
    public Classe updateClasse(Long id, Classe classeDetails) {
        Classe existingClasse = getClasseById(id);
        existingClasse.setNom(classeDetails.getNom());
        existingClasse.setNiveau(classeDetails.getNiveau());
        existingClasse.setEffectif(classeDetails.getEffectif());
        existingClasse.setFiliere(classeDetails.getFiliere());
        return classeRepository.save(existingClasse);
    }

    @Override
    public void deleteClasse(Long id) {
        Classe classe = getClasseById(id);
        classeRepository.delete(classe);
    }
}
