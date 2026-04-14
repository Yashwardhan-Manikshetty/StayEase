package com.rental.system.repository;

import com.rental.system.entity.CoOccupant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CoOccupantRepository extends JpaRepository<CoOccupant, Long> {
    List<CoOccupant> findByTenantId(Long tenantId);
    
    long countByTenantId(Long tenantId);
    
    long countByTenantUnitId(Long unitId);
    
    void deleteByTenantId(Long tenantId);
}
