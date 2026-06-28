package net.esfpp.backend.repository;

import net.esfpp.backend.dto.ChargeHoraireProfesseurDTO;
import net.esfpp.backend.entity.Planification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PlanificationRepository extends JpaRepository<Planification, Long> {
    // 7. Compter le nombre de séances planifiées
    @Query("SELECT COUNT(p) FROM Planification p WHERE " +
            "(:filiereId IS NULL OR p.matiere.classe.filiere.id = :filiereId) " +
            "AND (:promotionId IS NULL OR p.matiere.classe.id = :promotionId) " +
            "AND (:anneeId IS NULL OR p.matiere.classe.filiere.anneeAcademique.id = :anneeId) " +
            "AND (:semestreId IS NULL OR (:semestreId = 1 AND p.matiere.semistre1 = true) OR (:semestreId = 2 AND p.matiere.semistre2 = true)) " +
            "AND (:professeurId IS NULL OR EXISTS (SELECT a FROM Affectation a WHERE a.matiere = p.matiere AND a.professeur.id = :professeurId))")
    long countPlanificationsFiltre(
            @Param("filiereId") Long filiereId, @Param("promotionId") Long promotionId,
            @Param("semestreId") Long semestreId, @Param("anneeId") Long anneeId, @Param("professeurId") Long professeurId);

}