package com.rental.system.util;

import com.rental.system.exception.BadRequestException;
import org.springframework.web.multipart.MultipartFile;

import java.util.Arrays;
import java.util.List;

public class FileValidationHelper {
    
    // Set typical max limit: 5MB
    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;
    private static final List<String> ALLOWED_TYPES = Arrays.asList("image/jpeg", "image/png", "application/pdf");

    public static void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) return; 
        
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new BadRequestException("File size exceeds 5MB limit: " + file.getOriginalFilename());
        }
        
        if (!ALLOWED_TYPES.contains(file.getContentType())) {
            throw new BadRequestException("Invalid file type. Only JPEG, PNG, and PDF are allowed: " + file.getOriginalFilename());
        }
    }
}
