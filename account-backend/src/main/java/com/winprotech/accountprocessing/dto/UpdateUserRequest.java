package com.winprotech.accountprocessing.dto;

import jakarta.validation.constraints.*;
import jakarta.validation.Valid;
import java.util.List;

public class UpdateUserRequest {

    @Size(min = 3, max = 100)
    private String username;

    @Email(message = "Please provide a valid email address.")
    @Size(max = 255)
    private String email;

    @Size(min = 4, max = 128)
    private String password;

    @Size(max = 255)
    private String clientName;

    /** New set of trading companies for this user (null = no change). */
    private List<String> tradingCompanies;

    @Size(min = 1, message = "At least one Client and Trading Company combination is required.")
    private List<@NotNull @Valid ClientTradingCompanySelection> clientTradingCompanies;

    @Size(max = 100)
    private String role;

    @Pattern(regexp = "^(Active|Inactive|On-Hold)$",
             message = "User status must be Active, Inactive, or On-Hold.")
    private String userStatus;

    public UpdateUserRequest() {}

    public String       getUsername()           { return username; }
    public String       getEmail()              { return email; }
    public String       getPassword()           { return password; }
    public String       getClientName()         { return clientName; }
    public List<String> getTradingCompanies()   { return tradingCompanies; }
    public List<ClientTradingCompanySelection> getClientTradingCompanies() { return clientTradingCompanies; }
    public String       getRole()               { return role; }
    public String       getUserStatus()         { return userStatus; }

    public void setUsername(String v)               { this.username = v; }
    public void setEmail(String v)                  { this.email = v; }
    public void setPassword(String v)               { this.password = v; }
    public void setClientName(String v)             { this.clientName = v; }
    public void setTradingCompanies(List<String> v) { this.tradingCompanies = v; }
    public void setClientTradingCompanies(List<ClientTradingCompanySelection> v) { this.clientTradingCompanies = v; }
    public void setRole(String v)                   { this.role = v; }
    public void setUserStatus(String v)             { this.userStatus = v; }
}
