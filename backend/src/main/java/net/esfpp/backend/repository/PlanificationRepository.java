package net.esfpp.backend.repository;

import net.esfpp.backend.dto.ChargeHoraireProfesseurDTO;
import net.esfpp.backend.entity.Planification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PlanificationRepository extends JpaRepository<Planification, Long> {


    List<Planification> findByMatiereId(Long matiereId);

}




