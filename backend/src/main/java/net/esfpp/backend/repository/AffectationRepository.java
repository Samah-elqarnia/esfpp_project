package net.esfpp.backend.repository;

import net.esfpp.backend.entity.Affectation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AffectationRepository extends JpaRepository<Affectation,Long> {
    List<Affectation> findByProfesseurIdAndDateAffectation(Long professeurId,String annee);

    List<Affectation> findByMatiereId(Long matiereId);

    boolean existsByMatiereId(Long matiereId);
}

