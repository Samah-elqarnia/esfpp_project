export const mockStudents = [
  { id: '1', name: 'Ahmad El Fassi', program: 'Développement Informatique', year: '1ère Année', email: 'ahmad@esfpp.ma', status: 'Actif' },
  { id: '2', name: 'Sara Bennani', program: 'Gestion des Entreprises', year: '2ème Année', email: 'sara@esfpp.ma', status: 'Actif' },
  { id: '3', name: 'Youssef Alaoui', program: 'Réseaux et Systèmes', year: '1ère Année', email: 'youssef@esfpp.ma', status: 'Inactif' },
  { id: '4', name: 'Fatima Zahra', program: 'Développement Informatique', year: '2ème Année', email: 'fatima@esfpp.ma', status: 'Actif' },
];

export const mockCourses = [
  { id: 'C1', name: 'Algorithmique et Programmation', instructor: 'M. Tazi', credits: 4, program: 'Développement Informatique' },
  { id: 'C2', name: 'Comptabilité Générale', instructor: 'Mme. Idrissi', credits: 3, program: 'Gestion des Entreprises' },
  { id: 'C3', name: 'Bases de Données', instructor: 'M. Tazi', credits: 4, program: 'Développement Informatique' },
  { id: 'C4', name: 'Administration Réseaux', instructor: 'M. Chraibi', credits: 3, program: 'Réseaux et Systèmes' },
];

export const mockKPIs = [
  { title: 'Total Étudiants', value: '450', trend: '+5%', status: 'success' },
  { title: 'Professeurs Actifs', value: '32', trend: 'stable', status: 'info' },
  { title: 'Cours en cours', value: '28', trend: '+2', status: 'success' },
  { title: 'Salles Occupées', value: '15/20', trend: '75%', status: 'warning' },
];

export const mockChartData = [
  { name: 'Jan', absences: 40, presences: 400 },
  { name: 'Fév', absences: 30, presences: 410 },
  { name: 'Mar', absences: 20, presences: 420 },
  { name: 'Avr', absences: 25, presences: 415 },
  { name: 'Mai', absences: 10, presences: 430 },
  { name: 'Juin', absences: 5, presences: 440 },
];
