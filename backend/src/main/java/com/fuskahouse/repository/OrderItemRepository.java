package com.fuskahouse.repository;

import com.fuskahouse.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    List<OrderItem> findByOrderId(Long orderId);

    @Query("SELECT oi.item.itemName, SUM(oi.quantity), SUM(oi.subtotal) FROM OrderItem oi " +
           "WHERE oi.order.orderDate BETWEEN :start AND :end AND oi.order.orderStatus <> 'CANCELLED' " +
           "GROUP BY oi.item.itemName ORDER BY SUM(oi.quantity) DESC")
    List<Object[]> findItemSalesByDate(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);
}
