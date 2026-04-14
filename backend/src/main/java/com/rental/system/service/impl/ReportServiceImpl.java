package com.rental.system.service.impl;

import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.rental.system.entity.Payment;
import com.rental.system.entity.Tenant;
import com.rental.system.exception.BadRequestException;
import com.rental.system.exception.ResourceNotFoundException;
import com.rental.system.repository.PaymentRepository;
import com.rental.system.repository.TenantRepository;
import com.rental.system.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReportServiceImpl implements ReportService {

    private final TenantRepository tenantRepository;
    private final PaymentRepository paymentRepository;

    private void verifyAccess(Long recordOwnerId, Long recordTenantId, Long userId, String role) {
        if ("OWNER".equalsIgnoreCase(role)) {
            if (!recordOwnerId.equals(userId)) throw new BadRequestException("Access denied to report. Not the owner.");
        } else if ("TENANT".equalsIgnoreCase(role)) {
            if (!recordTenantId.equals(userId)) throw new BadRequestException("Access denied to report. Not the tenant.");
        } else {
            throw new BadRequestException("Invalid role");
        }
    }

    @Override
    public ByteArrayInputStream generateTenantRegistrationPdf(Long tenantId, Long userId, String userRole) {
        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));
        
        Long ownerId = (tenant.getOwner() != null) ? tenant.getOwner().getId() : -1L;
        verifyAccess(ownerId, tenantId, userId, userRole);

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try {
            Document document = new Document();
            PdfWriter.getInstance(document, out);
            document.open();

            document.add(new Paragraph("Tenant Registration Profile", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18)));
            document.add(new Paragraph(" "));

            PdfPTable table = new PdfPTable(2);
            table.setWidthPercentage(100);
            
            table.addCell("Name:"); table.addCell(tenant.getName());
            table.addCell("Email:"); table.addCell(tenant.getEmail());
            table.addCell("Contact No:"); table.addCell(tenant.getContactNo());
            table.addCell("Age:"); table.addCell(String.valueOf(tenant.getAge()));
            table.addCell("Gender:"); table.addCell(tenant.getGender() != null ? tenant.getGender().name() : "N/A");
            
            if (tenant.getUnit() != null) {
                table.addCell("Property:"); table.addCell(tenant.getUnit().getProperty().getPropertyName());
                table.addCell("Unit:"); table.addCell(tenant.getUnit().getUnitLabel());
                table.addCell("Base Rent:"); table.addCell(String.valueOf(tenant.getUnit().getRent()));
            }

            document.add(table);
            document.close();
        } catch (DocumentException ex) {
            throw new BadRequestException("Error generating PDF: " + ex.getMessage());
        }

        return new ByteArrayInputStream(out.toByteArray());
    }

    @Override
    public ByteArrayInputStream generatePaymentReceiptPdf(Long paymentId, Long userId, String userRole) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
        Tenant tenant = payment.getTenant();
        
        if (tenant == null) throw new BadRequestException("Payment has no associated tenant");
        
        Long ownerId = (tenant.getOwner() != null) ? tenant.getOwner().getId() : -1L;
        verifyAccess(ownerId, tenant.getId(), userId, userRole);

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try {
            Document document = new Document(PageSize.A4, 36, 36, 54, 36);
            PdfWriter.getInstance(document, out);
            document.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, new java.awt.Color(37, 99, 235));
            Font labelFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, new java.awt.Color(75, 85, 99));
            Font valueFont = FontFactory.getFont(FontFactory.HELVETICA, 10, new java.awt.Color(17, 24, 39));

            document.add(new Paragraph("Payment Receipt", titleFont));
            document.add(new Paragraph("PropManager - Rent Management System",
                    FontFactory.getFont(FontFactory.HELVETICA, 9, new java.awt.Color(156, 163, 175))));
            document.add(new Paragraph("Generated: " + java.time.LocalDate.now(),
                    FontFactory.getFont(FontFactory.HELVETICA, 9, new java.awt.Color(156, 163, 175))));
            document.add(new Paragraph(" "));

            PdfPTable table = new PdfPTable(2);
            table.setWidthPercentage(100);
            table.setWidths(new float[]{35, 65});

            java.awt.Color headerBg = new java.awt.Color(239, 246, 255);
            java.awt.Color borderColor = new java.awt.Color(219, 234, 254);

            addReceiptRow(table, "Transaction ID",
                    (payment.getTransactionId() != null && !payment.getTransactionId().isBlank())
                            ? payment.getTransactionId() : "N/A",
                    labelFont, valueFont, headerBg, borderColor);
            addReceiptRow(table, "Payment Date", payment.getCreatedAt() != null ? payment.getCreatedAt().toLocalDate().toString() : payment.getRentDate().toString(), labelFont, valueFont, headerBg, borderColor);
            addReceiptRow(table, "Amount Paid", "Rs. " + String.format("%.2f", payment.getAmount()), labelFont, valueFont, headerBg, borderColor);
            addReceiptRow(table, "Payment Type", payment.getPaymentType() != null ? payment.getPaymentType().name() : "N/A", labelFont, valueFont, headerBg, borderColor);
            addReceiptRow(table, "Tenant Name", tenant.getName() != null ? tenant.getName() : "N/A", labelFont, valueFont, headerBg, borderColor);
            addReceiptRow(table, "Status", payment.getStatus() != null ? payment.getStatus().name() : "N/A", labelFont, valueFont, headerBg, borderColor);

            if (payment.getUnit() != null) {
                addReceiptRow(table, "Property", payment.getUnit().getProperty() != null ? payment.getUnit().getProperty().getPropertyName() : "N/A", labelFont, valueFont, headerBg, borderColor);
                addReceiptRow(table, "Unit", payment.getUnit().getUnitLabel() != null ? payment.getUnit().getUnitLabel() : "N/A", labelFont, valueFont, headerBg, borderColor);
            }

            document.add(table);

            document.add(new Paragraph(" "));
            Paragraph footer = new Paragraph(
                    "This receipt is system-generated by StayEase. For disputes, contact your property manager.",
                    FontFactory.getFont(FontFactory.HELVETICA, 8, new java.awt.Color(156, 163, 175)));
            footer.setAlignment(Element.ALIGN_CENTER);
            document.add(footer);

            document.close();
        } catch (DocumentException ex) {
            throw new BadRequestException("Error generating PDF: " + ex.getMessage());
        }

        return new ByteArrayInputStream(out.toByteArray());
    }

    private void addReceiptRow(PdfPTable table, String label, String value, Font labelFont, Font valueFont,
                               java.awt.Color labelBg, java.awt.Color borderColor) {
        PdfPCell labelCell = new PdfPCell(new Phrase(label, labelFont));
        labelCell.setBackgroundColor(labelBg);
        labelCell.setPadding(8);
        labelCell.setBorderColor(borderColor);
        table.addCell(labelCell);

        PdfPCell valueCell = new PdfPCell(new Phrase(value, valueFont));
        valueCell.setPadding(8);
        valueCell.setBorderColor(borderColor);
        table.addCell(valueCell);
    }


    @Override
    public ByteArrayInputStream generateTenantListPdf(Long ownerId) {
        List<Tenant> tenants = tenantRepository.findByOwnerId(ownerId);
        
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try {
            Document document = new Document();
            PdfWriter.getInstance(document, out);
            document.open();

            document.add(new Paragraph("Owner's Tenant List Report", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18)));
            document.add(new Paragraph(" "));

            PdfPTable table = new PdfPTable(5);
            table.setWidthPercentage(100);
            table.addCell("Name");
            table.addCell("Contact");
            table.addCell("Property");
            table.addCell("Unit");
            table.addCell("Primary?");

            for (Tenant t : tenants) {
                table.addCell(t.getName());
                table.addCell(t.getContactNo());
                if (t.getUnit() != null) {
                    table.addCell(t.getUnit().getProperty().getPropertyName());
                    table.addCell(t.getUnit().getUnitLabel());
                } else {
                    table.addCell("Unassigned");
                    table.addCell("-");
                }
                table.addCell(Boolean.TRUE.equals(t.getIsPrimary()) ? "Yes" : "No");
            }

            document.add(table);
            document.close();
        } catch (DocumentException ex) {
            throw new BadRequestException("Error generating PDF: " + ex.getMessage());
        }

        return new ByteArrayInputStream(out.toByteArray());
    }

    @Override
    public ByteArrayInputStream generateRentHistoryExcel(Long ownerId) {
        List<Payment> payments = paymentRepository.findByOwnerId(ownerId);
        
        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Rent History");

            Row headerRow = sheet.createRow(0);
            String[] headers = {"Tenant", "Property", "Unit", "Rent Date", "Amount", "Type", "Status", "Transaction ID"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
            }

            int rowIdx = 1;
            for (Payment p : payments) {
                Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(p.getTenant().getName());
                
                if(p.getUnit() != null) {
                    row.createCell(1).setCellValue(p.getUnit().getProperty().getPropertyName());
                    row.createCell(2).setCellValue(p.getUnit().getUnitLabel());
                } else {
                    row.createCell(1).setCellValue("N/A");
                    row.createCell(2).setCellValue("N/A");
                }
                
                row.createCell(3).setCellValue(p.getCreatedAt() != null ? p.getCreatedAt().toLocalDate().toString() : p.getRentDate().toString());
                row.createCell(4).setCellValue(p.getAmount());
                row.createCell(5).setCellValue(p.getPaymentType().name());
                row.createCell(6).setCellValue(p.getStatus().name());
                row.createCell(7).setCellValue(p.getTransactionId());
            }

            workbook.write(out);
            return new ByteArrayInputStream(out.toByteArray());
        } catch (IOException e) {
            throw new BadRequestException("Error generating Excel: " + e.getMessage());
        }
    }

    @Override
    public ByteArrayInputStream generateRentHistoryPdf(Long userId, String role) {
        List<Payment> payments;
        String reportTitle;
        String subTitle;

        if ("OWNER".equalsIgnoreCase(role)) {
            payments = paymentRepository.findByOwnerId(userId);
            reportTitle = "Rent History Report - All Tenants";
            subTitle = "Complete rent collection history across all properties";
        } else if ("TENANT".equalsIgnoreCase(role)) {
            payments = paymentRepository.findByTenantIdOrderByIdDesc(userId);
            reportTitle = "Rent History Report";
            subTitle = "Your complete rent payment history";
        } else {
            throw new BadRequestException("Invalid role for rent history report");
        }

        java.time.format.DateTimeFormatter dateFmt = java.time.format.DateTimeFormatter.ofPattern("dd MMM yyyy");

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try {
            Document document = new Document(PageSize.A4, 36, 36, 54, 36);
            PdfWriter.getInstance(document, out);
            document.open();

            // ─── Title Block ───────────────────────────────────────────────
            java.awt.Color headerBg = new java.awt.Color(37, 99, 235);   // blue-600
            java.awt.Color lightBg  = new java.awt.Color(239, 246, 255); // blue-50

            Font titleFont    = FontFactory.getFont(FontFactory.HELVETICA_BOLD,  20, java.awt.Color.WHITE);
            Font subFont      = FontFactory.getFont(FontFactory.HELVETICA,        9, new java.awt.Color(191, 219, 254));
            Font headerFont   = FontFactory.getFont(FontFactory.HELVETICA_BOLD,  9,  java.awt.Color.WHITE);
            Font cellFont     = FontFactory.getFont(FontFactory.HELVETICA,        9,  new java.awt.Color(31, 41, 55));
            Font boldCellFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD,  9,  new java.awt.Color(31, 41, 55));
            Font approvedFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD,  9,  new java.awt.Color(5, 150, 105));
            Font rejectedFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD,  9,  new java.awt.Color(220, 38, 38));
            Font pendingFont  = FontFactory.getFont(FontFactory.HELVETICA_BOLD,  9,  new java.awt.Color(180, 83, 9));
            Font depositFont  = FontFactory.getFont(FontFactory.HELVETICA_BOLD,  9,  new java.awt.Color(109, 40, 217)); // violet for deposit
            Font rentFont     = FontFactory.getFont(FontFactory.HELVETICA_BOLD,  9,  new java.awt.Color(29, 78, 216));  // blue for rent

            // Header banner
            PdfPTable banner = new PdfPTable(1);
            banner.setWidthPercentage(100);
            PdfPCell bannerCell = new PdfPCell();
            bannerCell.setBackgroundColor(headerBg);
            bannerCell.setPadding(18);
            bannerCell.setBorder(Rectangle.NO_BORDER);
            bannerCell.addElement(new Paragraph(reportTitle, titleFont));
            Paragraph sub = new Paragraph(subTitle, subFont);
            sub.setSpacingBefore(4);
            bannerCell.addElement(sub);
            Paragraph generated = new Paragraph("Generated: " + java.time.LocalDate.now().format(dateFmt), subFont);
            generated.setSpacingBefore(4);
            bannerCell.addElement(generated);
            banner.addCell(bannerCell);
            document.add(banner);
            document.add(new Paragraph(" "));

            // Summary badge — exclude REJECTED from total
            PdfPTable summary = new PdfPTable(3);
            summary.setWidthPercentage(100);
            summary.setSpacingAfter(12);

            long approved = payments.stream().filter(p -> "APPROVED".equals(p.getStatus().name())).count();
            long pending  = payments.stream().filter(p -> "PENDING".equals(p.getStatus().name())).count();
            long rejected = payments.stream().filter(p -> "REJECTED".equals(p.getStatus().name())).count();
            // Only sum APPROVED payments (not pending or rejected)
            double totalAmount = payments.stream()
                .filter(p -> "APPROVED".equals(p.getStatus().name()))
                .mapToDouble(Payment::getAmount).sum();

            addSummaryCell(summary, "Total Records", String.valueOf(payments.size()), lightBg, boldCellFont, cellFont);
            addSummaryCell(summary, "Total Collected (Approved Only)", String.format("Rs. %.2f", totalAmount), lightBg, boldCellFont, cellFont);
            addSummaryCell(summary, "Approved / Pending / Rejected",
                    approved + " / " + pending + " / " + rejected, lightBg, boldCellFont, cellFont);
            document.add(summary);

            if (payments.isEmpty()) {
                document.add(new Paragraph("No payment records found.", cellFont));
            } else {
                // Decide columns based on role
                boolean isOwner = "OWNER".equalsIgnoreCase(role);
                // +1 column for Payment Type in both views
                int cols = isOwner ? 7 : 5;
                PdfPTable table = new PdfPTable(cols);
                table.setWidthPercentage(100);

                if (isOwner) {
                    table.setWidths(new float[]{14, 16, 16, 14, 14, 18, 14});
                } else {
                    table.setWidths(new float[]{20, 18, 20, 24, 18});
                }

                // Table headers
                String[] colHeaders = isOwner
                    ? new String[]{"Date", "Amount (Rs.)", "Payment Type", "Tenant", "Property / Unit", "Transaction ID", "Status"}
                    : new String[]{"Date", "Amount (Rs.)", "Payment Type", "Transaction ID", "Status"};

                for (String h : colHeaders) {
                    PdfPCell hCell = new PdfPCell(new Phrase(h, headerFont));
                    hCell.setBackgroundColor(headerBg);
                    hCell.setPadding(8);
                    hCell.setBorderColor(new java.awt.Color(30, 64, 175));
                    hCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                    table.addCell(hCell);
                }

                boolean alternate = false;
                java.awt.Color altBg = new java.awt.Color(249, 250, 251);
                for (Payment p : payments) {
                    java.awt.Color rowBg = alternate ? altBg : java.awt.Color.WHITE;
                    alternate = !alternate;

                    // Date: formatted as "dd MMM yyyy"
                    java.time.LocalDate payDate = (p.getCreatedAt() != null)
                        ? p.getCreatedAt().toLocalDate() : p.getRentDate();
                    String dateStr = (payDate != null) ? payDate.format(dateFmt) : "N/A";
                    addTableCell(table, dateStr, cellFont, rowBg, Element.ALIGN_CENTER);

                    // Amount
                    addTableCell(table, String.format("%.2f", p.getAmount()), boldCellFont, rowBg, Element.ALIGN_RIGHT);

                    // Payment Type badge
                    String typeName = p.getPaymentType() != null ? p.getPaymentType().name() : "N/A";
                    String typeLabel = typeName.replace("_", " ");
                    Font typeFont = typeName.equals("SECURITY_DEPOSIT") ? depositFont : rentFont;
                    java.awt.Color typeBg = typeName.equals("SECURITY_DEPOSIT")
                        ? new java.awt.Color(237, 233, 254)   // violet-100
                        : new java.awt.Color(219, 234, 254);  // blue-100
                    PdfPCell typeCell = new PdfPCell(new Phrase(typeLabel, typeFont));
                    typeCell.setBackgroundColor(typeBg);
                    typeCell.setPadding(7);
                    typeCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                    typeCell.setBorderColor(new java.awt.Color(229, 231, 235));
                    table.addCell(typeCell);

                    if (isOwner) {
                        addTableCell(table, p.getTenant().getName(), cellFont, rowBg, Element.ALIGN_LEFT);
                        String propUnit = (p.getUnit() != null)
                            ? p.getUnit().getProperty().getPropertyName() + " / " + p.getUnit().getUnitLabel()
                            : "N/A";
                        addTableCell(table, propUnit, cellFont, rowBg, Element.ALIGN_LEFT);
                    }

                    // Transaction ID
                    String txId = (p.getTransactionId() != null && !p.getTransactionId().isBlank())
                        ? p.getTransactionId() : "N/A";
                    addTableCell(table, txId, cellFont, rowBg, Element.ALIGN_CENTER);

                    // Status cell with color
                    Font statusFont = switch (p.getStatus().name()) {
                        case "APPROVED" -> approvedFont;
                        case "REJECTED" -> rejectedFont;
                        default -> pendingFont;
                    };
                    java.awt.Color statusBg = switch (p.getStatus().name()) {
                        case "APPROVED" -> new java.awt.Color(209, 250, 229);
                        case "REJECTED" -> new java.awt.Color(254, 226, 226);
                        default -> new java.awt.Color(254, 243, 199);
                    };
                    PdfPCell statusCell = new PdfPCell(new Phrase(p.getStatus().name(), statusFont));
                    statusCell.setBackgroundColor(statusBg);
                    statusCell.setPadding(7);
                    statusCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                    statusCell.setBorderColor(new java.awt.Color(229, 231, 235));
                    table.addCell(statusCell);
                }

                document.add(table);
            }

            // Footer
            document.add(new Paragraph(" "));
            Font footerFont = FontFactory.getFont(FontFactory.HELVETICA, 8, new java.awt.Color(156, 163, 175));
            Paragraph footer = new Paragraph("This report is system-generated by StayEase. For queries, contact your property manager.", footerFont);
            footer.setAlignment(Element.ALIGN_CENTER);
            document.add(footer);

            document.close();
        } catch (DocumentException ex) {
            throw new BadRequestException("Error generating Rent History PDF: " + ex.getMessage());
        }

        return new ByteArrayInputStream(out.toByteArray());
    }

    private void addSummaryCell(PdfPTable table, String label, String value, java.awt.Color bg, Font valueFont, Font labelFont) {
        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(bg);
        cell.setPadding(10);
        cell.setBorderColor(new java.awt.Color(219, 234, 254));
        cell.addElement(new Paragraph(value, valueFont));
        cell.addElement(new Paragraph(label, labelFont));
        table.addCell(cell);
    }

    private void addTableCell(PdfPTable table, String value, Font font, java.awt.Color bg, int alignment) {
        PdfPCell cell = new PdfPCell(new Phrase(value, font));
        cell.setBackgroundColor(bg);
        cell.setPadding(7);
        cell.setHorizontalAlignment(alignment);
        cell.setBorderColor(new java.awt.Color(229, 231, 235));
        table.addCell(cell);
    }
}
