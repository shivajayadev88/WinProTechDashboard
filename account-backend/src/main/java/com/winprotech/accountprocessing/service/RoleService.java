package com.winprotech.accountprocessing.service;

import com.winprotech.accountprocessing.dto.RoleResponse;
import com.winprotech.accountprocessing.repository.UserRoleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RoleService {

    private final UserRoleRepository roleRepository;

    public RoleService(UserRoleRepository roleRepository) {
        this.roleRepository = roleRepository;
    }

    @Transactional(readOnly = true)
    public List<RoleResponse> getAllRoles() {
        return roleRepository.findAll().stream()
                .map(r -> new RoleResponse(r.getId(), r.getRoles()))
                .collect(Collectors.toList());
    }
}
