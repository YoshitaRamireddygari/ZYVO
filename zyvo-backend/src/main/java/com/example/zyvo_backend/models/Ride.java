package com.example.zyvo_backend.models;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Document(collection = "rides")
public class Ride {
    @Id
    private String id;
    private String passengerId;
    private String riderId;
    private double[] startLocation; // [longitude, latitude]
    private double[] endLocation; // [longitude, latitude]
    private RideStatus status;
    private double fare;
    private double routeMatchPercentage;
}
