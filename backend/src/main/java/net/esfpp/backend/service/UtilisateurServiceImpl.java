package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.Permission;
import net.esfpp.backend.entity.Role;
import net.esfpp.backend.entity.Utilisateur;
import net.esfpp.backend.repository.UtilisateurRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class UtilisateurServiceImpl implements UtilisateurService {

    private final UtilisateurRepository utilisateurRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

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
        if (user.getRole() == null) {
            user.setRole(Role.ASSISTANT);
        }
        if (user.getRole() == Role.ADMIN) {
            user.setPermissions(EnumSet.allOf(Permission.class));
        } else if (user.getRole() == Role.ASSISTANT && user.getPermissions() == null) {
            user.setPermissions(EnumSet.complementOf(EnumSet.of(Permission.GERER_UTILISATEURS)));
        } else if (user.getPermissions() == null) {
            user.setPermissions(EnumSet.noneOf(Permission.class));
        }
        if (user.getMotDePasse() != null && !user.getMotDePasse().isBlank()) {
            user.setMotDePasse(passwordEncoder.encode(user.getMotDePasse()));
        }
        return utilisateurRepository.save(user);
    }

    @Override
    public Utilisateur updateUtilisateur(Long id, Utilisateur user) {
        Utilisateur existing = getUtilisateurById(id);
        existing.setNomComplet(user.getNomComplet());
        existing.setEmail(user.getEmail());
        if (user.getMotDePasse() != null && !user.getMotDePasse().isBlank()) {
            existing.setMotDePasse(passwordEncoder.encode(user.getMotDePasse()));
        }
        existing.setActif(user.getActif());
        existing.setRole(user.getRole());
        if (user.getRole() == Role.ADMIN) {
            existing.setPermissions(EnumSet.allOf(Permission.class));
        } else if (user.getRole() == Role.ASSISTANT && user.getPermissions() == null) {
            existing.setPermissions(EnumSet.complementOf(EnumSet.of(Permission.GERER_UTILISATEURS)));
        } else {
            existing.setPermissions(Optional.ofNullable(user.getPermissions()).orElse(EnumSet.noneOf(Permission.class)));
        }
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
        if (updates.containsKey("nomComplet")) {
            existing.setNomComplet((String) updates.get("nomComplet"));
        }
        if (updates.containsKey("email")) {
            existing.setEmail((String) updates.get("email"));
        }
        if (updates.containsKey("motDePasse")) {
            String password = (String) updates.get("motDePasse");
            if (password != null && !password.isBlank()) {
                existing.setMotDePasse(passwordEncoder.encode(password));
            }
        }
        if (updates.containsKey("role")) {
            Object roleValue = updates.get("role");
            if (roleValue instanceof String) {
                try {
                    Role newRole = Role.valueOf((String) roleValue);
                    existing.setRole(newRole);
                    if (newRole == Role.ADMIN) {
                        existing.setPermissions(EnumSet.allOf(Permission.class));
                    } else if (newRole == Role.ASSISTANT && !updates.containsKey("permissions")) {
                        existing.setPermissions(EnumSet.complementOf(EnumSet.of(Permission.GERER_UTILISATEURS)));
                    }
                } catch (IllegalArgumentException ignored) {
                }
            }
        }
        if (updates.containsKey("permissions")) {
            Object rawPermissions = updates.get("permissions");
            if (rawPermissions instanceof Iterable<?>) {
                Set<Permission> permissionSet = EnumSet.noneOf(Permission.class);
                for (Object raw : (Iterable<?>) rawPermissions) {
                    if (raw instanceof String) {
                        try {
                            permissionSet.add(Permission.valueOf((String) raw));
                        } catch (IllegalArgumentException ignored) {
                        }
                    }
                }
                existing.setPermissions(permissionSet);
            }
        }
        return utilisateurRepository.save(existing);
    }

    @Override
    public void deleteUtilisateur(Long id) {
        utilisateurRepository.deleteById(id);
    }
}