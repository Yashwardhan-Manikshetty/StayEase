package com.rental.system.repository;

import com.rental.system.entity.OwnerPaymentDetails;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface OwnerPaymentDetailsRepository extends JpaRepository<OwnerPaymentDetails, Long> {
    Optional<OwnerPaymentDetails> findByOwnerId(Long ownerId);
}
