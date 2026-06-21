package net.esfpp.backend.repository;
import net.esfpp.backend.entity.Matiere;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MatiereRepository extends JpaRepository<Matiere, Long> {

    // 1. Compter les matières qui n'ont aucune affectation (sans prof)
    @Query("SELECT COUNT(m) FROM Matiere m WHERE m.affectations IS EMPTY")
    long countMatieresSansProf();

    // 2. Compter les examens non réalisés
    @Query("SELECT COUNT(m) FROM Matiere m WHERE m.examenRealise = false OR m.examenRealise IS NULL")
    long countExamensNonRealises();

    // 3. Faire la somme totale du VHG (Volume Horaire Global)
@Query("SELECT COALESCE(SUM(m.vhg), 0) FROM Matiere m")
    long sumVolumeHoraireGlobal();

    // Alerte 1 : Examens dont la date est passée mais non réalisés
    @Query("SELECT m " +
            "FROM Matiere m " +
            "WHERE m.examenRealise = false AND m.dateExamen < CURRENT_DATE")
    List<Matiere> findExamensEnRetard();

    // Alerte 2 : Contrôles dont la date est passée
    @Query("SELECT m " +
            "FROM Matiere m W" +
            "HERE m.dateControle < CURRENT_DATE")
    List<Matiere> findControlesPotentiellementEnRetard();



    // 1. Compter les matières sans prof (avec filtres optionnels)
    @Query("SELECT COUNT(m) FROM Matiere m WHERE m.affectations IS EMPTY " +
            "AND (:filiereId IS NULL OR m.classe.filiere.id = :filiereId) " +
            "AND (:semestreId IS NULL OR m.classe.filiere.semestre.id = :semestreId)")
    long countMatieresSansProfFiltre(@Param("filiereId") Long filiereId, @Param("semestreId") Long semestreId);

    // 2. Compter les examens non réalisés (avec filtres optionnels)
    @Query("SELECT COUNT(m) FROM Matiere m WHERE (m.examenRealise = false OR m.examenRealise IS NULL) " +
            "AND (:filiereId IS NULL OR m.classe.filiere.id = :filiereId) " +
            "AND (:semestreId IS NULL OR m.classe.filiere.semestre.id = :semestreId)")
    long countExamensNonRealisesFiltre(@Param("filiereId") Long filiereId, @Param("semestreId") Long semestreId);

    // 3. Somme du VHG (avec filtres optionnels)
    @Query("SELECT COALESCE(SUM(m.vhg), 0) FROM Matiere m WHERE " +
            "(:filiereId IS NULL OR m.classe.filiere.id = :filiereId) " +
            "AND (:semestreId IS NULL OR m.classe.filiere.semestre.id = :semestreId)")
    long sumVolumeHoraireGlobalFiltre(@Param("filiereId") Long filiereId, @Param("semestreId") Long semestreId);

    // 4. Récupérer les matières filtrées pour le calcul en Java (Contrôles)
    @Query("SELECT m FROM Matiere m WHERE " +
            "(:filiereId IS NULL OR m.classe.filiere.id = :filiereId) " +
            "AND (:semestreId IS NULL OR m.classe.filiere.semestre.id = :semestreId)")
    List<Matiere> findAllWithFilters(@Param("filiereId") Long filiereId, @Param("semestreId") Long semestreId);

}
