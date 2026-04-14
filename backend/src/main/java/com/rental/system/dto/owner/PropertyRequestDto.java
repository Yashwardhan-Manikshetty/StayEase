package com.rental.system.dto.owner;

import com.rental.system.entity.enums.PropertyTypeEnum;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PropertyRequestDto {
    @NotBlank(message = "Property name is required")
    private String propertyName;
    
    @NotNull(message = "Property type is required")
    private PropertyTypeEnum propertyType;
    
    @NotBlank(message = "Address Line 1 is required")
    private String addressLine1;
    
    private String addressLine2;
    
    @NotBlank(message = "Area is required")
    private String area;
    
    @NotBlank(message = "City is required")
    private String city;
    
    @NotBlank(message = "State is required")
    private String state;
    
    @NotBlank(message = "Pincode is required")
    private String pincode;
    
    private String landmark;
    
    private String description;
    
    @NotNull(message = "is_active flag is required")
    private Boolean isActive;
}
