package com.fuskahouse.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class TokenStatusUpdate {
    @NotBlank(message = "Status is required")
    private String status;
}
