-- ============================================================
-- V3: User ↔ Trading Company mapping table
-- Replaces the flat users.trading_company TEXT column with a
-- proper one-to-many relationship table.
-- The old column is NOT dropped here so rollback remains safe.
-- ============================================================

CREATE TABLE IF NOT EXISTS user_trading_companies (
    id               BIGINT       NOT NULL AUTO_INCREMENT,
    user_id          BIGINT       NOT NULL,
    trading_company  VARCHAR(255) NOT NULL,
    created_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_user_trading (user_id, trading_company),
    CONSTRAINT fk_utc_user FOREIGN KEY (user_id)
        REFERENCES users (user_id) ON DELETE CASCADE
);

-- ── Migrate existing single-value rows ───────────────────────
-- Both current rows have clean single company names (no commas).
-- Insert them into the new table if not already present.
INSERT IGNORE INTO user_trading_companies (user_id, trading_company)
SELECT user_id, TRIM(trading_company)
FROM   users
WHERE  trading_company IS NOT NULL
  AND  trading_company <> ''
  AND  trading_company NOT LIKE '%,%';
