package net.esfpp.backend.repository;

import net.esfpp.backend.entity.Semestre;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SemestreRepository extends JpaRepository<Semestre, Long> {

    List<Semestre> findByAnneeAcademiqueId(Long anneeId);

}
