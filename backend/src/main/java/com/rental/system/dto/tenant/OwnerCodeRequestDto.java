package com.rental.system.dto.tenant;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class OwnerCodeRequestDto {
    @NotBlank(message = "Owner code is required")
    private String ownerCode;
}
