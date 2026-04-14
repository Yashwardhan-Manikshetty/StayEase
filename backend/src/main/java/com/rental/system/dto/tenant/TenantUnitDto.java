package com.rental.system.dto.tenant;
import com.rental.system.entity.enums.UnitTypeEnum;
import lombok.Data;

@Data
public class TenantUnitDto {
    private Long id;
    private UnitTypeEnum unitType;
    private String unitLabel;
    private Double rent;
    private Double depositAmount;

    private Integer capacity;
    private String roomType;
    private Boolean isAvailable;
    private Long currentActiveTenants; 
}
