package net.esfpp.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class FiliereStatusDTO {
    private Long filiereId;
    private String nomFiliere;
    private long pendingExams;
    private long pendingControles;
    private long evaluationsThisWeek;
    private boolean hasIssues;
    private List<String> niveaux;
}
