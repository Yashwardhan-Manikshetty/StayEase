package com.rental.system.controller;

import com.rental.system.dto.ApiResponse;
import com.rental.system.dto.complaint.ComplaintResponseDto;
import com.rental.system.security.UserDetailsImpl;
import com.rental.system.service.ComplaintService;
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
@RequestMapping("/api/complaints")
@RequiredArgsConstructor
@Tag(name = "Complaint Operations")
@SecurityRequirement(name = "bearerAuth")
public class ComplaintController {

    private final ComplaintService complaintService;

    @PostMapping("/submit")
    @PreAuthorize("hasRole('TENANT')")
    @Operation(summary = "Submit a complaint (Tenant)")
    public ResponseEntity<ApiResponse<ComplaintResponseDto>> submitComplaint(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestParam("description") String description,
            @RequestParam(value = "image", required = false) MultipartFile image) {
        return ResponseEntity.ok(ApiResponse.success("Success", complaintService.submitComplaint(userDetails.getId(), description, image)));
    }

    @GetMapping("/tenant")
    @PreAuthorize("hasRole('TENANT')")
    @Operation(summary = "Get tenant complaint history")
    public ResponseEntity<ApiResponse<List<ComplaintResponseDto>>> getTenantComplaints(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Success", complaintService.getTenantComplaints(userDetails.getId())));
    }

    @GetMapping("/owner")
    @PreAuthorize("hasRole('OWNER')")
    @Operation(summary = "Get owner properties complaints")
    public ResponseEntity<ApiResponse<List<ComplaintResponseDto>>> getOwnerComplaints(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Success", complaintService.getOwnerComplaints(userDetails.getId())));
    }

    @PutMapping("/owner/{complaintId}/status")
    @PreAuthorize("hasRole('OWNER')")
    @Operation(summary = "Update complaint status (Owner)")
    public ResponseEntity<ApiResponse<ComplaintResponseDto>> updateComplaintStatus(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long complaintId,
            @RequestParam("status") String status) {
        return ResponseEntity.ok(ApiResponse.success("Status updated", complaintService.updateComplaintStatus(userDetails.getId(), complaintId, status)));
    }
}
