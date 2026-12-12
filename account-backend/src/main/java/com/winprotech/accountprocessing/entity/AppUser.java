package com.winprotech.accountprocessing.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
public class AppUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Long userId;

    @Column(name = "username", nullable = false, length = 100)
    private String username;

    @Column(name = "email", nullable = false, unique = true, length = 255)
    private String email;

    @Column(name = "password", nullable = false, length = 255)
    private String password;

    @Transient
    private String clientName;

    // trading_company column was dropped from the users table.
    // Trading company data is stored in user_trading_companies table.

    @Column(name = "role", nullable = false, length = 50)
    private String role;

    @Column(name = "user_status", nullable = false, length = 20)
    private String userStatus = "Active";

    @Column(name = "created_at", nullable = false, updatable = false, insertable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false, insertable = false)
    private LocalDateTime updatedAt;

    public AppUser() {}

    // ── Getters ───────────────────────────────────────────────────────────────
    public Long   getUserId()          { return userId; }
    public String getUsername()        { return username; }
    public String getEmail()           { return email; }
    public String getPassword()        { return password; }
    public String getClientName()      { return clientName; }
    public String getRole()            { return role; }
    public String getUserStatus()      { return userStatus; }
    public LocalDateTime getCreatedAt(){ return createdAt; }
    public LocalDateTime getUpdatedAt(){ return updatedAt; }

    // ── Setters ───────────────────────────────────────────────────────────────
    public void setUserId(Long v)       { this.userId     = v; }
    public void setUsername(String v)   { this.username   = v; }
    public void setEmail(String v)      { this.email      = v; }
    public void setPassword(String v)   { this.password   = v; }
    public void setClientName(String v) { this.clientName = v; }
    public void setRole(String v)       { this.role       = v; }
    public void setUserStatus(String v) { this.userStatus = v; }

    // ── Builder ───────────────────────────────────────────────────────────────
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private final AppUser u = new AppUser();
        public Builder username(String v)   { u.username   = v; return this; }
        public Builder email(String v)      { u.email      = v; return this; }
        public Builder password(String v)   { u.password   = v; return this; }
        public Builder clientName(String v) { u.clientName = v; return this; }
        public Builder role(String v)       { u.role       = v; return this; }
        public Builder userStatus(String v) { u.userStatus = v; return this; }
        public AppUser build()              { return u; }
    }
}
