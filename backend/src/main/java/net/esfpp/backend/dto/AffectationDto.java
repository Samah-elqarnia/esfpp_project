package net.esfpp.backend.dto;

import lombok.Data;

@Data
public class AffectationDto {
    private Long profId;
    private Long matiereId;
    private String anneeAffectation;
}
