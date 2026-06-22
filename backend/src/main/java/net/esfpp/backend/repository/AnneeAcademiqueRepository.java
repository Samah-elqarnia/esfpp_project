
package net.esfpp.backend.repository;

import net.esfpp.backend.entity.AnneeAcademique;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AnneeAcademiqueRepository extends JpaRepository<AnneeAcademique, Long> {
    Optional<AnneeAcademique> findTopByOrderByIdDesc();
    AnneeAcademique findByLibelle(String libelle);
}

