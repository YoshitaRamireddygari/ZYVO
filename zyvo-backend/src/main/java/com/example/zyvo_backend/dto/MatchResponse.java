package com.example.zyvo_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class MatchResponse {
    private String rider;
    private int matchPercentage;
    private double fare;
}
