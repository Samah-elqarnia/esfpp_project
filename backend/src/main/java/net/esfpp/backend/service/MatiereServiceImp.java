package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.Matiere;

import net.esfpp.backend.entity.Planification;
import net.esfpp.backend.repository.ClasseRepository;

import net.esfpp.backend.repository.MatiereRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MatiereServiceImp implements MatiereService {

    private final MatiereRepository matiereRepository;
    private final PlanificationService planificationService;

    @Override
    public List<Matiere> getAllMatieres(){
        planificationService.updetAll();

        List<Matiere> matiereList=matiereRepository.findAll();
        for (Matiere matiere:matiereList){
            getMatiereById(matiere.getId());
        }
        return matiereRepository.findAll();
    }

    @Override
    public Matiere getMatiereById(Long id) {
        planificationService.updetAll();
        Matiere matiere=matiereRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Matière non trouvée avec l'ID : " + id));
        List<Planification> planificationLsit=matiere.getPlanifications();
        int vHGRealise=0;
        for (Planification planification : planificationLsit){
            if(planification.isSeanceRealise()){
                vHGRealise+=planification.getNbHeures();
            }
        }
        matiere.setVHGRealise(vHGRealise);
        if(matiere.getVhg()!=0){
            matiere.setPourcentageRealise((vHGRealise*100)/(double)matiere.getVhg());
            matiere.setNombreControle(matiere.getVhg()/30);
        }

        return matiereRepository.save(matiere);
    }

    @Override
    public Matiere createMatiere(Matiere matiere) {
        return matiereRepository.save(matiere);
    }

    @Override
    public Matiere updateMatiere(Long id, Matiere matiereDetails) {
        Matiere existingMatiere = getMatiereById(id);

        // Champs classiques
        existingMatiere.setNom(matiereDetails.getNom());
        existingMatiere.setVhg(matiereDetails.getVhg());
        existingMatiere.setDescription(matiereDetails.getDescription());
        existingMatiere.setNombreControle(matiereDetails.getNombreControle());
        existingMatiere.setExamenRealise(matiereDetails.getExamenRealise());
        existingMatiere.setClasse(matiereDetails.getClasse());

        // Les nouveaux champs ajoutés par ton collègue
        existingMatiere.setSemistre1(matiereDetails.isSemistre1());
        existingMatiere.setSemistre2(matiereDetails.isSemistre2());
        existingMatiere.setVHGRealise(matiereDetails.getVHGRealise());
        existingMatiere.setPourcentageRealise(matiereDetails.getPourcentageRealise());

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