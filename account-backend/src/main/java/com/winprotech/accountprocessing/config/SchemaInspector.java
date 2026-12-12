package com.winprotech.accountprocessing.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

@Component
public class SchemaInspector implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(SchemaInspector.class);
    private final JdbcTemplate jdbc;

    public SchemaInspector(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    @Override
    public void run(ApplicationArguments args) {
        try {
            log.info("=== Inspecting client_trading_companies schema ===");
            List<Map<String, Object>> columns = jdbc.queryForList(
                    "SELECT COLUMN_NAME, DATA_TYPE FROM information_schema.COLUMNS " +
                    "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'client_trading_companies' " +
                    "ORDER BY ORDINAL_POSITION");
            if (columns.isEmpty()) {
                log.warn("client_trading_companies NOT FOUND in database.");
            } else {
                columns.forEach(col -> log.info("  column: {}", col));
            }

            log.info("=== users table row count ===");
            Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM users", Integer.class);
            log.info("  users table has {} records", count);

        } catch (Exception e) {
            log.error("SchemaInspector error: {}", e.getMessage());
        }
    }
}
