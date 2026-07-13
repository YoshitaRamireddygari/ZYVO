package com.example.zyvo_backend.models;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Document(collection = "riders")
public class Rider {
    @Id
    private String id;
    private String userId; // Link to User collection
    private String vehicleNumber;
    private boolean isAvailable;
    private double[] currentLocation; // [longitude, latitude]
    private String activeOrderId; // If currently delivering
}
