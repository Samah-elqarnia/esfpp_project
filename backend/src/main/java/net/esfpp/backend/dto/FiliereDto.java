package net.esfpp.backend.dto;

import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class FiliereDto {
    private Long id;
    private String nom;
    private String description;
    private int numbreMatier;
    private Long anneeAcademiqueId;
    private List<String> promotionList = new ArrayList<>();
}
