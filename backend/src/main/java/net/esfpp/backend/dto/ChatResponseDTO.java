package net.esfpp.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChatResponseDTO {

    private String answer;

    private List<String> sources;

    private String sessionId;

    @Builder.Default
    private Boolean success = true;

    private String error;
}
