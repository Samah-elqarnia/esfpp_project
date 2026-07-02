package net.esfpp.backend.repository;

import net.esfpp.backend.entity.Professeur;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProfesseurRepository extends JpaRepository<Professeur, Long> {
    boolean existsByEmail(String email);
    Professeur findByNom(String nom);

}
