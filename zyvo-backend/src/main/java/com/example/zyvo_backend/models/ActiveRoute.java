package com.example.zyvo_backend.models;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Document(collection = "activeRoutes")
public class ActiveRoute {
    @Id
    private String id;
    private String riderId;
    private String pickup;
    private String destination;
    private String route;
    private boolean activeFoodOrder;
    private int availableSeat;
}
