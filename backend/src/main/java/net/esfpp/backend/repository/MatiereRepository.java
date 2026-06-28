package net.esfpp.backend.repository;
import net.esfpp.backend.entity.Matiere;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MatiereRepository extends JpaRepository<Matiere, Long> {

    // 2. Compter les matières qui n'ont aucune affectation (Sans prof)
    @Query("SELECT COUNT(m) FROM Matiere m WHERE m.affectations IS EMPTY " +
            "AND (:filiereId IS NULL OR m.classe.filiere.id = :filiereId) " +
            "AND (:promotionId IS NULL OR m.classe.id = :promotionId) " +
            "AND (:anneeId IS NULL OR m.classe.filiere.anneeAcademique.id = :anneeId) " +
            "AND (:semestreId IS NULL OR (:semestreId = 1 AND m.semistre1 = true) OR (:semestreId = 2 AND m.semistre2 = true)) " +
            "AND (:professeurId IS NULL OR EXISTS (SELECT a FROM Affectation a WHERE a.matiere = m AND a.professeur.id = :professeurId))")
    long countMatieresSansProfFiltre(
            @Param("filiereId") Long filiereId, @Param("promotionId") Long promotionId,
            @Param("semestreId") Long semestreId, @Param("anneeId") Long anneeId, @Param("professeurId") Long professeurId);

    // 3. Compter les examens dont le booléen est faux ou null
    @Query("SELECT COUNT(m) FROM Matiere m WHERE (m.examenRealise = false OR m.examenRealise IS NULL) " +
            "AND (:filiereId IS NULL OR m.classe.filiere.id = :filiereId) " +
            "AND (:promotionId IS NULL OR m.classe.id = :promotionId) " +
            "AND (:anneeId IS NULL OR m.classe.filiere.anneeAcademique.id = :anneeId) " +
            "AND (:semestreId IS NULL OR (:semestreId = 1 AND m.semistre1 = true) OR (:semestreId = 2 AND m.semistre2 = true)) " +
            "AND (:professeurId IS NULL OR EXISTS (SELECT a FROM Affectation a WHERE a.matiere = m AND a.professeur.id = :professeurId))")
    long countExamensNonRealisesFiltre(
            @Param("filiereId") Long filiereId, @Param("promotionId") Long promotionId,
            @Param("semestreId") Long semestreId, @Param("anneeId") Long anneeId, @Param("professeurId") Long professeurId);

    // 4. Additionner le Volume Horaire Global (VHG)
    @Query("SELECT COALESCE(SUM(m.vhg), 0) FROM Matiere m WHERE " +
            "(:filiereId IS NULL OR m.classe.filiere.id = :filiereId) " +
            "AND (:promotionId IS NULL OR m.classe.id = :promotionId) " +
            "AND (:anneeId IS NULL OR m.classe.filiere.anneeAcademique.id = :anneeId) " +
            "AND (:semestreId IS NULL OR (:semestreId = 1 AND m.semistre1 = true) OR (:semestreId = 2 AND m.semistre2 = true)) " +
            "AND (:professeurId IS NULL OR EXISTS (SELECT a FROM Affectation a WHERE a.matiere = m AND a.professeur.id = :professeurId))")
    long sumVolumeHoraireGlobalFiltre(
            @Param("filiereId") Long filiereId, @Param("promotionId") Long promotionId,
            @Param("semestreId") Long semestreId, @Param("anneeId") Long anneeId, @Param("professeurId") Long professeurId);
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
}

