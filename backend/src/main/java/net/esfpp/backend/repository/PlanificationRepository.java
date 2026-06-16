package net.esfpp.backend.repository;

import net.esfpp.backend.entity.Planification;
import net.esfpp.backend.entity.TypeSemaine;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PlanificationRepository extends JpaRepository<Planification, Long> {

    List<Planification> findByMatiereId(Long matiereId);
}
