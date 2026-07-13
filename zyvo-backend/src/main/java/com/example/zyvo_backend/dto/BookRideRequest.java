package com.example.zyvo_backend.dto;

import lombok.Data;

@Data
public class BookRideRequest {
    private String riderId;
    private double fare;
}
