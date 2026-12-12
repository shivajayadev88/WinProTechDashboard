package com.winprotech.accountprocessing.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "user_roles")
public class UserRole {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "roles", nullable = false, unique = true, length = 100)
    private String roles;

    public UserRole() {}
    public UserRole(Long id, String roles) { this.id = id; this.roles = roles; }

    public Long getId()     { return id; }
    public String getRoles(){ return roles; }
    public void setId(Long id)        { this.id = id; }
    public void setRoles(String roles){ this.roles = roles; }
}
