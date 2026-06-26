package net.esfpp.backend.repository;
import net.esfpp.backend.entity.Matiere;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MatiereRepository extends JpaRepository<Matiere, Long> {

    // Récupérer la liste complète des matières filtrées (pour le Data-Grid)
    @Query("SELECT m FROM Matiere m WHERE " +
            "(:filiereId IS NULL OR m.classe.filiere.id = :filiereId) " +
            "AND (:promotionId IS NULL OR m.classe.id = :promotionId) " +
            "AND (:semestreId IS NULL OR m.classe.filiere.semestre.id = :semestreId) " +
            "AND (:anneeId IS NULL OR m.classe.filiere.semestre.anneeAcademique.id = :anneeId) " +
            "AND (:professeurId IS NULL OR EXISTS (SELECT a FROM Affectation a WHERE a.matiere = m AND a.professeur.id = :professeurId))")
    List<Matiere> findAllWithFilters(
            @Param("filiereId") Long filiereId, @Param("promotionId") Long promotionId,
            @Param("semestreId") Long semestreId, @Param("anneeId") Long anneeId, @Param("professeurId") Long professeurId);
}

