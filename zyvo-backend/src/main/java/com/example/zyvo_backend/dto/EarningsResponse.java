package com.example.zyvo_backend.dto;

import lombok.Data;

@Data
public class EarningsResponse {
    private double dailyEarnings;
    private double weeklyEarnings;
    private double monthlyEarnings;
    private double totalBalance;
}
