package com.rental.system.service;

import com.rental.system.dto.exit.ExitRequestResponseDto;

import java.time.LocalDate;
import java.util.List;

public interface ExitRequestService {

    /** Tenant submits a leave request */
    ExitRequestResponseDto submitExitRequest(Long tenantId, LocalDate leaveDate, String upiId);

    /** Tenant views their own current exit request status */
    ExitRequestResponseDto getMyExitRequest(Long tenantId);

    /** Owner views all exit requests for their tenants */
    List<ExitRequestResponseDto> getOwnerExitRequests(Long ownerId);

    /** Owner approves an exit request */
    ExitRequestResponseDto approveExitRequest(Long ownerId, Long requestId);
}
