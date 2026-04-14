package com.rental.system.repository;

import com.rental.system.entity.Unit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UnitRepository extends JpaRepository<Unit, Long> {
    List<Unit> findByPropertyId(Long propertyId);
    Optional<Unit> findByIdAndPropertyOwnerId(Long id, Long ownerId);
}
