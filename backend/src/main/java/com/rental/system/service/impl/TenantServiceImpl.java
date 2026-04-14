package com.rental.system.service.impl;

import com.rental.system.dto.tenant.*;
import com.rental.system.entity.*;
import com.rental.system.entity.enums.NotificationTypeEnum;
import com.rental.system.entity.enums.RoleEnum;
import com.rental.system.entity.enums.GenderEnum;
import com.rental.system.entity.enums.OccupationEnum;
import com.rental.system.entity.enums.PropertyTypeEnum;
import com.rental.system.exception.BadRequestException;
import com.rental.system.exception.ResourceNotFoundException;
import com.rental.system.repository.*;
import com.rental.system.service.TenantService;
import com.rental.system.service.EmailService;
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
public class TenantServiceImpl implements TenantService {

    private final TenantRepository tenantRepository;
    private final OwnerRepository ownerRepository;
    private final PropertyRepository propertyRepository;
    private final UnitRepository unitRepository;
    private final NotificationRepository notificationRepository;
    private final CoOccupantRepository coOccupantRepository;
    private final EmailService emailService;

    private Tenant getTenant(Long tenantId) {
        return tenantRepository.findById(tenantId).orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));
    }

    @Override
    public void linkOwnerCode(Long tenantId, String ownerCode) {
        Tenant tenant = getTenant(tenantId);

        // Re-activate if previously soft-deleted — allow re-onboarding
        if (!tenant.getIsActive()) {
            tenant.setIsActive(true);
            tenant.setUnit(null);
            tenant.setOwner(null);
            tenant.setJoiningDate(null);
            tenant.setNextDueDate(null);
            tenant.setLastPaidDate(null);
            tenant.setDepositPaid(null);
            tenant.setIsPrimary(false);
        }

        if (tenant.getOwner() != null) {
            if (tenant.getOwner().getOwnerCode().equals(ownerCode)) {
                return; // Idempotent: already linked to the same owner
            }
            throw new BadRequestException("Tenant already linked to a different owner.");
        }

        Owner owner = ownerRepository.findByOwnerCode(ownerCode)
                .orElseThrow(() -> new BadRequestException("Invalid owner code"));

        tenant.setOwner(owner);
        tenantRepository.save(tenant);

        createNotification(RoleEnum.OWNER, owner.getId(), "New Tenant Joined", "Tenant " + tenant.getName() + " has linked to your account.", NotificationTypeEnum.OWNER_CODE_LINKED, tenantId);
    }

    @Override
    public List<TenantPropertyDto> getBoundOwnerProperties(Long tenantId) {
        Tenant tenant = getTenant(tenantId);
        if (tenant.getOwner() == null) throw new BadRequestException("Please link an owner code first");
        
        return propertyRepository.findByOwnerId(tenant.getOwner().getId()).stream()
                .filter(Property::getIsActive)
                .map(this::mapToTenantProperty)
                .collect(Collectors.toList());
    }

    @Override
    public List<TenantUnitDto> getAvailableUnits(Long tenantId, Long propertyId) {
        Tenant tenant = getTenant(tenantId);
        if (tenant.getOwner() == null) throw new BadRequestException("Please link an owner code first");
        
        Property property = propertyRepository.findByIdAndOwnerId(propertyId, tenant.getOwner().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Property not found or access denied"));
                
        return unitRepository.findByPropertyId(property.getId()).stream()
                .filter(Unit::getIsActive)
                .map(u -> this.mapToTenantUnit(u, property.getPropertyType()))
                .filter(TenantUnitDto::getIsAvailable)
                .collect(Collectors.toList());
    }

    @Override
    public TenantProfileResponseDto completeProfile(Long tenantId, Long unitId, Integer age, String gender, String address, 
                                                    java.time.LocalDate joiningDate,
                                                    MultipartFile photo, MultipartFile aadhar, 
                                                    String occupation, MultipartFile collegeId, MultipartFile jobId, 
                                                    String businessName, String gstNo) {
        Tenant tenant = getTenant(tenantId);
        if (tenant.getOwner() == null) throw new BadRequestException("Please link an owner code first");
        if (tenant.getUnit() != null) throw new BadRequestException("Profile forms exist and unit already assigned.");
        if (age == null || age <= 0) throw new BadRequestException("Age must be greater than 0");

        Unit unit = unitRepository.findByIdAndPropertyOwnerId(unitId, tenant.getOwner().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Unit not found"));
                
        if (!unit.getIsActive()) throw new BadRequestException("Unit is not active");

        PropertyTypeEnum pt = unit.getProperty().getPropertyType();

        // Validate capacity/availability
        long activeCount = tenantRepository.countByUnitIdAndIsActiveTrue(unitId);
        long coOccupantCount = coOccupantRepository.countByTenantUnitId(unitId);
        long totalOccupants = activeCount + coOccupantCount;

        if (pt == PropertyTypeEnum.RESIDENTIAL) {
            if (unit.getCapacity() == null || totalOccupants >= unit.getCapacity()) {
                throw new BadRequestException("Room is full. Current occupants count: " + totalOccupants);
            }
        } else {
            if (activeCount > 0) throw new BadRequestException("This unit is already occupied.");
        }

        // Validate Files
        if (photo == null || photo.isEmpty()) throw new BadRequestException("Photo is required");
        if (aadhar == null || aadhar.isEmpty()) throw new BadRequestException("Aadhar is required");
        
        try {
            tenant.setAge(age);
            tenant.setAddress(address);
            if(gender != null) tenant.setGender(GenderEnum.valueOf(gender.toUpperCase()));
            tenant.setPhoto(photo.getBytes());
            tenant.setAadhar(aadhar.getBytes());
            
            if (pt == PropertyTypeEnum.COMMERCIAL) {
                if (businessName == null || businessName.isBlank()) throw new BadRequestException("Business name is required for commercial properties");
                tenant.setBusinessName(businessName);
                if (gstNo == null || !gstNo.matches("^[A-Za-z0-9]{15}$")) {
                    throw new BadRequestException("GST Number must be exactly 15 alphanumeric characters");
                }
                tenant.setGstNo(gstNo);
            } else {
                if (occupation == null || occupation.isBlank()) throw new BadRequestException("Occupation is required");
                OccupationEnum occ = OccupationEnum.valueOf(occupation.toUpperCase());
                tenant.setOccupation(occ);
                
                if (occ == OccupationEnum.STUDENT) {
                    if (collegeId == null || collegeId.isEmpty()) throw new BadRequestException("College ID is required for Students");
                    tenant.setCollegeId(collegeId.getBytes());
                } else if (occ == OccupationEnum.WORKER) {
                    if (jobId == null || jobId.isEmpty()) throw new BadRequestException("Job ID is required for Workers");
                    tenant.setJobId(jobId.getBytes());
                }
            }
            
            tenant.setJoiningDate(joiningDate != null ? joiningDate : java.time.LocalDate.now());
            tenant.setUnit(unit);
            
            // Primary Elect Logic (Only for Residential)
            if (pt == PropertyTypeEnum.RESIDENTIAL) {
                boolean hasPrimary = tenantRepository.existsByUnitIdAndIsPrimaryTrueAndIsActiveTrue(unitId);
                tenant.setIsPrimary(!hasPrimary); // If no primary exists, this guy becomes primary
            } else {
                tenant.setIsPrimary(true); // Commercial and PG are single-tenant, so naturally primary
            }
            
            // Set dates
            tenant.setNextDueDate(tenant.getJoiningDate().plusMonths(1));
            tenant.setLastPaidDate(null);

            // Mark Unit occupied unconditionally if someone moves in (even partially)
            unit.setIsOccupied(true);
            unitRepository.save(unit);
            
            Tenant saved = tenantRepository.save(tenant);

            createNotification(RoleEnum.OWNER, tenant.getOwner().getId(), "Tenant Profile Completed", "Tenant " + saved.getName() + " assigned to unit " + unit.getUnitLabel(), NotificationTypeEnum.PROFILE_COMPLETED, saved.getId());

            // Send Email to Owner
            if (tenant.getOwner().getEmail() != null && !tenant.getOwner().getEmail().isBlank()) {
                emailService.sendTenantOnboardedToOwner(
                        tenant.getOwner().getEmail(),
                        tenant.getOwner().getName(),
                        saved.getName(),
                        unit.getProperty().getPropertyName(),
                        unit.getUnitLabel(),
                        saved.getJoiningDate() != null ? saved.getJoiningDate().toString() : "N/A"
                );
            }

            // Send Welcome Email to Tenant
            if (saved.getEmail() != null && !saved.getEmail().isBlank()) {
                emailService.sendTenantWelcomeToTenant(
                        saved.getEmail(),
                        saved.getName(),
                        unit.getProperty().getPropertyName(),
                        unit.getUnitLabel(),
                        saved.getJoiningDate() != null ? saved.getJoiningDate().toString() : "N/A"
                );
            }

            return mapToProfile(saved);

        } catch (IOException | IllegalArgumentException e) {
            throw new BadRequestException("Exception parsing arguments or mapping files: " + e.getMessage());
        }
    }

    @Override
    public TenantProfileResponseDto getProfile(Long tenantId) {
        return mapToProfile(getTenant(tenantId));
    }

    @Override
    public TenantProfileResponseDto updateProfile(Long tenantId, String name, Integer age, String gender, String address, 
                                                   java.time.LocalDate joiningDate,
                                                   MultipartFile photo, MultipartFile aadhar, 
                                                   String occupation, MultipartFile collegeId, MultipartFile jobId, 
                                                   String businessName, String gstNo) {
        Tenant tenant = getTenant(tenantId);
        
        try {
            if (name != null) tenant.setName(name);
            if (age != null) tenant.setAge(age);
            if (address != null) tenant.setAddress(address);
            if (gender != null) tenant.setGender(GenderEnum.valueOf(gender.toUpperCase()));
            if (joiningDate != null) tenant.setJoiningDate(joiningDate);
            
            if (photo != null && !photo.isEmpty()) tenant.setPhoto(photo.getBytes());
            if (aadhar != null && !aadhar.isEmpty()) tenant.setAadhar(aadhar.getBytes());
            
            if (tenant.getUnit() != null) {
                PropertyTypeEnum pt = tenant.getUnit().getProperty().getPropertyType();
                if (pt == PropertyTypeEnum.COMMERCIAL) {
                    if (businessName != null) tenant.setBusinessName(businessName);
                    if (gstNo != null) {
                        if (!gstNo.matches("^[A-Za-z0-9]{15}$")) throw new BadRequestException("GST Number must be exactly 15 alphanumeric characters");
                        tenant.setGstNo(gstNo);
                    }
                } else {
                    if (occupation != null) {
                        OccupationEnum occ = OccupationEnum.valueOf(occupation.toUpperCase());
                        tenant.setOccupation(occ);
                        
                        if (occ == OccupationEnum.STUDENT && collegeId != null && !collegeId.isEmpty()) {
                            tenant.setCollegeId(collegeId.getBytes());
                        } else if (occ == OccupationEnum.WORKER && jobId != null && !jobId.isEmpty()) {
                            tenant.setJobId(jobId.getBytes());
                        }
                    }
                }
            }
            
            return mapToProfile(tenantRepository.save(tenant));
        } catch (IOException | IllegalArgumentException e) {
            throw new BadRequestException("Failed to update profile: " + e.getMessage());
        }
    }

    @Override
    public void softDeleteAccount(Long tenantId) {
        Tenant tenant = getTenant(tenantId);
        tenant.setIsActive(false);

        // Delete all co-occupants tied to this tenant first
        // (they have a hard FK to tenant and have no independent existence)
        coOccupantRepository.deleteByTenantId(tenantId);

        if (tenant.getUnit() != null) {
            // Un-occupy logic
            Unit unit = tenant.getUnit();
            if (unit.getProperty().getPropertyType() != PropertyTypeEnum.RESIDENTIAL) {
                unit.setIsOccupied(false);
            } else {
                long activeCount = tenantRepository.countByUnitIdAndIsActiveTrue(unit.getId());
                if (activeCount - 1 < unit.getCapacity()) {
                    unit.setIsOccupied(false); // If it goes below capacity, room is explicitly open
                }
            }
            unitRepository.save(unit);
            tenant.setUnit(null);
        }
        tenantRepository.save(tenant);
        createNotification(RoleEnum.TENANT, tenantId, "Account Deleted", "Deactivated", NotificationTypeEnum.ACCOUNT_DELETED, null);
    }

    private TenantPropertyDto mapToTenantProperty(Property p) {
        TenantPropertyDto d = new TenantPropertyDto();
        d.setId(p.getId());
        d.setPropertyName(p.getPropertyName());
        d.setPropertyType(p.getPropertyType());
        d.setAddressLine1(p.getAddressLine1());
        d.setAddressLine2(p.getAddressLine2());
        d.setArea(p.getArea());
        d.setCity(p.getCity());
        d.setState(p.getState());
        d.setPincode(p.getPincode());
        d.setLandmark(p.getLandmark());
        d.setDescription(p.getDescription());
        return d;
    }

    private TenantUnitDto mapToTenantUnit(Unit u, PropertyTypeEnum pt) {
        TenantUnitDto d = new TenantUnitDto();
        d.setId(u.getId());
        d.setUnitType(u.getUnitType());
        d.setUnitLabel(u.getUnitLabel());
        d.setRent(u.getRent());
        d.setDepositAmount(u.getDepositAmount());
        d.setCapacity(u.getCapacity());
        
        long activeCount = tenantRepository.countByUnitIdAndIsActiveTrue(u.getId());
        d.setCurrentActiveTenants(activeCount);
        
        if (pt == PropertyTypeEnum.RESIDENTIAL) {
            d.setIsAvailable(u.getCapacity() != null && activeCount < u.getCapacity() && !u.getIsOccupied());
        } else {
            d.setIsAvailable(activeCount == 0 && !u.getIsOccupied());
        }
        return d;
    }

    private TenantProfileResponseDto mapToProfile(Tenant t) {
        TenantProfileResponseDto d = new TenantProfileResponseDto();
        d.setId(t.getId());
        d.setTenantUniqueId(t.getTenantUniqueId());
        d.setName(t.getName());
        d.setEmail(t.getEmail());
        d.setContactNo(t.getContactNo());
        d.setAge(t.getAge());
        d.setGender(t.getGender());
        d.setOccupation(t.getOccupation());
        d.setAddress(t.getAddress());
        d.setBusinessName(t.getBusinessName());
        d.setGstNo(t.getGstNo());
        d.setIsPrimary(t.getIsPrimary());
        d.setJoiningDate(t.getJoiningDate());
        d.setDepositPaid(t.getDepositPaid());
        
        d.setPhotoBase64(Base64Helper.encode(t.getPhoto()));
        d.setAadharBase64(Base64Helper.encode(t.getAadhar()));
        d.setCollegeIdBase64(Base64Helper.encode(t.getCollegeId()));
        d.setJobIdBase64(Base64Helper.encode(t.getJobId()));
        d.setRentAgreementBase64(Base64Helper.encode(t.getRentAgreement()));

        if (t.getOwner() != null) d.setOwnerName(t.getOwner().getName());

        if (t.getUnit() != null) {
            TenantUnitDto u = new TenantUnitDto();
            u.setId(t.getUnit().getId());
            u.setUnitLabel(t.getUnit().getUnitLabel());
            u.setRent(t.getUnit().getRent());
            u.setDepositAmount(t.getUnit().getDepositAmount());
            u.setCapacity(t.getUnit().getCapacity());
            d.setUnit(u);

            TenantPropertyDto p = new TenantPropertyDto();
            p.setId(t.getUnit().getProperty().getId());
            p.setPropertyName(t.getUnit().getProperty().getPropertyName());
            p.setPropertyType(t.getUnit().getProperty().getPropertyType()); // Added
            p.setCity(t.getUnit().getProperty().getCity());
            p.setAddressLine1(t.getUnit().getProperty().getAddressLine1());
            d.setProperty(p);
        }
        
        List<CoOccupant> coOccupants = coOccupantRepository.findByTenantId(t.getId());
        d.setCoOccupants(coOccupants.stream().map(co -> {
            CoOccupantDto dto = new CoOccupantDto();
            dto.setId(co.getId());
            dto.setName(co.getName());
            dto.setAge(co.getAge());
            dto.setGender(co.getGender());
            dto.setAadharBase64(Base64Helper.encode(co.getAadhar()));
            return dto;
        }).collect(Collectors.toList()));
        
        return d;
    }

    @Override
    public TenantProfileResponseDto addCoOccupant(Long tenantId, String name, Integer age, String gender, MultipartFile aadhar) {
        Tenant tenant = getTenant(tenantId);
        if (tenant.getUnit() == null) throw new BadRequestException("You must be assigned to a unit before adding co-occupants.");
        if (tenant.getUnit().getProperty().getPropertyType() != PropertyTypeEnum.RESIDENTIAL) {
            throw new BadRequestException("Co-occupants can only be added to residential units.");
        }
        if (!Boolean.TRUE.equals(tenant.getIsPrimary())) {
            throw new BadRequestException("Only the primary tenant can add co-occupants.");
        }

        long activeCount = tenantRepository.countByUnitIdAndIsActiveTrue(tenant.getUnit().getId());
        long coOccupantCount = coOccupantRepository.countByTenantUnitId(tenant.getUnit().getId());
        long totalOccupants = activeCount + coOccupantCount;

        if (tenant.getUnit().getCapacity() != null && totalOccupants >= tenant.getUnit().getCapacity()) {
            throw new BadRequestException("Room capacity (" + tenant.getUnit().getCapacity() + ") reached. Cannot add more occupants.");
        }

        if (aadhar == null || aadhar.isEmpty()) throw new BadRequestException("Aadhar image is required.");
        if (name == null || name.isBlank()) throw new BadRequestException("Name is required.");
        if (age == null || age <= 0) throw new BadRequestException("Valid age is required.");

        try {
            CoOccupant co = CoOccupant.builder()
                    .tenant(tenant)
                    .name(name)
                    .age(age)
                    .gender(GenderEnum.valueOf(gender.toUpperCase()))
                    .aadhar(aadhar.getBytes())
                    .build();
            coOccupantRepository.save(co);
            return mapToProfile(tenant);
        } catch (IOException e) {
            throw new RuntimeException("Error processing Aadhar file", e);
        }
    }

    @Override
    public TenantProfileResponseDto removeCoOccupant(Long tenantId, Long coOccupantId) {
        Tenant tenant = getTenant(tenantId);
        CoOccupant co = coOccupantRepository.findById(coOccupantId)
                .orElseThrow(() -> new ResourceNotFoundException("Co-occupant not found."));

        if (!co.getTenant().getId().equals(tenantId)) {
            throw new BadRequestException("You can only remove your own co-occupants.");
        }

        coOccupantRepository.delete(co);
        return mapToProfile(tenant);
    }

    @Override
    public TenantProfileResponseDto uploadRentAgreement(Long tenantId, MultipartFile pdf) {
        if (pdf == null || pdf.isEmpty()) throw new BadRequestException("PDF file is required.");
        String contentType = pdf.getContentType();
        if (contentType == null || !contentType.equalsIgnoreCase("application/pdf")) {
            throw new BadRequestException("Only PDF files are allowed for rent agreements.");
        }
        Tenant tenant = getTenant(tenantId);
        try {
            tenant.setRentAgreement(pdf.getBytes());
            return mapToProfile(tenantRepository.save(tenant));
        } catch (IOException e) {
            throw new BadRequestException("Failed to process PDF file: " + e.getMessage());
        }
    }

    @Override
    public byte[] getRentAgreementBytes(Long tenantId) {
        Tenant tenant = getTenant(tenantId);
        if (tenant.getRentAgreement() == null || tenant.getRentAgreement().length == 0) {
            throw new ResourceNotFoundException("No rent agreement found for this tenant.");
        }
        return tenant.getRentAgreement();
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

    @Override
    public PaymentStatusResponseDto getPaymentStatus(Long tenantId) {
        Tenant tenant = getTenant(tenantId);
        boolean enabled = false;
        
        if (tenant.getLastPaidDate() == null) {
            enabled = true; // First payment allows payment regardless of next due date
        } else if (tenant.getNextDueDate() != null) {
            enabled = !java.time.LocalDate.now().isBefore(tenant.getNextDueDate());
        }
        
        return PaymentStatusResponseDto.builder()
                .paymentEnabled(enabled)
                .nextDueDate(tenant.getNextDueDate())
                .build();
    }
}
