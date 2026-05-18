package com.fuskahouse.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DailySalesReport {
    private String date;
    private long totalOrders;
    private BigDecimal totalSales;
    private List<ItemSales> itemSales;
    private List<PaymentSummary> paymentSummary;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ItemSales {
        private String itemName;
        private long quantitySold;
        private BigDecimal totalAmount;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PaymentSummary {
        private String method;
        private long count;
        private BigDecimal totalAmount;
    }
}
