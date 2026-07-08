package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.dto.FiliereDto;
import net.esfpp.backend.entity.AnneeAcademique;
import net.esfpp.backend.entity.Classe;
import net.esfpp.backend.entity.Filiere;
import net.esfpp.backend.repository.AnneeAcademiqueRepository;
import net.esfpp.backend.repository.FiliereRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FiliereServiceImp implements FiliereService{
    private final FiliereRepository filiereRepository;
    private final AnneeAcademiqueRepository anneeAcademiqueRepository;

    @Override
    public List<FiliereDto> getAllFilieres(String annee) {
        List<Filiere> filiereList;
        if(annee.equals("")){
            filiereList=filiereRepository.findAll();
        }else{
            filiereList=anneeAcademiqueRepository.findByLibelle(annee).getFiliereList();
        }
        List<FiliereDto> filiereDtoList=new ArrayList<>();
        for (Filiere filiere:filiereList){
            FiliereDto filiereDto=new FiliereDto();
            filiereDto.setId(filiere.getId());
            filiereDto.setNom(filiere.getNom());
            filiereDto.setDescription(filiere.getDescription());
            if (filiere.getAnneeAcademique() != null) {
                filiereDto.setAnneeAcademiqueId(filiere.getAnneeAcademique().getId());
            }
            for(Classe classe:filiere.getClasses()){
                filiereDto.getPromotionList().add(classe.getNom());
                filiereDto.setNumbreMatier(filiereDto.getNumbreMatier()+classe.getMatieres().size());
            }
            filiereDtoList.add(filiereDto);
        }

        return filiereDtoList;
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
