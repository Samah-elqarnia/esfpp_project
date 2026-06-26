package net.esfpp.backend.repository;

import net.esfpp.backend.entity.Filiere;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FiliereRepository extends JpaRepository<Filiere, Long> {
    List<Filiere> findByAnneeAcademiqueId(Long anneeId);

}