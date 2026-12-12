package com.winprotech.accountprocessing.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ClientTradingCompanySelection {
    @NotBlank(message = "Client name is required.")
    @Size(max = 255)
    private String clientName;

    @NotBlank(message = "Trading company is required.")
    @Size(max = 255)
    private String tradingCompanyName;

    public ClientTradingCompanySelection() {}

    public ClientTradingCompanySelection(String clientName, String tradingCompanyName) {
        this.clientName = clientName;
        this.tradingCompanyName = tradingCompanyName;
    }

    public String getClientName() { return clientName; }
    public String getTradingCompanyName() { return tradingCompanyName; }
    public void setClientName(String value) { this.clientName = value; }
    public void setTradingCompanyName(String value) { this.tradingCompanyName = value; }
}
