package net.esfpp.backend.service;

import net.esfpp.backend.dto.AlerteDTO;

import java.util.List;

public interface DashbordService {

        List<AlerteDTO> getAlertesExamens();
        List<AlerteDTO> getAlertesControles();

}
