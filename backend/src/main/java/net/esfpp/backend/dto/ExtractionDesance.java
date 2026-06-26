package net.esfpp.backend.dto;

import lombok.Data;

@Data
public class ExtractionDesance {

        private Integer semaine;
        private String valeur;

        public ExtractionDesance(Integer semaine, String valeur) {
            this.semaine = semaine;
            this.valeur = valeur;
        }

        // getters setters
}
