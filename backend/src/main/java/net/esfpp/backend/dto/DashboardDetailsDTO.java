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
public class DashboardDetailsDTO {

    private long nbProfesseurs;
    private long nbMatieres;
    private long nbAffectations;
    private long nbPlanifications;
    private long matieresSansProf;
    private long controlesNonRealises;
    private long examensNonRealises;
    private long heuresTotales;

}