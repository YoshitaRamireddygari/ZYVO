package com.example.zyvo_backend.dto;

import com.example.zyvo_backend.models.OrderItem;
import lombok.Data;
import java.util.List;

@Data
public class OrderRequest {
    private String restaurantId;
    private List<OrderItem> items;
    private double totalAmount;
    private String deliveryAddress;
    private double[] deliveryLocation;
}
