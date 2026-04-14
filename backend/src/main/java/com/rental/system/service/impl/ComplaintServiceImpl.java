package com.rental.system.service.impl;

import com.rental.system.dto.complaint.ComplaintResponseDto;
import com.rental.system.entity.*;
import com.rental.system.entity.enums.ComplaintStatusEnum;
import com.rental.system.entity.enums.NotificationTypeEnum;
import com.rental.system.entity.enums.RoleEnum;
import com.rental.system.exception.BadRequestException;
import com.rental.system.exception.ResourceNotFoundException;
import com.rental.system.repository.*;
import com.rental.system.service.ComplaintService;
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
public class ComplaintServiceImpl implements ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final TenantRepository tenantRepository;
    private final NotificationRepository notificationRepository;
    private final EmailService emailService;

    @Override
    public ComplaintResponseDto submitComplaint(Long tenantId, String description, MultipartFile image) {
        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

        if (!tenant.getIsActive() || tenant.getUnit() == null) {
            throw new BadRequestException("Must be an active, assigned tenant to file complaints.");
        }

        if (description == null || description.trim().isEmpty()) {
            throw new BadRequestException("Description is required");
        }

        Complaint c = new Complaint();
        c.setTenant(tenant);
        c.setDescription(description);
        c.setStatus(ComplaintStatusEnum.PENDING);

        if (image != null && !image.isEmpty()) {
            try {
                c.setImage(image.getBytes());
            } catch (IOException e) {
                throw new BadRequestException("Could not read image file");
            }
        }

        Complaint saved = complaintRepository.save(c);

        createNotification(RoleEnum.OWNER, tenant.getOwner().getId(), "New Complaint", "A complaint was submitted by " + tenant.getName(), NotificationTypeEnum.COMPLAINT_CREATED, saved.getId());

        // Send Email to Owner
        if (tenant.getOwner().getEmail() != null && !tenant.getOwner().getEmail().isBlank()) {
            emailService.sendComplaintSubmittedToOwner(
                    tenant.getOwner().getEmail(),
                    tenant.getOwner().getName(),
                    tenant.getName(),
                    tenant.getUnit().getProperty().getPropertyName(),
                    tenant.getUnit().getUnitLabel(),
                    description
            );
        }

        return mapToResponse(saved);
    }

    @Override
    public List<ComplaintResponseDto> getTenantComplaints(Long tenantId) {
        return complaintRepository.findByTenantIdOrderByIdDesc(tenantId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ComplaintResponseDto> getOwnerComplaints(Long ownerId) {
        return complaintRepository.findByOwnerId(ownerId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public ComplaintResponseDto updateComplaintStatus(Long ownerId, Long complaintId, String statusStr) {
        Complaint c = complaintRepository.findByIdAndOwnerId(complaintId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found or unauthorized"));

        ComplaintStatusEnum status;
        try {
            status = ComplaintStatusEnum.valueOf(statusStr.toUpperCase());
        } catch(Exception e) {
            throw new BadRequestException("Invalid complaint status");
        }

        c.setStatus(status);
        Complaint saved = complaintRepository.save(c);

        createNotification(RoleEnum.TENANT, c.getTenant().getId(), "Complaint Updated", "Your complaint status is now " + statusStr, NotificationTypeEnum.COMPLAINT_UPDATED, saved.getId());

        // Send Email to Tenant based on new status
        String tenantEmail = c.getTenant().getEmail();
        String tenantName = c.getTenant().getName();
        String propertyName = c.getTenant().getUnit().getProperty().getPropertyName();
        if (tenantEmail != null && !tenantEmail.isBlank()) {
            if (status == ComplaintStatusEnum.IN_PROGRESS) {
                emailService.sendComplaintInProgressToTenant(tenantEmail, tenantName, propertyName);
            } else if (status == ComplaintStatusEnum.RESOLVED) {
                emailService.sendComplaintResolvedToTenant(tenantEmail, tenantName, propertyName);
            }
        }

        return mapToResponse(saved);
    }

    private ComplaintResponseDto mapToResponse(Complaint c) {
        ComplaintResponseDto d = new ComplaintResponseDto();
        d.setId(c.getId());
        d.setDescription(c.getDescription());
        d.setStatus(c.getStatus());
        d.setTenantId(c.getTenant().getId());
        d.setTenantName(c.getTenant().getName());
        d.setPropertyName(c.getTenant().getUnit().getProperty().getPropertyName());
        d.setUnitLabel(c.getTenant().getUnit().getUnitLabel());
        
        if (c.getImage() != null) {
            d.setImageBase64(Base64Helper.encode(c.getImage()));
        }
        
        return d;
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
