package com.winprotech.accountprocessing.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class StatusUpdateRequest {

    @NotBlank(message = "User status is required.")
    @Pattern(regexp = "^(Active|Inactive|On-Hold)$",
             message = "Status must be Active, Inactive, or On-Hold.")
    private String userStatus;

    public StatusUpdateRequest() {}

    public String getUserStatus()           { return userStatus; }
    public void setUserStatus(String v)     { this.userStatus = v; }
}
