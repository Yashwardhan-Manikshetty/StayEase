package com.rental.system.repository;

import com.rental.system.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByTenantIdOrderByIdDesc(Long tenantId);
    
    @Query("SELECT p FROM Payment p WHERE p.tenant.owner.id = :ownerId ORDER BY p.id DESC")
    List<Payment> findByOwnerId(@Param("ownerId") Long ownerId);

    @Query("SELECT COALESCE(SUM(p.amount), 0.0) FROM Payment p " +
           "WHERE p.tenant.id = :tenantId AND p.status = 'APPROVED' " +
           "AND p.paymentType != 'SECURITY_DEPOSIT' " +
           "AND p.rentDate BETWEEN :startDate AND :endDate")
    Double sumApprovedRentForMonth(@Param("tenantId") Long tenantId,
                                   @Param("startDate") LocalDate startDate,
                                   @Param("endDate") LocalDate endDate);
    
    Optional<Payment> findByIdAndTenantId(Long id, Long tenantId);
    
    @Query("SELECT p FROM Payment p WHERE p.id = :id AND p.tenant.owner.id = :ownerId")
    Optional<Payment> findByIdAndOwnerId(@Param("id") Long id, @Param("ownerId") Long ownerId);

    boolean existsByTenantIdAndPaymentTypeAndStatus(Long tenantId, com.rental.system.entity.enums.PaymentTypeEnum paymentType, com.rental.system.entity.enums.PaymentStatusEnum status);

    boolean existsByTransactionId(String transactionId);
}
