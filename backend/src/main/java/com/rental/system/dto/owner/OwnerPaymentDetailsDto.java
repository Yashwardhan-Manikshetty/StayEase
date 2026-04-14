package com.rental.system.dto.owner;

import lombok.Data;

@Data
public class OwnerPaymentDetailsDto {
    private Long id;
    private String upiId;
    private String qrImageBase64;
}
