-- ==========================================
-- V2: Add login attempt tracking
-- ==========================================

CREATE TABLE IF NOT EXISTS login_attempts (
    id              BIGINT      NOT NULL AUTO_INCREMENT,
    username        VARCHAR(50) NOT NULL,
    ip_address      VARCHAR(45),
    success         BOOLEAN     NOT NULL DEFAULT FALSE,
    attempted_at    DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_login_attempts PRIMARY KEY (id),
    INDEX idx_login_attempts_username (username),
    INDEX idx_login_attempts_at (attempted_at)
);
