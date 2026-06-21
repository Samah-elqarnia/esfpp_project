package net.esfpp.backend.repository;

import net.esfpp.backend.entity.Affectation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AffectationRepository extends JpaRepository<Affectation,Long> {
    List<Affectation> findByProfesseurId(Long professeurId);

    boolean existsByMatiereId(Long matiereId);


    @Query("SELECT COUNT(a) FROM Affectation a WHERE " +
            "(:filiereId IS NULL OR a.matiere.classe.filiere.id = :filiereId) " +
            "AND (:semestreId IS NULL OR a.matiere.classe.filiere.semestre.id = :semestreId)")
    long countAffectationsFiltre(@Param("filiereId") Long filiereId, @Param("semestreId") Long semestreId);

    // Compter les professeurs uniques qui ont une affectation dans cette filière/semestre
    @Query("SELECT COUNT(DISTINCT a.professeur) FROM Affectation a WHERE " +
            "(:filiereId IS NULL OR a.matiere.classe.filiere.id = :filiereId) " +
            "AND (:semestreId IS NULL OR a.matiere.classe.filiere.semestre.id = :semestreId)")
    long countDistinctProfesseursFiltre(@Param("filiereId") Long filiereId, @Param("semestreId") Long semestreId);

    // Calcule la somme du VHG de toutes les matières affectées à un professeur spécifique
    @Query("SELECT COALESCE(SUM(a.matiere.vhg), 0) " +
            "FROM Affectation a WHERE a.professeur.id = :professeurId")
    long sumChargeHoraireByProfesseurId(@Param("professeurId") Long professeurId);
}
