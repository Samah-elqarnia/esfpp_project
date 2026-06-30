package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.Role;
import net.esfpp.backend.entity.Utilisateur;
import net.esfpp.backend.repository.UtilisateurRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class UtilisateurServiceImpl implements UtilisateurService {

    private final UtilisateurRepository utilisateurRepository;

    @Override
    public List<Utilisateur> getAllUtilisateurs() {
        return utilisateurRepository.findAll();
    }

    @Override
    public Utilisateur getUtilisateurById(Long id) {
        return utilisateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
    }

    @Override
    public Utilisateur createUtilisateur(Utilisateur user) {
        return utilisateurRepository.save(user);
    }

    @Override
    public Utilisateur updateUtilisateur(Long id, Utilisateur user) {
        Utilisateur existing = getUtilisateurById(id);
        existing.setNom(user.getNom());
        existing.setPrenom(user.getPrenom());
        existing.setEmail(user.getEmail());
        existing.setMotDePasse(user.getMotDePasse());
        existing.setActif(user.getActif());
        existing.setRole(user.getRole());
        return utilisateurRepository.save(existing);
    }

    @Override
    public Utilisateur patchUtilisateur(Long id, Map<String, Object> updates) {
        Utilisateur existing = getUtilisateurById(id);
        if (updates.containsKey("actif")) {
            Object actifValue = updates.get("actif");
            if (actifValue instanceof Boolean) {
                existing.setActif((Boolean) actifValue);
            } else if (actifValue instanceof String) {
                existing.setActif(Boolean.parseBoolean((String) actifValue));
            }
        }
        if (updates.containsKey("nom")) {
            existing.setNom((String) updates.get("nom"));
        }
        if (updates.containsKey("prenom")) {
            existing.setPrenom((String) updates.get("prenom"));
        }
        if (updates.containsKey("email")) {
            existing.setEmail((String) updates.get("email"));
        }
        if (updates.containsKey("motDePasse")) {
            existing.setMotDePasse((String) updates.get("motDePasse"));
        }
        if (updates.containsKey("role")) {
            Object roleValue = updates.get("role");
            if (roleValue instanceof String) {
                try {
                    existing.setRole(Role.valueOf((String) roleValue));
                } catch (IllegalArgumentException ignored) {
                }
            }
        }
        return utilisateurRepository.save(existing);
    }

    @Override
    public void deleteUtilisateur(Long id) {
        utilisateurRepository.deleteById(id);
    }
}