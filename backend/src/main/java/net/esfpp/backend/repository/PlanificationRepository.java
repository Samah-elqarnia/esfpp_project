package net.esfpp.backend.repository;

import net.esfpp.backend.entity.Planification;
import net.esfpp.backend.entity.TypeSemaine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface PlanificationRepository extends JpaRepository<Planification, Long> {

    // ── Batch update: mark all past COURS as réalisé in a single UPDATE ──
    @Modifying
    @Query("UPDATE Planification p SET p.seanceRealise = true " +
            "WHERE p.typeSemaine = :type AND p.date < :now AND p.seanceRealise = false")
    int batchMarkPastAsRealise(@Param("type") TypeSemaine type, @Param("now") LocalDate now);
}