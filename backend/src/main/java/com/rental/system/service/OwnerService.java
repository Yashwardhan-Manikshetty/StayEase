package com.rental.system.service;

import com.rental.system.dto.owner.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface OwnerService {
    OwnerDashboardDto getDashboard(Long ownerId);
    
    // Property
    PropertyResponseDto addProperty(Long ownerId, PropertyRequestDto request);
    PropertyResponseDto updateProperty(Long ownerId, Long propertyId, PropertyRequestDto request);
    List<PropertyResponseDto> listProperties(Long ownerId);
    void deleteProperty(Long ownerId, Long propertyId);
    
    // Unit
    UnitResponseDto addUnit(Long ownerId, Long propertyId, UnitRequestDto request);
    UnitResponseDto updateUnit(Long ownerId, Long unitId, UnitRequestDto request);
    List<UnitResponseDto> listUnitsByProperty(Long ownerId, Long propertyId);
    void deleteUnit(Long ownerId, Long unitId);
    
    // Tenants
    List<TenantOwnerViewDto> listTenants(Long ownerId, Long propertyId, Long unitId);
    void removeTenant(Long ownerId, Long tenantId);
    byte[] getTenantRentAgreementBytes(Long ownerId, Long tenantId);
    
    // Payment Details
    OwnerPaymentDetailsDto addOrUpdatePaymentDetails(Long ownerId, String upiId, MultipartFile qrImage);
    OwnerPaymentDetailsDto getPaymentDetails(Long ownerId);
    
    // Settings
    OwnerProfileDto getProfile(Long ownerId);
    OwnerProfileDto updateProfile(Long ownerId, OwnerProfileDto request);
    void softDeleteAccount(Long ownerId);
}
