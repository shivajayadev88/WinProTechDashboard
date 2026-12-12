package com.winprotech.accountprocessing.service;

import com.winprotech.accountprocessing.config.LegacyCompatiblePasswordEncoder;
import com.winprotech.accountprocessing.dto.ResetPasswordRequest;
import com.winprotech.accountprocessing.entity.AppUser;
import com.winprotech.accountprocessing.exception.PasswordResetException;
import com.winprotech.accountprocessing.repository.AppUserRepository;
import com.winprotech.accountprocessing.repository.ClientTradingCompanyRepository;
import com.winprotech.accountprocessing.repository.UserRoleRepository;
import com.winprotech.accountprocessing.repository.UserTradingCompanyRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

class UserServiceResetPasswordTests {
    private AppUserRepository users;
    private UserService service;
    private LegacyCompatiblePasswordEncoder encoder;

    @BeforeEach
    void setUp() {
        users = mock(AppUserRepository.class);
        encoder = new LegacyCompatiblePasswordEncoder(new BCryptPasswordEncoder(4));
        service = new UserService(users, mock(ClientTradingCompanyRepository.class),
                mock(UserRoleRepository.class), mock(UserTradingCompanyRepository.class), encoder);
    }

    @Test
    void activeUserWithCorrectCurrentPasswordGetsBcryptPasswordUpdate() {
        AppUser user = user("Active", "old-password");
        when(users.findByEmailForUpdate("person@example.com")).thenReturn(Optional.of(user));
        when(users.updatePasswordById(eq(7L), anyString())).thenReturn(1);

        service.resetPassword(request("old-password", "new-password", "new-password"));

        var hash = org.mockito.ArgumentCaptor.forClass(String.class);
        verify(users).updatePasswordById(eq(7L), hash.capture());
        assertNotEquals("new-password", hash.getValue());
        assertTrue(encoder.matches("new-password", hash.getValue()));
        assertFalse(encoder.matches("old-password", hash.getValue()));
        verify(users, never()).save(any());
    }

    @Test
    void rejectsUnregisteredEmailBeforeOtherChecks() {
        when(users.findByEmailForUpdate("person@example.com")).thenReturn(Optional.empty());
        assertMessage("Email ID does not exist. Please enter a registered email address.",
                request("wrong", "x", "y"));
        verify(users, never()).updatePasswordById(anyLong(), anyString());
    }

    @Test
    void rejectsInactiveAndOnHoldAccounts() {
        for (String status : new String[]{"Inactive", "On-Hold"}) {
            when(users.findByEmailForUpdate("person@example.com"))
                    .thenReturn(Optional.of(user(status, "old-password")));
            assertMessage("Your account is inactive or on hold. Please contact the administrator.",
                    request("bad", "new-password", "mismatch"));
        }
        verify(users, never()).updatePasswordById(anyLong(), anyString());
    }

    @Test
    void rejectsIncorrectCurrentPassword() {
        arrangeActiveUser("old-password");
        assertMessage("Current password is incorrect. Please enter the correct password.",
                request("wrong", "new-password", "mismatch"));
        verify(users, never()).updatePasswordById(anyLong(), anyString());
    }

    @Test
    void rejectsConfirmationMismatch() {
        arrangeActiveUser("old-password");
        assertMessage("New Password and Confirm Password do not match.",
                request("old-password", "new-password", "different"));
        verify(users, never()).updatePasswordById(anyLong(), anyString());
    }

    @Test
    void rejectsSamePasswordAndPasswordsOutsideExistingPolicy() {
        arrangeActiveUser("old-password");
        assertMessage("New Password must be different from the current password.",
                request("old-password", "old-password", "old-password"));
        assertMessage("Password must be between 4 and 128 characters.", request("old-password", "abc", "abc"));
        verify(users, never()).updatePasswordById(anyLong(), anyString());
    }

    private void arrangeActiveUser(String password) {
        when(users.findByEmailForUpdate("person@example.com"))
                .thenReturn(Optional.of(user("Active", password)));
    }

    private void assertMessage(String expected, ResetPasswordRequest request) {
        PasswordResetException exception = assertThrows(PasswordResetException.class,
                () -> service.resetPassword(request));
        assertEquals(expected, exception.getMessage());
    }

    private AppUser user(String status, String password) {
        AppUser user = AppUser.builder().email("person@example.com").username("person")
                .password(password).clientName("Client").role("User").userStatus(status).build();
        user.setUserId(7L);
        return user;
    }

    private ResetPasswordRequest request(String current, String next, String confirm) {
        ResetPasswordRequest request = new ResetPasswordRequest();
        request.setEmail(" PERSON@example.com ");
        request.setCurrentPassword(current);
        request.setNewPassword(next);
        request.setConfirmPassword(confirm);
        return request;
    }
}
