package net.esfpp.backend;


import net.esfpp.backend.entity.Role;

import net.esfpp.backend.entity.Utilisateur;
import net.esfpp.backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;


@SpringBootApplication
public class BackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(BackendApplication.class, args);
    }

    @Bean
    CommandLineRunner initData(UtilisateurRepository utilisateurRepository, BCryptPasswordEncoder passwordEncoder) {
        return args -> {
            if (utilisateurRepository.count() == 0) {

                Utilisateur admin = new Utilisateur();

                admin.setNomComplet("Administrateur");
                admin.setEmail("admin@esfpp.ma");
                admin.setMotDePasse(passwordEncoder.encode("admin144"));
                admin.setRole(Role.ADMIN);
                admin.setActif(true);

                utilisateurRepository.save(admin);

                System.out.println("=== Administrateur créé ===");
            }

            System.out.println("✅ Base de données initialisée avec succès !");
        };
    }
}