package net.esfpp.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MatiereDetailDTO {
    private Long id;
    private String nomMatiere;
    private String nomClasse;
    private Integer vhg;
    private String professeur;
    private List<Long> professeurIds;
    private String statutExamen;
    private long nombreControlesFaits;

    // Le nouvel ajout pour ton calendrier !
    private List<PlanificationDTO> planifications;

    private int vHGRealise;
    private double pourcentageRealise;
}