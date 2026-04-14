package com.rental.system.dto.complaint;

import com.rental.system.entity.enums.ComplaintStatusEnum;
import lombok.Data;

@Data
public class ComplaintResponseDto {
    private Long id;
    private String description;
    private String imageBase64;
    private ComplaintStatusEnum status;
    private Long tenantId;
    private String tenantName;
    private String propertyName;
    private String unitLabel;
}
