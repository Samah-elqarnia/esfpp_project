package net.esfpp.backend.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.esfpp.backend.dto.ChatRequestDTO;
import net.esfpp.backend.dto.ChatResponseDTO;
import net.esfpp.backend.service.ChatOrchestratorService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ChatController {

    private final ChatOrchestratorService orchestratorService;

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ChatResponseDTO> chat(@RequestBody ChatRequestDTO request) {
        try {
            log.info("Received chat request: {}", request.getQuestion());

            if (request.getQuestion() == null || request.getQuestion().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(
                    ChatResponseDTO.builder()
                        .success(false)
                        .error("La question ne peut pas être vide")
                        .build()
                );
            }

            ChatResponseDTO response = orchestratorService.orchestrate(request);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error processing chat request", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                ChatResponseDTO.builder()
                    .success(false)
                    .error("Une erreur est survenue lors du traitement de votre demande")
                    .build()
            );
        }
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Chat API is running");
    }
}
