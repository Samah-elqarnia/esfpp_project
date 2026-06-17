package net.esfpp.backend.repository;

import net.esfpp.backend.entity.Classe;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ClasseRepository extends JpaRepository<Classe, Long> {

    List<Classe> findByFiliereId(Long filiereId);

}
