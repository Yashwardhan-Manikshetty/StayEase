package com.rental.system.controller;

import com.rental.system.security.UserDetailsImpl;
import com.rental.system.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@CrossOrigin("*")
@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@Tag(name = "Reporting Operations")
@SecurityRequirement(name = "bearerAuth")
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/tenant/{tenantId}/registration.pdf")
    @Operation(summary = "Download Tenant Registration PDF (Tenant/Owner)")
    public ResponseEntity<InputStreamResource> downloadRegistrationPdf(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long tenantId) {
        
        var stream = reportService.generateTenantRegistrationPdf(tenantId, userDetails.getId(), userDetails.getRole().name());
        
        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=tenant_registration_" + tenantId + ".pdf");
        
        return ResponseEntity.ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_PDF)
                .body(new InputStreamResource(stream));
    }

    @GetMapping("/payment/{paymentId}/receipt.pdf")
    @Operation(summary = "Download Payment Receipt PDF (Tenant/Owner)")
    public ResponseEntity<InputStreamResource> downloadReceiptPdf(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long paymentId) {
        
        var stream = reportService.generatePaymentReceiptPdf(paymentId, userDetails.getId(), userDetails.getRole().name());
        
        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=payment_receipt_" + paymentId + ".pdf");
        
        return ResponseEntity.ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_PDF)
                .body(new InputStreamResource(stream));
    }

    @GetMapping("/owner/tenants.pdf")
    @PreAuthorize("hasRole('OWNER')")
    @Operation(summary = "Download Tenant List PDF (Owner)")
    public ResponseEntity<InputStreamResource> downloadTenantListPdf(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        
        var stream = reportService.generateTenantListPdf(userDetails.getId());
        
        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=tenant_list.pdf");
        
        return ResponseEntity.ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_PDF)
                .body(new InputStreamResource(stream));
    }

    @GetMapping("/owner/rent-history.xlsx")
    @PreAuthorize("hasRole('OWNER')")
    @Operation(summary = "Download Rent History Excel (Owner)")
    public ResponseEntity<InputStreamResource> downloadRentHistoryExcel(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        
        var stream = reportService.generateRentHistoryExcel(userDetails.getId());
        
        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=rent_history.xlsx");
        
        return ResponseEntity.ok()
                .headers(headers)
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(new InputStreamResource(stream));
    }

    @GetMapping("/rent-history.pdf")
    @Operation(summary = "Download Rent History PDF (Tenant or Owner)")
    public ResponseEntity<InputStreamResource> downloadRentHistoryPdf(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        
        String role = userDetails.getRole().name();
        var stream = reportService.generateRentHistoryPdf(userDetails.getId(), role);
        
        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=rent_history_" + role.toLowerCase() + ".pdf");
        
        return ResponseEntity.ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_PDF)
                .body(new InputStreamResource(stream));
    }
}
