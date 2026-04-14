package com.rental.system.dto.exit;

import com.rental.system.entity.enums.ExitRequestStatusEnum;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class ExitRequestResponseDto {
    private Long id;
    private Long tenantId;
    private String tenantName;
    private String tenantEmail;
    private String propertyName;
    private String unitLabel;
    private LocalDate leaveDate;
    private String upiId;
    private ExitRequestStatusEnum status;
    private LocalDateTime createdAt;
    private Double depositPaid; // how much deposit the owner needs to refund
}
