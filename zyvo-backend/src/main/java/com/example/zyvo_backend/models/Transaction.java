package com.example.zyvo_backend.models;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Data
@Document(collection = "transactions")
public class Transaction {
    @Id
    private String id;
    private String walletId;
    private double amount;
    private String type; // CREDIT, DEBIT
    private String description;
    private LocalDateTime timestamp;
}
