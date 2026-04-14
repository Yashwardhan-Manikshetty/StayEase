package com.rental.system.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import jakarta.mail.util.ByteArrayDataSource;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

/**
 * Handles all outbound email notifications.
 * Each method is @Async so email sending runs on a background thread
 * and never blocks or slows down the main user request/response cycle.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    // ---------------------------------------------------------------
    // Core private send method
    // ---------------------------------------------------------------

    @Async
    public void sendHtmlEmail(String to, String subject, String htmlBody) {
        sendHtmlEmailWithAttachment(to, subject, htmlBody, null, null);
    }

    @Async
    public void sendHtmlEmailWithAttachment(String to, String subject, String htmlBody,
            byte[] attachmentBytes, String attachmentFilename) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            if (attachmentBytes != null && attachmentFilename != null) {
                helper.addAttachment(attachmentFilename,
                        new ByteArrayDataSource(attachmentBytes, "application/pdf"));
            }
            mailSender.send(message);
            log.info("Email sent to {} | Subject: {}", to, subject);
        } catch (MessagingException e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
        }
    }

    // ---------------------------------------------------------------
    // 1. Rent Due Reminder → Tenant
    // ---------------------------------------------------------------

    @Async
    public void sendRentDueReminderToTenant(String tenantEmail, String tenantName,
            String propertyName, String unitLabel,
            String dueDate) {
        String subject = "⏰ Rent Due Reminder – " + propertyName;
        String body = buildEmail("Rent Payment Reminder",
                "Hello <b>" + tenantName + "</b>,",
                "Your rent for <b>" + propertyName + " (" + unitLabel + ")</b> is due on <b>" + dueDate
                        + "</b>.<br><br>" +
                        "Please log in and submit your payment record along with your payment screenshot via the portal.",
                "#f59e0b", "💰 Rent Due Soon");
        sendHtmlEmail(tenantEmail, subject, body);
    }

    // ---------------------------------------------------------------
    // 2. Rent Payment Submitted → Owner
    // ---------------------------------------------------------------

    @Async
    public void sendRentPaidNotificationToOwner(String ownerEmail, String ownerName,
            String tenantName, String propertyName,
            String unitLabel, Double amount) {
        String subject = "✅ Rent Payment Received – " + tenantName;
        String body = buildEmail("Rent Payment Submitted",
                "Hello <b>" + ownerName + "</b>,",
                "Your tenant <b>" + tenantName + "</b> has submitted a rent payment of <b>₹"
                        + String.format("%.2f", amount) +
                        "</b> for <b>" + propertyName + " (" + unitLabel + ")</b>.<br><br>" +
                        "Please log in to verify the payment screenshot and approve or reject the transaction.",
                "#10b981", "💵 Payment Received");
        sendHtmlEmail(ownerEmail, subject, body);
    }

    // ---------------------------------------------------------------
    // 3. Complaint Submitted → Owner
    // ---------------------------------------------------------------

    @Async
    public void sendComplaintSubmittedToOwner(String ownerEmail, String ownerName,
            String tenantName, String propertyName,
            String unitLabel, String description) {
        String subject = "🔔 New Complaint Filed – " + tenantName;
        String preview = description.length() > 120 ? description.substring(0, 120) + "..." : description;
        String body = buildEmail("New Complaint Submitted",
                "Hello <b>" + ownerName + "</b>,",
                "A complaint has been filed by tenant <b>" + tenantName + "</b> at <b>" + propertyName +
                        " (" + unitLabel + ")</b>.<br><br>" +
                        "<b>Description:</b><br><i>\"" + preview + "\"</i><br><br>" +
                        "Please log in to review and update the complaint status.",
                "#ef4444", "📋 New Complaint");
        sendHtmlEmail(ownerEmail, subject, body);
    }

    // ---------------------------------------------------------------
    // 4. Complaint Status → In Progress → Tenant
    // ---------------------------------------------------------------

    @Async
    public void sendComplaintInProgressToTenant(String tenantEmail, String tenantName,
            String propertyName) {
        String subject = "🔧 Your Complaint Is Being Worked On";
        String body = buildEmail("Complaint Status Update",
                "Hello <b>" + tenantName + "</b>,",
                "Good news! Your complaint at <b>" + propertyName + "</b> is now marked as <b>In Progress</b>.<br><br>"
                        +
                        "The owner is actively working on resolving your issue. We will notify you once it is resolved.",
                "#3b82f6", "🔧 In Progress");
        sendHtmlEmail(tenantEmail, subject, body);
    }

    // ---------------------------------------------------------------
    // 5. Complaint Resolved → Tenant
    // ---------------------------------------------------------------

    @Async
    public void sendComplaintResolvedToTenant(String tenantEmail, String tenantName,
            String propertyName) {
        String subject = "✅ Your Complaint Has Been Resolved";
        String body = buildEmail("Complaint Resolved",
                "Hello <b>" + tenantName + "</b>,",
                "Your complaint at <b>" + propertyName + "</b> has been marked as <b>Resolved</b> by the owner.<br><br>"
                        +
                        "If you have any further concerns, feel free to raise a new complaint via the portal.",
                "#10b981", "✅ Resolved");
        sendHtmlEmail(tenantEmail, subject, body);
    }

    // ---------------------------------------------------------------
    // 6. Tenant Onboarding → Owner
    // ---------------------------------------------------------------

    @Async
    public void sendTenantOnboardedToOwner(String ownerEmail, String ownerName,
            String tenantName, String propertyName,
            String unitLabel, String joiningDate) {
        String subject = "🏠 New Tenant Onboarded – " + tenantName;
        String body = buildEmail("New Tenant Onboarded",
                "Hello <b>" + ownerName + "</b>,",
                "A new tenant has completed their onboarding on your property.<br><br>" +
                        "<b>Tenant Name:</b> " + tenantName + "<br>" +
                        "<b>Property:</b> " + propertyName + " (" + unitLabel + ")<br>" +
                        "<b>Joining Date:</b> " + joiningDate + "<br><br>" +
                        "Please log in to review their profile and documents.",
                "#8b5cf6", "🏠 New Tenant");
        sendHtmlEmail(ownerEmail, subject, body);
    }

    // ---------------------------------------------------------------
    // 7. Tenant Welcome Email on Onboarding → Tenant
    // ---------------------------------------------------------------

    @Async
    public void sendTenantWelcomeToTenant(String tenantEmail, String tenantName,
            String propertyName, String unitLabel,
            String joiningDate) {
        String subject = "🎉 Welcome to " + propertyName + " – You're All Set!";
        String body = buildEmail("Welcome to StayEase!",
                "Hello <b>" + tenantName + "</b>,",
                "Congratulations! Your onboarding has been completed successfully. Here are your details:<br><br>" +
                        "<table style='width:100%;border-collapse:collapse;'>" +
                        "<tr><td style='padding:8px 12px;background:#f0fdf4;font-weight:bold;border:1px solid #bbf7d0;'>Property</td>"
                        +
                        "<td style='padding:8px 12px;border:1px solid #bbf7d0;'>" + propertyName + "</td></tr>" +
                        "<tr><td style='padding:8px 12px;background:#f0fdf4;font-weight:bold;border:1px solid #bbf7d0;'>Unit</td>"
                        +
                        "<td style='padding:8px 12px;border:1px solid #bbf7d0;'>" + unitLabel + "</td></tr>" +
                        "<tr><td style='padding:8px 12px;background:#f0fdf4;font-weight:bold;border:1px solid #bbf7d0;'>Joining Date</td>"
                        +
                        "<td style='padding:8px 12px;border:1px solid #bbf7d0;'>" + joiningDate + "</td></tr>" +
                        "</table><br>" +
                        "You can now log into the portal to view your rent schedule, submit payments, and raise any maintenance complaints.",
                "#10b981", " Welcome at StayEase ");
        sendHtmlEmail(tenantEmail, subject, body);
    }

    // ---------------------------------------------------------------
    // 8. Payment Approved → Tenant (with PDF receipt attached)
    // ---------------------------------------------------------------

    @Async
    public void sendPaymentApprovedToTenant(String tenantEmail, String tenantName,
            String propertyName, String unitLabel,
            Double amount, String transactionId,
            byte[] receiptPdfBytes) {
        String subject = "✅ Payment Approved – Receipt Attached";
        String body = buildEmail("Your Payment Has Been Approved",
                "Hello <b>" + tenantName + "</b>,",
                "Great news! Your rent payment has been <b>approved</b> by your owner.<br><br>" +
                        "<table style='width:100%;border-collapse:collapse;'>" +
                        "<tr><td style='padding:8px 12px;background:#f0fdf4;font-weight:bold;border:1px solid #bbf7d0;'>Property</td>"
                        +
                        "<td style='padding:8px 12px;border:1px solid #bbf7d0;'>" + propertyName + " (" + unitLabel
                        + ")</td></tr>" +
                        "<tr><td style='padding:8px 12px;background:#f0fdf4;font-weight:bold;border:1px solid #bbf7d0;'>Amount</td>"
                        +
                        "<td style='padding:8px 12px;border:1px solid #bbf7d0;'>₹" + String.format("%.2f", amount)
                        + "</td></tr>" +
                        "<tr><td style='padding:8px 12px;background:#f0fdf4;font-weight:bold;border:1px solid #bbf7d0;'>Transaction ID</td>"
                        +
                        "<td style='padding:8px 12px;border:1px solid #bbf7d0;'>" + transactionId + "</td></tr>" +
                        "</table><br>" +
                        "Your official payment receipt is attached to this email as a PDF. Please keep it safe for your records.",
                "#10b981", "✅ Payment Approved");
        sendHtmlEmailWithAttachment(tenantEmail, subject, body,
                receiptPdfBytes, "PaymentReceipt_" + transactionId + ".pdf");
    }

    // ---------------------------------------------------------------
    // 9. Exit Request Submitted → Owner
    // ---------------------------------------------------------------

    @Async
    public void sendExitRequestToOwner(String ownerEmail, String ownerName,
            String tenantName, String propertyName, String unitLabel,
            String leaveDate, String upiId, Double depositAmount) {
        String subject = "📋 Exit Request Submitted – " + tenantName;
        String body = buildEmail("Tenant Exit Request",
                "Hello <b>" + ownerName + "</b>,",
                "Your tenant <b>" + tenantName + "</b> has submitted a leave request.<br><br>" +
                "<table style='width:100%;border-collapse:collapse;'>" +
                "<tr><td style='padding:8px 12px;background:#fef3c7;font-weight:bold;border:1px solid #fcd34d;'>Property</td>" +
                "<td style='padding:8px 12px;border:1px solid #fcd34d;'>" + propertyName + " (" + unitLabel + ")</td></tr>" +
                "<tr><td style='padding:8px 12px;background:#fef3c7;font-weight:bold;border:1px solid #fcd34d;'>Leave Date</td>" +
                "<td style='padding:8px 12px;border:1px solid #fcd34d;'>" + leaveDate + "</td></tr>" +
                "<tr><td style='padding:8px 12px;background:#fef3c7;font-weight:bold;border:1px solid #fcd34d;'>Tenant UPI ID</td>" +
                "<td style='padding:8px 12px;border:1px solid #fcd34d;'>" + upiId + "</td></tr>" +
                "<tr><td style='padding:8px 12px;background:#fef3c7;font-weight:bold;border:1px solid #fcd34d;'>Deposit to Refund</td>" +
                "<td style='padding:8px 12px;border:1px solid #fcd34d;'>₹" + String.format("%.2f", depositAmount) + "</td></tr>" +
                "</table><br>" +
                "Please log in to the portal to review and approve this exit request.",
                "#f59e0b", "📋 Exit Request");
        sendHtmlEmail(ownerEmail, subject, body);
    }

    // ---------------------------------------------------------------
    // 10. Exit Request Approved → Tenant
    // ---------------------------------------------------------------

    @Async
    public void sendExitApprovedToTenant(String tenantEmail, String tenantName,
            String propertyName, String unitLabel,
            String leaveDate, String upiId, Double depositAmount) {
        String subject = "✅ Your Exit Request Has Been Approved";
        String body = buildEmail("Exit Request Approved",
                "Hello <b>" + tenantName + "</b>,",
                "Your leave request has been <b>approved</b> by your owner. Here are the confirmed details:<br><br>" +
                "<table style='width:100%;border-collapse:collapse;'>" +
                "<tr><td style='padding:8px 12px;background:#f0fdf4;font-weight:bold;border:1px solid #bbf7d0;'>Property</td>" +
                "<td style='padding:8px 12px;border:1px solid #bbf7d0;'>" + propertyName + " (" + unitLabel + ")</td></tr>" +
                "<tr><td style='padding:8px 12px;background:#f0fdf4;font-weight:bold;border:1px solid #bbf7d0;'>Confirmed Leave Date</td>" +
                "<td style='padding:8px 12px;border:1px solid #bbf7d0;'>" + leaveDate + "</td></tr>" +
                "<tr><td style='padding:8px 12px;background:#f0fdf4;font-weight:bold;border:1px solid #bbf7d0;'>Your UPI ID</td>" +
                "<td style='padding:8px 12px;border:1px solid #bbf7d0;'>" + upiId + "</td></tr>" +
                "<tr><td style='padding:8px 12px;background:#f0fdf4;font-weight:bold;border:1px solid #bbf7d0;'>Expected Deposit Refund</td>" +
                "<td style='padding:8px 12px;border:1px solid #bbf7d0;'>₹" + String.format("%.2f", depositAmount) + "</td></tr>" +
                "</table><br>" +
                "The owner has been notified to refund your security deposit to your UPI ID on or after the leave date.",
                "#10b981", "✅ Exit Approved");
        sendHtmlEmail(tenantEmail, subject, body);
    }

    // ---------------------------------------------------------------
    // 11. Deposit Refund Reminder → Owner (sent on leave date)
    // ---------------------------------------------------------------

    @Async
    public void sendDepositRefundReminderToOwner(String ownerEmail, String ownerName,
            String tenantName, String propertyName, String unitLabel,
            String upiId, Double depositAmount) {
        String subject = "🔔 Reminder: Refund Security Deposit to " + tenantName + " Today";
        String body = buildEmail("Security Deposit Refund Reminder",
                "Hello <b>" + ownerName + "</b>,",
                "Today is the confirmed leave date for your tenant <b>" + tenantName + "</b>. " +
                "Please arrange to refund their security deposit at your earliest convenience.<br><br>" +
                "<table style='width:100%;border-collapse:collapse;'>" +
                "<tr><td style='padding:8px 12px;background:#fef3c7;font-weight:bold;border:1px solid #fcd34d;'>Tenant</td>" +
                "<td style='padding:8px 12px;border:1px solid #fcd34d;'>" + tenantName + "</td></tr>" +
                "<tr><td style='padding:8px 12px;background:#fef3c7;font-weight:bold;border:1px solid #fcd34d;'>Property</td>" +
                "<td style='padding:8px 12px;border:1px solid #fcd34d;'>" + propertyName + " (" + unitLabel + ")</td></tr>" +
                "<tr><td style='padding:8px 12px;background:#fef3c7;font-weight:bold;border:1px solid #fcd34d;'>Tenant UPI ID</td>" +
                "<td style='padding:8px 12px;border:1px solid #fcd34d;'><b>" + upiId + "</b></td></tr>" +
                "<tr><td style='padding:8px 12px;background:#fef3c7;font-weight:bold;border:1px solid #fcd34d;'>Amount to Refund</td>" +
                "<td style='padding:8px 12px;border:1px solid #fcd34d;'><b>₹" + String.format("%.2f", depositAmount) + "</b></td></tr>" +
                "</table><br>" +
                "Please transfer ₹" + String.format("%.2f", depositAmount) + " to the tenant's UPI ID <b>" + upiId + "</b> and " +
                "then remove the tenant from the portal.",
                "#f59e0b", "🔔 Deposit Refund Due");
        sendHtmlEmail(ownerEmail, subject, body);
    }

    // ---------------------------------------------------------------
    // HTML email template builder
    // ---------------------------------------------------------------


    private String buildEmail(String title, String greeting, String bodyText,
            String accentColor, String badge) {
        return "<!DOCTYPE html><html><body style='margin:0;padding:0;background:#f3f4f6;font-family:Arial,sans-serif;'>"
                +
                "<table width='100%' cellpadding='0' cellspacing='0' style='background:#f3f4f6;padding:30px 0;'>" +
                "<tr><td align='center'>" +
                "<table width='600' cellpadding='0' cellspacing='0' style='background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 6px rgba(0,0,0,0.07);'>"
                +
                // Header
                "<tr><td style='background:" + accentColor + ";padding:28px 32px;text-align:center;'>" +
                "<p style='margin:0;color:#ffffff;font-size:13px;font-weight:600;letter-spacing:2px;text-transform:uppercase;'>"
                + badge + "</p>" +
                "<h1 style='margin:8px 0 0;color:#ffffff;font-size:24px;font-weight:700;'>" + title + "</h1>" +
                "</td></tr>" +
                // Body
                "<tr><td style='padding:32px 40px;color:#374151;font-size:15px;line-height:1.7;'>" +
                "<p style='margin:0 0 16px;'>" + greeting + "</p>" +
                "<p style='margin:0 0 24px;'>" + bodyText + "</p>" +
                "<hr style='border:none;border-top:1px solid #e5e7eb;margin:24px 0;'/>" +
                "<p style='margin:0;font-size:13px;color:#9ca3af;'>This is an automated notification from StayEase System. Please do not reply to this email.</p>"
                +
                "</td></tr>" +
                // Footer
                "<tr><td style='background:#f9fafb;padding:16px 40px;text-align:center;border-top:1px solid #e5e7eb;'>"
                +
                "<p style='margin:0;font-size:12px;color:#9ca3af;'>© StayEase System</p>" +
                "</td></tr>" +
                "</table>" +
                "</td></tr></table></body></html>";
    }
}
