package net.esfpp.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PlanificationDTO {
    private Long id;
    private LocalDate date;
    private Integer nbHeures;
    private String typeSemaine;
    private boolean seanceRealise;
}