package com.winprotech.accountprocessing.dto;

import jakarta.validation.constraints.*;
import jakarta.validation.Valid;
import java.util.ArrayList;
import java.util.List;

public class CreateUserRequest {

    @NotBlank(message = "Username is required.")
    @Size(min = 3, max = 100)
    private String username;

    @NotBlank(message = "Email is required.")
    @Email(message = "Please provide a valid email address.")
    @Size(max = 255)
    private String email;

    @NotBlank(message = "Password is required.")
    @Size(min = 4, max = 128)
    private String password;

    @NotNull(message = "At least one Client and Trading Company combination is required.")
    @Size(min = 1, message = "At least one Client and Trading Company combination is required.")
    private List<@NotNull @Valid ClientTradingCompanySelection> clientTradingCompanies = new ArrayList<>();

    @NotBlank(message = "Role is required.")
    @Size(max = 100)
    private String role;

    @Pattern(regexp = "^(Active|Inactive|On-Hold)$",
             message = "User status must be Active, Inactive, or On-Hold.")
    private String userStatus = "Active";

    public CreateUserRequest() {}

    public String         getUsername()          { return username; }
    public String         getEmail()             { return email; }
    public String         getPassword()          { return password; }
    public List<ClientTradingCompanySelection> getClientTradingCompanies() { return clientTradingCompanies; }
    public String         getRole()              { return role; }
    public String         getUserStatus()        { return userStatus; }

    public void setUsername(String v)                 { this.username = v; }
    public void setEmail(String v)                    { this.email = v; }
    public void setPassword(String v)                 { this.password = v; }
    public void setClientTradingCompanies(List<ClientTradingCompanySelection> v) { this.clientTradingCompanies = v; }
    public void setRole(String v)                     { this.role = v; }
    public void setUserStatus(String v)               { this.userStatus = v; }
}
