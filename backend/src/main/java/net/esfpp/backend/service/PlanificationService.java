package net.esfpp.backend.service;

import net.esfpp.backend.entity.Planification;

public interface PlanificationService {

    Planification create(Planification request);
    Planification update(Long id, Planification request);
    void delete(Long id);
}
