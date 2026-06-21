package net.esfpp.backend.repository;

import net.esfpp.backend.dto.ChargeHoraireProfesseurDTO;
import net.esfpp.backend.entity.Planification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PlanificationRepository extends JpaRepository<Planification, Long> {

    List<Planification> findByMatiereId(Long matiereId);
//    @Query("""
//        SELECT new net.esfpp.backend.dto.ChargeHoraireProfesseurDTO(
//            p.id,
//            CONCAT(p.nom,' ',p.prenom),
//            COALESCE(SUM(pl.nbHeures),0)
//        )
//        FROM Professeur p
//        LEFT JOIN p.affectations a
//        LEFT JOIN a.matiere m
//        LEFT JOIN m.planifications pl
//        WHERE m.anneeAcademique.id = :anneeId
//        GROUP BY p.id, p.nom, p.prenom
//        ORDER BY SUM(pl.nbHeures) DESC
//""")
    //List<ChargeHoraireProfesseurDTO> getChargeHoraireParAnnee(Long anneeId);

    @Query("SELECT COUNT(p) FROM Planification p WHERE " +
            "(:filiereId IS NULL OR p.matiere.classe.filiere.id = :filiereId) " +
            "AND (:semestreId IS NULL OR p.matiere.classe.filiere.semestre.id = :semestreId)")
    long countPlanificationsFiltre(@Param("filiereId") Long filiereId, @Param("semestreId") Long semestreId);
}


