package net.esfpp.backend.client;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Component
public class ClaudeApiClient {

    @Value("${mistral.api.key:}")
    private String apiKey;

    @Value("${mistral.api.url:https://api.mistral.ai/v1/chat/completions}")
    private String apiUrl;

    @Value("${mistral.model:mistral-large-latest}")
    private String model;

    @Value("${mistral.max.tokens:4096}")
    private int maxTokens;

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public ClaudeApiClient() {
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
    }

    public String generateResponse(String systemPrompt, List<Message> messages) {
        try {
            if (apiKey == null || apiKey.trim().isEmpty()) {
                log.warn("Mistral API key not configured, returning mock response");
                return "⚠️ API Mistral non configurée. Veuillez ajouter votre clé API dans application.properties (mistral.api.key)";
            }

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", "Bearer " + apiKey);

            List<Message> allMessages = new ArrayList<>();
            allMessages.add(new Message("system", systemPrompt));
            allMessages.addAll(messages);

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("model", model);
            requestBody.put("max_tokens", maxTokens);
            requestBody.put("messages", allMessages);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

            log.info("Calling Mistral AI API with model: {}", model);
            ResponseEntity<MistralResponse> response = restTemplate.exchange(
                apiUrl,
                HttpMethod.POST,
                entity,
                MistralResponse.class
            );

            if (response.getBody() != null && response.getBody().getChoices() != null && !response.getBody().getChoices().isEmpty()) {
                return response.getBody().getChoices().get(0).getMessage().getContent();
            }

            return "Erreur: réponse vide de Mistral AI";

        } catch (Exception e) {
            log.error("Error calling Mistral AI API", e);
            return "Une erreur est survenue lors de l'appel à l'API Mistral AI: " + e.getMessage();
        }
    }

    @Data
    public static class Message {
        private String role;
        private String content;

        public Message(String role, String content) {
            this.role = role;
            this.content = content;
        }
    }

    @Data
    private static class MistralResponse {
        private String id;
        private String object;
        private long created;
        private String model;
        private List<Choice> choices;
        private Usage usage;
    }

    @Data
    private static class Choice {
        private int index;
        private Message message;

        @JsonProperty("finish_reason")
        private String finishReason;
    }

    @Data
    private static class Usage {
        @JsonProperty("prompt_tokens")
        private int promptTokens;

        @JsonProperty("completion_tokens")
        private int completionTokens;

        @JsonProperty("total_tokens")
        private int totalTokens;
    }
}
