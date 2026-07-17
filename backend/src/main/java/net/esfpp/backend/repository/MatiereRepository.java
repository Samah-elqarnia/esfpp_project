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
            "AND (:anneeId IS NULL OR m.classe.filiere.anneeAcademique.id = :anneeId) " +
            "AND (:semestreId IS NULL OR (:semestreId = 1 AND m.semistre1 = true) OR (:semestreId = 2 AND m.semistre2 = true)) " +
            "AND (:professeurId IS NULL OR EXISTS (SELECT a FROM Affectation a WHERE a.matiere = m AND a.professeur.id = :professeurId))")
    List<Matiere> findAllWithFilters(
            @Param("filiereId") Long filiereId, @Param("promotionId") Long promotionId,
            @Param("semestreId") Long semestreId, @Param("anneeId") Long anneeId, @Param("professeurId") Long professeurId);

    // ── Optimized: two separate JOIN FETCH queries to avoid "multiple bags" error ──
    // Query 1: fetch planifications
    @Query("SELECT DISTINCT m FROM Matiere m " +
            "LEFT JOIN FETCH m.planifications " +
            "LEFT JOIN FETCH m.classe c " +
            "LEFT JOIN FETCH c.filiere " +
            "WHERE (:filiereId IS NULL OR c.filiere.id = :filiereId) " +
            "AND (:promotionId IS NULL OR c.id = :promotionId) " +
            "AND (:anneeId IS NULL OR c.filiere.anneeAcademique.id = :anneeId) " +
            "AND (:semestreId IS NULL OR (:semestreId = 1 AND m.semistre1 = true) OR (:semestreId = 2 AND m.semistre2 = true)) " +
            "AND (:professeurId IS NULL OR EXISTS (SELECT af FROM Affectation af WHERE af.matiere = m AND af.professeur.id = :professeurId))")
    List<Matiere> findAllWithFiltersFetchPlanifications(
            @Param("filiereId") Long filiereId, @Param("promotionId") Long promotionId,
            @Param("semestreId") Long semestreId, @Param("anneeId") Long anneeId, @Param("professeurId") Long professeurId);

    // Query 2: fetch affectations + professeur (runs second, Hibernate L1 cache merges)
    @Query("SELECT DISTINCT m FROM Matiere m " +
            "LEFT JOIN FETCH m.affectations a " +
            "LEFT JOIN FETCH a.professeur " +
            "WHERE (:filiereId IS NULL OR m.classe.filiere.id = :filiereId) " +
            "AND (:promotionId IS NULL OR m.classe.id = :promotionId) " +
            "AND (:anneeId IS NULL OR m.classe.filiere.anneeAcademique.id = :anneeId) " +
            "AND (:semestreId IS NULL OR (:semestreId = 1 AND m.semistre1 = true) OR (:semestreId = 2 AND m.semistre2 = true)) " +
            "AND (:professeurId IS NULL OR EXISTS (SELECT af FROM Affectation af WHERE af.matiere = m AND af.professeur.id = :professeurId))")
    List<Matiere> findAllWithFiltersFetchAffectations(
            @Param("filiereId") Long filiereId, @Param("promotionId") Long promotionId,
            @Param("semestreId") Long semestreId, @Param("anneeId") Long anneeId, @Param("professeurId") Long professeurId);

    // ── Teacher logigrams: split into two queries ──
    // Query 1: fetch planifications for a teacher
    @Query("SELECT DISTINCT m FROM Matiere m " +
            "LEFT JOIN FETCH m.planifications " +
            "LEFT JOIN FETCH m.classe c " +
            "LEFT JOIN FETCH c.filiere f " +
            "JOIN m.affectations a " +
            "WHERE a.professeur.id = :professeurId " +
            "AND (:anneeId IS NULL OR f.anneeAcademique.id = :anneeId)")
    List<Matiere> findAllByProfesseurIdFetchPlanifications(
            @Param("professeurId") Long professeurId, @Param("anneeId") Long anneeId);

    // Query 2: fetch affectations for a teacher
    @Query("SELECT DISTINCT m FROM Matiere m " +
            "LEFT JOIN FETCH m.affectations a " +
            "LEFT JOIN FETCH a.professeur " +
            "JOIN m.affectations a2 " +
            "WHERE a2.professeur.id = :professeurId " +
            "AND (:anneeId IS NULL OR m.classe.filiere.anneeAcademique.id = :anneeId)")
    List<Matiere> findAllByProfesseurIdFetchAffectations(
            @Param("professeurId") Long professeurId, @Param("anneeId") Long anneeId);

    // ── Filière status: fetch planifications for an academic year ──
    @Query("SELECT DISTINCT m FROM Matiere m " +
            "LEFT JOIN FETCH m.planifications " +
            "LEFT JOIN FETCH m.classe c " +
            "LEFT JOIN FETCH c.filiere f " +
            "WHERE f.anneeAcademique.id = :anneeId")
    List<Matiere> findAllByAnneeWithPlanifications(@Param("anneeId") Long anneeId);
}
