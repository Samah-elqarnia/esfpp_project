package net.esfpp.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import net.esfpp.backend.entity.Affectation;

import java.util.List;
@Data
@NoArgsConstructor
@AllArgsConstructor
public class MatiersParProf {
    private List<Affectation> affectations;
    private int VoulumeGlobaleParAnnee;
}
