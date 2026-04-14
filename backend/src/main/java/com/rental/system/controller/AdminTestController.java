package com.rental.system.controller;

import com.rental.system.service.ScheduledTaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/test")
@RequiredArgsConstructor
public class AdminTestController {

    private final ScheduledTaskService scheduledTaskService;

    /**
     * Demo endpoint: Allows manually triggering the daily rent reminder task for a generic date.
     * Accessible to anyone for presentation purposes.
     * Example: /api/admin/test/trigger-reminders?date=2026-04-03
     */
    private final com.rental.system.repository.NotificationRepository notificationRepository;

    @PostMapping("/trigger-reminders")
    public ResponseEntity<?> triggerReminders(@RequestParam(value = "date", required = false) 
                                              @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        if (date == null) date = LocalDate.now();
        scheduledTaskService.processRentReminders(date);
        return ResponseEntity.ok(Map.of("success", true, "message", "Rent reminders fired for: " + date));
    }

    @PostMapping("/trigger-exit-reminders")
    public ResponseEntity<?> triggerExitReminders(@RequestParam(value = "date", required = false)
                                                  @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        if (date == null) date = LocalDate.now();
        scheduledTaskService.processExitReminders(date);
        return ResponseEntity.ok(Map.of("success", true, "message", "Exit reminders fired for: " + date));
    }


    @GetMapping("/debug-db")
    public ResponseEntity<?> debugDb() {
        try {
            var all = notificationRepository.findAll();
            return ResponseEntity.ok("Count: " + all.size() + ". First: " + (all.isEmpty() ? "none" : all.get(0).getTitle()));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error: " + e.getMessage() + "\n" + e.toString());
        }
    }

    @GetMapping("/debug-owner")
    public ResponseEntity<?> debugOwner(@RequestParam Long id) {
        try {
            var rawList = notificationRepository.findByRecipientUserIdAndRecipientRoleOrderByCreatedAtDesc(id, com.rental.system.entity.enums.RoleEnum.OWNER);
            var unreadCount = notificationRepository.countByRecipientUserIdAndRecipientRoleAndIsReadFalse(id, com.rental.system.entity.enums.RoleEnum.OWNER);
            return ResponseEntity.ok(java.util.Map.of("data", rawList, "unread", unreadCount));
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }
}
