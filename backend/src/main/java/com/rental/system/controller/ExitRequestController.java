package com.rental.system.controller;

import com.rental.system.dto.ApiResponse;
import com.rental.system.dto.exit.ExitRequestResponseDto;
import com.rental.system.security.UserDetailsImpl;
import com.rental.system.service.ExitRequestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@CrossOrigin("*")
@RestController
@RequestMapping("/api/exit-requests")
@RequiredArgsConstructor
@Tag(name = "Exit Request Operations")
@SecurityRequirement(name = "bearerAuth")
public class ExitRequestController {

    private final ExitRequestService exitRequestService;

    /**
     * Tenant submits a leave request.
     * Requires: leaveDate (at least 20 days from today), upiId
     */
    @PostMapping("/submit")
    @PreAuthorize("hasRole('TENANT')")
    @Operation(summary = "Submit a leave/exit request (Tenant)")
    public ResponseEntity<ApiResponse<ExitRequestResponseDto>> submitExitRequest(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestParam("leaveDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate leaveDate,
            @RequestParam("upiId") String upiId) {
        return ResponseEntity.ok(ApiResponse.success(
                "Exit request submitted successfully. The owner will review it shortly.",
                exitRequestService.submitExitRequest(userDetails.getId(), leaveDate, upiId)));
    }

    /**
     * Tenant views their own exit request status.
     */
    @GetMapping("/my")
    @PreAuthorize("hasRole('TENANT')")
    @Operation(summary = "Get my exit request status (Tenant)")
    public ResponseEntity<ApiResponse<ExitRequestResponseDto>> getMyExitRequest(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Success",
                exitRequestService.getMyExitRequest(userDetails.getId())));
    }

    /**
     * Owner views all exit requests from their tenants.
     */
    @GetMapping("/owner")
    @PreAuthorize("hasRole('OWNER')")
    @Operation(summary = "Get all exit requests for owner's tenants (Owner)")
    public ResponseEntity<ApiResponse<List<ExitRequestResponseDto>>> getOwnerExitRequests(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Success",
                exitRequestService.getOwnerExitRequests(userDetails.getId())));
    }

    /**
     * Owner approves an exit request.
     */
    @PostMapping("/owner/{requestId}/approve")
    @PreAuthorize("hasRole('OWNER')")
    @Operation(summary = "Approve a tenant exit request (Owner)")
    public ResponseEntity<ApiResponse<ExitRequestResponseDto>> approveExitRequest(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long requestId) {
        return ResponseEntity.ok(ApiResponse.success(
                "Exit request approved. The tenant has been notified.",
                exitRequestService.approveExitRequest(userDetails.getId(), requestId)));
    }
}
