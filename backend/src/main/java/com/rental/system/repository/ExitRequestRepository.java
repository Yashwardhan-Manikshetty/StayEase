package com.rental.system.repository;

import com.rental.system.entity.ExitRequest;
import com.rental.system.entity.enums.ExitRequestStatusEnum;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ExitRequestRepository extends JpaRepository<ExitRequest, Long> {

    // Tenant views their own request
    Optional<ExitRequest> findByTenantId(Long tenantId);

    // Check if tenant already has an active request
    boolean existsByTenantIdAndStatusIn(Long tenantId, List<ExitRequestStatusEnum> statuses);

    // Owner views all exit requests for their tenants
    @Query("SELECT e FROM ExitRequest e WHERE e.tenant.owner.id = :ownerId ORDER BY e.createdAt DESC")
    List<ExitRequest> findByOwnerId(@Param("ownerId") Long ownerId);

    // For the cron job: find approved requests whose leave date is today
    @Query("SELECT e FROM ExitRequest e WHERE e.status = 'APPROVED' AND e.leaveDate = :leaveDate")
    List<ExitRequest> findApprovedRequestsForDate(@Param("leaveDate") LocalDate leaveDate);

    // Owner approves a specific request (verifies ownership)
    @Query("SELECT e FROM ExitRequest e WHERE e.id = :id AND e.tenant.owner.id = :ownerId")
    Optional<ExitRequest> findByIdAndOwnerId(@Param("id") Long id, @Param("ownerId") Long ownerId);
}
