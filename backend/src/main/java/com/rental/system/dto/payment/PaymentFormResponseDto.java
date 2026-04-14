package com.rental.system.dto.payment;

import java.time.LocalDate;
import lombok.Data;

@Data
public class PaymentFormResponseDto {
    private String propertyName;
    private String unitLabel;
    private LocalDate rentDate;      // Read-only fetched from current cycle
    private Double monthlyRent;      // Read-only
    private Double depositAmount;
    private Double remainingDueAmount;
    private Boolean isSecurityDepositDue;
    private String rentPeriod; // e.g. "Oct 12 - Nov 11"
    private String ownerUpiId;
    private String ownerQrImageBase64;
}
