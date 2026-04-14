package com.rental.system.repository;

import com.rental.system.entity.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TenantRepository extends JpaRepository<Tenant, Long> {
    Optional<Tenant> findByEmail(String email);
    boolean existsByEmail(String email);
    boolean existsByContactNo(String contactNo);
    boolean existsByTenantUniqueId(String tenantUniqueId);
    List<Tenant> findByOwnerId(Long ownerId);
    Optional<Tenant> findByIdAndOwnerId(Long id, Long ownerId);
    
    // For unit occupancy checks
    long countByUnitIdAndIsActiveTrue(Long unitId);
    boolean existsByUnitIdAndIsPrimaryTrueAndIsActiveTrue(Long unitId);

    // For automated reminders
    List<Tenant> findByIsActiveTrueAndNextDueDate(java.time.LocalDate date);
    List<Tenant> findByIsActiveTrueAndNextDueDateBetween(java.time.LocalDate startDate, java.time.LocalDate endDate);
}
