package com.rental.system.controller;

import com.rental.system.dto.NotificationResponseDto;
import com.rental.system.entity.Notification;
import com.rental.system.entity.enums.RoleEnum;
import com.rental.system.exception.ResourceNotFoundException;
import com.rental.system.repository.NotificationRepository;
import com.rental.system.security.UserDetailsImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationRepository notificationRepository;

    @GetMapping
    public ResponseEntity<?> getMyNotifications(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        RoleEnum role = userDetails.getRole();
        List<Notification> rawList = notificationRepository.findByRecipientUserIdAndRecipientRoleOrderByCreatedAtDesc(userDetails.getId(), role);
        
        List<NotificationResponseDto> dtoList = rawList.stream().map(n -> {
            NotificationResponseDto dto = new NotificationResponseDto();
            dto.setId(n.getId());
            dto.setTitle(n.getTitle());
            dto.setMessage(n.getMessage());
            dto.setType(n.getNotificationType());
            dto.setReferenceId(n.getReferenceId());
            dto.setIsRead(n.getIsRead());
            dto.setCreatedAt(n.getCreatedAt());
            return dto;
        }).collect(Collectors.toList());

        long unreadCount = notificationRepository.countByRecipientUserIdAndRecipientRoleAndIsReadFalse(userDetails.getId(), role);

        return ResponseEntity.ok(Map.of(
            "success", true,
            "data", dtoList,
            "unreadCount", unreadCount
        ));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<?> markAsRead(@PathVariable Long id, @AuthenticationPrincipal UserDetailsImpl userDetails) {
        RoleEnum role = userDetails.getRole();
        Notification notification = notificationRepository.findByIdAndRecipientUserIdAndRecipientRole(id, userDetails.getId(), role)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        
        notification.setIsRead(true);
        notificationRepository.save(notification);
        
        return ResponseEntity.ok(Map.of("success", true, "message", "Marked as read"));
    }

    @PutMapping("/read-all")
    public ResponseEntity<?> markAllAsRead(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        RoleEnum role = userDetails.getRole();
        List<Notification> rawList = notificationRepository.findByRecipientUserIdAndRecipientRoleOrderByCreatedAtDesc(userDetails.getId(), role);
        
        for (Notification n : rawList) {
            if (!n.getIsRead()) {
                n.setIsRead(true);
            }
        }
        notificationRepository.saveAll(rawList);
        return ResponseEntity.ok(Map.of("success", true, "message", "All marked as read"));
    }
}
