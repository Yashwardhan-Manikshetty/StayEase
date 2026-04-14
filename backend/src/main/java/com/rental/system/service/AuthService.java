package com.rental.system.service;

import com.rental.system.dto.AuthResponse;
import com.rental.system.dto.LoginRequest;
import com.rental.system.dto.RegisterOwnerRequest;
import com.rental.system.dto.RegisterTenantRequest;

public interface AuthService {
    AuthResponse authenticateUser(LoginRequest loginRequest);
    String registerOwner(RegisterOwnerRequest request);
    void registerTenant(RegisterTenantRequest request);
}
