package net.esfpp.backend.repository;
import net.esfpp.backend.entity.Matiere;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MatiereRepository extends JpaRepository<Matiere, Long> {

    List<Matiere> findByNomContainingIgnoreCase(String nom);

    List<Matiere> findByControleRealiseFalse();

    List<Matiere> findByExamenRealiseFalse();

}
