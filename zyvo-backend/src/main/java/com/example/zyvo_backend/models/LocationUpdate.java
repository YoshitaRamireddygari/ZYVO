package com.example.zyvo_backend.models;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@Document(collection = "locationUpdates")
public class LocationUpdate {
    @Id
    private String id;
    private String riderId;
    private double latitude;
    private double longitude;
    private LocalDateTime timestamp;
    
    @org.springframework.data.annotation.Transient
    private Double distance; // calculated distance in km
}
