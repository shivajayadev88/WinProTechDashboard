package com.winprotech.accountprocessing.dto;

public class TradingCompanyResponse {
    private String tradingCompany;
    private String clientName;

    public TradingCompanyResponse() {}
    public TradingCompanyResponse(String tradingCompany, String clientName) {
        this.tradingCompany = tradingCompany;
        this.clientName = clientName;
    }

    public String getTradingCompany()       { return tradingCompany; }
    public String getClientName()           { return clientName; }
    public void setTradingCompany(String v) { this.tradingCompany = v; }
    public void setClientName(String v)     { this.clientName = v; }

    public static Builder builder() { return new Builder(); }
    public static class Builder {
        private String tradingCompany, clientName;
        public Builder tradingCompany(String v) { tradingCompany = v; return this; }
        public Builder clientName(String v)     { clientName = v;     return this; }
        public TradingCompanyResponse build() {
            return new TradingCompanyResponse(tradingCompany, clientName);
        }
    }
}
