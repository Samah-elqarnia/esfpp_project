package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.Professeur;
import net.esfpp.backend.repository.ProfesseurRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProfesseurServiceImp implements ProfesseurService {

    private final ProfesseurRepository professeurRepository;

    @Override
    public List<Professeur> getAllProfesseur() {
        return professeurRepository.findAll();
    }

    @Override
    public Professeur getProfesseurById(Long id) {
        return professeurRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Professeur introuvable"));
    }

    @Override
    public Professeur createProfesseur(Professeur professeur) {

        if(professeur.getEmail()!=null && professeurRepository.existsByEmail(professeur.getEmail())) {
            throw new RuntimeException("Email déjà utilisé");
        }

        return professeurRepository.save(professeur);
    }

    @Override
    public Professeur updateProfesseur(Long id, Professeur professeur) {

        Professeur existing = getProfesseurById(id);

        existing.setNom(professeur.getNom());
        existing.setEmail(professeur.getEmail());
        existing.setTelephone(professeur.getTelephone());
        existing.setSpecialite(professeur.getSpecialite());

        return professeurRepository.save(existing);
    }

    @Override
    public void deleteProfesseur(Long id) {

        Professeur professeur = getProfesseurById(id);
        professeurRepository.delete(professeur);
    }

    @Override
    public List<Professeur> getProfesseursByFilters(Long filiereId, Long promotionId, Long anneeId) {
        return professeurRepository.findProfesseursByFilters(filiereId, promotionId, anneeId);
    }
}
