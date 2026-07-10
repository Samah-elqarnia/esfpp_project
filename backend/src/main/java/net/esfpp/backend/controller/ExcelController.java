package net.esfpp.backend.controller;

import io.swagger.v3.oas.annotations.Parameter;
import lombok.RequiredArgsConstructor;
import net.esfpp.backend.service.ExcelImportService;
import org.apache.poi.ss.usermodel.Sheet;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/excel")
@RequiredArgsConstructor
@CrossOrigin("*")
public class ExcelController {
    private final ExcelImportService excelImportService;
    @PostMapping(
            value = "/excel",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<String> importExcel(@Parameter(description = "Fichier Excel") @RequestPart("files") MultipartFile[] files)
            throws IOException {

        excelImportService.importExcel(files);

        return ResponseEntity.ok("Fichier reçu");
    }
}
