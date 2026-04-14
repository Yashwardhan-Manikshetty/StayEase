package com.rental.system.service;

import com.rental.system.dto.payment.PaymentFormResponseDto;
import com.rental.system.dto.payment.PaymentResponseDto;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface PaymentService {
    PaymentFormResponseDto getPaymentForm(Long tenantId);
    
    PaymentResponseDto submitPayment(
        Long tenantId, 
        String paymentType, 
        Double amount, 
        String transactionId, 
        String remarks, 
        MultipartFile screenshot
    );

    List<PaymentResponseDto> getTenantPaymentHistory(Long tenantId);
    List<PaymentResponseDto> getOwnerPaymentHistory(Long ownerId);

    PaymentResponseDto updatePaymentStatus(Long ownerId, Long paymentId, String status);
}
