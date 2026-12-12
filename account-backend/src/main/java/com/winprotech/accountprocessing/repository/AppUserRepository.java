package com.winprotech.accountprocessing.repository;

import com.winprotech.accountprocessing.entity.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.stereotype.Repository;
import jakarta.persistence.LockModeType;

import java.util.List;
import java.util.Optional;

@Repository
public interface AppUserRepository extends JpaRepository<AppUser, Long> {

    Optional<AppUser> findByUsername(String username);

    Optional<AppUser> findByEmail(String email);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT u FROM AppUser u WHERE u.email = :email")
    Optional<AppUser> findByEmailForUpdate(@Param("email") String email);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("UPDATE AppUser u SET u.password = :password WHERE u.userId = :userId")
    int updatePasswordById(@Param("userId") Long userId, @Param("password") String password);

    boolean existsByUsername(String username);

    boolean existsByEmail(String email);

    List<AppUser> findByUserStatus(String userStatus);

    @Query("SELECT u FROM AppUser u WHERE " +
           "(:status IS NULL OR u.userStatus = :status) AND " +
           "(:client IS NULL OR EXISTS (SELECT utc.id FROM UserTradingCompany utc WHERE utc.userId = u.userId AND utc.clientName = :client)) AND " +
           "(:role   IS NULL OR u.role = :role)")
    List<AppUser> findByFilters(String status, String client, String role);
}
