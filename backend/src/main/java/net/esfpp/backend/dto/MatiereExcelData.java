package net.esfpp.backend.dto;

import lombok.*;

import java.util.List;


@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class MatiereExcelData {

    private String nomMatiere;

    private String nomProfesseur;

    private Integer vhg;

    private List<ExtractionDesance> seances;
}
