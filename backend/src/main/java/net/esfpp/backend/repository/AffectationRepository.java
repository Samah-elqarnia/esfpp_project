
package net.esfpp.backend.repository;

import net.esfpp.backend.entity.Affectation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AffectationRepository extends JpaRepository<Affectation,Long> {

    boolean existsByMatiereId(Long matiereId);

    List<Affectation> findByProfesseurIdAndDateAffectation(Long id, String annee);

    // Calcule la somme du VHG de toutes les matières affectées à un professeur spécifique (Module 4)
    @Query("SELECT COALESCE(SUM(a.matiere.vhg), 0) FROM Affectation a WHERE a.professeur.id = :professeurId")
    long sumChargeHoraireByProfesseurId(@Param("professeurId") Long professeurId);

    // ----------------------------------------------------
    // NOUVELLES MÉTHODES DE FILTRAGE POUR LE DASHBOARD
    // ----------------------------------------------------

    // 5. Compter le nombre total d'affectations filtrées
    @Query("SELECT COUNT(a) FROM Affectation a WHERE " +
            "(:filiereId IS NULL OR a.matiere.classe.filiere.id = :filiereId) " +
            "AND (:promotionId IS NULL OR a.matiere.classe.id = :promotionId) " +
            "AND (:anneeId IS NULL OR a.matiere.classe.filiere.anneeAcademique.id = :anneeId) " +
            "AND (:semestreId IS NULL OR (:semestreId = 1 AND a.matiere.semistre1 = true) OR (:semestreId = 2 AND a.matiere.semistre2 = true)) " +
            "AND (:professeurId IS NULL OR a.professeur.id = :professeurId)")
    long countAffectationsFiltre(
            @Param("filiereId") Long filiereId, @Param("promotionId") Long promotionId,
            @Param("semestreId") Long semestreId, @Param("anneeId") Long anneeId, @Param("professeurId") Long professeurId);

    // 6. Compter le nombre de professeurs UNIQUES travaillant dans ces filtres
    @Query("SELECT COUNT(DISTINCT a.professeur) FROM Affectation a WHERE " +
            "(:filiereId IS NULL OR a.matiere.classe.filiere.id = :filiereId) " +
            "AND (:promotionId IS NULL OR a.matiere.classe.id = :promotionId) " +
            "AND (:anneeId IS NULL OR a.matiere.classe.filiere.anneeAcademique.id = :anneeId) " +
            "AND (:semestreId IS NULL OR (:semestreId = 1 AND a.matiere.semistre1 = true) OR (:semestreId = 2 AND a.matiere.semistre2 = true))")
    long countDistinctProfesseursFiltre(
            @Param("filiereId") Long filiereId, @Param("promotionId") Long promotionId,
            @Param("semestreId") Long semestreId, @Param("anneeId") Long anneeId);
}
