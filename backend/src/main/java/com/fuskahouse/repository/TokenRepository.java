package com.fuskahouse.repository;

import com.fuskahouse.entity.Token;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface TokenRepository extends JpaRepository<Token, Long> {

    List<Token> findByCreatedAtBetweenOrderByCreatedAtAsc(LocalDateTime start, LocalDateTime end);

    List<Token> findByStatusInAndCreatedAtBetweenOrderByCreatedAtAsc(
            List<String> statuses, LocalDateTime start, LocalDateTime end);

    Optional<Token> findByOrderId(Long orderId);

    List<Token> findByStatusOrderByCreatedAtAsc(String status);
}
