package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.esfpp.backend.client.ClaudeApiClient;
import net.esfpp.backend.dto.ChatRequestDTO;
import net.esfpp.backend.dto.ChatResponseDTO;
import net.esfpp.backend.security.JwtUserDetails;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatOrchestratorService {

    private final StructuredRetrieverService structuredRetriever;
    private final ClaudeApiClient claudeClient;

    private static final int MAX_HISTORY_TURNS = 6;

    public ChatResponseDTO orchestrate(ChatRequestDTO request) {
        try {
            Long anneeId = extractAnneeIdFromContext(request);

            String structuredContext = structuredRetriever.retrieveStructuredContext(
                request.getQuestion(),
                anneeId
            );

            String logigrammeContext = buildLogigrammeContext(request.getLogigrammeContext());

            String systemPrompt = buildSystemPrompt();

            List<ClaudeApiClient.Message> messages = buildMessages(
                request.getHistory(),
                request.getQuestion(),
                structuredContext,
                logigrammeContext
            );

            String answer = claudeClient.generateResponse(systemPrompt, messages);

            List<String> sources = new ArrayList<>();
            if (!structuredContext.isEmpty()) {
                sources.add("Base de données H2");
            }
            if (!logigrammeContext.isEmpty()) {
                sources.add("Contexte Logigramme");
            }

            return ChatResponseDTO.builder()
                .answer(answer)
                .sources(sources)
                .sessionId(UUID.randomUUID().toString())
                .success(true)
                .build();

        } catch (Exception e) {
            log.error("Error in orchestration", e);
            return ChatResponseDTO.builder()
                .success(false)
                .error("Une erreur est survenue lors du traitement de votre demande")
                .build();
        }
    }

    private String buildSystemPrompt() {
        return """
            Tu es un assistant pédagogique expert de la plateforme ESFPP (École Supérieure de Formation Pédagogique et Professionnelle).

            Tu réponds uniquement en français, de façon précise et concise, en te basant sur le contexte fourni.

            Ton rôle :
            - Aider les utilisateurs à comprendre l'avancement des modules et filières
            - Identifier les alertes pédagogiques (retards, examens non réalisés)
            - Fournir des informations sur les charges horaires des professeurs
            - Expliquer les données du logigramme affiché

            Instructions :
            - Si le contexte ne contient pas l'information demandée, dis-le clairement
            - Utilise des bullet points pour les listes
            - Sois précis avec les chiffres (pourcentages, heures, dates)
            - Reste factuel et basé sur les données fournies
            """;
    }

    private List<ClaudeApiClient.Message> buildMessages(
            List<ChatRequestDTO.ChatMessage> history,
            String currentQuestion,
            String structuredContext,
            String logigrammeContext
    ) {
        List<ClaudeApiClient.Message> messages = new ArrayList<>();

        List<ChatRequestDTO.ChatMessage> recentHistory = history.size() > MAX_HISTORY_TURNS
            ? history.subList(history.size() - MAX_HISTORY_TURNS, history.size())
            : history;

        for (ChatRequestDTO.ChatMessage msg : recentHistory) {
            messages.add(new ClaudeApiClient.Message(msg.getRole(), msg.getContent()));
        }

        StringBuilder userMessage = new StringBuilder();
        userMessage.append("Question: ").append(currentQuestion).append("\n\n");

        if (!structuredContext.isEmpty()) {
            userMessage.append("## Contexte de la Base de Données\n");
            userMessage.append(structuredContext).append("\n\n");
        }

        if (!logigrammeContext.isEmpty()) {
            userMessage.append("## Contexte du Logigramme Affiché\n");
            userMessage.append(logigrammeContext).append("\n");
        }

        messages.add(new ClaudeApiClient.Message("user", userMessage.toString()));

        return messages;
    }

    private String buildLogigrammeContext(ChatRequestDTO.LogigrammeContext logigramme) {
        if (logigramme == null || logigramme.getNodes() == null || logigramme.getNodes().isEmpty()) {
            return "";
        }

        StringBuilder sb = new StringBuilder();
        sb.append(String.format("Filière: %s, Période: %s\n\n",
            logigramme.getFiliere() != null ? logigramme.getFiliere() : "N/A",
            logigramme.getPeriode() != null ? logigramme.getPeriode() : "N/A"));

        sb.append("Modules visibles sur le logigramme:\n");
        for (ChatRequestDTO.Node node : logigramme.getNodes()) {
            sb.append(String.format("- %s: %d%% (%s)\n",
                node.getLabel(),
                node.getAvancement() != null ? node.getAvancement() : 0,
                node.getStatut() != null ? node.getStatut() : "N/A"));
        }

        if (logigramme.getEdges() != null && !logigramme.getEdges().isEmpty()) {
            sb.append("\nDépendances entre modules:\n");
            for (ChatRequestDTO.Edge edge : logigramme.getEdges()) {
                sb.append(String.format("- %s → %s\n", edge.getSource(), edge.getTarget()));
            }
        }

        return sb.toString();
    }

    private Long extractAnneeIdFromContext(ChatRequestDTO request) {
        try {
            Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            if (principal instanceof JwtUserDetails) {
                return null;
            }
            return null;
        } catch (Exception e) {
            return null;
        }
    }
}
