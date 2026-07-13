package com.example.zyvo_backend.controllers;

import com.example.zyvo_backend.models.LocationUpdate;
import com.example.zyvo_backend.repositories.LocationUpdateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
public class LocationController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private LocationUpdateRepository locationUpdateRepository;

    @MessageMapping("/location.update")
    public void receiveLocationUpdate(@Payload LocationUpdate update) {
        update.setTimestamp(LocalDateTime.now());
        
        // Save to database
        locationUpdateRepository.save(update);
        
        // Broadcast to anyone subscribed to this rider's location (e.g. /topic/location/R101)
        messagingTemplate.convertAndSend("/topic/location/" + update.getRiderId(), update);
    }

    @GetMapping("/locations/active")
    public List<LocationUpdate> getNearbyActiveRiders(@RequestParam double lat, @RequestParam double lng, @RequestParam(defaultValue = "15") double radius) {
        List<LocationUpdate> allUpdates = locationUpdateRepository.findAll();
        
        // Group by riderId and get the latest update per rider
        Map<String, LocationUpdate> latestUpdates = new HashMap<>();
        for (LocationUpdate update : allUpdates) {
            if (update.getTimestamp().isAfter(LocalDateTime.now().minusHours(2))) { // Only consider active within last 2 hours
                if (!latestUpdates.containsKey(update.getRiderId()) || 
                    update.getTimestamp().isAfter(latestUpdates.get(update.getRiderId()).getTimestamp())) {
                    latestUpdates.put(update.getRiderId(), update);
                }
            }
        }

        return latestUpdates.values().stream().map(update -> {
            double dist = calculateHaversine(lat, lng, update.getLatitude(), update.getLongitude());
            update.setDistance(dist);
            return update;
        })
        .filter(update -> update.getDistance() <= radius)
        .sorted(Comparator.comparing(LocationUpdate::getDistance))
        .collect(Collectors.toList());
    }

    private double calculateHaversine(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371; // Radius of the earth in km
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c; 
    }
}
