package com.fuskahouse.service;

import com.fuskahouse.dto.OrderRequest;
import com.fuskahouse.dto.OrderResponse;
import com.fuskahouse.entity.*;
import com.fuskahouse.exception.BadRequestException;
import com.fuskahouse.exception.ResourceNotFoundException;
import com.fuskahouse.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ItemRepository itemRepository;
    private final UserRepository userRepository;
    private final TokenRepository tokenRepository;
    private final PaymentRepository paymentRepository;

    @Transactional
    public OrderResponse createOrder(OrderRequest request) {
        // Get current cashier
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User cashier = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Generate token number for today
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = LocalDate.now().atTime(LocalTime.MAX);
        int maxToken = orderRepository.findMaxTokenNumberForDate(startOfDay, endOfDay);
        String tokenNumber = String.format("F%03d", maxToken + 1);

        // Create order
        Order order = Order.builder()
                .tokenNumber(tokenNumber)
                .cashier(cashier)
                .totalAmount(BigDecimal.ZERO)
                .orderStatus("PENDING")
                .orderDate(LocalDateTime.now())
                .build();

        order = orderRepository.save(order);

        // Add order items
        BigDecimal total = BigDecimal.ZERO;
        for (OrderRequest.OrderItemRequest itemReq : request.getItems()) {
            Item item = itemRepository.findById(itemReq.getItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Item not found: " + itemReq.getItemId()));

            if (!item.getIsAvailable()) {
                throw new BadRequestException("Item not available: " + item.getItemName());
            }

            BigDecimal subtotal = item.getPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity()));

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .item(item)
                    .quantity(itemReq.getQuantity())
                    .unitPrice(item.getPrice())
                    .subtotal(subtotal)
                    .build();

            orderItemRepository.save(orderItem);
            total = total.add(subtotal);
        }

        // Update total
        order.setTotalAmount(total);
        order = orderRepository.save(order);

        // Create token
        Token token = Token.builder()
                .tokenNumber(tokenNumber)
                .order(order)
                .status("PENDING")
                .build();
        tokenRepository.save(token);

        // Create payment
        Payment payment = Payment.builder()
                .order(order)
                .amount(total)
                .paymentMethod(request.getPaymentMethod())
                .paymentStatus("PAID")
                .build();
        paymentRepository.save(payment);

        // Update order status
        order.setOrderStatus("CONFIRMED");
        orderRepository.save(order);

        return toResponse(order);
    }

    public List<OrderResponse> getTodayOrders() {
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = LocalDate.now().atTime(LocalTime.MAX);
        return orderRepository.findByOrderDateBetweenOrderByCreatedAtDesc(startOfDay, endOfDay).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public OrderResponse getOrderById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + id));
        return toResponse(order);
    }

    @Transactional
    public OrderResponse cancelOrder(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + id));

        if ("SERVED".equals(order.getOrderStatus())) {
            throw new BadRequestException("Cannot cancel a served order");
        }
        if ("CANCELLED".equals(order.getOrderStatus())) {
            throw new BadRequestException("Order is already cancelled");
        }

        order.setOrderStatus("CANCELLED");
        orderRepository.save(order);

        // Update token status
        tokenRepository.findByOrderId(id).ifPresent(token -> {
            token.setStatus("CANCELLED");
            tokenRepository.save(token);
        });

        return toResponse(order);
    }

    private OrderResponse toResponse(Order order) {
        List<OrderItem> items = orderItemRepository.findByOrderId(order.getId());
        Payment payment = paymentRepository.findByOrderId(order.getId()).orElse(null);

        return OrderResponse.builder()
                .id(order.getId())
                .tokenNumber(order.getTokenNumber())
                .cashierName(order.getCashier().getFullName())
                .totalAmount(order.getTotalAmount())
                .orderStatus(order.getOrderStatus())
                .paymentMethod(payment != null ? payment.getPaymentMethod() : null)
                .paymentStatus(payment != null ? payment.getPaymentStatus() : null)
                .orderDate(order.getOrderDate())
                .items(items.stream().map(oi -> OrderResponse.OrderItemResponse.builder()
                        .itemId(oi.getItem().getId())
                        .itemName(oi.getItem().getItemName())
                        .quantity(oi.getQuantity())
                        .unitPrice(oi.getUnitPrice())
                        .subtotal(oi.getSubtotal())
                        .build()).collect(Collectors.toList()))
                .build();
    }
}
