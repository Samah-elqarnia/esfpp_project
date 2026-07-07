package net.esfpp.backend.controller;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.Utilisateur;
import net.esfpp.backend.repository.UtilisateurRepository;
import net.esfpp.backend.security.JwtUtil;
import net.esfpp.backend.security.JwtUserDetails;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UtilisateurRepository utilisateurRepository;
    private final JwtUtil jwtUtil;
    private final BCryptPasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");
        if (email == null || password == null) {
            Map<String, String> errorBody = new HashMap<>();
            errorBody.put("message", "Identifiants invalides.");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(errorBody);
        }

        Utilisateur utilisateur = utilisateurRepository.findByEmail(email).orElse(null);
        if (utilisateur == null || utilisateur.getMotDePasse() == null || !passwordEncoder.matches(password, utilisateur.getMotDePasse())) {
            Map<String, String> errorBody = new HashMap<>();
            errorBody.put("message", "Identifiants invalides.");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(errorBody);
        }

        if (Boolean.FALSE.equals(utilisateur.getActif())) {
            Map<String, String> errorBody = new HashMap<>();
            errorBody.put("error", "Compte désactivé. Contactez votre administrateur.");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(errorBody);
        }

        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", utilisateur.getId());
        claims.put("email", utilisateur.getEmail());
        claims.put("role", utilisateur.getRole() != null ? utilisateur.getRole().name() : "ASSISTANT");
        List<String> permissions = utilisateur.getPermissions() == null ? List.of() : utilisateur.getPermissions().stream().map(Enum::name).collect(Collectors.toList());
        claims.put("permissions", permissions);

        String token = jwtUtil.generateToken(new JwtUserDetails(utilisateur.getId(), utilisateur.getEmail(), List.of(), utilisateur.getRole() != null ? utilisateur.getRole().name() : "ASSISTANT", permissions), claims);

        Map<String, Object> body = new HashMap<>();
        body.put("token", token);

        Map<String, Object> userMap = new HashMap<>();
        userMap.put("id", utilisateur.getId());
        userMap.put("nomComplet", utilisateur.getNomComplet() != null ? utilisateur.getNomComplet() : "");
        userMap.put("email", utilisateur.getEmail() != null ? utilisateur.getEmail() : "");
        userMap.put("role", utilisateur.getRole() != null ? utilisateur.getRole().name() : "ASSISTANT");
        userMap.put("permissions", permissions);

        body.put("user", userMap);
        return ResponseEntity.ok(body);
    }
}
