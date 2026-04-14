package com.rental.system.controller;

import com.rental.system.dto.ApiResponse;
import com.rental.system.dto.owner.*;
import com.rental.system.security.UserDetailsImpl;
import com.rental.system.service.OwnerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@CrossOrigin("*")
@RestController
@RequestMapping("/api/owner")
@PreAuthorize("hasRole('OWNER')")
@RequiredArgsConstructor
@Tag(name = "Owner Dashboard", description = "Endpoints for Owner operations")
@SecurityRequirement(name = "bearerAuth")
public class OwnerController {

    private final OwnerService ownerService;

    @GetMapping("/dashboard")
    @Operation(summary = "Get Dashboard Data")
    public ResponseEntity<ApiResponse<OwnerDashboardDto>> getDashboard(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Dashboard fetched", ownerService.getDashboard(userDetails.getId())));
    }

    @GetMapping("/properties")
    @Operation(summary = "List all properties")
    public ResponseEntity<ApiResponse<List<PropertyResponseDto>>> listProperties(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Success", ownerService.listProperties(userDetails.getId())));
    }

    @PostMapping("/properties")
    @Operation(summary = "Add property")
    public ResponseEntity<ApiResponse<PropertyResponseDto>> addProperty(@AuthenticationPrincipal UserDetailsImpl userDetails, @Valid @RequestBody PropertyRequestDto request) {
        return ResponseEntity.ok(ApiResponse.success("Created successfully", ownerService.addProperty(userDetails.getId(), request)));
    }

    @PutMapping("/properties/{propertyId}")
    @Operation(summary = "Update property")
    public ResponseEntity<ApiResponse<PropertyResponseDto>> updateProperty(@AuthenticationPrincipal UserDetailsImpl userDetails, @PathVariable Long propertyId, @Valid @RequestBody PropertyRequestDto request) {
        return ResponseEntity.ok(ApiResponse.success("Updated successfully", ownerService.updateProperty(userDetails.getId(), propertyId, request)));
    }

    @DeleteMapping("/properties/{propertyId}")
    @Operation(summary = "Delete property")
    public ResponseEntity<ApiResponse<Void>> deleteProperty(@AuthenticationPrincipal UserDetailsImpl userDetails, @PathVariable Long propertyId) {
        ownerService.deleteProperty(userDetails.getId(), propertyId);
        return ResponseEntity.ok(ApiResponse.success("Property deleted successfully", null));
    }

    @GetMapping("/properties/{propertyId}/units")
    @Operation(summary = "List units by property")
    public ResponseEntity<ApiResponse<List<UnitResponseDto>>> listUnits(@AuthenticationPrincipal UserDetailsImpl userDetails, @PathVariable Long propertyId) {
        return ResponseEntity.ok(ApiResponse.success("Success", ownerService.listUnitsByProperty(userDetails.getId(), propertyId)));
    }

    @PostMapping("/properties/{propertyId}/units")
    @Operation(summary = "Add unit to property")
    public ResponseEntity<ApiResponse<UnitResponseDto>> addUnit(@AuthenticationPrincipal UserDetailsImpl userDetails, @PathVariable Long propertyId, @Valid @RequestBody UnitRequestDto request) {
        return ResponseEntity.ok(ApiResponse.success("Created successfully", ownerService.addUnit(userDetails.getId(), propertyId, request)));
    }

    @PutMapping("/units/{unitId}")
    @Operation(summary = "Update unit")
    public ResponseEntity<ApiResponse<UnitResponseDto>> updateUnit(@AuthenticationPrincipal UserDetailsImpl userDetails, @PathVariable Long unitId, @Valid @RequestBody UnitRequestDto request) {
        return ResponseEntity.ok(ApiResponse.success("Updated successfully", ownerService.updateUnit(userDetails.getId(), unitId, request)));
    }

    @DeleteMapping("/units/{unitId}")
    @Operation(summary = "Delete unit")
    public ResponseEntity<ApiResponse<Void>> deleteUnit(@AuthenticationPrincipal UserDetailsImpl userDetails, @PathVariable Long unitId) {
        ownerService.deleteUnit(userDetails.getId(), unitId);
        return ResponseEntity.ok(ApiResponse.success("Unit deleted successfully", null));
    }

    @GetMapping("/tenants")
    @Operation(summary = "View all tenants under owner")
    public ResponseEntity<ApiResponse<List<TenantOwnerViewDto>>> listTenants(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestParam(required = false) Long propertyId,
            @RequestParam(required = false) Long unitId) {
        return ResponseEntity.ok(ApiResponse.success("Success", ownerService.listTenants(userDetails.getId(), propertyId, unitId)));
    }

    @DeleteMapping("/tenants/{tenantId}")
    @Operation(summary = "Remove tenant from property")
    public ResponseEntity<ApiResponse<Void>> removeTenant(@AuthenticationPrincipal UserDetailsImpl userDetails, @PathVariable Long tenantId) {
        ownerService.removeTenant(userDetails.getId(), tenantId);
        return ResponseEntity.ok(ApiResponse.success("Tenant removed successfully", null));
    }

    @GetMapping("/tenants/{tenantId}/rent-agreement")
    @Operation(summary = "View tenant's rent agreement PDF")
    public ResponseEntity<byte[]> getTenantRentAgreement(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long tenantId) {
        byte[] bytes = ownerService.getTenantRentAgreementBytes(userDetails.getId(), tenantId);
        return ResponseEntity.ok()
                .header("Content-Type", "application/pdf")
                .header("Content-Disposition", "inline; filename=\"rent-agreement.pdf\"")
                .body(bytes);
    }

    @GetMapping("/payment-details")
    @Operation(summary = "Get owner payment details (UPI/QR)")
    public ResponseEntity<ApiResponse<OwnerPaymentDetailsDto>> getPaymentDetails(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Success", ownerService.getPaymentDetails(userDetails.getId())));
    }

    @PostMapping("/payment-details")
    @Operation(summary = "Add or update payment details")
    public ResponseEntity<ApiResponse<OwnerPaymentDetailsDto>> savePaymentDetails(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestParam("upiId") String upiId,
            @RequestParam(value = "qrImage", required = false) MultipartFile qrImage) {
        return ResponseEntity.ok(ApiResponse.success("Saved successfully", ownerService.addOrUpdatePaymentDetails(userDetails.getId(), upiId, qrImage)));
    }

    @GetMapping("/profile")
    @Operation(summary = "Get owner profile")
    public ResponseEntity<ApiResponse<OwnerProfileDto>> getProfile(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(ApiResponse.success("Success", ownerService.getProfile(userDetails.getId())));
    }

    @PutMapping("/profile")
    @Operation(summary = "Update owner profile")
    public ResponseEntity<ApiResponse<OwnerProfileDto>> updateProfile(@AuthenticationPrincipal UserDetailsImpl userDetails, @Valid @RequestBody OwnerProfileDto request) {
        return ResponseEntity.ok(ApiResponse.success("Updated successfully", ownerService.updateProfile(userDetails.getId(), request)));
    }

    @DeleteMapping("/account")
    @Operation(summary = "Soft delete owner account")
    public ResponseEntity<ApiResponse<Void>> deleteAccount(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        ownerService.softDeleteAccount(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success("Account deactivated successfully", null));
    }
}
