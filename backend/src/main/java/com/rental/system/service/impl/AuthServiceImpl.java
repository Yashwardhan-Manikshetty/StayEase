package com.rental.system.service.impl;

import com.rental.system.dto.AuthResponse;
import com.rental.system.dto.LoginRequest;
import com.rental.system.dto.RegisterOwnerRequest;
import com.rental.system.dto.RegisterTenantRequest;
import com.rental.system.entity.Owner;
import com.rental.system.entity.Tenant;
import com.rental.system.exception.BadRequestException;
import com.rental.system.repository.OwnerRepository;
import com.rental.system.repository.TenantRepository;
import com.rental.system.security.JwtUtils;
import com.rental.system.security.UserDetailsImpl;
import com.rental.system.service.AuthService;
import com.rental.system.util.OwnerCodeGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final OwnerRepository ownerRepository;
    private final TenantRepository tenantRepository;
    private final PasswordEncoder encoder;
    private final JwtUtils jwtUtils;
    private final OwnerCodeGenerator ownerCodeGenerator;

    @Override
    public AuthResponse authenticateUser(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        String jwt = jwtUtils.generateJwtToken(userDetails);

        // Map Email safely ignoring getUsername() which maps to email for UserDetails
        String name = userDetails.getRole().name().equals("OWNER") ? 
            ownerRepository.findByEmail(loginRequest.getEmail()).get().getName() : 
            tenantRepository.findByEmail(loginRequest.getEmail()).get().getName();

        return new AuthResponse(
                jwt,
                userDetails.getId(),
                name,
                userDetails.getEmail(),
                userDetails.getRole(),
                userDetails.getOwnerCode()
        );
    }

    @Override
    public String registerOwner(RegisterOwnerRequest request) {
        if (ownerRepository.existsByEmail(request.getEmail()) || tenantRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Error: Email is already in use!");
        }
        if (ownerRepository.existsByPhone(request.getPhone()) || tenantRepository.existsByContactNo(request.getPhone())) {
            throw new BadRequestException("Error: Phone number is already in use!");
        }

        String uniqueOwnerCode = ownerCodeGenerator.generateUniqueOwnerCode(request.getName());

        Owner owner = new Owner();
        owner.setName(request.getName());
        owner.setEmail(request.getEmail());
        owner.setPhone(request.getPhone());
        owner.setPassword(encoder.encode(request.getPassword()));
        owner.setOwnerCode(uniqueOwnerCode);
        owner.setIsActive(true);

        ownerRepository.save(owner);
        return uniqueOwnerCode;
    }

    @Override
    public void registerTenant(RegisterTenantRequest request) {
        if (ownerRepository.existsByEmail(request.getEmail()) || tenantRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Error: Email is already in use!");
        }
        if (ownerRepository.existsByPhone(request.getPhone()) || tenantRepository.existsByContactNo(request.getPhone())) {
            throw new BadRequestException("Error: Phone number is already in use!");
        }

        Tenant tenant = new Tenant();
        tenant.setName(request.getName());
        tenant.setTenantUniqueId(generateUniqueTenantId(request.getName()));
        tenant.setEmail(request.getEmail());
        tenant.setContactNo(request.getPhone());
        tenant.setPassword(encoder.encode(request.getPassword()));
        tenant.setOwner(null); // Bind later
        tenant.setIsActive(true);
        tenant.setIsPrimary(false);

        tenantRepository.save(tenant);
    }

    private String generateUniqueTenantId(String fullName) {
        String p1 = "X", p2 = "X";
        if (fullName != null && !fullName.trim().isEmpty()) {
            String[] parts = fullName.trim().split("\\s+");
            p1 = parts[0].substring(0, 1).toUpperCase();
            if (parts.length > 1) {
                p2 = parts[parts.length - 1].substring(0, 1).toUpperCase();
            } else if (parts[0].length() > 1) {
                p2 = parts[0].substring(1, 2).toUpperCase();
            }
        }
        String uniqueId;
        java.util.Random rnd = new java.util.Random();
        do {
            int randomDigits = 100 + rnd.nextInt(900); // 3 digits
            uniqueId = p1 + p2 + randomDigits;
        } while (tenantRepository.existsByTenantUniqueId(uniqueId));
        return uniqueId;
    }
}
