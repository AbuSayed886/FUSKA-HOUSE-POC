package com.fuskahouse.service;

import com.fuskahouse.dto.CreateUserRequest;
import com.fuskahouse.dto.UserDto;
import com.fuskahouse.entity.Role;
import com.fuskahouse.entity.User;
import com.fuskahouse.exception.BadRequestException;
import com.fuskahouse.exception.ResourceNotFoundException;
import com.fuskahouse.repository.RoleRepository;
import com.fuskahouse.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public UserDto createUser(CreateUserRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BadRequestException("Username already exists: " + request.getUsername());
        }

        Role role = roleRepository.findByRoleName(request.getRole())
                .orElseThrow(() -> new BadRequestException("Invalid role: " + request.getRole()));

        User user = User.builder()
                .username(request.getUsername())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .role(role)
                .isActive(true)
                .build();

        return toDto(userRepository.save(user));
    }

    public UserDto toggleUserStatus(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        user.setIsActive(!user.getIsActive());
        return toDto(userRepository.save(user));
    }

    private UserDto toDto(User user) {
        return UserDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .fullName(user.getFullName())
                .role(user.getRole().getRoleName())
                .isActive(user.getIsActive())
                .build();
    }
}
