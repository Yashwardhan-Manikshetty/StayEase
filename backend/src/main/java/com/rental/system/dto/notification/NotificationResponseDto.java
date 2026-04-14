package com.rental.system.dto.notification;

import com.rental.system.entity.enums.NotificationTypeEnum;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class NotificationResponseDto {
    private Long id;
    private String title;
    private String message;
    private NotificationTypeEnum type;
    private Long referenceId;
    private Boolean isRead;
    private LocalDateTime createdAt;
}
