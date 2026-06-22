package net.esfpp.backend.service;
import lombok.RequiredArgsConstructor;
import net.esfpp.backend.entity.*;
import net.esfpp.backend.repository.AnneeAcademiqueRepository;
import net.esfpp.backend.repository.ClasseRepository;
import net.esfpp.backend.repository.FiliereRepository;
import net.esfpp.backend.repository.SemestreRepository;
import org.apache.poi.hssf.usermodel.HSSFWorkbook;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.TemporalAdjusters;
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
    // extriter les date de débute et de la fine
    private LocalDate extractDate(int year) {

            return LocalDate.of(year, // année courante
                    9,                         // septembre
                    1                          // premier jour du mois
            ).with(TemporalAdjusters.firstInMonth(DayOfWeek.MONDAY));
    }
    private AnneeAcademique findAcademicYear(Sheet sheet) {
        Pattern pattern = Pattern.compile("\\d{4}-\\d{4}");
        DataFormatter formatter = new DataFormatter();
        AnneeAcademique anneeAcademique;
        for (Row row : sheet) {
            for (Cell cell : row) {
                String value = formatter.formatCellValue(cell);
                Matcher matcher = pattern.matcher(value);
                if (matcher.find()) {
                    anneeAcademique=anneeAcademiqueRepository.findByLibelle(matcher.group());
                    if(anneeAcademique==null){
                        int year=Integer.parseInt(matcher.group().split("-")[0]);
                        LocalDate dateDebut = extractDate(year);
                        LocalDate dateFin = dateDebut.plusWeeks(46);
                        System.out.println(dateFin);
                        anneeAcademique = new AnneeAcademique();
                        anneeAcademique.setLibelle(matcher.group());
                        anneeAcademique.setDateDebut(dateDebut);
                        anneeAcademique.setDateFin(dateFin);
                        anneeAcademique=anneeAcademiqueRepository.save(anneeAcademique);
                        anneeAcademique.getSemestres().add(
                                creatSemistre(anneeAcademique,TypeSemistre.SEMISTRE_1));
                        anneeAcademique.getSemestres().add(
                                creatSemistre(anneeAcademique,TypeSemistre.SEMISTRE_2));
                        anneeAcademique=anneeAcademiqueRepository.save(anneeAcademique);
                    }
                    String fealire=findFiliere(sheet);
                    String classe=findClasse(sheet);
                    List<Filiere> filiereList=anneeAcademique.getSemestres().get(0).getFilieres();
                    Filiere nouvellFilaire=null;
                    Classe nouvellClasse1=null;
                    for(Filiere fil:filiereList){
                        if(fil.getNom().equals(fealire)){
                            nouvellFilaire=fil;
                            for (Classe cl:fil.getClasses()){
                                if(cl.getNom().equals(classe)){
                                    nouvellClasse1=cl;
                                    break;
                                }
                            }
                        }
                    }
                    if(nouvellFilaire==null){
                        for(Semestre s:anneeAcademique.getSemestres()){
                            nouvellFilaire=new Filiere();
                            nouvellClasse1=new Classe();
                            nouvellFilaire.setNom(fealire);
                            nouvellFilaire.setDescription(fealire);
                            nouvellFilaire.setSemestre(s);
                            nouvellClasse1.setNiveau(classe);
                            nouvellClasse1.setNom(classe);
                            nouvellClasse1=classeRepository.save(nouvellClasse1);
                            nouvellFilaire.getClasses().add(nouvellClasse1);
                            nouvellFilaire=filiereRepository.save(nouvellFilaire);
                            nouvellClasse1.setFiliere(nouvellFilaire);
                            classeRepository.save(nouvellClasse1);
                            classeRepository.save(nouvellClasse1);
                        }

                    }



                    return anneeAcademique;
                }
            }
        }

        return null;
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

                    return value
                            .replace("Classe:", "")
                            .trim();
                }
            }
        }

        return null;
    }
    private Semestre creatSemistre(AnneeAcademique anneeAcademique, TypeSemistre semistre){
        Semestre nouvellSemestre=new Semestre();
        if(TypeSemistre.SEMISTRE_1.equals(semistre)){
            nouvellSemestre.setDateDebut(anneeAcademique.getDateDebut());
            nouvellSemestre.setDateFin(anneeAcademique.getDateDebut().plusWeeks(24));
        }else {
            nouvellSemestre.setDateDebut(anneeAcademique.getDateDebut().plusWeeks(25));
            nouvellSemestre.setDateFin(nouvellSemestre.getDateDebut().plusWeeks(22));
        }

        nouvellSemestre.setNom(semistre);
        nouvellSemestre.setAnneeAcademique(anneeAcademique);
        return semestreRepository.save(nouvellSemestre);
    }

    @Override
    public void importExcel(MultipartFile file) throws IOException {
        System.out.println("*****************************************");
        Workbook workbook = WorkbookFactory.create(file.getInputStream());
        Sheet sheet = workbook.getSheetAt(0);
        System.out.println(findAcademicYear(sheet).getId());
        System.out.println("*****************************************");


    }
}
