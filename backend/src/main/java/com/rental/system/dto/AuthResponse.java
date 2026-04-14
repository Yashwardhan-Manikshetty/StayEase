package com.rental.system.dto;

import com.rental.system.entity.enums.RoleEnum;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private Long id;
    private String name;
    private String email;
    private RoleEnum role;
    private String ownerCode;
}
