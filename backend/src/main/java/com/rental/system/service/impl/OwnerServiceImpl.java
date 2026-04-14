package com.rental.system.service.impl;

import com.rental.system.dto.owner.*;
import com.rental.system.entity.*;
import com.rental.system.entity.enums.NotificationTypeEnum;
import com.rental.system.entity.enums.RoleEnum;
import com.rental.system.entity.enums.UnitTypeEnum;
import com.rental.system.exception.BadRequestException;
import com.rental.system.exception.ResourceNotFoundException;
import com.rental.system.repository.*;
import com.rental.system.service.OwnerService;
import com.rental.system.util.Base64Helper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class OwnerServiceImpl implements OwnerService {

    private final OwnerRepository ownerRepository;
    private final PropertyRepository propertyRepository;
    private final UnitRepository unitRepository;
    private final TenantRepository tenantRepository;
    private final OwnerPaymentDetailsRepository paymentDetailsRepository;
    private final NotificationRepository notificationRepository;
    private final com.rental.system.repository.CoOccupantRepository coOccupantRepository;

    private Owner getOwner(Long ownerId) {
        return ownerRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found"));
    }

    @Override
    public OwnerDashboardDto getDashboard(Long ownerId) {
        Owner owner = getOwner(ownerId);
        List<Property> properties = propertyRepository.findByOwnerId(ownerId);
        long totalProperties = properties.size();
        
        long totalUnits = 0;
        long totalOccupied = 0;
        
        for (Property p : properties) {
            List<Unit> units = unitRepository.findByPropertyId(p.getId());
            totalUnits += units.size();
            for (Unit u : units) {
                boolean hasActiveTenants = tenantRepository.countByUnitIdAndIsActiveTrue(u.getId()) > 0;
                if (hasActiveTenants && !u.getIsOccupied()) {
                    u.setIsOccupied(true);
                    unitRepository.save(u);
                } else if (!hasActiveTenants && u.getIsOccupied()) {
                    u.setIsOccupied(false);
                    unitRepository.save(u);
                }
                if (u.getIsOccupied()) {
                    totalOccupied++;
                }
            }
        }
        
        long totalTenants = tenantRepository.findByOwnerId(ownerId).stream()
                            .filter(Tenant::getIsActive).count();

        OwnerDashboardDto dto = new OwnerDashboardDto();
        dto.setOwnerCode(owner.getOwnerCode());
        dto.setName(owner.getName());
        dto.setTotalProperties(totalProperties);
        dto.setTotalUnits(totalUnits);
        dto.setTotalOccupiedUnits(totalOccupied);
        dto.setTotalTenants(totalTenants);
        return dto;
    }

    @Override
    public PropertyResponseDto addProperty(Long ownerId, PropertyRequestDto request) {
        Owner owner = getOwner(ownerId);
        Property property = new Property();
        property.setOwner(owner);
        mapPropertyRequest(request, property);
        
        Property saved = propertyRepository.save(property);
        createNotification(RoleEnum.OWNER, ownerId, "Property Added", "Property " + saved.getPropertyName() + " has been added.", NotificationTypeEnum.PROPERTY_CREATED, saved.getId());
        
        return mapToPropertyResponse(saved);
    }

    @Override
    public PropertyResponseDto updateProperty(Long ownerId, Long propertyId, PropertyRequestDto request) {
        Property property = propertyRepository.findByIdAndOwnerId(propertyId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found or access denied"));
        
        mapPropertyRequest(request, property);
        return mapToPropertyResponse(propertyRepository.save(property));
    }

    @Override
    public List<PropertyResponseDto> listProperties(Long ownerId) {
        return propertyRepository.findByOwnerId(ownerId).stream()
                .filter(p -> !Boolean.FALSE.equals(p.getIsActive()))
                .map(this::mapToPropertyResponse)
                .collect(Collectors.toList());
    }

    @Override
    public void deleteProperty(Long ownerId, Long propertyId) {
        Property property = propertyRepository.findByIdAndOwnerId(propertyId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found or access denied"));
        property.setIsActive(false);
        propertyRepository.save(property);
        
        // Also soft-delete all units under this property
        unitRepository.findByPropertyId(property.getId()).forEach(u -> {
            u.setIsActive(false);
            unitRepository.save(u);
        });

        createNotification(RoleEnum.OWNER, ownerId, "Property Deleted", "Property " + property.getPropertyName() + " has been deleted.", NotificationTypeEnum.PROPERTY_DELETED, propertyId);
    }

    @Override
    public UnitResponseDto addUnit(Long ownerId, Long propertyId, UnitRequestDto request) {
        Property property = propertyRepository.findByIdAndOwnerId(propertyId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found or access denied"));
        
        validateUnitRules(property, request);
        
        Unit unit = new Unit();
        unit.setProperty(property);
        mapUnitRequest(request, unit);
        
        Unit saved = unitRepository.save(unit);
        createNotification(RoleEnum.OWNER, ownerId, "Unit Added", "Unit " + saved.getUnitLabel() + " added to property.", NotificationTypeEnum.UNIT_CREATED, saved.getId());
        
        return mapToUnitResponse(saved);
    }

    @Override
    public UnitResponseDto updateUnit(Long ownerId, Long unitId, UnitRequestDto request) {
        Unit unit = unitRepository.findByIdAndPropertyOwnerId(unitId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Unit not found or access denied"));
        
        validateUnitRules(unit.getProperty(), request);
        mapUnitRequest(request, unit);
        
        return mapToUnitResponse(unitRepository.save(unit));
    }

    @Override
    public List<UnitResponseDto> listUnitsByProperty(Long ownerId, Long propertyId) {
        Property property = propertyRepository.findByIdAndOwnerId(propertyId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found or access denied"));
        return unitRepository.findByPropertyId(property.getId()).stream()
                .filter(u -> !Boolean.FALSE.equals(u.getIsActive()))
                .map(this::mapToUnitResponse)
                .collect(Collectors.toList());
    }

    @Override
    public void deleteUnit(Long ownerId, Long unitId) {
        Unit unit = unitRepository.findByIdAndPropertyOwnerId(unitId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Unit not found or access denied"));
        unit.setIsActive(false);
        unitRepository.save(unit);
        
        createNotification(RoleEnum.OWNER, ownerId, "Unit Deleted", "Unit " + unit.getUnitLabel() + " has been deleted.", NotificationTypeEnum.UNIT_DELETED, unitId);
    }

    @Override
    public List<TenantOwnerViewDto> listTenants(Long ownerId, Long propertyId, Long unitId) {
        return tenantRepository.findByOwnerId(ownerId).stream()
                .filter(Tenant::getIsActive)
                .filter(tenant -> tenant.getUnit() != null) // only fully onboarded tenants
                .filter(tenant -> {
                    if (propertyId != null) {
                        return tenant.getUnit().getProperty().getId().equals(propertyId);
                    }
                    if (unitId != null) {
                        return tenant.getUnit().getId().equals(unitId);
                    }
                    return true;
                })
                .map(this::mapToTenantView)
                .collect(Collectors.toList());
    }

    @Override
    public void removeTenant(Long ownerId, Long tenantId) {
        Tenant tenant = tenantRepository.findByIdAndOwnerId(tenantId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found or access denied"));
        
        // Soft Delete Tenant to preserve payment history
        tenant.setIsActive(false);
        
        if (tenant.getUnit() != null) {
            Unit unit = tenant.getUnit();
            long activeCount = tenantRepository.countByUnitIdAndIsActiveTrue(unit.getId());
            if (activeCount <= 1) { 
                unit.setIsOccupied(false);
                unitRepository.save(unit);
            }
            tenant.setUnit(null);
        }
        
        tenantRepository.save(tenant);
        
        createNotification(RoleEnum.OWNER, ownerId, "Tenant Removed", "Tenant " + tenant.getName() + " has been permanently removed.", NotificationTypeEnum.TENANT_REMOVED, tenantId);
    }

    @Override
    public byte[] getTenantRentAgreementBytes(Long ownerId, Long tenantId) {
        Tenant tenant = tenantRepository.findByIdAndOwnerId(tenantId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found or access denied"));
        if (tenant.getRentAgreement() == null || tenant.getRentAgreement().length == 0) {
            throw new com.rental.system.exception.ResourceNotFoundException("No rent agreement uploaded for this tenant.");
        }
        return tenant.getRentAgreement();
    }

    @Override
    public OwnerPaymentDetailsDto addOrUpdatePaymentDetails(Long ownerId, String upiId, MultipartFile qrImage) {
        Owner owner = getOwner(ownerId);
        OwnerPaymentDetails details = paymentDetailsRepository.findByOwnerId(ownerId)
                .orElse(new OwnerPaymentDetails());
        
        details.setOwner(owner);
        details.setUpiId(upiId);
        
        if (qrImage != null && !qrImage.isEmpty()) {
            try {
                details.setQrImage(qrImage.getBytes());
            } catch (IOException e) {
                throw new BadRequestException("Failed to process QR image");
            }
        }
        
        OwnerPaymentDetails saved = paymentDetailsRepository.save(details);
        return mapToPaymentDetailsResponse(saved);
    }

    @Override
    public OwnerPaymentDetailsDto getPaymentDetails(Long ownerId) {
        OwnerPaymentDetails details = paymentDetailsRepository.findByOwnerId(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment details not configured"));
        return mapToPaymentDetailsResponse(details);
    }

    @Override
    public OwnerProfileDto getProfile(Long ownerId) {
        Owner owner = getOwner(ownerId);
        return mapToOwnerProfile(owner);
    }

    @Override
    public OwnerProfileDto updateProfile(Long ownerId, OwnerProfileDto request) {
        Owner owner = getOwner(ownerId);
        owner.setName(request.getName());
        owner.setPhone(request.getPhone());
        
        // Only update email if it changed and is not taken
        if (!owner.getEmail().equalsIgnoreCase(request.getEmail())) {
            if (ownerRepository.existsByEmail(request.getEmail())) {
                throw new BadRequestException("Email already taken");
            }
            owner.setEmail(request.getEmail());
        }
        
        return mapToOwnerProfile(ownerRepository.save(owner));
    }

    @Override
    public void softDeleteAccount(Long ownerId) {
        Owner owner = getOwner(ownerId);
        owner.setIsActive(false);
        ownerRepository.save(owner);
        createNotification(RoleEnum.OWNER, ownerId, "Account Deleted", "Your account has been deactivated.", NotificationTypeEnum.ACCOUNT_DELETED, null);
    }

    // --- Helpers ---
    private OwnerProfileDto mapToOwnerProfile(Owner o) {
        OwnerProfileDto dto = new OwnerProfileDto();
        dto.setId(o.getId());
        dto.setName(o.getName());
        dto.setEmail(o.getEmail());
        dto.setPhone(o.getPhone());
        dto.setOwnerCode(o.getOwnerCode());
        return dto;
    }
    private void validateUnitRules(Property property, UnitRequestDto request) {
        switch (property.getPropertyType()) {
            case RESIDENTIAL:
                if (request.getUnitType() != UnitTypeEnum.ROOM) throw new BadRequestException("Residential property can only have ROOM units");
                if (request.getCapacity() == null || request.getCapacity() <= 0) throw new BadRequestException("Residential room must have capacity > 0");
                break;
            case PG:
                if (request.getUnitType() != UnitTypeEnum.BED) throw new BadRequestException("PG property can only have BED units");
                break;
            case COMMERCIAL:
                if (request.getUnitType() != UnitTypeEnum.SHOP) throw new BadRequestException("Commercial property can only have SHOP units");
                break;
        }
    }

    private void mapPropertyRequest(PropertyRequestDto req, Property p) {
        p.setPropertyName(req.getPropertyName());
        p.setPropertyType(req.getPropertyType());
        p.setAddressLine1(req.getAddressLine1());
        p.setAddressLine2(req.getAddressLine2());
        p.setArea(req.getArea());
        p.setCity(req.getCity());
        p.setState(req.getState());
        p.setPincode(req.getPincode());
        p.setLandmark(req.getLandmark());
        p.setDescription(req.getDescription());
        p.setIsActive(req.getIsActive());
    }

    private PropertyResponseDto mapToPropertyResponse(Property p) {
        PropertyResponseDto dto = new PropertyResponseDto();
        dto.setId(p.getId());
        dto.setPropertyName(p.getPropertyName());
        dto.setPropertyType(p.getPropertyType());
        dto.setAddressLine1(p.getAddressLine1());
        dto.setAddressLine2(p.getAddressLine2());
        dto.setArea(p.getArea());
        dto.setCity(p.getCity());
        dto.setState(p.getState());
        dto.setPincode(p.getPincode());
        dto.setLandmark(p.getLandmark());
        dto.setDescription(p.getDescription());
        dto.setIsActive(p.getIsActive());
        return dto;
    }

    private void mapUnitRequest(UnitRequestDto req, Unit u) {
        u.setUnitType(req.getUnitType());
        u.setUnitLabel(req.getUnitLabel());
        u.setRent(req.getRent());
        u.setDepositAmount(req.getDepositAmount());
        u.setCapacity(req.getCapacity());
        u.setIsActive(req.getIsActive());
        u.setRoomType(req.getRoomType());
    }

    private UnitResponseDto mapToUnitResponse(Unit u) {
        UnitResponseDto dto = new UnitResponseDto();
        dto.setId(u.getId());
        dto.setPropertyId(u.getProperty().getId());
        dto.setPropertyName(u.getProperty().getPropertyName());
        dto.setUnitType(u.getUnitType());
        dto.setUnitLabel(u.getUnitLabel());
        dto.setRent(u.getRent());
        dto.setDepositAmount(u.getDepositAmount());
        dto.setCapacity(u.getCapacity());
        dto.setRoomType(u.getRoomType());
        dto.setIsOccupied(u.getIsOccupied());
        dto.setIsActive(u.getIsActive());
        return dto;
    }

    private TenantOwnerViewDto mapToTenantView(Tenant t) {
        TenantOwnerViewDto dto = new TenantOwnerViewDto();
        dto.setId(t.getId());
        dto.setTenantUniqueId(t.getTenantUniqueId());
        dto.setName(t.getName());
        dto.setEmail(t.getEmail());
        dto.setContactNo(t.getContactNo());
        dto.setAge(t.getAge());
        dto.setGender(t.getGender());
        dto.setOccupation(t.getOccupation());
        dto.setIsPrimary(t.getIsPrimary());
        dto.setPhotoBase64(Base64Helper.encode(t.getPhoto()));
        dto.setAadharBase64(Base64Helper.encode(t.getAadhar()));
        dto.setCollegeIdBase64(Base64Helper.encode(t.getCollegeId()));
        dto.setJobIdBase64(Base64Helper.encode(t.getJobId()));
        dto.setRentAgreementBase64(Base64Helper.encode(t.getRentAgreement()));
        
        dto.setAddress(t.getAddress());
        dto.setBusinessName(t.getBusinessName());
        dto.setGstNo(t.getGstNo());
        dto.setDepositPaid(t.getDepositPaid());
        if (t.getUnit() != null) {
            dto.setUnitLabel(t.getUnit().getUnitLabel());
            dto.setPropertyName(t.getUnit().getProperty().getPropertyName());
            dto.setPropertyType(t.getUnit().getProperty().getPropertyType());
        }
        
        java.util.List<com.rental.system.entity.CoOccupant> coOccupants = coOccupantRepository.findByTenantId(t.getId());
        dto.setCoOccupants(coOccupants.stream().map(co -> {
            com.rental.system.dto.tenant.CoOccupantDto cDto = new com.rental.system.dto.tenant.CoOccupantDto();
            cDto.setId(co.getId());
            cDto.setName(co.getName());
            cDto.setAge(co.getAge());
            cDto.setGender(co.getGender());
            cDto.setAadharBase64(Base64Helper.encode(co.getAadhar()));
            return cDto;
        }).collect(Collectors.toList()));
        
        return dto;
    }

    private OwnerPaymentDetailsDto mapToPaymentDetailsResponse(OwnerPaymentDetails d) {
        OwnerPaymentDetailsDto dto = new OwnerPaymentDetailsDto();
        dto.setId(d.getId());
        dto.setUpiId(d.getUpiId());
        dto.setQrImageBase64(Base64Helper.encode(d.getQrImage()));
        return dto;
    }

    private void createNotification(RoleEnum role, Long userId, String title, String msg, NotificationTypeEnum type, Long refId) {
        Notification n = new Notification();
        n.setRecipientRole(role);
        n.setRecipientUserId(userId);
        n.setTitle(title);
        n.setMessage(msg);
        n.setNotificationType(type);
        n.setReferenceId(refId);
        n.setIsRead(false);
        notificationRepository.save(n);
    }
}
