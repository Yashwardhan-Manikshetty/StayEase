package com.rental.system.service;

import com.rental.system.dto.notification.NotificationResponseDto;
import java.util.List;

public interface NotificationService {
    List<NotificationResponseDto> getUserNotifications(Long userId, String role);
    long getUnreadCount(Long userId, String role);
    void markAsRead(Long userId, String role, Long notificationId);
    void markAllAsRead(Long userId, String role);
}
