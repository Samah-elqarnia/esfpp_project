export const TYPE_SEMAINE = {
  COURS: 'COURS',
  CONTROLE: 'CONTROLE',
  EXAMEN: 'EXAMEN',
  VACANCE: 'VACANCE',
};

export const filieres = [
  { id: 'F1', nom: 'Aide-Soignant', niveau: 'Qualification', description: '', promotions: ['AS1'] },
  { id: 'F2', nom: 'Infirmier Auxiliaire', niveau: 'Technicien', description: '', promotions: ['IA1', 'IA2'] },
  { id: 'F3', nom: 'Radiologie', niveau: 'Technicien', description: '', promotions: ['Radio1', 'Radio2', 'Radio3'] },
  { id: 'F4', nom: 'Infirmier Polyvalent', niveau: 'Technicien', description: '', promotions: ['IP1', 'IP2', 'IP3'] },
  { id: 'F5', nom: 'Réanimation', niveau: 'Technicien', description: '', promotions: ['Rea1', 'Rea2', 'Rea3'] },
];

export const formateurs = [
  { id: 'P1', nom: 'ZOURARAH CHAFIA', statut: 'Permanente', heuresAffectees: 312, chargeMax: 400, filieres: ['Aide-Soignant', 'Infirmier Auxiliaire'] },
  { id: 'P2', nom: 'Aimouche', statut: 'Permanent', heuresAffectees: 142, chargeMax: 400, filieres: ['Aide-Soignant'] },
  { id: 'P3', nom: 'Khalifi Abdelmajid', statut: 'Permanent', heuresAffectees: 190, chargeMax: 400, filieres: ['Infirmier Auxiliaire', 'Radiologie'] },
  { id: 'P4', nom: 'Mr Adam Kamal', statut: 'Vacataire', heuresAffectees: 40, chargeMax: 100, filieres: ['Infirmier Auxiliaire', 'Radiologie'] },
  { id: 'P5', nom: 'Mr Benabbou', statut: 'Vacataire', heuresAffectees: 60, chargeMax: 100, filieres: ['Infirmier Auxiliaire', 'Radiologie'] },
  { id: 'P6', nom: 'Chahraoui', statut: 'Permanent', heuresAffectees: 80, chargeMax: 400, filieres: ['Infirmier Auxiliaire', 'Radiologie'] },
  { id: 'P7', nom: 'Dr El Haddady', statut: 'Permanent', heuresAffectees: 40, chargeMax: 400, filieres: ['Infirmier Auxiliaire', 'Radiologie'] },
  { id: 'P8', nom: 'Bendi Abdelkader', statut: 'Permanent', heuresAffectees: 65, chargeMax: 400, filieres: ['Radiologie'] },
  { id: 'P9', nom: 'Jaz Abdessamia', statut: 'Vacataire', heuresAffectees: 80, chargeMax: 100, filieres: ['Radiologie'] },
  { id: 'P10', nom: 'Chatir Abdellah', statut: 'Vacataire', heuresAffectees: 60, chargeMax: 100, filieres: ['Radiologie'] },
  { id: 'P11', nom: 'Chorfi', statut: 'Vacataire', heuresAffectees: 60, chargeMax: 100, filieres: ['Radiologie'] },
  { id: 'P12', nom: 'Dr Tahiri', statut: 'Vacataire', heuresAffectees: 40, chargeMax: 100, filieres: ['Radiologie'] },
];

export const anneesAcademiques = [
  { id: 'A1', libelle: '2025-2026', dateDebut: '2025-09-01', dateFin: '2026-06-30', statut: 'Active' },
  { id: 'A2', libelle: '2024-2025', dateDebut: '2024-09-01', dateFin: '2025-06-30', statut: 'Archivée' },
];

export const users = [
  {
    id: 'U1',
    nom: 'Sami BENJELLOUN',
    email: 'sami.benjelloun@example.com',
    role: 'Admin',
    status: 'Active',
    permissions: ['Accès total', 'Gérer les filières', 'Gérer les utilisateurs']
  },
  {
    id: 'U2',
    nom: 'Nadia EL HAMDANI',
    email: 'nadia.elhamdani@example.com',
    role: 'Enseignant',
    status: 'Active',
    permissions: ['Voir le dashboard', 'Voir le référentiel', 'Suivi pédagogique']
  },
  {
    id: 'U3',
    nom: 'Karim BOUSSAID',
    email: 'karim.boussaid@example.com',
    role: 'Assistant Pédagogique',
    status: 'Active',
    permissions: ['Voir le référentiel', 'Suivi pédagogique']
  },
  {
    id: 'U4',
    nom: 'Anissa LAKHDAR',
    email: 'anissa.lakhdar@example.com',
    role: 'Assistant Pédagogique',
    status: 'Inactive',
    permissions: ['Voir le référentiel']
  }
];

export const semestres = [
  { id: 'S1', nom: 'Semestre 1' },
  { id: 'S2', nom: 'Semestre 2' },
  { id: 'A', nom: 'Année universitaire complète' },
];

