package com.rental.system.service;

import com.rental.system.dto.complaint.ComplaintResponseDto;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface ComplaintService {
    ComplaintResponseDto submitComplaint(Long tenantId, String description, MultipartFile image);
    List<ComplaintResponseDto> getTenantComplaints(Long tenantId);
    List<ComplaintResponseDto> getOwnerComplaints(Long ownerId);
    ComplaintResponseDto updateComplaintStatus(Long ownerId, Long complaintId, String status);
}
