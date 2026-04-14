package com.rental.system.dto.tenant;

import com.rental.system.entity.enums.GenderEnum;
import lombok.Data;

@Data
public class CoOccupantDto {
    private Long id;
    private String name;
    private Integer age;
    private GenderEnum gender;
    private String aadharBase64;
}
