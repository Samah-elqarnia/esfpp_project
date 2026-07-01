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
    CommandLineRunner initData(UtilisateurRepository utilisateurRepository) {
        return args -> {

            // On vérifie si la base est vide. Si oui, on crée juste l'Admin pour pouvoir se connecter.
            if (utilisateurRepository.count() == 0) {
                Utilisateur admin = Utilisateur.builder()
                        .nom("Directeur")
                        .prenom("ESFPP")
                        .email("admin@esfpp.ma")
                        .motDePasse("123456")
                        .actif(true)
                        .build();
                utilisateurRepository.save(admin);

                System.out.println("✅ Base de données vierge initialisée.");
                System.out.println("✅ Compte Admin créé. L'application est prête pour l'importation de fichiers !");
            }
        };
    }
}