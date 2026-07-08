package net.esfpp.backend.controller;

import net.esfpp.backend.entity.Role;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/roles")
public class RoleController {

    @GetMapping
    public List<String> getRoles() {
        return Arrays.stream(Role.values())
                .map(Role::name)
                .collect(Collectors.toList());
    }
}
