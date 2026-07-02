
package net.esfpp.backend.repository;

import net.esfpp.backend.entity.Affectation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AffectationRepository extends JpaRepository<Affectation,Long> {

    boolean existsByMatiereId(Long matiereId);

    List<Affectation> findByMatiereId(Long matiereId);

    List<Affectation> findByProfesseurIdAndDateAffectation(Long id, String annee);

    // Calcule la somme du VHG de toutes les matières affectées à un professeur spécifique (Module 4)
    @Query("SELECT COALESCE(SUM(a.matiere.vhg), 0) FROM Affectation a WHERE a.professeur.id = :professeurId")
    long sumChargeHoraireByProfesseurId(@Param("professeurId") Long professeurId);
}
