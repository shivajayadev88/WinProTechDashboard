-- =====================================================
-- V2: Ensure users table exists (matches existing schema)
-- SAFE: Uses CREATE TABLE IF NOT EXISTS
-- The table was already created manually in MySQL Workbench.
-- This migration ensures it exists on fresh environments.
-- =====================================================

CREATE TABLE IF NOT EXISTS users (
    user_id         BIGINT          NOT NULL AUTO_INCREMENT,
    username        VARCHAR(100)    NOT NULL,
    email           VARCHAR(255)    NOT NULL,
    password        VARCHAR(255)    NOT NULL,
    client_name     VARCHAR(255)    NOT NULL DEFAULT '',
    trading_company VARCHAR(255)    NOT NULL DEFAULT '',
    role            VARCHAR(50)     NOT NULL DEFAULT '',
    user_status     VARCHAR(20)     NOT NULL DEFAULT 'Active',
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                             ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT pk_users          PRIMARY KEY (user_id),
    CONSTRAINT uq_users_email    UNIQUE (email),

    INDEX idx_users_status  (user_status),
    INDEX idx_users_username (username)
);
