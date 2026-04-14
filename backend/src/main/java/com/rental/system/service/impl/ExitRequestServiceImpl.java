package com.rental.system.service.impl;

import com.rental.system.dto.exit.ExitRequestResponseDto;
import com.rental.system.entity.ExitRequest;
import com.rental.system.entity.Notification;
import com.rental.system.entity.Tenant;
import com.rental.system.entity.enums.ExitRequestStatusEnum;
import com.rental.system.entity.enums.NotificationTypeEnum;
import com.rental.system.entity.enums.RoleEnum;
import com.rental.system.exception.BadRequestException;
import com.rental.system.exception.ResourceNotFoundException;
import com.rental.system.repository.ExitRequestRepository;
import com.rental.system.repository.NotificationRepository;
import com.rental.system.repository.TenantRepository;
import com.rental.system.service.EmailService;
import com.rental.system.service.ExitRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ExitRequestServiceImpl implements ExitRequestService {

    private final ExitRequestRepository exitRequestRepository;
    private final TenantRepository tenantRepository;
    private final NotificationRepository notificationRepository;
    private final EmailService emailService;

    // ---------------------------------------------------------------
    // Tenant: Submit exit request
    // ---------------------------------------------------------------

    @Override
    public ExitRequestResponseDto submitExitRequest(Long tenantId, LocalDate leaveDate, String upiId) {
        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

        if (!tenant.getIsActive() || tenant.getUnit() == null) {
            throw new BadRequestException("You must be an active, assigned tenant to submit an exit request.");
        }

        // Validate: leave date must be at least 20 days from today
        if (leaveDate == null || leaveDate.isBefore(LocalDate.now().plusDays(20))) {
            throw new BadRequestException("Leave date must be at least 20 days from today (minimum: "
                    + LocalDate.now().plusDays(20) + ").");
        }

        // Validate UPI ID
        if (upiId == null || upiId.trim().isEmpty()) {
            throw new BadRequestException("UPI ID is required for deposit refund.");
        }

        // Prevent duplicate active requests
        boolean alreadyRequested = exitRequestRepository.existsByTenantIdAndStatusIn(
                tenantId, List.of(ExitRequestStatusEnum.PENDING, ExitRequestStatusEnum.APPROVED));
        if (alreadyRequested) {
            throw new BadRequestException("You already have an active exit request. Please wait for the owner to process it.");
        }

        ExitRequest request = new ExitRequest();
        request.setTenant(tenant);
        request.setLeaveDate(leaveDate);
        request.setUpiId(upiId.trim());
        request.setStatus(ExitRequestStatusEnum.PENDING);

        ExitRequest saved = exitRequestRepository.save(request);

        // In-app notification → Owner
        createNotification(
                RoleEnum.OWNER,
                tenant.getOwner().getId(),
                "Exit Request Submitted",
                tenant.getName() + " has requested to leave " +
                        tenant.getUnit().getProperty().getPropertyName() +
                        " (" + tenant.getUnit().getUnitLabel() + ") on " + leaveDate + ".",
                NotificationTypeEnum.EXIT_REQUEST_CREATED,
                saved.getId()
        );

        // Email → Owner
        if (tenant.getOwner().getEmail() != null && !tenant.getOwner().getEmail().isBlank()) {
            emailService.sendExitRequestToOwner(
                    tenant.getOwner().getEmail(),
                    tenant.getOwner().getName(),
                    tenant.getName(),
                    tenant.getUnit().getProperty().getPropertyName(),
                    tenant.getUnit().getUnitLabel(),
                    leaveDate.toString(),
                    upiId.trim(),
                    tenant.getDepositPaid() != null ? tenant.getDepositPaid() : 0.0
            );
        }

        return mapToDto(saved);
    }

    // ---------------------------------------------------------------
    // Tenant: View my request
    // ---------------------------------------------------------------

    @Override
    @Transactional(readOnly = true)
    public ExitRequestResponseDto getMyExitRequest(Long tenantId) {
        ExitRequest request = exitRequestRepository.findByTenantId(tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("No exit request found."));
        return mapToDto(request);
    }

    // ---------------------------------------------------------------
    // Owner: View all exit requests
    // ---------------------------------------------------------------

    @Override
    @Transactional(readOnly = true)
    public List<ExitRequestResponseDto> getOwnerExitRequests(Long ownerId) {
        return exitRequestRepository.findByOwnerId(ownerId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    // ---------------------------------------------------------------
    // Owner: Approve exit request
    // ---------------------------------------------------------------

    @Override
    public ExitRequestResponseDto approveExitRequest(Long ownerId, Long requestId) {
        ExitRequest request = exitRequestRepository.findByIdAndOwnerId(requestId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Exit request not found or access denied."));

        if (request.getStatus() == ExitRequestStatusEnum.APPROVED) {
            throw new BadRequestException("This exit request has already been approved.");
        }

        request.setStatus(ExitRequestStatusEnum.APPROVED);
        ExitRequest saved = exitRequestRepository.save(request);

        Tenant tenant = request.getTenant();

        // In-app notification → Tenant
        createNotification(
                RoleEnum.TENANT,
                tenant.getId(),
                "Exit Request Approved",
                "Your leave request has been approved. Your leave date is confirmed: " + request.getLeaveDate() + ".",
                NotificationTypeEnum.EXIT_REQUEST_APPROVED,
                saved.getId()
        );

        // Email → Tenant
        if (tenant.getEmail() != null && !tenant.getEmail().isBlank()) {
            emailService.sendExitApprovedToTenant(
                    tenant.getEmail(),
                    tenant.getName(),
                    tenant.getUnit().getProperty().getPropertyName(),
                    tenant.getUnit().getUnitLabel(),
                    request.getLeaveDate().toString(),
                    request.getUpiId(),
                    tenant.getDepositPaid() != null ? tenant.getDepositPaid() : 0.0
            );
        }

        return mapToDto(saved);
    }

    // ---------------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------------

    private void createNotification(RoleEnum role, Long userId, String title,
                                     String msg, NotificationTypeEnum type, Long refId) {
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

    private ExitRequestResponseDto mapToDto(ExitRequest e) {
        ExitRequestResponseDto dto = new ExitRequestResponseDto();
        dto.setId(e.getId());
        dto.setTenantId(e.getTenant().getId());
        dto.setTenantName(e.getTenant().getName());
        dto.setTenantEmail(e.getTenant().getEmail());
        dto.setLeaveDate(e.getLeaveDate());
        dto.setUpiId(e.getUpiId());
        dto.setStatus(e.getStatus());
        dto.setCreatedAt(e.getCreatedAt());
        dto.setDepositPaid(e.getTenant().getDepositPaid() != null ? e.getTenant().getDepositPaid() : 0.0);

        if (e.getTenant().getUnit() != null) {
            dto.setPropertyName(e.getTenant().getUnit().getProperty().getPropertyName());
            dto.setUnitLabel(e.getTenant().getUnit().getUnitLabel());
        }

        return dto;
    }
}
