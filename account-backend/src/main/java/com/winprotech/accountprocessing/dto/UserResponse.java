package com.winprotech.accountprocessing.dto;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class UserResponse {
    private Long          userId;
    private String        username;
    private String        email;
    private String        clientName;
    /** All trading companies assigned to this user. */
    private List<String>  tradingCompanies = new ArrayList<>();
    private List<ClientTradingCompanySelection> clientTradingCompanies = new ArrayList<>();
    private String        role;
    private String        userStatus;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public UserResponse() {}

    public Long          getUserId()            { return userId; }
    public String        getUsername()          { return username; }
    public String        getEmail()             { return email; }
    public String        getClientName()        { return clientName; }
    public List<String>  getTradingCompanies()  { return tradingCompanies; }
    public List<ClientTradingCompanySelection> getClientTradingCompanies() { return clientTradingCompanies; }
    public String        getRole()              { return role; }
    public String        getUserStatus()        { return userStatus; }
    public LocalDateTime getCreatedAt()         { return createdAt; }
    public LocalDateTime getUpdatedAt()         { return updatedAt; }

    public void setUserId(Long v)                    { this.userId = v; }
    public void setUsername(String v)                { this.username = v; }
    public void setEmail(String v)                   { this.email = v; }
    public void setClientName(String v)              { this.clientName = v; }
    public void setTradingCompanies(List<String> v)  { this.tradingCompanies = v; }
    public void setClientTradingCompanies(List<ClientTradingCompanySelection> v) { this.clientTradingCompanies = v; }
    public void setRole(String v)                    { this.role = v; }
    public void setUserStatus(String v)              { this.userStatus = v; }
    public void setCreatedAt(LocalDateTime v)        { this.createdAt = v; }
    public void setUpdatedAt(LocalDateTime v)        { this.updatedAt = v; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private final UserResponse r = new UserResponse();
        public Builder userId(Long v)                   { r.userId = v;           return this; }
        public Builder username(String v)               { r.username = v;         return this; }
        public Builder email(String v)                  { r.email = v;            return this; }
        public Builder clientName(String v)             { r.clientName = v;       return this; }
        public Builder tradingCompanies(List<String> v) { r.tradingCompanies = v; return this; }
        public Builder clientTradingCompanies(List<ClientTradingCompanySelection> v) { r.clientTradingCompanies = v; return this; }
        public Builder role(String v)                   { r.role = v;             return this; }
        public Builder userStatus(String v)             { r.userStatus = v;       return this; }
        public Builder createdAt(LocalDateTime v)       { r.createdAt = v;        return this; }
        public Builder updatedAt(LocalDateTime v)       { r.updatedAt = v;        return this; }
        public UserResponse build()                     { return r; }
    }
}
