package com.rental.system.service;

import com.rental.system.dto.tenant.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface TenantService {
    void linkOwnerCode(Long tenantId, String ownerCode);
    List<TenantPropertyDto> getBoundOwnerProperties(Long tenantId);
    List<TenantUnitDto> getAvailableUnits(Long tenantId, Long propertyId);
    
    TenantProfileResponseDto completeProfile(
        Long tenantId, Long unitId, Integer age, String gender, String address, 
        java.time.LocalDate joiningDate,
        MultipartFile photo, MultipartFile aadhar, 
        String occupation, MultipartFile collegeId, MultipartFile jobId, 
        String businessName, String gstNo
    );
    
    TenantProfileResponseDto getProfile(Long tenantId);
    
    TenantProfileResponseDto updateProfile(
        Long tenantId, String name, Integer age, String gender, String address, 
        java.time.LocalDate joiningDate,
        MultipartFile photo, MultipartFile aadhar, 
        String occupation, MultipartFile collegeId, MultipartFile jobId, 
        String businessName, String gstNo
    );

    void softDeleteAccount(Long tenantId);
    
    // Co-Occupant Management
    TenantProfileResponseDto addCoOccupant(Long tenantId, String name, Integer age, String gender, MultipartFile aadhar);
    TenantProfileResponseDto removeCoOccupant(Long tenantId, Long coOccupantId);
    
    // Payment Status Logic
    PaymentStatusResponseDto getPaymentStatus(Long tenantId);

    // Rent Agreement
    TenantProfileResponseDto uploadRentAgreement(Long tenantId, org.springframework.web.multipart.MultipartFile pdf);
    byte[] getRentAgreementBytes(Long tenantId);
}
