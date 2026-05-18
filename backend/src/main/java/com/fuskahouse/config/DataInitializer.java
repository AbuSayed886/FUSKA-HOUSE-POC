package com.fuskahouse.config;

import com.fuskahouse.entity.Role;
import com.fuskahouse.entity.User;
import com.fuskahouse.repository.RoleRepository;
import com.fuskahouse.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        ensureRoles();
        ensureUsers();
    }

    private void ensureRoles() {
        if (roleRepository.count() == 0) {
            roleRepository.saveAll(List.of(
                new Role(null, "ADMIN"),
                new Role(null, "CASHIER"),
                new Role(null, "KITCHEN")
            ));
            log.info("Roles seeded.");
        }
    }

    private void ensureUsers() {
        resetPassword("admin",    "admin123");
        resetPassword("cashier1", "cashier123");
        resetPassword("kitchen1", "kitchen123");
    }

    private void resetPassword(String username, String password) {
        userRepository.findByUsername(username).ifPresent(user -> {
            String newHash = passwordEncoder.encode(password);
            user.setPasswordHash(newHash);
            userRepository.save(user);
            log.info("Password reset for user: {}", username);
        });
    }
}
