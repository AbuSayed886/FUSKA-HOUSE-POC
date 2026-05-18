package com.fuskahouse.service;

import com.fuskahouse.dto.DailySalesReport;
import com.fuskahouse.repository.OrderItemRepository;
import com.fuskahouse.repository.OrderRepository;
import com.fuskahouse.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PaymentRepository paymentRepository;

    public DailySalesReport getDailyReport(LocalDate date) {
        if (date == null) date = LocalDate.now();

        LocalDateTime start = date.atStartOfDay();
        LocalDateTime end = date.atTime(LocalTime.MAX);

        long totalOrders = orderRepository.countOrdersByDate(start, end);
        BigDecimal totalSales = orderRepository.sumTotalSalesByDate(start, end);

        List<Object[]> itemData = orderItemRepository.findItemSalesByDate(start, end);
        List<DailySalesReport.ItemSales> itemSales = itemData.stream()
                .map(row -> DailySalesReport.ItemSales.builder()
                        .itemName((String) row[0])
                        .quantitySold((Long) row[1])
                        .totalAmount((BigDecimal) row[2])
                        .build())
                .collect(Collectors.toList());

        List<Object[]> paymentData = paymentRepository.findPaymentSummaryByDate(start, end);
        List<DailySalesReport.PaymentSummary> paymentSummary = paymentData.stream()
                .map(row -> DailySalesReport.PaymentSummary.builder()
                        .method((String) row[0])
                        .count((Long) row[1])
                        .totalAmount((BigDecimal) row[2])
                        .build())
                .collect(Collectors.toList());

        return DailySalesReport.builder()
                .date(date.format(DateTimeFormatter.ISO_DATE))
                .totalOrders(totalOrders)
                .totalSales(totalSales != null ? totalSales : BigDecimal.ZERO)
                .itemSales(itemSales)
                .paymentSummary(paymentSummary)
                .build();
    }
}
