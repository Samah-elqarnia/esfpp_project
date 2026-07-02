package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.dto.AffectationDto;
import net.esfpp.backend.dto.MatiersParProf;
import net.esfpp.backend.entity.Affectation;
import net.esfpp.backend.entity.Matiere;
import net.esfpp.backend.entity.Professeur;
import net.esfpp.backend.repository.AffectationRepository;
import net.esfpp.backend.repository.MatiereRepository;
import net.esfpp.backend.repository.ProfesseurRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AffectationSeviceImp implements AffectationService{
    // inhection des dépendance
    private final AffectationRepository affectationRepository;
    private final ProfesseurRepository professeurRepository;
    private final MatiereRepository matiereRepository;

    @Override
    public List<Affectation> getAllAffectation() {
        return affectationRepository.findAll();
    }

    @Override
    public Affectation getAffectationById(Long id) {
        return affectationRepository.findById(id).orElseThrow(()-> new RuntimeException("affectation n'est pas existe"));
    }
    @Override
    public MatiersParProf getAllAffectationByProf(Long id, String annee){
        MatiersParProf matiersParProf=new MatiersParProf();
        matiersParProf.setAffectations(
                affectationRepository.findByProfesseurIdAndDateAffectation(id,annee)
        );
        int vg=affectationRepository.findByProfesseurIdAndDateAffectation(id,annee)
                .stream().mapToInt(elm->elm.getMatiere().getVhg()).sum();
        matiersParProf.setVoulumeGlobaleParAnnee(vg);
        return matiersParProf;
    }

    @Override
    public Affectation createAffectation(AffectationDto request) {
        Professeur professeur = professeurRepository.findById(request.getProfId())
                        .orElseThrow(() -> new RuntimeException("Professeur introuvable"));

        Matiere matiere = matiereRepository.findById(request.getMatiereId())
                        .orElseThrow(() -> new RuntimeException("Matière introuvable"));

        if(affectationRepository.existsByMatiereId(request.getMatiereId())) {

            throw new RuntimeException("Cette matière possède déjà un professeur");
        }

        Affectation affectation = Affectation.builder()
                        .dateAffectation(request.getAnneeAffectation())
                        .professeur(professeur)
                        .matiere(matiere)
                        .build();

        return affectationRepository.save(affectation);
    }

    @Override
    public Affectation updetAffectation(Long id,AffectationDto request) {
        Affectation affectation=this.getAffectationById(id);
        Professeur professeur = professeurRepository.findById(request.getProfId())
                .orElseThrow(() -> new RuntimeException("Professeur introuvable"));

        Matiere matiere = matiereRepository.findById(request.getMatiereId())
                .orElseThrow(() -> new RuntimeException("Matière introuvable"));

        affectation.setProfesseur(professeur);
        affectation.setMatiere(matiere);
        return affectationRepository.save(affectation);
    }

    @Override
    public Affectation assignOrUpdateAffectation(AffectationDto request) {
        Matiere matiere = matiereRepository.findById(request.getMatiereId())
                .orElseThrow(() -> new RuntimeException("Matière introuvable"));

        List<Affectation> existing = affectationRepository.findByMatiereId(request.getMatiereId());

        if (request.getProfId() == null) {
            if (!existing.isEmpty()) {
                affectationRepository.deleteAll(existing);
            }
            return null;
        }

        Professeur professeur = professeurRepository.findById(request.getProfId())
                .orElseThrow(() -> new RuntimeException("Professeur introuvable"));

        Affectation affectation;
        if (!existing.isEmpty()) {
            affectation = existing.get(0);
            affectation.setProfesseur(professeur);
            if (request.getAnneeAffectation() != null) {
                affectation.setDateAffectation(request.getAnneeAffectation());
            }
        } else {
            affectation = Affectation.builder()
                    .dateAffectation(request.getAnneeAffectation())
                    .professeur(professeur)
                    .matiere(matiere)
                    .build();
        }
        return affectationRepository.save(affectation);
    }

    @Override
    public void deleteAffectation(Long id) {
        affectationRepository.deleteById(id);
    }
}

