package com.winprotech.accountprocessing.repository;

import com.winprotech.accountprocessing.entity.ClientTradingCompany;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClientTradingCompanyRepository extends JpaRepository<ClientTradingCompany, Long> {

    @Query("SELECT DISTINCT c.clientName FROM ClientTradingCompany c WHERE c.clientName IS NOT NULL ORDER BY c.clientName")
    List<String> findDistinctClientNames();

    // Column in DB: trading_company_name → entity field: tradingCompanyName
    @Query("SELECT c.tradingCompanyName FROM ClientTradingCompany c WHERE c.clientName = :clientName AND c.tradingCompanyName IS NOT NULL ORDER BY c.tradingCompanyName")
    List<String> findTradingCompaniesByClientName(String clientName);

    boolean existsByClientNameAndTradingCompanyName(String clientName, String tradingCompanyName);
}
