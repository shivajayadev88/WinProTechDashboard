package com.winprotech.accountprocessing.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "user_trading_companies",
    uniqueConstraints = @UniqueConstraint(
        name = "uq_user_trading",
        columnNames = {"user_id", "trading_company"}
    )
)
public class UserTradingCompany {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "client_name", nullable = false, length = 255)
    private String clientName;

    @Column(name = "trading_company", nullable = false, length = 255)
    private String tradingCompany;

    @Column(name = "created_at", nullable = false, insertable = false, updatable = false)
    private LocalDateTime createdAt;

    public UserTradingCompany() {}

    public UserTradingCompany(Long userId, String clientName, String tradingCompany) {
        this.userId         = userId;
        this.clientName     = clientName;
        this.tradingCompany = tradingCompany;
    }

    /** Backward-compatible constructor for existing single-client service callers. */
    public UserTradingCompany(Long userId, String tradingCompany) {
        this(userId, null, tradingCompany);
    }

    public Long   getId()              { return id; }
    public Long   getUserId()          { return userId; }
    public String getClientName()      { return clientName; }
    public String getTradingCompany()  { return tradingCompany; }
    public LocalDateTime getCreatedAt(){ return createdAt; }

    public void setUserId(Long userId)                  { this.userId = userId; }
    public void setClientName(String clientName)        { this.clientName = clientName; }
    public void setTradingCompany(String tradingCompany){ this.tradingCompany = tradingCompany; }
}
