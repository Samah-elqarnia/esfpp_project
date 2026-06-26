package net.esfpp.backend.service;

import net.esfpp.backend.entity.ObjectifPedagogique;

import java.util.List;

public interface ObjectifPedagogiqueService {
     List<ObjectifPedagogique> getAllObjectifs();
     ObjectifPedagogique getObjectifById(Long id);

     ObjectifPedagogique createObjectif(ObjectifPedagogique matiere);
     ObjectifPedagogique updateObjectif(Long id, ObjectifPedagogique matiereDetails);

     void deleteObjectif(Long id);
}
