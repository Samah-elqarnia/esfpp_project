package net.esfpp.backend.repository;

import net.esfpp.backend.entity.Chunk;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ChunkRepository extends JpaRepository<Chunk, Long> {

    // La magie de pgvector : l'opérateur <=> trie les résultats par proximité sémantique (Cosinus)
    @Query(value = "SELECT * FROM chunk ORDER BY embedding <=> CAST(:vector AS vector) LIMIT :limit", nativeQuery = true)
    List<Chunk> findSimilarChunks(@Param("vector") String vector, @Param("limit") int limit);
}