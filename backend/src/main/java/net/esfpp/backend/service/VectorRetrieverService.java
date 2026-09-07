package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.Chunk;
import net.esfpp.backend.repository.ChunkRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VectorRetrieverService {

    private final ChunkRepository chunkRepository;
    private final WebClient.Builder webClientBuilder;

    @Value("${embeddings.url:http://localhost:8001}")
    private String embeddingsApiUrl;

    public String generateEmbedding(String text) {
        Map<String, String> request = Map.of("text", text);

        Map response = webClientBuilder.build()
                .post()
                .uri(embeddingsApiUrl + "/embed")
                .bodyValue(request)
                .retrieve()
                .bodyToMono(Map.class)
                .block();

        List<Double> vectorList = (List<Double>) response.get("vector");
        return vectorList.toString();
    }

    public String retrieveContext(String userQuestion) {
        // 1. Convertir la question en vecteur (String formaté)
        String questionVector = generateEmbedding(userQuestion);

        // 2. Chercher les 2 chunks les plus proches
        List<Chunk> similarChunks = chunkRepository.findSimilarChunks(questionVector, 2);

        // 3. Fusionner le texte
        return similarChunks.stream()
                .map(Chunk::getContenu)
                .collect(Collectors.joining("\n"));
    }
}