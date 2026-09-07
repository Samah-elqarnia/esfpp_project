package net.esfpp.backend.controller;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.service.VectorRetrieverService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class TestVectorController {

    private final VectorRetrieverService vectorRetrieverService;

    @GetMapping("/api/test-vector")
    public String testVector(@RequestParam String q) {
        // Envoie la question au service Python, convertit en vecteur, et cherche dans PostgreSQL
        return vectorRetrieverService.retrieveContext(q);
    }
}   