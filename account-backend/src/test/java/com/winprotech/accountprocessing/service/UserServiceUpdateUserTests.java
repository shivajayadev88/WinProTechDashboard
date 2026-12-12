package com.winprotech.accountprocessing.service;

import com.winprotech.accountprocessing.dto.UpdateUserRequest;
import com.winprotech.accountprocessing.entity.AppUser;
import com.winprotech.accountprocessing.entity.UserTradingCompany;
import com.winprotech.accountprocessing.repository.AppUserRepository;
import com.winprotech.accountprocessing.repository.ClientTradingCompanyRepository;
import com.winprotech.accountprocessing.repository.UserRoleRepository;
import com.winprotech.accountprocessing.repository.UserTradingCompanyRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

class UserServiceUpdateUserTests {
    private AppUserRepository users;
    private UserTradingCompanyRepository userCompanies;
    private ClientTradingCompanyRepository clients;
    private UserRoleRepository roles;
    private UserService service;

    @BeforeEach
    void setUp() {
        users = mock(AppUserRepository.class);
        userCompanies = mock(UserTradingCompanyRepository.class);
        clients = mock(ClientTradingCompanyRepository.class);
        roles = mock(UserRoleRepository.class);
        service = new UserService(users, clients, roles, userCompanies,
                new com.winprotech.accountprocessing.config.LegacyCompatiblePasswordEncoder(
                        new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder(4)));
    }

    @Test
    void updatesSelectedUserAndOnlyAddsOrRemovesChangedCompanyAssociations() {
        AppUser selected = AppUser.builder().username("Jamie Lee")
                .email("jamie@example.com").password("stored")
                .clientName("Client A").role("Accountant").userStatus("Active").build();
        selected.setUserId(42L);
        when(users.findById(42L)).thenReturn(Optional.of(selected));
        when(users.save(any(AppUser.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(roles.existsByRoles("Senior Accountant")).thenReturn(true);
        when(clients.existsByClientNameAndTradingCompanyName("Client A", "Company B")).thenReturn(true);
        when(clients.existsByClientNameAndTradingCompanyName("Client A", "Company C")).thenReturn(true);
        when(userCompanies.findByUserIdOrderByTradingCompanyAsc(42L)).thenReturn(List.of(
                new UserTradingCompany(42L, "Company A"),
                new UserTradingCompany(42L, "Company B")));

        UpdateUserRequest request = new UpdateUserRequest();
        request.setUsername("Jamie Lee-Smith");
        request.setRole("Senior Accountant");
        request.setUserStatus("Inactive");
        request.setTradingCompanies(List.of("Company B", "Company C", "Company C"));

        var response = service.updateUser(42L, request);

        assertEquals(42L, response.getUserId());
        assertEquals("Senior Accountant", response.getRole());
        assertEquals("Inactive", response.getUserStatus());
        assertEquals(List.of("Company B", "Company C"), response.getTradingCompanies());
        verify(userCompanies).deleteUnselectedByUserId(42L, List.of("Company B", "Company C"));
        verify(userCompanies).save(argThat(link -> link.getUserId().equals(42L)
                && link.getTradingCompany().equals("Company C")));
        verify(userCompanies, never()).save(argThat(link -> link.getTradingCompany().equals("Company B")));
        verify(userCompanies, never()).deleteByUserId(42L);
        verify(users).findById(eq(42L));
        verify(users).save(selected);
    }
}
