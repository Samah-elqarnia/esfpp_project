package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.Matiere;
import net.esfpp.backend.entity.ObjectifPedagogique;
import net.esfpp.backend.repository.MatiereRepository;
import net.esfpp.backend.repository.ObjectifPedagogiqueRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ObjectifPedagogiqueServiceImpl implements ObjectifPedagogiqueService {
    private final ObjectifPedagogiqueRepository objectifRepository;

    @Override
    public List<ObjectifPedagogique> getAllObjectifs() {
        return objectifRepository.findAll();
    }

    @Override
    public ObjectifPedagogique getObjectifById(Long id) {
        return objectifRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Objectif non trouvé avec l'ID : " + id));
    }

    @Override
    public ObjectifPedagogique createObjectif(ObjectifPedagogique objectif) {
        return objectifRepository.save(objectif);
    }

    @Override
    public ObjectifPedagogique updateObjectif(Long id, ObjectifPedagogique objectifDetails) {
        ObjectifPedagogique existingObjectif = getObjectifById(id);
        existingObjectif.setObjectif(objectifDetails.getObjectif());
        existingObjectif.setMatiere(objectifDetails.getMatiere());
        return objectifRepository.save(existingObjectif);
    }

    @Override
    public void deleteObjectif(Long id) {
        ObjectifPedagogique objectif = getObjectifById(id);
        objectifRepository.delete(objectif);
    }
}
