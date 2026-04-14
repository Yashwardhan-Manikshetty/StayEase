package com.rental.system.security;

import com.rental.system.entity.Owner;
import com.rental.system.entity.Tenant;
import com.rental.system.repository.OwnerRepository;
import com.rental.system.repository.TenantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@Transactional
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final OwnerRepository ownerRepository;
    private final TenantRepository tenantRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        Optional<Owner> owner = ownerRepository.findByEmail(email)
                .filter(o -> !Boolean.FALSE.equals(o.getIsActive()));
        if (owner.isPresent()) {
            return UserDetailsImpl.build(owner.get());
        }

        // Tenants can log in even if inactive so they can re-onboard via owner code
        Optional<Tenant> tenant = tenantRepository.findByEmail(email);
        if (tenant.isPresent()) {
            return UserDetailsImpl.build(tenant.get());
        }

        throw new UsernameNotFoundException("User Not Found with email: " + email);
    }
}
