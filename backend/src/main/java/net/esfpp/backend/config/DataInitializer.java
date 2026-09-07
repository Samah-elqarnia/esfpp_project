package net.esfpp.backend.config;

import net.esfpp.backend.entity.Chunk;
import net.esfpp.backend.repository.ChunkRepository;
import net.esfpp.backend.service.VectorRetrieverService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initVectorData(ChunkRepository chunkRepository, VectorRetrieverService vectorService) {
        return args -> {
            if (chunkRepository.count() == 0) {
                List<String> reglesPedagogiques = List.of(
                        "Règle ESFPP : Un contrôle continu doit être programmé obligatoirement toutes les 30 heures d'enseignement pour chaque module.",
                        "Règle ESFPP : L'examen final de validation de semestre compte pour 60% de la note globale du module.",
                        "Règle ESFPP : Une alerte de retard est déclenchée si un module dépasse 75% de son volume horaire sans qu'aucun contrôle ne soit saisi.",
                        "Règle ESFPP : Les vacances pédagogiques sont appliquées globalement à toutes les filières et ne comptent pas dans le volume horaire."
                );

                for (String regle : reglesPedagogiques) {
                    String vecteurString = vectorService.generateEmbedding(regle);

                    Chunk chunk = Chunk.builder()
                            .contenu(regle)
                            .embedding(vecteurString)
                            .build();
                    chunkRepository.save(chunk);
                }
                System.out.println("✅ Base vectorielle initialisée avec les règles pédagogiques de l'ESFPP !");
            }
        };
    }
}