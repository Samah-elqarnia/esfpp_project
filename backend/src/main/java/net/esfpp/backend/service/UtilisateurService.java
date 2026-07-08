package net.esfpp.backend.service;

import net.esfpp.backend.entity.Utilisateur;

import java.util.List;


import java.util.Map;

public interface UtilisateurService {
     List<Utilisateur> getAllUtilisateurs() ;
     Utilisateur getUtilisateurById(Long id) ;
     Utilisateur createUtilisateur(Utilisateur user) ;
     Utilisateur updateUtilisateur(Long id, Utilisateur user);
     Utilisateur patchUtilisateur(Long id, Map<String, Object> updates);
     void deleteUtilisateur(Long id) ;
}