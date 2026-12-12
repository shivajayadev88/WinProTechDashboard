package com.winprotech.accountprocessing.repository;

import com.winprotech.accountprocessing.entity.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRoleRepository extends JpaRepository<UserRole, Long> {
    Optional<UserRole> findByRoles(String roles);
    boolean existsByRoles(String roles);
}
