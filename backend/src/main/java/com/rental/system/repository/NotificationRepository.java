package com.rental.system.repository;

import com.rental.system.entity.Notification;
import com.rental.system.entity.enums.RoleEnum;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByRecipientUserIdAndRecipientRoleOrderByCreatedAtDesc(Long userId, RoleEnum role);
    long countByRecipientUserIdAndRecipientRoleAndIsReadFalse(Long userId, RoleEnum role);
    Optional<Notification> findByIdAndRecipientUserIdAndRecipientRole(Long id, Long userId, RoleEnum role);
}
