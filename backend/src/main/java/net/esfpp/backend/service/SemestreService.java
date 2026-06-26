package net.esfpp.backend.service;

import net.esfpp.backend.entity.Semestre;

import java.util.List;

public interface SemestreService {
    List<Semestre> getAllSemestres();
    Semestre getSemestreById(Long id);
    Semestre createSemestre(Semestre semestre);
    Semestre updateSemestre(Long id, Semestre semestre);
    void deleteSemestre(Long id);
}