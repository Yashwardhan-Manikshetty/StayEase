package com.rental.system.util;

import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
public class DatabaseMigrationFixer implements CommandLineRunner {

    private final JdbcTemplate jdbcTemplate;

    public DatabaseMigrationFixer(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) throws Exception {
        try {
            // Drop outdated check constraints that Hibernate does not auto-update
            jdbcTemplate.execute("ALTER TABLE payment DROP CONSTRAINT IF EXISTS payment_payment_type_check;");
            log.info("Successfully dropped outdated payment_payment_type_check constraint if it existed.");
        } catch (Exception e) {
            log.warn("Could not drop payment_payment_type_check constraint. It may not exist. {}", e.getMessage());
        }
    }
}
