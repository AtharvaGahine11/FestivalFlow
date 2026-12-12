package com.festivalflow.controller;

import com.festivalflow.entity.RoleEntity;
import com.festivalflow.entity.UserEntity;
import com.festivalflow.entity.VolunteerEntity;
import com.festivalflow.exception.ValidationException;
import com.festivalflow.repository.RoleRepository;
import com.festivalflow.repository.UserRepository;
import com.festivalflow.repository.VolunteerRepository;
import com.festivalflow.security.JwtService;
import com.festivalflow.service.FestivalDataService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    public record LoginRequest(@NotBlank String username, @NotBlank String password) {}
    public record RegisterRequest(
            @NotBlank String username,
            @NotBlank String email,
            @NotBlank String password,
            @NotBlank String fullName
    ) {}

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final VolunteerRepository volunteerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final FestivalDataService dataService;

    public AuthController(
            AuthenticationManager authenticationManager,
            UserRepository userRepository,
            RoleRepository roleRepository,
            VolunteerRepository volunteerRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            FestivalDataService dataService
    ) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.volunteerRepository = volunteerRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.dataService = dataService;
    }

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody LoginRequest req) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.username(), req.password())
        );
        UserEntity user = userRepository.findByUsername(req.username())
                .orElseThrow(() -> new ValidationException("Invalid credentials"));
        String token = jwtService.generateToken(user.getId(), user.getUsername(), user.getRole().getName());
        return Map.of(
                "token", token,
                "userId", user.getId(),
                "username", user.getUsername(),
                "fullName", user.getFullName(),
                "email", user.getEmail(),
                "role", user.getRole().getName()
        );
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@Valid @RequestBody RegisterRequest req) {
        if (userRepository.findByUsername(req.username()).isPresent()) {
            throw new ValidationException("Username already taken: " + req.username());
        }
        if (userRepository.findByEmail(req.email()).isPresent()) {
            throw new ValidationException("Email already registered: " + req.email());
        }
        RoleEntity volRole = roleRepository.findByName("ROLE_VOLUNTEER")
                .orElseThrow(() -> new ValidationException("ROLE_VOLUNTEER not initialized"));

        UserEntity u = new UserEntity();
        u.setId("u-" + UUID.randomUUID().toString().substring(0, 8));
        u.setUsername(req.username());
        u.setEmail(req.email());
        u.setFullName(req.fullName());
        u.setPasswordHash(passwordEncoder.encode(req.password()));
        u.setRole(volRole);
        u.setEnabled(true);
        userRepository.save(u);

        String activeFestId = dataService.getActiveFestival().getId();
        VolunteerEntity v = volunteerRepository.findByFestivalId(activeFestId).stream()
                .filter(existing -> existing.getEmail() != null && existing.getEmail().equalsIgnoreCase(req.email()))
                .findFirst()
                .orElseGet(() -> {
                    VolunteerEntity created = new VolunteerEntity();
                    created.setId("v-" + UUID.randomUUID().toString().substring(0, 6));
                    created.setFestivalId(activeFestId);
                    created.setFullName(req.fullName());
                    created.setEmail(req.email());
                    created.setExperienceLevel("Junior");
                    created.setAvailability("Full Day");
                    created.setAccountStatus("Active");
                    created.setAttendanceStatus("Pending");
                    return created;
                });
        v.setUserId(u.getId());
        volunteerRepository.save(v);

        String token = jwtService.generateToken(u.getId(), u.getUsername(), volRole.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "token", token,
                "userId", u.getId(),
                "username", u.getUsername(),
                "fullName", u.getFullName(),
                "email", u.getEmail(),
                "role", volRole.getName()
        ));
    }

    @GetMapping("/me")
    public Map<String, Object> me(Authentication auth) {
        UserEntity user = userRepository.findByUsername(auth.getName())
                .orElseThrow(() -> new ValidationException("User not found"));
        return Map.of(
                "userId", user.getId(),
                "username", user.getUsername(),
                "fullName", user.getFullName(),
                "email", user.getEmail(),
                "role", user.getRole().getName()
        );
    }

    @GetMapping("/demo-accounts")
    public List<Map<String, String>> demoAccounts() {
        return List.of(
                Map.of("role", "ADMIN", "username", "admin", "label", "Festival Director (Admin)"),
                Map.of("role", "TEAM_LEADER", "username", "leader", "label", "Stage Operations Lead (Team Leader)"),
                Map.of("role", "VOLUNTEER", "username", "atharva", "label", "Atharva (Volunteer)")
        );
    }
}
