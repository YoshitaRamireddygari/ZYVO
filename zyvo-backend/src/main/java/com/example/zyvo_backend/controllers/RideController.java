package com.example.zyvo_backend.controllers;

import com.example.zyvo_backend.dto.MatchRequest;
import com.example.zyvo_backend.dto.MatchResponse;
import com.example.zyvo_backend.dto.BookRideRequest;
import com.example.zyvo_backend.models.Ride;
import com.example.zyvo_backend.repositories.RideRepository;
import com.example.zyvo_backend.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/rides")
public class RideController {

    @Autowired
    private RideRepository rideRepository;

    @Autowired
    private com.example.zyvo_backend.services.RouteMatchingService routeMatchingService;

    @PostMapping("/match")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<MatchResponse> findMatch(@RequestBody MatchRequest matchRequest) {
        MatchResponse response = routeMatchingService.calculateMatch(matchRequest);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/book")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<Ride> bookRide(@RequestBody BookRideRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();

        Ride ride = new Ride();
        ride.setPassengerId(userDetails.getId());
        ride.setRiderId(request.getRiderId());
        ride.setStatus(com.example.zyvo_backend.models.RideStatus.BOOKED);
        ride.setFare(request.getFare());

        Ride savedRide = rideRepository.save(ride);
        return ResponseEntity.ok(savedRide);
    }

    @GetMapping("/history")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<Ride>> getRideHistory() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();

        List<Ride> history = rideRepository.findByPassengerId(userDetails.getId());
        return ResponseEntity.ok(history);
    }
}
