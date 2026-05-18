package com.fuskahouse.repository;

import com.fuskahouse.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByOrderId(Long orderId);

    @Query("SELECT p.paymentMethod, COUNT(p), COALESCE(SUM(p.amount), 0) FROM Payment p " +
           "WHERE p.paidAt BETWEEN :start AND :end GROUP BY p.paymentMethod")
    List<Object[]> findPaymentSummaryByDate(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);
}
