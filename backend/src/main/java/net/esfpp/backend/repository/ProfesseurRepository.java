package net.esfpp.backend.repository;

import net.esfpp.backend.entity.Professeur;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProfesseurRepository extends JpaRepository<Professeur, Long> {

    List<Professeur> findByNomContainingIgnoreCase(String nom);

    boolean existsByEmail(String email);

}
