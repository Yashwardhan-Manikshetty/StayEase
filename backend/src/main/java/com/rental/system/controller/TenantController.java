package com.rental.system.controller;

import com.rental.system.dto.ApiResponse;
import com.rental.system.dto.tenant.*;
import com.rental.system.security.UserDetailsImpl;
import com.rental.system.service.TenantService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@CrossOrigin("*")
@RestController
@RequestMapping("/api/tenant")
@PreAuthorize("hasRole('TENANT')")
@RequiredArgsConstructor
@Tag(name = "Tenant Onboarding", description = "Endpoints for Tenant flow post-login")
@SecurityRequirement(name = "bearerAuth")
public class TenantController {

    private final TenantService tenantService;

    @PostMapping("/link-owner")
    @Operation(summary = "Link tenant to an owner via owner code")
    public ResponseEntity<ApiResponse<Void>> linkOwnerCode(@AuthenticationPrincipal UserDetailsImpl userDetails, @Valid @RequestBody OwnerCodeRequestDto request) {
        tenantService.linkOwnerCode(userDetails.getId(), request.getOwnerCode());
        return ResponseEntity.ok(ApiResponse.success("Owner linked successfully", null));
    }

    @GetMapping("/properties")
    @Operation(summary = "View properties associated with linked owner")
    public ResponseEntity<ApiResponse<List<TenantPropertyDto>>> viewProperties(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Success", tenantService.getBoundOwnerProperties(userDetails.getId())));
    }

    @GetMapping("/properties/{propertyId}/units")
    @Operation(summary = "View available units for property")
    public ResponseEntity<ApiResponse<List<TenantUnitDto>>> viewAvailableUnits(@AuthenticationPrincipal UserDetailsImpl userDetails, @PathVariable Long propertyId) {
        return ResponseEntity.ok(ApiResponse.success("Success", tenantService.getAvailableUnits(userDetails.getId(), propertyId)));
    }

    @PostMapping("/profile/complete")
    @Operation(summary = "Complete profile wizard with unit selection")
    public ResponseEntity<ApiResponse<TenantProfileResponseDto>> completeProfile(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestParam("unitId") Long unitId,
            @RequestParam("age") Integer age,
            @RequestParam(value = "gender", required = false) String gender,
            @RequestParam("address") String address,
            @RequestParam(value = "joiningDate", required = false) String joiningDate,
            @RequestParam("photo") MultipartFile photo,
            @RequestParam("aadhar") MultipartFile aadhar,
            @RequestParam(value = "occupation", required = false) String occupation,
            @RequestParam(value = "collegeId", required = false) MultipartFile collegeId,
            @RequestParam(value = "jobId", required = false) MultipartFile jobId,
            @RequestParam(value = "businessName", required = false) String businessName,
            @RequestParam(value = "gstNo", required = false) String gstNo) {
        
        java.time.LocalDate jd = (joiningDate != null) ? java.time.LocalDate.parse(joiningDate) : java.time.LocalDate.now();
        
        TenantProfileResponseDto response = tenantService.completeProfile(
            userDetails.getId(), unitId, age, gender, address, jd, photo, aadhar,
            occupation, collegeId, jobId, businessName, gstNo
        );
        return ResponseEntity.ok(ApiResponse.success("Profile completed successfully", response));
    }

    @GetMapping("/profile")
    @Operation(summary = "Get tenant profile")
    public ResponseEntity<ApiResponse<TenantProfileResponseDto>> getProfile(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Success", tenantService.getProfile(userDetails.getId())));
    }

    @PostMapping("/profile/update")
    @Operation(summary = "Update tenant profile")
    public ResponseEntity<ApiResponse<TenantProfileResponseDto>> updateProfile(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestParam(value = "name", required = false) String name,
            @RequestParam(value = "age", required = false) Integer age,
            @RequestParam(value = "gender", required = false) String gender,
            @RequestParam(value = "address", required = false) String address,
            @RequestParam(value = "joiningDate", required = false) String joiningDate,
            @RequestParam(value = "photo", required = false) MultipartFile photo,
            @RequestParam(value = "aadhar", required = false) MultipartFile aadhar,
            @RequestParam(value = "occupation", required = false) String occupation,
            @RequestParam(value = "collegeId", required = false) MultipartFile collegeId,
            @RequestParam(value = "jobId", required = false) MultipartFile jobId,
            @RequestParam(value = "businessName", required = false) String businessName,
            @RequestParam(value = "gstNo", required = false) String gstNo) {
        
        java.time.LocalDate jd = (joiningDate != null) ? java.time.LocalDate.parse(joiningDate) : null;
        
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", 
            tenantService.updateProfile(userDetails.getId(), name, age, gender, address, jd, photo, aadhar, occupation, collegeId, jobId, businessName, gstNo)));
    }

    @DeleteMapping("/account")
    @Operation(summary = "Soft delete tenant account")
    public ResponseEntity<ApiResponse<Void>> deleteAccount(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        tenantService.softDeleteAccount(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success("Account deactivated successfully", null));
    }

    @PostMapping(value = "/profile/co-occupants", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Add a co-occupant to the tenant's profile")
    public ResponseEntity<ApiResponse<TenantProfileResponseDto>> addCoOccupant(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestParam("name") String name,
            @RequestParam("age") Integer age,
            @RequestParam("gender") String gender,
            @RequestParam("aadhar") MultipartFile aadhar) {
        return ResponseEntity.ok(ApiResponse.success("Co-occupant added successfully", 
            tenantService.addCoOccupant(userDetails.getId(), name, age, gender, aadhar)));
    }

    @DeleteMapping("/profile/co-occupants/{id}")
    @Operation(summary = "Remove a co-occupant")
    public ResponseEntity<ApiResponse<TenantProfileResponseDto>> removeCoOccupant(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable("id") Long id) {
        return ResponseEntity.ok(ApiResponse.success("Co-occupant removed successfully", 
            tenantService.removeCoOccupant(userDetails.getId(), id)));
    }

    @GetMapping("/payment-status")
    @Operation(summary = "Get tenant payment status (Monthly rent activation logic)")
    public ResponseEntity<ApiResponse<PaymentStatusResponseDto>> getPaymentStatus(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Success", tenantService.getPaymentStatus(userDetails.getId())));
    }

    @PostMapping(value = "/rent-agreement", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload rent agreement PDF")
    public ResponseEntity<ApiResponse<TenantProfileResponseDto>> uploadRentAgreement(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestParam("pdf") MultipartFile pdf) {
        return ResponseEntity.ok(ApiResponse.success("Rent agreement uploaded successfully",
                tenantService.uploadRentAgreement(userDetails.getId(), pdf)));
    }

    @GetMapping("/rent-agreement")
    @Operation(summary = "View/Download tenant's own rent agreement PDF")
    public ResponseEntity<byte[]> getRentAgreement(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        byte[] bytes = tenantService.getRentAgreementBytes(userDetails.getId());
        return ResponseEntity.ok()
                .header("Content-Type", "application/pdf")
                .header("Content-Disposition", "inline; filename=\"rent-agreement.pdf\"")
                .body(bytes);
    }
}
