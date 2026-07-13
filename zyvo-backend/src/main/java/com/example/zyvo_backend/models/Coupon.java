package com.example.zyvo_backend.models;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Document(collection = "coupons")
public class Coupon {
    @Id
    private String id;
    private String code; // ZYVO50
    private double discountPercentage;
    private double maxDiscount;
    private String applicableType; // FOOD, RIDE, ALL
    private boolean isActive;
}
