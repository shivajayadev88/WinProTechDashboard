package com.winprotech.accountprocessing.service;

import com.winprotech.accountprocessing.entity.AppUser;
import com.winprotech.accountprocessing.repository.AppUserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AppUserDetailsService implements UserDetailsService {

    private static final Logger log = LoggerFactory.getLogger(AppUserDetailsService.class);
    private final AppUserRepository userRepository;

    public AppUserDetailsService(AppUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        AppUser user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new UsernameNotFoundException("No account for: " + email));

        boolean active = "Active".equalsIgnoreCase(user.getUserStatus());
        boolean onHold = "On-Hold".equalsIgnoreCase(user.getUserStatus());

        log.debug("Loading user: email={} status={}", email, user.getUserStatus());

        // Strip a legacy {noop} marker before passing the row to the
        // legacy-compatible encoder, which still verifies existing passwords.
        String storedPassword = user.getPassword();
        if (storedPassword != null && storedPassword.startsWith("{noop}")) {
            storedPassword = storedPassword.substring("{noop}".length());
        }

        return User.builder()
                .username(user.getEmail())
                .password(storedPassword)
                .authorities(List.of(new SimpleGrantedAuthority(
                        "ROLE_" + user.getRole().toUpperCase().replace(" ", "_"))))
                .disabled(!active)
                .accountExpired(false)
                .credentialsExpired(false)
                .accountLocked(onHold)
                .build();
    }
}
