package com.winprotech.accountprocessing.controller;

import com.winprotech.accountprocessing.dto.ApiResponse;
import com.winprotech.accountprocessing.dto.RoleResponse;
import com.winprotech.accountprocessing.service.RoleService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/roles")
public class RoleController {

    private final RoleService roleService;

    public RoleController(RoleService roleService) {
        this.roleService = roleService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<RoleResponse>>> getAllRoles() {
        return ResponseEntity.ok(ApiResponse.success("Roles retrieved.", roleService.getAllRoles()));
    }
}
