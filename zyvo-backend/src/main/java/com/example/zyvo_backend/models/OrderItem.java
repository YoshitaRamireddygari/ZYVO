package com.example.zyvo_backend.models;

import lombok.Data;

@Data
public class OrderItem {
    private String foodItemId;
    private String name;
    private int quantity;
    private double price;
}
