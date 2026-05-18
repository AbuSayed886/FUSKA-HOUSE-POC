package com.fuskahouse.repository;

import com.fuskahouse.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByOrderDateBetweenOrderByCreatedAtDesc(LocalDateTime start, LocalDateTime end);

    @Query("SELECT COALESCE(MAX(CAST(SUBSTRING(o.tokenNumber, 2, 10) AS int)), 0) FROM Order o WHERE o.orderDate BETWEEN :start AND :end")
    int findMaxTokenNumberForDate(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.orderDate BETWEEN :start AND :end")
    long countOrdersByDate(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.orderDate BETWEEN :start AND :end AND o.orderStatus <> 'CANCELLED'")
    java.math.BigDecimal sumTotalSalesByDate(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);
}
