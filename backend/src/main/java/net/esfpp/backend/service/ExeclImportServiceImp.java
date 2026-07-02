package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.dto.ExtractionDesance;
import net.esfpp.backend.entity.*;
import net.esfpp.backend.repository.*;
import org.apache.poi.ss.usermodel.*;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class ExeclImportServiceImp implements ExcelImportService {
    private final AnneeAcademiqueRepository anneeAcademiqueRepository;
    private final SemestreRepository semestreRepository;
    private final ClasseRepository classeRepository;
    private final FiliereRepository filiereRepository;
    private final MatiereRepository matiereRepository;
    private final ProfesseurRepository professeurRepository;
    private final AffectationRepository affectationRepository;
    private final PlanificationRepository planificationRepository;

    // Extraire la date de début
    private LocalDate extractDate(int year) {
        return LocalDate.of(year, // année courante
                9,                // septembre
                1                 // premier jour du mois
        ).with(TemporalAdjusters.firstInMonth(DayOfWeek.MONDAY));
    }

    private AnneeAcademique findAcademicYear(Sheet sheet) {
        Pattern pattern = Pattern.compile("\\d{4}-\\d{4}");
        DataFormatter formatter = new DataFormatter();
        AnneeAcademique anneeAcademique = null; // Initialisation propre

        for (Row row : sheet) {
            for (Cell cell : row) {
                String value = formatter.formatCellValue(cell);
                Matcher matcher = pattern.matcher(value);
                if (matcher.find()) {
                    anneeAcademique = anneeAcademiqueRepository.findByLibelle(matcher.group());

                    if(anneeAcademique == null){
                        int year = Integer.parseInt(matcher.group().split("-")[0]);
                        LocalDate dateDebut = extractDate(year);
                        LocalDate dateFin = dateDebut.plusWeeks(46);
                        anneeAcademique = new AnneeAcademique();
                        anneeAcademique.setLibelle(matcher.group());
                        anneeAcademique.setDateDebut(dateDebut);
                        anneeAcademique.setDateFin(dateFin);
                        anneeAcademique = anneeAcademiqueRepository.save(anneeAcademique);
                    }

                    // Création de la filière
                    String fealire = findFiliere(sheet);
                    String classe = findClasse(sheet);

                    if(fealire != null){
                        List<Filiere> filiereList = anneeAcademique.getFiliereList();
                        Classe nouvellClasse1 = null;
                        Filiere nouvellFilaire = null;

                        for(Filiere fil : filiereList){
                            if(fil.getNom() != null && fil.getNom().equals(fealire)){
                                nouvellFilaire = fil;
                                for (Classe cl : nouvellFilaire.getClasses()){
                                    if(cl.getNom().equals(classe)){
                                        nouvellClasse1 = cl;
                                        break;
                                    }
                                }
                            }
                        }

                        if(nouvellFilaire == null) {
                            nouvellFilaire = new Filiere();
                            nouvellFilaire.setNom(fealire);
                            nouvellFilaire.setDescription(fealire);
                            nouvellFilaire.setAnneeAcademique(anneeAcademique);
                            nouvellFilaire = filiereRepository.save(nouvellFilaire);
                            anneeAcademique.getFiliereList().add(nouvellFilaire);
                            anneeAcademique = anneeAcademiqueRepository.save(anneeAcademique);
                        }

                        if(nouvellClasse1 == null){
                            nouvellClasse1 = new Classe();
                            nouvellClasse1.setNiveau(classe);
                            nouvellClasse1.setNom(classe);
                            nouvellClasse1.setFiliere(nouvellFilaire);
                            nouvellClasse1 = classeRepository.save(nouvellClasse1);
                            nouvellFilaire.getClasses().add(nouvellClasse1);
                            nouvellClasse1 = classeRepository.save(nouvellClasse1);
                        }

                        // CORRECTION : On a supprimé la liste complexe 'vacones'

                        for(Row com : sheet) {
                            String matiere = findMatiere(com);
                            String professeur = findProfesseur(com);
                            Integer vhg = findVhg(com);
                            Professeur professeur1=professeurRepository.findByNom(professeur);

                            if(matiere != null && professeur != null && vhg != null) {
                                // Création de la matière
                                Matiere matiere1 = matiereRepository.save(new Matiere());
                                matiere1.setVhg(vhg);
                                matiere1.setVHGRealise(0);
                                matiere1.setNom(matiere);
                                if(vhg<32){
                                    matiere1.setNombreControle(1);
                                }else{
                                    matiere1.setNombreControle(Math.min(vhg / 32,4));
                                }
                                matiere1.setClasse(nouvellClasse1);
                                matiere1 = matiereRepository.save(matiere1);
                                nouvellClasse1.getMatieres().add(matiere1);
                                nouvellClasse1 = classeRepository.save(nouvellClasse1);

                                // Création du professeur
                                if(professeur1==null){
                                    professeur1 = new Professeur();
                                    professeur1.setNom(professeur);
                                    professeur1 = professeurRepository.save(professeur1);
                                }

                                // Création de l'affectation
                                Affectation affectation = new Affectation();
                                affectation.setMatiere(matiere1);
                                affectation.setProfesseur(professeur1);
                                // On garde ton code original ici, attention au type (String ou LocalDate)
                                // affectation.setDateAffectation(anneeAcademique.getLibelle()); 
                                affectation = affectationRepository.save(affectation);
                                professeur1.getAffectations().add(affectation);
                                professeur1 = professeurRepository.save(professeur1);
                                matiere1.getAffectations().add(affectation);
                                matiere1 = matiereRepository.save(matiere1);

                                // Création des séances
                                List<Planification> planificationList = new ArrayList<>();
                                List<ExtractionDesance> extractionDesanceList = extractSeances(com);
                                int seanceS1null = 0, seanceS2null = 0;
                                Long id_conttrole = -1L;
                                
                                int nbSemaines = extractionDesanceList.size();
                                int numbreHour=vhg/matiere1.getNombreControle();
                                int hourActule=0;

                                for(int i = 0; i < nbSemaines; i++) {
                                    Planification planification = new Planification();
                                    
                                    // CORRECTION 1 : i au lieu de i+1 pour annuler le décalage de la date de rentrée
                                    planification.setDate(anneeAcademique.getDateDebut().plusWeeks(i));
                                    planification.setMatiere(matiere1);
                                    planification.setSeanceRealise(false);

                                    String valeurCellule = extractionDesanceList.get(i).getValeur().trim();

                                    // EXAMENS
                                    if (valeurCellule.equalsIgnoreCase("E") || valeurCellule.equalsIgnoreCase("Examen") || i == 24 || i == 45) {
                                        planification.setTypeSemaine(TypeSemaine.EXAMEN);
                                        planification.setDescription("Examen de fin de semestre");
                                        planification = planificationRepository.save(planification);
                                        planificationList.add(planification);
                                        continue;
                                    }

                                    // CORRECTION 2 : Détection des Vacances par le contenu de la cellule
                                    if(valeurCellule.equalsIgnoreCase("Vacance") || valeurCellule.equalsIgnoreCase("V")) {
                                        planification.setTypeSemaine(TypeSemaine.VACANCE);
                                        planification.setDescription("Vacances");
                                        planification = planificationRepository.save(planification);
                                        planificationList.add(planification);
                                        continue;
                                    }

                                    // PROJET
                                    if(valeurCellule.equalsIgnoreCase("Projet") || i == 46){
                                        planification.setTypeSemaine(TypeSemaine.PROJET);
                                        planification.setDescription("Projet Fin de formation");
                                        planification = planificationRepository.save(planification);
                                        planificationList.add(planification);
                                        continue;
                                    }

                                    // COURS
                                    if(isInteger(valeurCellule) || valeurCellule.equalsIgnoreCase("P")){
                                        planification.setTypeSemaine(TypeSemaine.COURS);
                                        if(isInteger(valeurCellule)) {
                                            planification.setNbHeures(Integer.parseInt(valeurCellule));
                                            hourActule+=Integer.parseInt(valeurCellule);
                                            planification = planificationRepository.save(planification);
                                            if(hourActule>=numbreHour){
                                                hourActule=0;

                                                controlSeance(planification.getId());
                                            }
                                            id_conttrole = planification.getId();

                                        } else {
                                            planification.setNbHeures(3); // Heures par défaut si "P"
                                        }
                                        
                                        if(i < 25){
                                            seanceS1null++;
                                        } else {
                                            seanceS2null++;
                                        }

                                        planification = planificationRepository.save(planification);
                                        planificationList.add(planification);
                                        continue;
                                    }


                                    // SEMAINE VIDE (Ignorée par Excel)
                                    planification = planificationRepository.save(planification);
                                    planificationList.add(planification);

                                }
                                if(id_conttrole!=-1L){
                                    controlSeance(id_conttrole);
                                }


                                matiere1.setSemistre1(seanceS1null > 0);
                                matiere1.setSemistre2(seanceS2null > 0);

                                matiere1.setPlanifications(planificationList);
                                matiereRepository.save(matiere1);
                            }
                        }
                        return anneeAcademiqueRepository.save(anneeAcademique);
                    }
                }
            }
        }
        return null;
    }

    public static boolean isInteger(String s) {
        try {
            Integer.parseInt(s);
            return true;
        } catch (NumberFormatException e) {
            return false;
        }
    }

    private void controlSeance(long id){
        Planification planification = planificationRepository.findById(id).orElseThrow();
        planification.setTypeSemaine(TypeSemaine.CONTROLE);
        planificationRepository.save(planification); // CORRECTION : Il manquait le save() de la mise à jour !
    }

    private String findFiliere(Sheet sheet) {
        DataFormatter formatter = new DataFormatter();
        for (Row row : sheet) {
            for (Cell cell : row) {
                String value = formatter.formatCellValue(cell);
                if (value.startsWith("Filière:")) {
                    return value.replace("Filière:", "").trim();
                }
            }
        }
        return null;
    }

    private String findClasse(Sheet sheet) {
        DataFormatter formatter = new DataFormatter();
        for (Row row : sheet) {
            for (Cell cell : row) {
                String value = formatter.formatCellValue(cell);
                if (value.startsWith("Classe:")) {
                    return value.replace("Classe:", "").trim();
                }
            }
        }
        return null;
    }

    private String findMatiere(Row row) {
        DataFormatter formatter = new DataFormatter();
        Cell cell = row.getCell(1);
        if (cell == null) {
            return null;
        }
        String value = formatter.formatCellValue(cell);
        return value.isBlank() ? null : value.trim();
    }

    private String findProfesseur(Row row) {
        DataFormatter formatter = new DataFormatter();
        Cell cell = row.getCell(2);
        if (cell == null) {
            return null;
        }
        String value = formatter.formatCellValue(cell);
        return value.isBlank() ? null : value.trim();
    }

    private Integer findVhg(Row row) {
        DataFormatter formatter = new DataFormatter();
        Cell cell = row.getCell(3);
        if (cell == null) {
            return null;
        }
        String value = formatter.formatCellValue(cell);
        if (value.isBlank()) {
            return null;
        }
        try {
            return Integer.parseInt(value);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private List<String> extractCellValues(Row row) {
        DataFormatter formatter = new DataFormatter();
        List<String> values = new ArrayList<>();
        for (int i = 0; i < row.getLastCellNum(); i++) {
            Cell cell = row.getCell(i);
            if (cell == null) {
                values.add("");
                continue;
            }
            values.add(""+formatter.formatCellValue(cell).trim());
        }
        return values;
    }

    private List<ExtractionDesance> extractSeances(Row row) {
        DataFormatter formatter = new DataFormatter();
        List<ExtractionDesance> seances = new ArrayList<>();
        int numeroSemaine = 1;
        for (int col = 4; col <= 51; col++) {
            Cell cell = row.getCell(col);
            String value = cell != null ? formatter.formatCellValue(cell).trim() : "";
            seances.add(new ExtractionDesance(numeroSemaine, value));
            numeroSemaine++;
        }
        return seances;
    }

    @Override
    public void importExcel(MultipartFile [] files) throws IOException {
       for(MultipartFile file : files){
           Workbook workbook = WorkbookFactory.create(file.getInputStream());
           for(Sheet sheet : workbook) {
               findAcademicYear(sheet);
           }
       }
    }
}