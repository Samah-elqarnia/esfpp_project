package net.esfpp.backend.service;

import net.esfpp.backend.entity.Utilisateur;

import java.util.List;


public interface UtilisateurService {
     List<Utilisateur> getAllUtilisateurs() ;
     Utilisateur getUtilisateurById(Long id) ;
     Utilisateur createUtilisateur(Utilisateur user) ;
     void deleteUtilisateur(Long id) ;
}