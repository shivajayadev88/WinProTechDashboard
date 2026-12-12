package com.winprotech.accountprocessing.config;

import org.springframework.security.crypto.password.PasswordEncoder;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

/** Writes BCrypt hashes and continues to verify existing plaintext or {noop} rows. */
public class LegacyCompatiblePasswordEncoder implements PasswordEncoder {

    private final PasswordEncoder bcrypt;

    public LegacyCompatiblePasswordEncoder(PasswordEncoder bcrypt) {
        this.bcrypt = bcrypt;
    }

    @Override
    public String encode(CharSequence rawPassword) {
        return bcrypt.encode(rawPassword);
    }

    @Override
    public boolean matches(CharSequence rawPassword, String encodedPassword) {
        if (encodedPassword == null) return false;
        if (encodedPassword.startsWith("$2a$") || encodedPassword.startsWith("$2b$")
                || encodedPassword.startsWith("$2y$")) {
            return bcrypt.matches(rawPassword, encodedPassword);
        }

        String legacyPassword = encodedPassword.startsWith("{noop}")
                ? encodedPassword.substring("{noop}".length()) : encodedPassword;
        return MessageDigest.isEqual(rawPassword.toString().getBytes(StandardCharsets.UTF_8),
                legacyPassword.getBytes(StandardCharsets.UTF_8));
    }

    @Override
    public boolean upgradeEncoding(String encodedPassword) {
        return encodedPassword == null || !(encodedPassword.startsWith("$2a$")
                || encodedPassword.startsWith("$2b$") || encodedPassword.startsWith("$2y$"));
    }
}
