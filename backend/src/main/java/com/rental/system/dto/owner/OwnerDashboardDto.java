package com.rental.system.dto.owner;

import lombok.Data;

@Data
public class OwnerDashboardDto {
    private String ownerCode;
    private String name;
    private Long totalProperties;
    private Long totalUnits;
    private Long totalOccupiedUnits;
    private Long totalTenants;
}
