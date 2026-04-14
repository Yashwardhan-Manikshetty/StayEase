package com.rental.system.dto.owner;

import com.rental.system.entity.enums.PropertyTypeEnum;
import lombok.Data;

@Data
public class PropertyResponseDto {
    private Long id;
    private String propertyName;
    private PropertyTypeEnum propertyType;
    private String addressLine1;
    private String addressLine2;
    private String area;
    private String city;
    private String state;
    private String pincode;
    private String landmark;
    private String description;
    private Boolean isActive;
}
