package com.example.zyvo_backend.models;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Document(collection = "payments")
public class Payment {
    @Id
    private String id;
    private String userId;
    private String razorpayOrderId;
    private double amount;
    private String status; // PENDING, SUCCESS, FAILED
    private String type; // FOOD, RIDE, WALLET_TOPUP
}
