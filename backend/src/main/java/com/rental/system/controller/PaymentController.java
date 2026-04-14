package com.rental.system.controller;

import com.rental.system.dto.ApiResponse;
import com.rental.system.dto.payment.PaymentFormResponseDto;
import com.rental.system.dto.payment.PaymentResponseDto;
import com.rental.system.security.UserDetailsImpl;
import com.rental.system.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@CrossOrigin("*")
@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@Tag(name = "Payment Operations", description = "Endpoints for rent payments (Tenant) and approval (Owner)")
@SecurityRequirement(name = "bearerAuth")
public class PaymentController {

    private final PaymentService paymentService;

    @GetMapping("/form")
    @PreAuthorize("hasRole('TENANT')")
    @Operation(summary = "Get read-only payment form details for Tenant")
    public ResponseEntity<ApiResponse<PaymentFormResponseDto>> getPaymentForm(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Success", paymentService.getPaymentForm(userDetails.getId())));
    }

    @PostMapping("/submit")
    @PreAuthorize("hasRole('TENANT')")
    @Operation(summary = "Submit a rent payment")
    public ResponseEntity<ApiResponse<PaymentResponseDto>> submitPayment(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestParam("paymentType") String paymentType,
            @RequestParam(value = "amount", required = false) Double amount,
            @RequestParam("transactionId") String transactionId,
            @RequestParam(value = "remarks", required = false) String remarks,
            @RequestParam("screenshot") MultipartFile screenshot) {
        PaymentResponseDto response = paymentService.submitPayment(userDetails.getId(), paymentType, amount, transactionId, remarks, screenshot);
        return ResponseEntity.ok(ApiResponse.success("Payment submitted successfully", response));
    }

    @GetMapping("/tenant/history")
    @PreAuthorize("hasRole('TENANT')")
    @Operation(summary = "Get tenant payment history")
    public ResponseEntity<ApiResponse<List<PaymentResponseDto>>> getTenantHistory(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Success", paymentService.getTenantPaymentHistory(userDetails.getId())));
    }

    @GetMapping("/owner/history")
    @PreAuthorize("hasRole('OWNER')")
    @Operation(summary = "Get owner payment history (all tenants)")
    public ResponseEntity<ApiResponse<List<PaymentResponseDto>>> getOwnerHistory(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Success", paymentService.getOwnerPaymentHistory(userDetails.getId())));
    }

    @PutMapping("/owner/{paymentId}/status")
    @PreAuthorize("hasRole('OWNER')")
    @Operation(summary = "Approve or Reject a payment")
    public ResponseEntity<ApiResponse<PaymentResponseDto>> updatePaymentStatus(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long paymentId,
            @RequestParam("status") String status) {
        return ResponseEntity.ok(ApiResponse.success("Status updated", paymentService.updatePaymentStatus(userDetails.getId(), paymentId, status)));
    }
}
