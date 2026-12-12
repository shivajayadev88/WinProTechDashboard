package com.winprotech.accountprocessing.service;

import com.winprotech.accountprocessing.dto.*;
import com.winprotech.accountprocessing.entity.AppUser;
import com.winprotech.accountprocessing.entity.UserTradingCompany;
import com.winprotech.accountprocessing.exception.*;
import com.winprotech.accountprocessing.repository.AppUserRepository;
import com.winprotech.accountprocessing.repository.ClientTradingCompanyRepository;
import com.winprotech.accountprocessing.repository.UserRoleRepository;
import com.winprotech.accountprocessing.repository.UserTradingCompanyRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class UserService {

    private static final Logger log = LoggerFactory.getLogger(UserService.class);

    private final AppUserRepository              userRepository;
    private final ClientTradingCompanyRepository clientRepo;
    private final UserRoleRepository             roleRepository;
    private final UserTradingCompanyRepository   utcRepository;
    private final PasswordEncoder                passwordEncoder;

    public UserService(AppUserRepository userRepository,
                       ClientTradingCompanyRepository clientRepo,
                       UserRoleRepository roleRepository,
                       UserTradingCompanyRepository utcRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository  = userRepository;
        this.clientRepo      = clientRepo;
        this.roleRepository  = roleRepository;
        this.utcRepository   = utcRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ── Create ────────────────────────────────────────────────────────────────

    @Transactional
    public UserResponse createUser(CreateUserRequest req) {
        if (userRepository.existsByUsername(req.getUsername()))
            throw new DuplicateResourceException("Username '" + req.getUsername() + "' is already taken.");
        if (userRepository.existsByEmail(req.getEmail()))
            throw new DuplicateResourceException("Email address is already registered.");
        if (!roleRepository.existsByRoles(req.getRole()))
            throw new InvalidClientCompanyException("Role '" + req.getRole() + "' does not exist.");

        List<ClientTradingCompanySelection> selections = validateAndNormaliseSelections(
                req.getClientTradingCompanies());

        // 1. Insert only the user's primary details.
        AppUser user = AppUser.builder()
                .username(req.getUsername().trim())
                .email(req.getEmail().trim().toLowerCase())
                .password(passwordEncoder.encode(req.getPassword()))
                .role(req.getRole().trim())
                .userStatus(req.getUserStatus() != null ? req.getUserStatus() : "Active")
                .build();

        AppUser saved = userRepository.save(user);

        // 2. Insert each client/company pair into the mapping table.
        saveCompanySelections(saved.getUserId(), selections);

        log.info("User created: id={} username={} companies={}",
                saved.getUserId(), saved.getUsername(), selections.size());
        return toResponseWithSelections(saved, selections);
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest req) {
        String email = req.getEmail() == null ? "" : req.getEmail().trim().toLowerCase();
        AppUser user = userRepository.findByEmailForUpdate(email)
                .orElseThrow(() -> new PasswordResetException(
                        "Email ID does not exist. Please enter a registered email address."));

        if (!"Active".equalsIgnoreCase(user.getUserStatus())) {
            throw new PasswordResetException(
                    "Your account is inactive or on hold. Please contact the administrator.");
        }
        if (req.getCurrentPassword() == null
                || !passwordEncoder.matches(req.getCurrentPassword(), user.getPassword())) {
            throw new PasswordResetException(
                    "Current password is incorrect. Please enter the correct password.");
        }
        if (req.getNewPassword() == null || !req.getNewPassword().equals(req.getConfirmPassword())) {
            throw new PasswordResetException("New Password and Confirm Password do not match.");
        }
        if (passwordEncoder.matches(req.getNewPassword(), user.getPassword())) {
            throw new PasswordResetException("New Password must be different from the current password.");
        }
        if (req.getNewPassword().length() < 4 || req.getNewPassword().length() > 128) {
            throw new PasswordResetException("Password must be between 4 and 128 characters.");
        }

        userRepository.updatePasswordById(user.getUserId(), passwordEncoder.encode(req.getNewPassword()));
    }

    // ── Read ──────────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::toResponseWithCompanies)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getFilteredUsers(String status, String client, String role) {
        String s = (status != null && !status.isBlank()) ? status : null;
        String c = (client != null && !client.isBlank()) ? client : null;
        String r = (role   != null && !role.isBlank())   ? role   : null;
        return userRepository.findByFilters(s, c, r).stream()
                .map(this::toResponseWithCompanies)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id) {
        return toResponseWithCompanies(findOrThrow(id));
    }

    @Transactional(readOnly = true)
    public UserResponse getUserByUsername(String username) {
        AppUser user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return toResponseWithCompanies(user);
    }

    @Transactional(readOnly = true)
    public UserResponse getUserByEmail(String email) {
        AppUser user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return toResponseWithCompanies(user);
    }

    // ── Update ────────────────────────────────────────────────────────────────

    @Transactional
    public UserResponse updateUser(Long id, UpdateUserRequest req) {
        AppUser user = findOrThrow(id);

        // Update username if provided
        if (req.getUsername() != null && !req.getUsername().isBlank()
                && !req.getUsername().trim().equals(user.getUsername())) {
            if (userRepository.existsByUsername(req.getUsername().trim()))
                throw new DuplicateResourceException("Username '" + req.getUsername().trim() + "' is already taken.");
            user.setUsername(req.getUsername().trim());
        }

        if (req.getEmail() != null && !req.getEmail().isBlank()
                && !req.getEmail().equalsIgnoreCase(user.getEmail())) {
            if (userRepository.existsByEmail(req.getEmail()))
                throw new DuplicateResourceException("Email address is already in use.");
            user.setEmail(req.getEmail().trim().toLowerCase());
        }
        if (req.getPassword() != null && !req.getPassword().isBlank())
            user.setPassword(passwordEncoder.encode(req.getPassword()));
        if (req.getRole() != null && !req.getRole().isBlank()) {
            if (!roleRepository.existsByRoles(req.getRole()))
                throw new InvalidClientCompanyException("Role '" + req.getRole() + "' does not exist.");
            user.setRole(req.getRole().trim());
        }

        List<UserTradingCompany> existingRows = utcRepository.findByUserIdOrderByTradingCompanyAsc(user.getUserId());
        List<ClientTradingCompanySelection> existingSelections = existingRows.stream()
                .map(row -> new ClientTradingCompanySelection(row.getClientName(), row.getTradingCompany()))
                .collect(Collectors.toList());
        List<String> companies = null;
        List<ClientTradingCompanySelection> updatedSelections = null;
        boolean clientChanged = false;
        if (req.getClientTradingCompanies() != null) {
            updatedSelections = validateAndNormaliseSelections(req.getClientTradingCompanies());
            Set<String> requestedPairs = updatedSelections.stream()
                    .map(selection -> selection.getClientName().toLowerCase() + "\u0000"
                            + selection.getTradingCompanyName().toLowerCase())
                    .collect(Collectors.toSet());
            existingRows.stream()
                    .filter(row -> !requestedPairs.contains(
                            (row.getClientName() == null ? "" : row.getClientName().toLowerCase()) + "\u0000"
                                    + row.getTradingCompany().toLowerCase()))
                    .forEach(utcRepository::delete);
            Set<String> existingPairs = existingRows.stream()
                    .filter(row -> row.getClientName() != null)
                    .map(row -> row.getClientName().toLowerCase() + "\u0000" + row.getTradingCompany().toLowerCase())
                    .collect(Collectors.toSet());
            updatedSelections.stream()
                    .filter(selection -> !existingPairs.contains(
                            selection.getClientName().toLowerCase() + "\u0000"
                                    + selection.getTradingCompanyName().toLowerCase()))
                    .forEach(selection -> utcRepository.save(new UserTradingCompany(
                            user.getUserId(), selection.getClientName(), selection.getTradingCompanyName())));
        } else {
            String effectiveClient = (req.getClientName() != null && !req.getClientName().isBlank())
                    ? req.getClientName().trim()
                    : existingSelections.stream().findFirst().map(ClientTradingCompanySelection::getClientName)
                            .filter(client -> client != null && !client.isBlank())
                            .orElse(user.getClientName() == null ? "" : user.getClientName());
            user.setClientName(effectiveClient);
            clientChanged = req.getClientName() != null && !req.getClientName().isBlank()
                    && existingSelections.stream().findFirst()
                            .map(selection -> selection.getClientName() == null
                                    || !selection.getClientName().equalsIgnoreCase(effectiveClient))
                            .orElse(true);
            if (req.getTradingCompanies() != null || clientChanged) {
                List<String> requestedCompanies = req.getTradingCompanies() != null
                        ? req.getTradingCompanies()
                        : existingSelections.stream().map(ClientTradingCompanySelection::getTradingCompanyName)
                                .collect(Collectors.toList());
                companies = validateAndNormaliseCompanies(effectiveClient, requestedCompanies);
                Set<String> existingCompanies = existingRows.stream()
                        .map(UserTradingCompany::getTradingCompany).collect(Collectors.toSet());
                utcRepository.deleteUnselectedByUserId(user.getUserId(), companies);
                companies.stream().filter(company -> !existingCompanies.contains(company))
                        .forEach(company -> utcRepository.save(
                                new UserTradingCompany(user.getUserId(), effectiveClient, company)));
                updatedSelections = companies.stream()
                        .map(company -> new ClientTradingCompanySelection(effectiveClient, company))
                        .collect(Collectors.toList());
            } else {
                companies = fetchCompanies(user.getUserId());
            }
        }

        if (req.getUserStatus() != null && !req.getUserStatus().isBlank())
            user.setUserStatus(req.getUserStatus());

        AppUser saved = userRepository.save(user);
        log.info("User updated: id={}", saved.getUserId());
        if (updatedSelections != null)
            return toResponseWithSelections(saved, updatedSelections);
        return toResponseWithCompanies(saved);
    }

    // ── Status ────────────────────────────────────────────────────────────────

    @Transactional
    public UserResponse updateStatus(Long id, String newStatus) {
        AppUser user = findOrThrow(id);
        user.setUserStatus(newStatus);
        return toResponseWithCompanies(userRepository.save(user));
    }

    // ── Delete ────────────────────────────────────────────────────────────────

    @Transactional
    public void deleteUser(Long id) {
        // FK ON DELETE CASCADE removes user_trading_companies rows automatically
        userRepository.delete(findOrThrow(id));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private AppUser findOrThrow(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User with id " + id + " not found."));
    }

    /**
     * Validates every company against client_trading_companies and returns
     * a deduplicated, trimmed list. Throws if any company is invalid.
     */
    private List<String> validateAndNormaliseCompanies(String clientName, List<String> companies) {
        if (companies == null || companies.isEmpty())
            throw new InvalidClientCompanyException("At least one trading company is required.");

        return companies.stream()
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .peek(company -> {
                    if (!clientRepo.existsByClientNameAndTradingCompanyName(clientName, company)) {
                        throw new InvalidClientCompanyException(
                            "Trading company '" + company +
                            "' does not exist for client '" + clientName + "'.");
                    }
                })
                .collect(Collectors.toList());
    }

    private List<ClientTradingCompanySelection> validateAndNormaliseSelections(
            List<ClientTradingCompanySelection> selections) {
        if (selections == null || selections.isEmpty())
            throw new InvalidClientCompanyException("At least one Client and Trading Company combination is required.");
        Set<String> seen = new HashSet<>();
        return selections.stream().map(selection -> {
            String client = selection.getClientName().trim();
            String company = selection.getTradingCompanyName().trim();
            String key = client.toLowerCase() + "\u0000" + company.toLowerCase();
            if (!seen.add(key))
                throw new InvalidClientCompanyException("Duplicate Client and Trading Company combinations are not allowed.");
            if (!clientRepo.existsByClientNameAndTradingCompanyName(client, company))
                throw new InvalidClientCompanyException("Trading company '" + company + "' does not exist for client '" + client + "'.");
            return new ClientTradingCompanySelection(client, company);
        }).collect(Collectors.toList());
    }

    /** Insert each company into user_trading_companies. */
    private void saveCompanies(Long userId, String clientName, List<String> companies) {
        companies.forEach(company ->
            utcRepository.save(new UserTradingCompany(userId, clientName, company))
        );
    }

    private void saveCompanySelections(Long userId, List<ClientTradingCompanySelection> selections) {
        selections.forEach(selection -> utcRepository.save(new UserTradingCompany(
                userId, selection.getClientName(), selection.getTradingCompanyName())));
    }

    /** Load the company names for a user from the mapping table. */
    private List<String> fetchCompanies(Long userId) {
        return utcRepository.findByUserIdOrderByClientNameAscTradingCompanyAsc(userId)
                .stream()
                .map(UserTradingCompany::getTradingCompany)
                .collect(Collectors.toList());
    }

    private List<ClientTradingCompanySelection> fetchCompanySelections(Long userId) {
        return utcRepository.findByUserIdOrderByClientNameAscTradingCompanyAsc(userId).stream()
                .map(row -> new ClientTradingCompanySelection(row.getClientName(), row.getTradingCompany()))
                .collect(Collectors.toList());
    }

    /** Build a UserResponse including companies from the mapping table. */
    private UserResponse toResponseWithCompanies(AppUser u) {
        List<ClientTradingCompanySelection> selections = fetchCompanySelections(u.getUserId());
        return toResponseWithSelections(u, selections);
    }

    private static UserResponse toResponseWithSelections(
            AppUser u, List<ClientTradingCompanySelection> selections) {
        return UserResponse.builder()
                .userId(u.getUserId()).username(u.getUsername()).email(u.getEmail())
                .clientName(selections.stream().findFirst().map(ClientTradingCompanySelection::getClientName).orElse(null))
                .tradingCompanies(selections.stream().map(ClientTradingCompanySelection::getTradingCompanyName).collect(Collectors.toList()))
                .clientTradingCompanies(selections)
                .role(u.getRole()).userStatus(u.getUserStatus()).createdAt(u.getCreatedAt()).updatedAt(u.getUpdatedAt())
                .build();
    }

    public static UserResponse toResponse(AppUser u, List<String> companies) {
        return UserResponse.builder()
                .userId(u.getUserId())
                .username(u.getUsername())
                .email(u.getEmail())
                .clientName(null)
                .tradingCompanies(companies)
                .role(u.getRole())
                .userStatus(u.getUserStatus())
                .createdAt(u.getCreatedAt())
                .updatedAt(u.getUpdatedAt())
                .build();
    }
}
