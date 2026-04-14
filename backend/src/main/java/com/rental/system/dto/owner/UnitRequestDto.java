package com.rental.system.dto.owner;

import com.rental.system.entity.enums.UnitTypeEnum;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class UnitRequestDto {
    @NotNull(message = "Unit type is required")
    private UnitTypeEnum unitType;
    
    @NotBlank(message = "Unit label is required")
    private String unitLabel;
    
    @NotNull(message = "Rent is required")
    @Positive(message = "Rent must be greater than 0")
    private Double rent;

    private Double depositAmount;
    
    // Capacity validated manually via Service
    private Integer capacity;

    private String roomType;
    
    @NotNull(message = "is_active flag is required")
    private Boolean isActive;
}
