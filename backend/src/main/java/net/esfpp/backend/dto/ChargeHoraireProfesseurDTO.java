package net.esfpp.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ChargeHoraireProfesseurDTO {
    private Long professeurId;

    private String nomProfesseur;

    private Long heuresAssignees;
}
