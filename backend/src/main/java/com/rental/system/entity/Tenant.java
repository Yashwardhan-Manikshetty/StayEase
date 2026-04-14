package com.rental.system.entity;

import com.rental.system.entity.enums.GenderEnum;
import com.rental.system.entity.enums.OccupationEnum;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "tenant", indexes = {
    @Index(name = "idx_tenant_owner_id", columnList = "owner_id"),
    @Index(name = "idx_tenant_unit_id", columnList = "unit_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Tenant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id")
    private Owner owner;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "unit_id")
    private Unit unit;

    @Column(nullable = false)
    private String name;

    private Integer age;

    @Enumerated(EnumType.STRING)
    private GenderEnum gender;

    @Column(name = "contact_no", nullable = false, unique = true)
    private String contactNo;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(columnDefinition = "TEXT")
    private String address;

    @Lob
    private byte[] photo;

    @Lob
    private byte[] aadhar;

    @Enumerated(EnumType.STRING)
    private OccupationEnum occupation;

    @Lob
    @Column(name = "college_id")
    private byte[] collegeId;

    @Lob
    @Column(name = "job_id")
    private byte[] jobId;

    @Lob
    @Column(name = "rent_agreement")
    private byte[] rentAgreement;

    @Column(name = "tenant_unique_id", unique = true)
    private String tenantUniqueId;

    @Column(name = "business_name")
    private String businessName;

    @Column(name = "gst_no")
    private String gstNo;

    @Column(name = "is_primary", nullable = false)
    private Boolean isPrimary = false;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    @Column(name = "joining_date")
    private java.time.LocalDate joiningDate;

    @Column(name = "next_due_date")
    private java.time.LocalDate nextDueDate;

    @Column(name = "last_paid_date")
    private java.time.LocalDate lastPaidDate;

    @Column(name = "last_reminder_sent_date")
    private java.time.LocalDate lastReminderSentDate;

    @Column(name = "deposit_paid")
    private Double depositPaid = 0.0;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
