package com.rental.system.dto.tenant;
import com.rental.system.entity.enums.PropertyTypeEnum;
import lombok.Data;

@Data
public class TenantPropertyDto {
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
}