// Reconstructed logigrammes mock data
export const planningMatières = {
  // Aide-Soignant | AS1 | Semestre 1
  'F1_AS1_S1': [
    {
      id: 'm1', nom: "Introduction aux soins d'hygiène", formateur: 'ZOURARAH CHAFIA', vhg: 20, progress: 45,
      planification: {
        cours: { 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2, 9: 2, 11: 2, 12: 2, 13: 2 },
        controles: [{ semaine: 10, realise: false }],
        examens: [{ semaine: 16, realise: false }]
      }
    },
    {
      id: 'm2', nom: "Hygiène individuelle et collective", formateur: 'ZOURARAH CHAFIA', vhg: 27, progress: 65,
      planification: {
        cours: { 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2, 9: 3, 10: 3, 11: 3, 13: 3, 14: 3 },
        controles: [{ semaine: 12, realise: false }],
        examens: [{ semaine: 16, realise: false }]
      }
    },
    {
      id: 'm3', nom: "Hygiène de l'adulte", formateur: 'ZOURARAH CHAFIA', vhg: 14, progress: 58,
      planification: {
        cours: { 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 9: 2, 10: 2 },
        controles: [{ semaine: 8, realise: true }],
        examens: [{ semaine: 16, realise: false }]
      }
    },
    {
      id: 'm4', nom: "Santé publique", formateur: 'ZOURARAH CHAFIA', vhg: 20, progress: 35,
      planification: {
        cours: { 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2, 9: 2, 10: 2, 12: 2, 13: 2 },
        controles: [{ semaine: 11, realise: true }],
        examens: [{ semaine: 16, realise: false }]
      }
    },
    {
      id: 'm5', nom: "Éléments de pharmacologie", formateur: 'Aimouche', vhg: 14, progress: 30,
      planification: {
        cours: { 11: 2, 12: 2, 13: 2 },
        controles: [],
        examens: [{ semaine: 16, realise: false }]
      }
    },
    {
      id: 'm6', nom: "Éléments de microbiologie", formateur: 'Aimouche', vhg: 10, progress: 25,
      planification: {
        cours: { 14: 2, 15: 2 },
        controles: [],
        examens: [{ semaine: 16, realise: false }]
      }
    },
    {
      id: 'm7', nom: "Hygiène du nourrisson", formateur: 'ZOURARAH CHAFIA', vhg: 20, progress: 78,
      planification: {
        cours: { 11: 2, 12: 2, 13: 2, 15: 2 },
        controles: [],
        examens: [{ semaine: 16, realise: false }]
      }
    }
  ],

  // Infirmier Auxiliaire | IA1 | Semestre 1
  'F2_IA1_S1': [
    {
      id: 'm8', nom: "Technique de base", formateur: 'Khalifi Abdelmajid', vhg: 100, progress: 82,
      planification: {
        cours: { 10: 3, 11: 3, 12: 3, 13: 3, 14: 3, 16: 3 },
        controles: [],
        examens: [{ semaine: 17, realise: false }]
      }
    },
    {
      id: 'm9', nom: "Hygiène et confort du malade", formateur: 'Khalifi Abdelmajid', vhg: 90, progress: 90,
      planification: {
        cours: { 3: 6, 4: 6, 5: 6, 6: 6, 7: 6, 8: 6, 9: 6, 10: 3, 11: 3, 12: 3, 13: 3, 14: 3, 16: 3 },
        controles: [{ semaine: 9, realise: true }],
        examens: [{ semaine: 17, realise: false }]
      }
    },
    {
      id: 'm10', nom: "Préparation aux études", formateur: 'Mr Adam Kamal', vhg: 40, progress: 60,
      planification: {
        cours: { 3: 3, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3, 9: 3, 10: 3, 11: 3, 12: 3, 13: 3, 14: 3 },
        controles: [],
        examens: [{ semaine: 17, realise: false }]
      }
    },
    {
      id: 'm11', nom: "Anatomie", formateur: 'Chahraoui', vhg: 40, progress: 72,
      planification: {
        cours: { 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2, 9: 2, 10: 2, 11: 2, 12: 2, 13: 2, 14: 2, 16: 2 },
        controles: [{ semaine: 12, realise: false }],
        examens: [{ semaine: 17, realise: false }]
      }
    },
    {
      id: 'm12', nom: "Infirmier auxiliaire et environnement", formateur: 'Mr Benabbou', vhg: 20, progress: 40,
      planification: {
        cours: { 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 9: 2, 10: 2, 11: 2, 12: 2, 13: 2 },
        controles: [{ semaine: 8, realise: true }],
        examens: [{ semaine: 17, realise: false }]
      }
    }
  ],

  // Radiologie | Radio1 | Semestre 1
  'F3_Radio1_S1': [
    {
      id: 'm13', nom: "Préparation aux études", formateur: 'Mr Adam Kamal', vhg: 40, progress: 30,
      planification: {
        cours: { 3: 4, 4: 4, 5: 4, 6: 4, 7: 4, 8: 4, 9: 4, 10: 4, 11: 4, 12: 4 },
        controles: [],
        examens: [{ semaine: 17, realise: false }]
      }
    },
    {
      id: 'm14', nom: "Éthique professionnelle", formateur: 'Mr Benabbou', vhg: 30, progress: 48,
      planification: {
        cours: { 3: 3, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3, 9: 3, 11: 3, 12: 3, 13: 3 },
        controles: [{ semaine: 10, realise: true }],
        examens: [{ semaine: 17, realise: false }]
      }
    },
    {
      id: 'm15', nom: "Soins infirmiers de base", formateur: 'Khalifi Abdelmajid', vhg: 110, progress: 85,
      planification: {
        cours: { 3: 3, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3, 9: 3, 10: 3, 11: 3, 12: 3, 13: 3, 14: 3, 16: 3 },
        controles: [{ semaine: 9, realise: true }],
        examens: [{ semaine: 17, realise: false }]
      }
    },
    {
      id: 'm16', nom: "Anatomie et physiologie", formateur: 'Dr Tahiri', vhg: 80, progress: 65,
      planification: {
        cours: { 3: 3, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3, 9: 3, 10: 3, 11: 3, 13: 3, 14: 3, 16: 3 },
        controles: [{ semaine: 12, realise: false }],
        examens: [{ semaine: 17, realise: false }]
      }
    },
    {
      id: 'm17', nom: "Physique générale", formateur: 'Chatir Abdellah', vhg: 60, progress: 50,
      planification: {
        cours: { 3: 3, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3, 9: 3, 10: 3, 11: 3, 12: 3, 13: 3, 14: 3 },
        controles: [],
        examens: [{ semaine: 17, realise: false }]
      }
    },
    {
      id: 'm18', nom: "Ostéologie Axiale", formateur: 'Jaz Abdessamia', vhg: 80, progress: 28,
      planification: {
        cours: { 6: 3, 7: 3, 8: 3, 9: 3, 10: 6, 11: 6, 12: 6, 13: 6, 14: 6 },
        controles: [],
        examens: [{ semaine: 17, realise: false }]
      }
    }
  ],
  'F1_AS1_S2': [
    {
      id: 'm19', nom: "Soins du patient en fin de vie", formateur: 'ZOURARAH CHAFIA', vhg: 18, progress: 20,
      planification: {
        cours: { 18: 2, 19: 2, 20: 2, 21: 2, 22: 2, 23: 2, 24: 2, 25: 2, 26: 2, 27: 2 },
        controles: [{ semaine: 28, realise: false }],
        examens: [{ semaine: 32, realise: false }]
      }
    },
    {
      id: 'm20', nom: "Soins d'hygiène avancés", formateur: 'Aimouche', vhg: 20, progress: 10,
      planification: {
        cours: { 18: 2, 19: 2, 20: 2, 21: 2, 22: 2, 23: 2, 24: 2, 25: 2, 26: 2, 27: 2 },
        controles: [{ semaine: 29, realise: false }],
        examens: [{ semaine: 33, realise: false }]
      }
    }
  ],
  'F2_IA1_S2': [
    {
      id: 'm21', nom: "Soins d'urgence", formateur: 'Mr Adam Kamal', vhg: 40, progress: 50,
      planification: {
        cours: { 18: 4, 19: 4, 20: 4, 21: 4, 22: 4, 23: 4, 24: 4, 25: 4, 26: 4 },
        controles: [{ semaine: 28, realise: false }],
        examens: [{ semaine: 34, realise: false }]
      }
    },
    {
      id: 'm22', nom: "Pratiques infirmières spécialisées", formateur: 'Khalifi Abdelmajid', vhg: 50, progress: 40,
      planification: {
        cours: { 18: 3, 19: 3, 20: 3, 21: 3, 22: 3, 23: 3, 24: 3, 25: 3, 26: 3, 27: 3, 28: 3 },
        controles: [{ semaine: 30, realise: false }],
        examens: [{ semaine: 34, realise: false }]
      }
    }
  ],
  'F3_Radio1_S2': [
    {
      id: 'm23', nom: "Imagerie médicale avancée", formateur: 'Dr Tahiri', vhg: 50, progress: 60,
      planification: {
        cours: { 18: 4, 19: 4, 20: 4, 21: 4, 22: 4, 23: 4, 24: 4, 25: 4, 26: 4 },
        controles: [{ semaine: 29, realise: false }],
        examens: [{ semaine: 34, realise: false }]
      }
    },
    {
      id: 'm24', nom: "Sécurité radiologique", formateur: 'Mr Benabbou', vhg: 30, progress: 45,
      planification: {
        cours: { 18: 3, 19: 3, 20: 3, 21: 3, 22: 3, 23: 3, 24: 3, 25: 3, 26: 3, 27: 3 },
        controles: [{ semaine: 31, realise: false }],
        examens: [{ semaine: 34, realise: false }]
      }
    }
  ]
};

// Define global vacances per filiere + semester to make it easier
export const vacances = {
  'F1_AS1_S1': [14, 15],
  'F2_IA1_S1': [15],
  'F3_Radio1_S1': [15],
};
