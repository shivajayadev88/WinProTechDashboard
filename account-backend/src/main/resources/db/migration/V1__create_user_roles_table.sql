-- =====================================================
-- V1: Create user_roles lookup table
-- SAFE: Does not touch client_trading_companies
-- =====================================================

CREATE TABLE IF NOT EXISTS user_roles (
    id    BIGINT       NOT NULL AUTO_INCREMENT,
    roles VARCHAR(100) NOT NULL,

    CONSTRAINT pk_user_roles    PRIMARY KEY (id),
    CONSTRAINT uq_user_roles    UNIQUE (roles)
);

-- Insert predefined roles — idempotent (INSERT IGNORE)
INSERT IGNORE INTO user_roles (roles) VALUES
    ('Junior Accountant'),
    ('Accountant'),
    ('Senior Accountant'),
    ('Assistant Management Accountant'),
    ('Management Accountant'),
    ('Team Lead / SME'),
    ('Assistant AP Manager'),
    ('AP Manager'),
    ('Assistant Project Lead'),
    ('Project Lead'),
    ('Admin');
