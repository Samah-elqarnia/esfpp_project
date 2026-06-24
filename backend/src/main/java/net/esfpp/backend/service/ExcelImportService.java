package net.esfpp.backend.service;

import org.apache.poi.ss.usermodel.Sheet;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

public interface ExcelImportService {
    void importExcel(MultipartFile [] files) throws IOException;;
}
