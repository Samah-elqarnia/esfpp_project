package net.esfpp.backend.service;

import net.esfpp.backend.entity.Filiere;

import java.util.List;

public interface FiliereService {
     List<Filiere> getAllFilieres();
     Filiere getFiliereById(Long id);

     Filiere createFiliere(Filiere filiere);
     Filiere updateFiliere(Long id, Filiere filiereDetails);

     void deleteFiliere(Long id);
}
