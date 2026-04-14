package com.rental.system.entity;

import com.rental.system.entity.enums.ExitRequestStatusEnum;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "exit_request", indexes = {
    @Index(name = "idx_exit_request_tenant_id", columnList = "tenant_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExitRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @Column(name = "leave_date", nullable = false)
    private LocalDate leaveDate;

    @Column(name = "upi_id", nullable = false)
    private String upiId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ExitRequestStatusEnum status = ExitRequestStatusEnum.PENDING;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
