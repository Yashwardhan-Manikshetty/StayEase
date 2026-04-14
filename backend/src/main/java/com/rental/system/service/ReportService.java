package com.rental.system.service;

import java.io.ByteArrayInputStream;

public interface ReportService {
    ByteArrayInputStream generateTenantRegistrationPdf(Long tenantId, Long userId, String userRole);
    ByteArrayInputStream generatePaymentReceiptPdf(Long paymentId, Long userId, String userRole);
    ByteArrayInputStream generateTenantListPdf(Long ownerId);
    ByteArrayInputStream generateRentHistoryExcel(Long ownerId);
    ByteArrayInputStream generateRentHistoryPdf(Long userId, String role);
}
