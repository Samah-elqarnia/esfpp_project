package net.esfpp.backend.service;

import lombok.RequiredArgsConstructor;
import net.esfpp.backend.dto.ExtractionDesance;
import net.esfpp.backend.dto.MatiereExcelData;
import net.esfpp.backend.entity.*;
import net.esfpp.backend.repository.*;
import org.apache.poi.ss.usermodel.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ExeclImportServiceImp implements ExcelImportService {
    private final AnneeAcademiqueRepository anneeAcademiqueRepository;
    private final SemestreRepository semestreRepository;
    private final ClasseRepository classeRepository;
    private final FiliereRepository filiereRepository;
    private final MatiereRepository matiereRepository;
    private final ProfesseurRepository professeurRepository;
    private final AffectationRepository affectationRepository;
    private final PlanificationRepository planificationRepository;
    Map<String, Classe> classeCache = new HashMap<>();
    private static final int SEMAINE_EXAMEN_S1 = 24;
    private static final int SEMAINE_EXAMEN_S2 = 45;
    private static final int SEMAINE_PROJET = 46;
    private static final int LIMITE_SEMESTRE_1 = 25;
    private static final int HEURES_PAR_DEFAUT = 3;

    // Extraire la date de début
    private LocalDate extractDate(int year) {
        return LocalDate.of(year, // année courante
                9,                // septembre
                1                 // premier jour du mois
        ).with(TemporalAdjusters.firstInMonth(DayOfWeek.MONDAY));
    }

    private AnneeAcademique creatNouvelleAnneeAcadiqmique(AnneeAcademique anneeAcademique,Sheet sheet,Filiere filiere,Map<String, Professeur> professeurCache) {
        // création de classe
        String nomClasse = findClasse(sheet);
        Classe nouvellClasse1 = findOrCreateClasse(nomClasse,filiere,classeCache);

        // CORRECTION : On a supprimé la liste complexe 'vacones'

        for (Row com : sheet) {
            MatiereExcelData matiereExcelData = readMatiere(com);

            if (matiereExcelData == null) {
                continue;
            }
            // Création de la matière
            Matiere matiere1 = createMatiere(matiereExcelData.getVhg(), matiereExcelData.getNomMatiere(), nouvellClasse1);
            nouvellClasse1.getMatieres().add(matiere1);
            // Création de professeur
            Professeur professeur1 = findOrCreateProfesseur(matiereExcelData.getNomProfesseur(), professeurCache);

            // Création de l'affectation
            Affectation affectation = createAffectation(matiere1, professeur1);
            professeur1.getAffectations().add(affectation);
            matiere1.getAffectations().add(affectation);
            createPlanifications(matiere1, anneeAcademique, matiereExcelData.getSeances());

        }
        return anneeAcademique;

    }
    private MatiereExcelData readMatiere(Row row) {

        String matiere = findMatiere(row);
        String professeur = findProfesseur(row);
        Integer vhg = findVhg(row);

        if (matiere == null || professeur == null || vhg == null) {
            return null;
        }

        MatiereExcelData data = new MatiereExcelData();

        data.setNomMatiere(matiere);
        data.setNomProfesseur(professeur);
        data.setVhg(vhg);
        data.setSeances(extractSeances(row));

        return data;
    }
    private Matiere createMatiere(int vhg,String nom, Classe classe) {
        Matiere matiere = new Matiere();
        matiere.setVhg(vhg);
        matiere.setVHGRealise(0);
        matiere.setNom(nom);
        matiere.setNombreControle(
                Math.max(1, Math.min(vhg / 32, 4))
        );
        matiere.setClasse(classe);
        return matiereRepository.save(matiere);
    }
    private Professeur findOrCreateProfesseur(String nomProfesseur, Map<String, Professeur> professeurCache) {

        if (nomProfesseur == null || nomProfesseur.isBlank()) {
            return null;
        }

        // Recherche dans le cache
        Professeur professeur = professeurCache.get(nomProfesseur);

        if (professeur != null) {
            return professeur;
        }

        professeur = professeurRepository.findByNom(nomProfesseur);

        if (professeur == null) {
            professeur = new Professeur();
            professeur.setNom(nomProfesseur);
            professeur = professeurRepository.save(professeur);
        }

        professeurCache.put(nomProfesseur, professeur);

        return professeur;
    }
    private Affectation createAffectation(Matiere matiere, Professeur professeur) {
        Affectation affectation = new Affectation();
        affectation.setMatiere(matiere);
        affectation.setProfesseur(professeur);
        return affectationRepository.save(affectation);
    }
    private void createPlanifications(Matiere matiere, AnneeAcademique anneeAcademique, List<ExtractionDesance> seances) {

        List<Planification> planifications = new ArrayList<>(seances.size());

        int heuresCumulees = 0;
        int heuresParControle = matiere.getVhg() / matiere.getNombreControle();

        boolean semestre1 = false;
        boolean semestre2 = false;
        int lastControle=0;

        for (int semaine = 0; semaine < seances.size(); semaine++) {

            String valeur = seances.get(semaine).getValeur().trim();
            boolean estNombre = isInteger(valeur);

            Planification planification = new Planification();
            planification.setDate(anneeAcademique.getDateDebut().plusWeeks(semaine));
            planification.setMatiere(matiere);
            planification.setSeanceRealise(false);

            if (valeur.equalsIgnoreCase("E")
                    || valeur.equalsIgnoreCase("Examen")
                    || semaine == SEMAINE_EXAMEN_S1
                    || semaine == SEMAINE_EXAMEN_S2) {

                planification.setTypeSemaine(TypeSemaine.EXAMEN);
                planification.setDescription("Examen de fin de semestre");
            }

            else if (valeur.equalsIgnoreCase("V")
                    || valeur.equalsIgnoreCase("Vacance")) {

                planification.setTypeSemaine(TypeSemaine.VACANCE);
                planification.setDescription("Vacances");
            }

            else if (valeur.equalsIgnoreCase("Projet")
                    || semaine == SEMAINE_PROJET) {

                planification.setTypeSemaine(TypeSemaine.PROJET);
                planification.setDescription("Projet Fin de formation");
            }

            else if (estNombre || valeur.equalsIgnoreCase("P")) {

                planification.setTypeSemaine(TypeSemaine.COURS);

                if (estNombre) {

                    int heures = Integer.parseInt(valeur);

                    planification.setNbHeures(heures);

                    heuresCumulees += heures;
                    lastControle=semaine;

                    if (heuresCumulees >= heuresParControle) {
                        heuresCumulees = 0;
                        planification.setTypeSemaine(TypeSemaine.CONTROLE);
                    }

                } else {

                    planification.setNbHeures(HEURES_PAR_DEFAUT);
                }

                if (semaine < LIMITE_SEMESTRE_1) {
                    semestre1 = true;
                } else {
                    semestre2 = true;
                }
            }

            planifications.add(planification);
        }
        planifications.get(lastControle).setTypeSemaine(TypeSemaine.CONTROLE);

        planificationRepository.saveAll(planifications);

        matiere.setSemistre1(semestre1);
        matiere.setSemistre2(semestre2);
        matiere.setPlanifications(planifications);
    }
    private AnneeAcademique findOrCreateAnneeAcademique(Sheet sheet, Map<String, AnneeAcademique> anneeCache) {
        Pattern pattern = Pattern.compile("\\d{4}-\\d{4}");
        DataFormatter formatter = new DataFormatter();
        AnneeAcademique anneeAcademique = null; // Initialisation propre
        for (Row row : sheet) {
            for (Cell cell : row) {
                String value = formatter.formatCellValue(cell);
                Matcher matcher = pattern.matcher(value);
                if (matcher.find()) {
                    String libelle = matcher.group();
                    // Recherche dans le cache
                    anneeAcademique = anneeCache.get(libelle);
                    if (anneeAcademique != null) {
                        return anneeAcademique;
                    }
                    // Recherche en base
                    anneeAcademique = anneeAcademiqueRepository.findByLibelle(libelle);

                    if (anneeAcademique == null) {

                        int year = Integer.parseInt(libelle.substring(0, 4));

                        LocalDate dateDebut = extractDate(year);

                        anneeAcademique = new AnneeAcademique();
                        anneeAcademique.setLibelle(libelle);
                        anneeAcademique.setDateDebut(dateDebut);
                        anneeAcademique.setDateFin(dateDebut.plusWeeks(46));

                        anneeAcademique = anneeAcademiqueRepository.save(anneeAcademique);
                        anneeCache.put(libelle, anneeAcademique);
                        return anneeAcademique;
                    }
                    return anneeAcademique;
                }
            }
        }
        return null;
}
    private Filiere findOrCreateFiliere(String nom, AnneeAcademique anneeAcademique, Map<String, Filiere> filiereCache) {

        if (nom == null || nom.isBlank()) {
            return null;
        }

        String key = anneeAcademique.getId() + "_" + nom;

        Filiere filiere = filiereCache.get(key);

        if (filiere != null) {
            return filiere;
        }

        filiere = anneeAcademique.getFiliereList()
                .stream()
                .filter(f -> nom.equals(f.getNom()))
                .findFirst()
                .orElse(null);

        if (filiere == null) {

            filiere = new Filiere();
            filiere.setNom(nom);
            filiere.setDescription(nom);
            filiere.setAnneeAcademique(anneeAcademique);

            filiere = filiereRepository.save(filiere);

            anneeAcademique.getFiliereList().add(filiere);
        }

        filiereCache.put(key, filiere);

        return filiere;
    }
    private Classe findOrCreateClasse(String nom, Filiere filiere, Map<String, Classe> classeCache) {

        if (nom == null || nom.isBlank()) {
            return null;
        }

        String key = filiere.getId() + "_" + nom;

        Classe classe = classeCache.get(key);

        if (classe != null) {
            return classe;
        }

        classe = filiere.getClasses()
                .stream()
                .filter(c -> nom.equals(c.getNom()))
                .findFirst()
                .orElse(null);

        if (classe == null) {

            classe = new Classe();
            classe.setNom(nom);
            classe.setNiveau(nom);
            classe.setFiliere(filiere);

            classe = classeRepository.save(classe);

            filiere.getClasses().add(classe);
        }

        classeCache.put(key, classe);

        return classe;
    }

    public static boolean isInteger(String s) {
        try {
            Integer.parseInt(s);
            return true;
        } catch (NumberFormatException e) {
            return false;
        }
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
        // Création d'une map de professure
        Map<String, Professeur> professeurCache = professeurRepository.findAll()
                .stream()
                .collect(Collectors.toMap(
                        Professeur::getNom,
                        Function.identity()
                ));
        Map<String, AnneeAcademique> anneeCache = new HashMap<>();
        Map<String, Filiere> filiereCache = new HashMap<>();
        classeCache = new HashMap<>();
       for(MultipartFile file : files){
           Workbook workbook = WorkbookFactory.create(file.getInputStream());
           Sheet firstSheet = workbook.getSheetAt(0);
           // création de l'année acadimique
           AnneeAcademique anneeAcademique=findOrCreateAnneeAcademique(firstSheet,anneeCache);
           // création de filiere
           Filiere filiere=findOrCreateFiliere(findFiliere(firstSheet),anneeAcademique,filiereCache);
           for(Sheet sheet : workbook) {
               creatNouvelleAnneeAcadiqmique(anneeAcademique,sheet,filiere,professeurCache);
           }
       }

    }
}