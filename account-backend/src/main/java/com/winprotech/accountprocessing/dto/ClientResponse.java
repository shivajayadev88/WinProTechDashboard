package com.winprotech.accountprocessing.dto;

public class ClientResponse {
    private String clientName;

    public ClientResponse() {}
    public ClientResponse(String clientName) { this.clientName = clientName; }

    public String getClientName()           { return clientName; }
    public void setClientName(String v)     { this.clientName = v; }

    public static Builder builder() { return new Builder(); }
    public static class Builder {
        private String clientName;
        public Builder clientName(String v) { clientName = v; return this; }
        public ClientResponse build() { return new ClientResponse(clientName); }
    }
}
