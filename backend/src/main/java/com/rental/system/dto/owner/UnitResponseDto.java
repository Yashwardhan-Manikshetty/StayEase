package com.rental.system.dto.owner;

import com.rental.system.entity.enums.UnitTypeEnum;
import lombok.Data;

@Data
public class UnitResponseDto {
    private Long id;
    private Long propertyId;
    private String propertyName;
    private UnitTypeEnum unitType;
    private String unitLabel;
    private Double rent;
    private Double depositAmount;

    private Integer capacity;
    private String roomType;
    private Boolean isOccupied;
    private Boolean isActive;
}
