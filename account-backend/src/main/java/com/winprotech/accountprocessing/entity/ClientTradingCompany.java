package com.winprotech.accountprocessing.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "client_trading_companies")
public class ClientTradingCompany {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "client_name", insertable = false, updatable = false)
    private String clientName;

    // Actual column in DB is trading_company_name (inspected 2026-10-29)
    @Column(name = "trading_company_name", insertable = false, updatable = false)
    private String tradingCompanyName;

    @Column(name = "is_active", insertable = false, updatable = false)
    private Boolean isActive;

    public ClientTradingCompany() {}

    public Long getId()               { return id; }
    public String getClientName()     { return clientName; }
    public String getTradingCompanyName() { return tradingCompanyName; }
    public Boolean getIsActive()      { return isActive; }
}
