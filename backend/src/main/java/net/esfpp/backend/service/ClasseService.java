package net.esfpp.backend.service;

import net.esfpp.backend.entity.Classe;

import java.util.List;

public interface ClasseService {
     List<Classe> getAllClasses();
     Classe getClasseById(Long id);

     Classe createClasse(Classe classe);
     Classe updateClasse(Long id, Classe classeDetails);

     void deleteClasse(Long id);
}
