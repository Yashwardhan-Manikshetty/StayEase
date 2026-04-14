package com.rental.system.controller;

import com.rental.system.dto.ApiResponse;
import com.rental.system.dto.AuthResponse;
import com.rental.system.dto.LoginRequest;
import com.rental.system.dto.RegisterOwnerRequest;
import com.rental.system.dto.RegisterTenantRequest;
import com.rental.system.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@CrossOrigin("*")
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Endpoints for Owner/Tenant registration & login")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    @Operation(summary = "Authenticate user and return JWT", description = "Login for both owner and tenant")
    public ResponseEntity<ApiResponse<AuthResponse>> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        AuthResponse response = authService.authenticateUser(loginRequest);
        return ResponseEntity.ok(ApiResponse.success("User logged in successfully!", response));
    }

    @PostMapping("/register/owner")
    @Operation(summary = "Register an Owner", description = "Registers owner and generates unique owner_code")
    public ResponseEntity<ApiResponse<java.util.Map<String, String>>> registerOwner(@Valid @RequestBody RegisterOwnerRequest request) {
        String ownerCode = authService.registerOwner(request);
        return ResponseEntity.ok(ApiResponse.success("Owner registered successfully!", java.util.Map.of("ownerCode", ownerCode)));
    }

    @PostMapping("/register/tenant")
    @Operation(summary = "Register a Tenant", description = "Tenant registers without joining an owner yet")
    public ResponseEntity<ApiResponse<Void>> registerTenant(@Valid @RequestBody RegisterTenantRequest request) {
        authService.registerTenant(request);
        return ResponseEntity.ok(ApiResponse.success("Tenant registered successfully!", null));
    }
}
