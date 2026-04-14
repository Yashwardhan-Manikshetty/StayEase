package com.rental.system.util;

import com.rental.system.entity.Tenant;
import com.rental.system.repository.TenantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class TenantIdMigrationRunner implements CommandLineRunner {

    private final TenantRepository tenantRepository;

    @Override
    public void run(String... args) throws Exception {
        List<Tenant> tenantsWithoutId = tenantRepository.findAll().stream()
                .filter(t -> t.getTenantUniqueId() == null)
                .collect(Collectors.toList());

        if (tenantsWithoutId.isEmpty()) {
            return;
        }

        Random rnd = new Random();
        for (Tenant tenant : tenantsWithoutId) {
            tenant.setTenantUniqueId(generateUniqueTenantId(tenant.getName(), rnd));
            tenantRepository.save(tenant);
        }
        System.out.println("====== SUCCESS: Migrated " + tenantsWithoutId.size() + " previously registered tenants to have unique IDs. ======");
    }

    private String generateUniqueTenantId(String fullName, Random rnd) {
        String p1 = "X", p2 = "X";
        if (fullName != null && !fullName.trim().isEmpty()) {
            String[] parts = fullName.trim().split("\\s+");
            p1 = parts[0].substring(0, 1).toUpperCase();
            if (parts.length > 1) {
                p2 = parts[parts.length - 1].substring(0, 1).toUpperCase();
            } else if (parts[0].length() > 1) {
                p2 = parts[0].substring(1, 2).toUpperCase();
            }
        }
        String uniqueId;
        do {
            int randomDigits = 100 + rnd.nextInt(900); // 3 digits
            uniqueId = p1 + p2 + randomDigits;
        } while (tenantRepository.existsByTenantUniqueId(uniqueId));
        return uniqueId;
    }
}
