package com.winprotech.accountprocessing.dto;

public class RoleResponse {
    private Long id;
    private String roles;

    public RoleResponse() {}
    public RoleResponse(Long id, String roles) { this.id = id; this.roles = roles; }

    public Long getId()     { return id; }
    public String getRoles(){ return roles; }
    public void setId(Long id)        { this.id = id; }
    public void setRoles(String roles){ this.roles = roles; }

    public static Builder builder() { return new Builder(); }
    public static class Builder {
        private Long id; private String roles;
        public Builder id(Long v)      { id = v;    return this; }
        public Builder roles(String v) { roles = v; return this; }
        public RoleResponse build()    { return new RoleResponse(id, roles); }
    }
}
