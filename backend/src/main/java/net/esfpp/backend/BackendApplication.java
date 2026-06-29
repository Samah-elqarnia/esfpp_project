package net.esfpp.backend;

import net.esfpp.backend.entity.*;
import net.esfpp.backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;


@SpringBootApplication
public class BackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(BackendApplication.class, args);
    }

    @Bean
    CommandLineRunner initData(
            UtilisateurRepository utilisateurRepository,
            AnneeAcademiqueRepository anneeRepository,
            SemestreRepository semestreRepository,
            FiliereRepository filiereRepository,
            ClasseRepository classeRepository,
            MatiereRepository matiereRepository,
            ProfesseurRepository professeurRepository,
            AffectationRepository affectationRepository,
            PlanificationRepository planificationRepository
    ) {
        return args -> {

            
            System.out.println("✅ Base de données initialisée avec succès !");
        };
    }
}