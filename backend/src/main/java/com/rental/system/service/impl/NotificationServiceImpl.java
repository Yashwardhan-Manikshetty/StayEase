package com.rental.system.service.impl;

import com.rental.system.dto.notification.NotificationResponseDto;
import com.rental.system.entity.Notification;
import com.rental.system.entity.enums.RoleEnum;
import com.rental.system.exception.BadRequestException;
import com.rental.system.exception.ResourceNotFoundException;
import com.rental.system.repository.NotificationRepository;
import com.rental.system.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;

    private RoleEnum parseRole(String role) {
        try {
            return RoleEnum.valueOf(role.toUpperCase());
        } catch(Exception e) {
            throw new BadRequestException("Invalid role");
        }
    }

    @Override
    public List<NotificationResponseDto> getUserNotifications(Long userId, String role) {
        RoleEnum roleEnum = parseRole(role);
        return notificationRepository.findByRecipientUserIdAndRecipientRoleOrderByCreatedAtDesc(userId, roleEnum)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Override
    public long getUnreadCount(Long userId, String role) {
        return notificationRepository.countByRecipientUserIdAndRecipientRoleAndIsReadFalse(userId, parseRole(role));
    }

    @Override
    public void markAsRead(Long userId, String role, Long notificationId) {
        Notification n = notificationRepository.findByIdAndRecipientUserIdAndRecipientRole(notificationId, userId, parseRole(role))
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found for user"));
        n.setIsRead(true);
        notificationRepository.save(n);
    }

    @Override
    public void markAllAsRead(Long userId, String role) {
        List<Notification> unread = notificationRepository.findByRecipientUserIdAndRecipientRoleOrderByCreatedAtDesc(userId, parseRole(role))
                .stream().filter(n -> !n.getIsRead()).collect(Collectors.toList());
        unread.forEach(n -> n.setIsRead(true));
        notificationRepository.saveAll(unread);
    }

    private NotificationResponseDto mapToResponse(Notification n) {
        NotificationResponseDto d = new NotificationResponseDto();
        d.setId(n.getId());
        d.setTitle(n.getTitle());
        d.setMessage(n.getMessage());
        d.setType(n.getNotificationType());
        d.setReferenceId(n.getReferenceId());
        d.setIsRead(n.getIsRead());
        d.setCreatedAt(n.getCreatedAt());
        return d;
    }
}
