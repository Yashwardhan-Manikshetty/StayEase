package com.rental.system.security;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.rental.system.entity.Owner;
import com.rental.system.entity.Tenant;
import com.rental.system.entity.enums.RoleEnum;
import lombok.AllArgsConstructor;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

@Getter
@AllArgsConstructor
public class UserDetailsImpl implements UserDetails {
    private Long id;
    private String email;
    @JsonIgnore
    private String password;
    private RoleEnum role;
    private String ownerCode;
    private Collection<? extends GrantedAuthority> authorities;

    public static UserDetailsImpl build(Owner owner) {
        List<GrantedAuthority> authorities = List.of(new SimpleGrantedAuthority("ROLE_" + RoleEnum.OWNER.name()));
        return new UserDetailsImpl(owner.getId(), owner.getEmail(), owner.getPassword(), RoleEnum.OWNER, owner.getOwnerCode(), authorities);
    }

    public static UserDetailsImpl build(Tenant tenant) {
        List<GrantedAuthority> authorities = List.of(new SimpleGrantedAuthority("ROLE_" + RoleEnum.TENANT.name()));
        return new UserDetailsImpl(tenant.getId(), tenant.getEmail(), tenant.getPassword(), RoleEnum.TENANT, null, authorities);
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}
