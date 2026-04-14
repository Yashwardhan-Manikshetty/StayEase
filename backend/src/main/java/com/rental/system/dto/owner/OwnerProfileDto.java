package com.rental.system.dto.owner;

import lombok.Data;

@Data
public class OwnerProfileDto {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String ownerCode;
}
