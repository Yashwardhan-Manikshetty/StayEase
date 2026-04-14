package com.rental.system.dto.tenant;
import com.rental.system.entity.enums.GenderEnum;
import com.rental.system.entity.enums.OccupationEnum;
import lombok.Data;
import java.util.List;

@Data
public class TenantProfileResponseDto {
    private Long id;
    private String tenantUniqueId;
    private String name;
    private String email;
    private String contactNo;
    private Integer age;
    private GenderEnum gender;
    private OccupationEnum occupation;
    private String address;
    private String photoBase64;
    private String aadharBase64;
    private String collegeIdBase64;
    private String jobIdBase64;
    private String rentAgreementBase64;
    private String businessName;
    private String gstNo;
    private Boolean isPrimary;
    private TenantUnitDto unit;
    private TenantPropertyDto property;
    private String ownerName;
    private java.time.LocalDate joiningDate;
    private Double depositPaid;
    private List<CoOccupantDto> coOccupants;
}
