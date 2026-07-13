package com.example.zyvo_backend.models;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Document(collection = "wallet")
public class Wallet {
    @Id
    private String id;
    private String userId;
    private double balance;
}
