package com.winprotech.accountprocessing.repository;

import com.winprotech.accountprocessing.entity.UserTradingCompany;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Collection;

@Repository
public interface UserTradingCompanyRepository extends JpaRepository<UserTradingCompany, Long> {

    /** All trading companies assigned to a user, ordered alphabetically. */
    List<UserTradingCompany> findByUserIdOrderByClientNameAscTradingCompanyAsc(Long userId);

    /** Compatibility lookup for existing single-client update logic. */
    List<UserTradingCompany> findByUserIdOrderByTradingCompanyAsc(Long userId);

    /** Delete all trading company assignments for a user (used during update). */
    @Modifying
    @Query("DELETE FROM UserTradingCompany utc WHERE utc.userId = :userId")
    void deleteByUserId(Long userId);

    /** Compatibility delete for existing single-client update logic. */
    @Modifying
    @Query("DELETE FROM UserTradingCompany utc WHERE utc.userId = :userId " +
           "AND utc.tradingCompany NOT IN (:tradingCompanies)")
    void deleteUnselectedByUserId(Long userId, Collection<String> tradingCompanies);

    /** Check whether a client/company assignment already exists for a user. */
    boolean existsByUserIdAndClientNameAndTradingCompany(Long userId, String clientName, String tradingCompany);
}
