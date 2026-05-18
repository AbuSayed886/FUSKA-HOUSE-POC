package com.fuskahouse.service;

import com.fuskahouse.dto.TokenDto;
import com.fuskahouse.entity.Order;
import com.fuskahouse.entity.Token;
import com.fuskahouse.exception.BadRequestException;
import com.fuskahouse.exception.ResourceNotFoundException;
import com.fuskahouse.repository.OrderRepository;
import com.fuskahouse.repository.TokenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TokenService {

    private final TokenRepository tokenRepository;
    private final OrderRepository orderRepository;

    // Valid status transitions
    private static final Map<String, String> VALID_TRANSITIONS = new HashMap<>() {{
        put("PENDING", "PREPARING");
        put("PREPARING", "READY");
        put("READY", "SERVED");
    }};

    public List<TokenDto> getTodayTokens() {
        LocalDateTime start = LocalDate.now().atStartOfDay();
        LocalDateTime end = LocalDate.now().atTime(LocalTime.MAX);
        return tokenRepository.findByCreatedAtBetweenOrderByCreatedAtAsc(start, end).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public Map<String, List<TokenDto>> getKitchenBoard() {
        LocalDateTime start = LocalDate.now().atStartOfDay();
        LocalDateTime end = LocalDate.now().atTime(LocalTime.MAX);

        List<String> activeStatuses = Arrays.asList("PENDING", "PREPARING", "READY");
        List<Token> tokens = tokenRepository.findByStatusInAndCreatedAtBetweenOrderByCreatedAtAsc(
                activeStatuses, start, end);

        Map<String, List<TokenDto>> board = new HashMap<>();
        board.put("PENDING", tokens.stream()
                .filter(t -> "PENDING".equals(t.getStatus()))
                .map(this::toDto).collect(Collectors.toList()));
        board.put("PREPARING", tokens.stream()
                .filter(t -> "PREPARING".equals(t.getStatus()))
                .map(this::toDto).collect(Collectors.toList()));
        board.put("READY", tokens.stream()
                .filter(t -> "READY".equals(t.getStatus()))
                .map(this::toDto).collect(Collectors.toList()));

        return board;
    }

    @Transactional
    public TokenDto updateStatus(Long id, String newStatus) {
        Token token = tokenRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Token not found: " + id));

        if ("CANCELLED".equals(token.getStatus())) {
            throw new BadRequestException("Cannot update a cancelled token");
        }
        if ("SERVED".equals(token.getStatus())) {
            throw new BadRequestException("Token is already served");
        }

        String expectedNext = VALID_TRANSITIONS.get(token.getStatus());
        if (expectedNext == null || !expectedNext.equals(newStatus)) {
            throw new BadRequestException("Invalid status transition: " + token.getStatus() + " -> " + newStatus);
        }

        token.setStatus(newStatus);
        tokenRepository.save(token);

        // Update order status to match
        Order order = orderRepository.findById(token.getOrder().getId()).orElseThrow();
        order.setOrderStatus(newStatus);
        orderRepository.save(order);

        return toDto(token);
    }

    private TokenDto toDto(Token token) {
        Order order = token.getOrder();

        List<TokenDto.TokenItemLine> items = order.getOrderItems().stream()
                .map(oi -> TokenDto.TokenItemLine.builder()
                        .itemName(oi.getItem().getItemName())
                        .quantity(oi.getQuantity())
                        .build())
                .collect(Collectors.toList());

        return TokenDto.builder()
                .id(token.getId())
                .tokenNumber(token.getTokenNumber())
                .orderId(order.getId())
                .status(token.getStatus())
                .createdAt(token.getCreatedAt())
                .updatedAt(token.getUpdatedAt())
                .totalAmount(order.getTotalAmount())
                .items(items)
                .build();
    }
}
