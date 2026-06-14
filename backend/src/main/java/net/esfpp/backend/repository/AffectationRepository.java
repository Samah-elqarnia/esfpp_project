package net.esfpp.backend.repository;

import net.esfpp.backend.entity.Affectation;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AffectationRepository extends JpaRepository<Affectation,Long> {
}
