package com.rental.system.service.impl;

import com.rental.system.dto.payment.PaymentFormResponseDto;
import com.rental.system.dto.payment.PaymentResponseDto;
import com.rental.system.entity.*;
import com.rental.system.entity.enums.*;
import com.rental.system.exception.BadRequestException;
import com.rental.system.exception.ResourceNotFoundException;
import com.rental.system.repository.*;
import com.rental.system.service.PaymentService;
import com.rental.system.service.EmailService;
import com.rental.system.service.ReportService;
import com.rental.system.util.Base64Helper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final TenantRepository tenantRepository;
    private final OwnerPaymentDetailsRepository ownerPaymentDetailsRepository;
    private final NotificationRepository notificationRepository;
    private final EmailService emailService;
    private final ReportService reportService;

    private Tenant getActiveTenantWithUnit(Long tenantId) {
        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));
        if (!tenant.getIsActive() || tenant.getUnit() == null) {
            throw new BadRequestException("Tenant is not active or not assigned to any unit.");
        }
        return tenant;
    }

    private Double getRemainingDueAmount(Tenant tenant, LocalDate cycleStart, LocalDate cycleEnd) {
        Double monthlyRent = tenant.getUnit().getRent();
        Double approvedSum = paymentRepository.sumApprovedRentForMonth(tenant.getId(), cycleStart, cycleEnd);
        return Math.max(0.0, monthlyRent - approvedSum);
    }

    private String getRentPeriodString(LocalDate start, LocalDate end) {
        java.time.format.DateTimeFormatter formatter = java.time.format.DateTimeFormatter.ofPattern("MMM dd");
        return start.format(formatter) + " - " + end.format(formatter);
    }

    private boolean isSecurityDepositPaid(Long tenantId) {
        return paymentRepository.existsByTenantIdAndPaymentTypeAndStatus(tenantId, PaymentTypeEnum.SECURITY_DEPOSIT, PaymentStatusEnum.APPROVED);
    }

    private LocalDate[] calculateCurrentCycle(LocalDate joiningDate) {
        LocalDate today = LocalDate.now();
        if (joiningDate == null) joiningDate = today;
        
        long daysSinceJoining = java.time.temporal.ChronoUnit.DAYS.between(joiningDate, today);
        long cyclesCompleted = daysSinceJoining / 30;
        
        LocalDate start = joiningDate.plusDays(cyclesCompleted * 30);
        LocalDate end = start.plusDays(29);
        return new LocalDate[]{start, end};
    }

    @Override
    public PaymentFormResponseDto getPaymentForm(Long tenantId) {
        Tenant tenant = getActiveTenantWithUnit(tenantId);
        
        if (tenant.getUnit().getProperty().getPropertyType() == PropertyTypeEnum.RESIDENTIAL) {
            if (!Boolean.TRUE.equals(tenant.getIsPrimary())) {
                throw new BadRequestException("Only the primary tenant can view and submit rent payments for residential rooms.");
            }
        }
        
        LocalDate[] cycle = calculateCurrentCycle(tenant.getJoiningDate());
        LocalDate cycleStart = cycle[0];
        LocalDate cycleEnd = cycle[1];
        
        Double remainingDue = getRemainingDueAmount(tenant, cycleStart, cycleEnd);
        boolean securityDepositDue = !isSecurityDepositPaid(tenantId);

        OwnerPaymentDetails paymentDetails = ownerPaymentDetailsRepository.findByOwnerId(tenant.getOwner().getId()).orElse(null);

        PaymentFormResponseDto dto = new PaymentFormResponseDto();
        dto.setPropertyName(tenant.getUnit().getProperty().getPropertyName());
        dto.setUnitLabel(tenant.getUnit().getUnitLabel());
        dto.setRentDate(cycleStart); 
        dto.setRentPeriod(getRentPeriodString(cycleStart, cycleEnd));
        dto.setMonthlyRent(tenant.getUnit().getRent());
        dto.setDepositAmount(tenant.getUnit().getDepositAmount() != null ? tenant.getUnit().getDepositAmount() : tenant.getUnit().getRent() * 2); 
        dto.setRemainingDueAmount(remainingDue);
        dto.setIsSecurityDepositDue(securityDepositDue);

        if (paymentDetails != null) {
            dto.setOwnerUpiId(paymentDetails.getUpiId());
            if(paymentDetails.getQrImage() != null) {
                dto.setOwnerQrImageBase64(Base64Helper.encode(paymentDetails.getQrImage()));
            }
        }

        return dto;
    }

    @Override
    public PaymentResponseDto submitPayment(Long tenantId, String paymentTypeStr, Double amount, String transactionId, String remarks, MultipartFile screenshot) {
        Tenant tenant = getActiveTenantWithUnit(tenantId);
        
        if (tenant.getUnit().getProperty().getPropertyType() == PropertyTypeEnum.RESIDENTIAL) {
            if (!Boolean.TRUE.equals(tenant.getIsPrimary())) {
                throw new BadRequestException("Only the primary tenant can submit rent payments for residential rooms.");
            }
        }

        if (screenshot == null || screenshot.isEmpty()) {
            throw new BadRequestException("Screenshot is required for payment proof.");
        }
        if (transactionId == null || !transactionId.trim().matches("^\\d{12}$")) {
            throw new BadRequestException("UPI Transaction ID/UTR Number must be exactly 12 digits.");
        }
        if (paymentRepository.existsByTransactionId(transactionId)) {
            throw new BadRequestException("Transaction ID already exists. Please provide a unique reference.");
        }

        LocalDate[] cycle = calculateCurrentCycle(tenant.getJoiningDate());
        LocalDate cycleStart = cycle[0];
        LocalDate cycleEnd = cycle[1];
        
        Double remainingDue = getRemainingDueAmount(tenant, cycleStart, cycleEnd);
        
        PaymentTypeEnum paymentType;
        try {
            paymentType = PaymentTypeEnum.valueOf(paymentTypeStr.toUpperCase());
        } catch (IllegalArgumentException e) {
             throw new BadRequestException("Invalid payment type.");
        }

        if (paymentType == PaymentTypeEnum.SECURITY_DEPOSIT) {
            if (isSecurityDepositPaid(tenantId)) {
                throw new BadRequestException("Security deposit has already been paid and approved.");
            }
            Double depositRequired = tenant.getUnit().getRent() * 2;
            if (amount < depositRequired) {
                throw new BadRequestException("Security deposit must be at least " + depositRequired);
            }
        } else {
            if (remainingDue <= 0) {
                throw new BadRequestException("No remaining rent due for the current period (" + getRentPeriodString(cycleStart, cycleEnd) + ")");
            }
        }
        
        Double finalAmount = amount;

        if (paymentType == PaymentTypeEnum.FULL_RENT) {
            finalAmount = remainingDue; 
        } else if (paymentType == PaymentTypeEnum.PARTIAL_RENT) {
            if (finalAmount == null || finalAmount <= 0) {
                throw new BadRequestException("Amount must be greater than 0 for partial payments.");
            }
            if (finalAmount > remainingDue) {
                throw new BadRequestException("Amount cannot exceed the remaining due amount of " + remainingDue);
            }
        }

        Payment payment = new Payment();
        payment.setTenant(tenant);
        payment.setUnit(tenant.getUnit());
        payment.setAmount(finalAmount);
        payment.setPaymentType(paymentType);
        payment.setRentDate(cycleStart);
        payment.setTransactionId(transactionId);
        payment.setRemarks(remarks);
        payment.setStatus(PaymentStatusEnum.PENDING);

        try {
            payment.setScreenshot(screenshot.getBytes());
        } catch (IOException e) {
            throw new BadRequestException("Could not read screenshot image bytes");
        }

        Payment saved = paymentRepository.save(payment);

        createNotification(RoleEnum.OWNER, tenant.getOwner().getId(), "Payment Submitted", "Tenant " + tenant.getName() + " submitted a payment of " + finalAmount, NotificationTypeEnum.PAYMENT_RECEIVED, saved.getId());

        // Send Email to Owner
        if (tenant.getOwner().getEmail() != null && !tenant.getOwner().getEmail().isBlank()) {
            emailService.sendRentPaidNotificationToOwner(
                    tenant.getOwner().getEmail(),
                    tenant.getOwner().getName(),
                    tenant.getName(),
                    tenant.getUnit().getProperty().getPropertyName(),
                    tenant.getUnit().getUnitLabel(),
                    finalAmount
            );
        }
        
        return mapToPaymentResponse(saved);
    }

    @Override
    public List<PaymentResponseDto> getTenantPaymentHistory(Long tenantId) {
        return paymentRepository.findByTenantIdOrderByIdDesc(tenantId).stream()
                .map(this::mapToPaymentResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<PaymentResponseDto> getOwnerPaymentHistory(Long ownerId) {
        return paymentRepository.findByOwnerId(ownerId).stream()
                .map(this::mapToPaymentResponse)
                .collect(Collectors.toList());
    }

    @Override
    public PaymentResponseDto updatePaymentStatus(Long ownerId, Long paymentId, String statusStr) {
        Payment payment = paymentRepository.findByIdAndOwnerId(paymentId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found or access denied."));
        
        PaymentStatusEnum newStatus;
        try {
           newStatus = PaymentStatusEnum.valueOf(statusStr.toUpperCase());
        } catch(IllegalArgumentException e) {
           throw new BadRequestException("Invalid status update");
        }
        
        payment.setStatus(newStatus);
        Payment saved = paymentRepository.save(payment);
        
        if (newStatus == PaymentStatusEnum.APPROVED) {
            if (payment.getPaymentType() == PaymentTypeEnum.FULL_RENT) {
                Tenant t = payment.getTenant();
                boolean isFirstPayment = (t.getLastPaidDate() == null);
                t.setLastPaidDate(LocalDate.now());
                if (!isFirstPayment) {
                    if (t.getNextDueDate() != null) {
                        t.setNextDueDate(t.getNextDueDate().plusMonths(1));
                    }
                }
                tenantRepository.save(t);
            } else if (payment.getPaymentType() == PaymentTypeEnum.SECURITY_DEPOSIT) {
                Tenant t = payment.getTenant();
                t.setDepositPaid((t.getDepositPaid() == null ? 0.0 : t.getDepositPaid()) + payment.getAmount());
                tenantRepository.save(t);
            }
        }
        
        String msg = newStatus == PaymentStatusEnum.APPROVED ? "Your payment has been approved." : "Your payment has been rejected.";
        createNotification(RoleEnum.TENANT, payment.getTenant().getId(), "Payment Status Updated", msg, NotificationTypeEnum.PAYMENT_RECEIVED, saved.getId());

        // Send email to Tenant on APPROVED with PDF receipt attached
        if (newStatus == PaymentStatusEnum.APPROVED) {
            Tenant t = payment.getTenant();
            if (t.getEmail() != null && !t.getEmail().isBlank()) {
                try {
                    // Generate the PDF receipt as bytes
                    ByteArrayInputStream pdfStream = reportService.generatePaymentReceiptPdf(
                            saved.getId(), t.getId(), "TENANT");
                    byte[] pdfBytes = pdfStream.readAllBytes();
                    emailService.sendPaymentApprovedToTenant(
                            t.getEmail(),
                            t.getName(),
                            saved.getUnit().getProperty().getPropertyName(),
                            saved.getUnit().getUnitLabel(),
                            saved.getAmount(),
                            saved.getTransactionId() != null ? saved.getTransactionId() : "N/A",
                            pdfBytes
                    );
                } catch (Exception ex) {
                    // Log but don't fail the approval if email errors
                    System.err.println("Could not send payment approval email: " + ex.getMessage());
                }
            }
}

        return mapToPaymentResponse(saved);
    }

    private PaymentResponseDto mapToPaymentResponse(Payment p) {
        PaymentResponseDto dto = new PaymentResponseDto();
        dto.setId(p.getId());
        dto.setTenantUniqueId(p.getTenant().getTenantUniqueId());
        dto.setTenantName(p.getTenant().getName());
        dto.setPropertyName(p.getUnit().getProperty().getPropertyName());
        dto.setUnitLabel(p.getUnit().getUnitLabel());
        dto.setRentDate(p.getCreatedAt() != null ? p.getCreatedAt().toLocalDate() : p.getRentDate());
        
        // Calculate period based on the stored rentDate (which is the cycle start)
        LocalDate start = p.getRentDate();
        LocalDate end = start.plusDays(29);
        dto.setRentPeriod(getRentPeriodString(start, end));

        dto.setAmount(p.getAmount());
        dto.setPaymentType(p.getPaymentType());
        dto.setTransactionId(p.getTransactionId());
        dto.setRemarks(p.getRemarks());
        dto.setStatus(p.getStatus());
        dto.setScreenshotBase64(Base64Helper.encode(p.getScreenshot()));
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
