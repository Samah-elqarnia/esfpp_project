package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.Semestre;
import net.esfpp.backend.repository.SemestreRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SemestreServiceImpl implements SemestreService {

    private final SemestreRepository semestreRepository;

    @Override
    public List<Semestre> getAllSemestres() {
        return semestreRepository.findAll();
    }

    @Override
    public Semestre getSemestreById(Long id) {
        return semestreRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Semestre non trouvé avec l'ID : " + id));
    }

    @Override
    public Semestre createSemestre(Semestre semestre) {
        return semestreRepository.save(semestre);
    }

    @Override
    public Semestre updateSemestre(Long id, Semestre semestreDetails) {
        Semestre existingSemestre = getSemestreById(id);

        existingSemestre.setNom(semestreDetails.getNom());
        existingSemestre.setDateDebut(semestreDetails.getDateDebut());
        existingSemestre.setDateFin(semestreDetails.getDateFin());

        return semestreRepository.save(existingSemestre);
    }

    @Override
    public void deleteSemestre(Long id) {
        Semestre semestre = getSemestreById(id);
        semestreRepository.delete(semestre);
    }
}