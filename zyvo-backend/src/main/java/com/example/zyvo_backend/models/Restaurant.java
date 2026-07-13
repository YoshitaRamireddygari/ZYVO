package com.example.zyvo_backend.models;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Document(collection = "restaurants")
public class Restaurant {
    @Id
    private String id;
    private String name;
    private String address;
    private double[] location; // [longitude, latitude] for GeoJSON
    private double rating;
    private String ownerId;
    private String imageUrl;
    
    @org.springframework.data.annotation.Transient
    private Double distance; // calculated distance in km
}
