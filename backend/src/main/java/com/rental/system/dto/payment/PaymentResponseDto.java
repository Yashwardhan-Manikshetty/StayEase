package com.rental.system.dto.payment;

import com.rental.system.entity.enums.PaymentStatusEnum;
import com.rental.system.entity.enums.PaymentTypeEnum;
import lombok.Data;
import java.time.LocalDate;

@Data
public class PaymentResponseDto {
    private Long id;
    private String tenantUniqueId;
    private String tenantName;
    private String propertyName;
    private String unitLabel;
    private LocalDate rentDate;
    private String rentPeriod; // Added
    private Double amount;
    private PaymentTypeEnum paymentType;
    private String transactionId;
    private String remarks;
    private PaymentStatusEnum status;
    private String screenshotBase64;
}
