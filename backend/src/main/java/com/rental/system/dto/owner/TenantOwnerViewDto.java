package com.rental.system.dto.owner;

import com.rental.system.entity.enums.GenderEnum;
import com.rental.system.entity.enums.OccupationEnum;
import lombok.Data;
import java.util.List;

@Data
public class TenantOwnerViewDto {
    private Long id;
    private String tenantUniqueId;
    private String name;
    private String email;
    private String contactNo;
    private Integer age;
    private GenderEnum gender;
    private OccupationEnum occupation;
    private String photoBase64;
    private Boolean isPrimary;
    private String propertyName;
    private String unitLabel;
    private com.rental.system.entity.enums.PropertyTypeEnum propertyType;
    
    // Additional fields
    private String address;
    private String businessName;
    private String gstNo;
    private Double depositPaid;
    
    // Document Base64 fields
    private String aadharBase64;
    private String collegeIdBase64;
    private String jobIdBase64;
    private String rentAgreementBase64;
    
    // Co-Occupants
    private List<com.rental.system.dto.tenant.CoOccupantDto> coOccupants;
}
