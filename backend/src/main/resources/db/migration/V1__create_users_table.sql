-- ==========================================
-- V1: Create users table
-- WinProTech Automation Dashboard
-- ==========================================

CREATE TABLE IF NOT EXISTS users (
    id          BIGINT          NOT NULL AUTO_INCREMENT,
    full_name   VARCHAR(100)    NOT NULL,
    email       VARCHAR(150)    NOT NULL,
    username    VARCHAR(50)     NOT NULL,
    password    VARCHAR(255)    NOT NULL,
    role        VARCHAR(30)     NOT NULL DEFAULT 'ROLE_USER',
    enabled     BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT pk_users         PRIMARY KEY (id),
    CONSTRAINT uq_users_email   UNIQUE      (email),
    CONSTRAINT uq_users_username UNIQUE     (username)
);

-- Default admin user (password: Admin@1234 BCrypt hashed)
INSERT INTO users (full_name, email, username, password, role, enabled)
VALUES (
    'Nagesh',
    'nagesh@winpro.com',
    'admin',
    '$2a$12$K8Ow4l5Z2HbXkQpVm1rJiORb3nOFQvl5S2VhG8YiXBfN0WJtZB2dS',
    'ROLE_ADMIN',
    TRUE
);
