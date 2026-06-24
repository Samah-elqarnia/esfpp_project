package net.esfpp.backend;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.*;
import net.esfpp.backend.repository.*;
import net.esfpp.backend.service.AnneeAcadServiceImp;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.time.LocalDate;


@SpringBootApplication
public class BackendApplication {
    public static void main(String[] args) {
        SpringApplication.run(BackendApplication.class, args);
    }

}

