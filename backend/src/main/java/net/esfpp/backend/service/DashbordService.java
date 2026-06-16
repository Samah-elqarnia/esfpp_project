package net.esfpp.backend.service;

import net.esfpp.backend.dto.DashbordAlertResponse;

import java.util.List;

public interface DashbordService {

        List<DashbordAlertResponse> getAlertes();

}
