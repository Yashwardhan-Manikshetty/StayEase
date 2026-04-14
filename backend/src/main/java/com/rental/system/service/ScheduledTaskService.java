package com.rental.system.service;

import com.rental.system.entity.ExitRequest;
import com.rental.system.entity.Notification;
import com.rental.system.entity.Tenant;
import com.rental.system.entity.enums.NotificationTypeEnum;
import com.rental.system.entity.enums.RoleEnum;
import com.rental.system.repository.ExitRequestRepository;
import com.rental.system.repository.NotificationRepository;
import com.rental.system.repository.TenantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ScheduledTaskService {

    private final TenantRepository tenantRepository;
    private final ExitRequestRepository exitRequestRepository;
    private final NotificationRepository notificationRepository;
    private final EmailService emailService;

    // ---------------------------------------------------------------
    // TRIGGERS
    // ---------------------------------------------------------------

    /**
     * PRIMARY TRIGGER: Runs once per day at 8:00 AM.
     * Format: sec min hour day-of-month month day-of-week
     */
    @Scheduled(cron = "0 0 8 * * *")
    public void automaticDailyReminders() {
        System.out.println("ScheduledTask [8 AM Cron]: Running daily checks...");
        processRentReminders(LocalDate.now());
        processExitReminders(LocalDate.now());
    }

    /**
     * CATCH-UP TRIGGER: Runs on every application startup.
     * Handles the case where the server was down at 8 AM.
     * De-duplication in each method prevents duplicate emails on restarts.
     */
    @EventListener(ApplicationReadyEvent.class)
    public void runOnStartup() {
        System.out.println("ScheduledTask [Startup Catch-up]: Checking for missed daily tasks...");
        processRentReminders(LocalDate.now());
        processExitReminders(LocalDate.now());
    }

    // ---------------------------------------------------------------
    // RENT REMINDERS
    // ---------------------------------------------------------------

    /**
     * Finds tenants whose nextDueDate falls in the 3-day window:
     *   - Day 1: yesterday (due date - 1) → "Your rent is due tomorrow"
     *   - Day 2: today     (due date)     → "Your rent is due today"
     *   - Day 3: tomorrow  (due date + 1) → "Your rent was due yesterday"
     *
     * DE-DUPLICATION: Checks lastReminderSentDate before sending.
     * Exactly ONE email per tenant per calendar day, guaranteed.
     */
    public void processRentReminders(LocalDate targetDate) {
        LocalDate windowStart = targetDate.minusDays(1);
        LocalDate windowEnd   = targetDate.plusDays(1);

        List<Tenant> dueTenants = tenantRepository.findByIsActiveTrueAndNextDueDateBetween(windowStart, windowEnd);
        System.out.println("ScheduledTask: Found " + dueTenants.size()
                + " tenant(s) with rent due in window [" + windowStart + " → " + windowEnd + "]");

        for (Tenant tenant : dueTenants) {
            if (targetDate.equals(tenant.getLastReminderSentDate())) {
                System.out.println("ScheduledTask: Skipping " + tenant.getEmail()
                        + " — rent reminder already sent today");
                continue;
            }

            if (tenant.getEmail() != null && !tenant.getEmail().isBlank()) {
                emailService.sendRentDueReminderToTenant(
                        tenant.getEmail(),
                        tenant.getName(),
                        tenant.getUnit().getProperty().getPropertyName(),
                        tenant.getUnit().getUnitLabel(),
                        tenant.getNextDueDate() != null ? tenant.getNextDueDate().toString() : "soon"
                );
                tenant.setLastReminderSentDate(targetDate);
                tenantRepository.save(tenant);
                System.out.println("ScheduledTask: Rent reminder sent to " + tenant.getEmail());
            }
        }
    }

    // ---------------------------------------------------------------
    // EXIT / DEPARTURE REMINDERS
    // ---------------------------------------------------------------

    /**
     * Fires on the exact leave date of any APPROVED exit request.
     * Sends the owner a deposit refund reminder with tenant's UPI ID.
     * Also creates an in-app notification for the owner.
     *
     * Owner must manually remove the tenant from the portal after refunding.
     */
    public void processExitReminders(LocalDate targetDate) {
        List<ExitRequest> exitingToday = exitRequestRepository.findApprovedRequestsForDate(targetDate);
        System.out.println("ScheduledTask: Found " + exitingToday.size()
                + " approved exit request(s) with leave date = " + targetDate);

        for (ExitRequest exitRequest : exitingToday) {
            Tenant tenant = exitRequest.getTenant();

            // In-app notification → Owner
            Notification n = new Notification();
            n.setRecipientRole(RoleEnum.OWNER);
            n.setRecipientUserId(tenant.getOwner().getId());
            n.setTitle("Deposit Refund Due – " + tenant.getName());
            n.setMessage(tenant.getName() + "'s leave date is today. Please refund ₹"
                    + String.format("%.2f", tenant.getDepositPaid() != null ? tenant.getDepositPaid() : 0.0)
                    + " to UPI: " + exitRequest.getUpiId()
                    + " and then remove them from the portal.");
            n.setNotificationType(NotificationTypeEnum.DEPOSIT_REFUNDED);
            n.setReferenceId(exitRequest.getId());
            n.setIsRead(false);
            notificationRepository.save(n);

            // Email → Owner
            if (tenant.getOwner().getEmail() != null && !tenant.getOwner().getEmail().isBlank()) {
                emailService.sendDepositRefundReminderToOwner(
                        tenant.getOwner().getEmail(),
                        tenant.getOwner().getName(),
                        tenant.getName(),
                        tenant.getUnit() != null ? tenant.getUnit().getProperty().getPropertyName() : "N/A",
                        tenant.getUnit() != null ? tenant.getUnit().getUnitLabel() : "N/A",
                        exitRequest.getUpiId(),
                        tenant.getDepositPaid() != null ? tenant.getDepositPaid() : 0.0
                );
                System.out.println("ScheduledTask: Deposit refund reminder sent to owner "
                        + tenant.getOwner().getEmail() + " for tenant " + tenant.getName());
            }
        }
    }
}
