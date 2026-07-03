package net.esfpp.backend.repository;

import net.esfpp.backend.entity.Professeur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProfesseurRepository extends JpaRepository<Professeur, Long> {
    boolean existsByEmail(String email);
    Professeur findByNom(String nom);

    @Query("SELECT DISTINCT p FROM Professeur p " +
           "JOIN p.affectations a " +
           "JOIN a.matiere m " +
           "JOIN m.classe c " +
           "WHERE (:filiereId IS NULL OR c.filiere.id = :filiereId) " +
           "AND (:promotionId IS NULL OR c.id = :promotionId) " +
           "AND (:anneeId IS NULL OR c.filiere.anneeAcademique.id = :anneeId)")
    List<Professeur> findProfesseursByFilters(
            @Param("filiereId") Long filiereId,
            @Param("promotionId") Long promotionId,
            @Param("anneeId") Long anneeId);
}
