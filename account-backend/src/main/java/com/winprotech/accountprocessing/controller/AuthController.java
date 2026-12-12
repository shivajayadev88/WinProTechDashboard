package com.winprotech.accountprocessing.controller;

import com.winprotech.accountprocessing.dto.ApiResponse;
import com.winprotech.accountprocessing.dto.LoginRequest;
import com.winprotech.accountprocessing.dto.ResetPasswordRequest;
import com.winprotech.accountprocessing.dto.UserResponse;
import com.winprotech.accountprocessing.entity.AppUser;
import com.winprotech.accountprocessing.repository.AppUserRepository;
import com.winprotech.accountprocessing.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    private final AuthenticationManager authenticationManager;
    private final AppUserRepository     userRepository;
    private final UserService           userService;

    public AuthController(AuthenticationManager authenticationManager,
                          AppUserRepository userRepository,
                          UserService userService) {
        this.authenticationManager = authenticationManager;
        this.userRepository        = userRepository;
        this.userService           = userService;
    }

    /** POST /api/auth/login */
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<UserResponse>> login(
            @Valid @RequestBody LoginRequest req,
            HttpServletRequest httpRequest) {

        String email = req.getEmail().trim().toLowerCase();

        try {
            Authentication auth = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, req.getPassword()));

            SecurityContext ctx = SecurityContextHolder.createEmptyContext();
            ctx.setAuthentication(auth);
            SecurityContextHolder.setContext(ctx);
            HttpSession session = httpRequest.getSession(true);
            session.setAttribute(
                    HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, ctx);

            log.info("Login successful: {}", email);
            return ResponseEntity.ok(ApiResponse.success("Login successful.",
                    userService.getUserByEmail(email)));

        } catch (DisabledException ex) {
            log.warn("Disabled account login attempt: {}", email);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.failure("Your account is inactive. Please contact the administrator."));

        } catch (LockedException ex) {
            log.warn("Locked account login attempt: {}", email);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.failure("Your account is currently on hold. Please contact the administrator."));

        } catch (BadCredentialsException ex) {
            log.warn("Bad credentials for: {}", email);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.failure("Invalid email or password. Please check your credentials and try again."));
        } catch (UsernameNotFoundException ex) {
            log.warn("Unknown account login attempt: {}", email);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.failure("Invalid email or password. Please check your credentials and try again."));
        }
    }

    /** GET /api/auth/me */
    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@RequestBody ResetPasswordRequest req) {
        userService.resetPassword(req);
        return ResponseEntity.ok(ApiResponse.success(
                "Your password has been reset successfully. Please login using your new password."));
    }

    /** GET /api/auth/me */
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> me(
            @AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails == null)
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.failure("Not authenticated."));

        Optional<AppUser> opt = userRepository.findByEmail(userDetails.getUsername());
        if (opt.isEmpty())
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.failure("User not found."));

        return ResponseEntity.ok(ApiResponse.success("User profile retrieved.",
                userService.getUserByEmail(userDetails.getUsername())));
    }

    /** POST /api/auth/logout */
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) session.invalidate();
        SecurityContextHolder.clearContext();
        log.info("User logged out.");
        return ResponseEntity.ok(ApiResponse.success("Logged out successfully."));
    }

    /** GET /api/auth/health */
    @GetMapping("/health")
    public ResponseEntity<ApiResponse<Map<String, String>>> health() {
        return ResponseEntity.ok(ApiResponse.success("Service is UP.",
                Map.of("status", "UP", "service", "WinProTech Account Processing API")));
    }
}
