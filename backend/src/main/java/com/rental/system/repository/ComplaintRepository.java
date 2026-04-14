package com.rental.system.repository;

import com.rental.system.entity.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    List<Complaint> findByTenantIdOrderByIdDesc(Long tenantId);
    
    @Query("SELECT c FROM Complaint c WHERE c.tenant.unit.property.owner.id = :ownerId ORDER BY c.id DESC")
    List<Complaint> findByOwnerId(@Param("ownerId") Long ownerId);
    
    Optional<Complaint> findByIdAndTenantId(Long id, Long tenantId);
    
    @Query("SELECT c FROM Complaint c WHERE c.id = :id AND c.tenant.unit.property.owner.id = :ownerId")
    Optional<Complaint> findByIdAndOwnerId(@Param("id") Long id, @Param("ownerId") Long ownerId);
}
