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
public class TeacherLogigramDTO {
    private Long professeurId;
    private String nomProfesseur;
    private List<FiliereLogigramDTO> filieres;
}
