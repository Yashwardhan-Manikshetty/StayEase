package com.rental.system.util;

import com.rental.system.repository.OwnerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Random;

@Component
@RequiredArgsConstructor
public class OwnerCodeGenerator {
    private final OwnerRepository ownerRepository;
    private final Random random = new Random();

    public String generateUniqueOwnerCode(String name) {
        String base = extractInitials(name);
        String ownerCode;
        do {
            int digits = 100 + random.nextInt(900); // 3 random digits (100-999)
            ownerCode = base + digits;
        } while (ownerRepository.existsByOwnerCode(ownerCode));
        return ownerCode;
    }

    private String extractInitials(String name) {
        if (name == null || name.trim().isEmpty()) return "XX";
        String[] parts = name.trim().split("\\s+");
        if (parts.length == 1) {
            return (parts[0].length() >= 2) ? parts[0].substring(0, 2).toUpperCase() : (parts[0] + "X").toUpperCase();
        }
        return (parts[0].substring(0, 1) + parts[parts.length - 1].substring(0, 1)).toUpperCase();
    }
}
