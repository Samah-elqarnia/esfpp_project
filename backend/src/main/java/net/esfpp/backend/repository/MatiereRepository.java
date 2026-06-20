package net.esfpp.backend.repository;
import net.esfpp.backend.entity.Matiere;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface MatiereRepository extends JpaRepository<Matiere, Long> {

//    List<Matiere> findByNomContainingIgnoreCase(String nom);
//
//    List<Matiere> findByControleRealiseFalse();
//
//    List<Matiere> findByExamenRealiseFalse();
//    @Query("""
//        SELECT m
//        FROM Matiere m
//        WHERE m.id NOT IN (
//        SELECT a.matiere.id
//        FROM Affectation a)
//        """)
//    List<Matiere> findMatieresSansProfesseur();

    // Alerte 1 : Examens dont la date est passée mais non réalisés
    @Query("SELECT m " +
            "FROM Matiere m " +
            "WHERE m.examenRealise = false AND m.dateExamen < CURRENT_DATE")
    List<Matiere> findExamensEnRetard();

    // Alerte 2 : Contrôles dont la date est passée
    // (On fera la vérification des booléens dans le service)
    @Query("SELECT m " +
            "FROM Matiere m W" +
            "HERE m.dateControle < CURRENT_DATE")
    List<Matiere> findControlesPotentiellementEnRetard();

}
