package net.esfpp.backend.security;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.Collections;
import java.util.List;

public class JwtUserDetails implements UserDetails {

    private final Long id;
    private final String email;
    private final List<String> permissions;
    private final String role;
    private final Collection<? extends GrantedAuthority> authorities;

    public JwtUserDetails(Long id, String email, Collection<? extends GrantedAuthority> authorities, String role, List<String> permissions) {
        this.id = id;
        this.email = email;
        this.authorities = authorities;
        this.role = role;
        this.permissions = permissions != null ? permissions : Collections.emptyList();
    }

    public Long getId() {
        return id;
    }

    public String getRole() {
        return role;
    }

    public List<String> getPermissions() {
        return permissions;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getPassword() {
        return null;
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
