package net.esfpp.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ChargeHoraireProfesseurDTO {
    private Long professeurId;

    private String nomProfesseur;

    private Long totalHeures;
}
