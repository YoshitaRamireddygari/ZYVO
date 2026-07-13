package com.example.zyvo_backend.models;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;

@Data
@Document(collection = "orders")
public class Order {
    @Id
    private String id;
    private String customerId;
    private String restaurantId;
    private String riderId;
    private List<OrderItem> items;
    private OrderStatus status;
    private double totalAmount;
    private String deliveryAddress;
    private double[] deliveryLocation; // [longitude, latitude]
    
    @org.springframework.data.annotation.CreatedDate
    private java.time.Instant createdAt;
}
