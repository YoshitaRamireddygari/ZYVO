package com.example.zyvo_backend.models;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Document(collection = "foodItems")
public class FoodItem {
    @Id
    private String id;
    private String restaurantId;
    private String name;
    private String description;
    private double price;
    private boolean isAvailable;
    private String imageUrl;
}
