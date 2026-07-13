package com.example.zyvo_backend.controllers;

import com.example.zyvo_backend.services.PaymentService;
import com.example.zyvo_backend.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/payments")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping("/create")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'RIDER')")
    public ResponseEntity<?> createOrder(@RequestBody Map<String, Object> payload) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();

        double amount = Double.parseDouble(payload.get("amount").toString());
        String type = payload.get("type").toString();
        
        String orderId = paymentService.createRazorpayOrder(userDetails.getId(), amount, type);
        return ResponseEntity.ok(Map.of("orderId", orderId));
    }

    @PostMapping("/verify")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'RIDER')")
    public ResponseEntity<?> verifyPayment(@RequestBody Map<String, String> payload) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();

        String orderId = payload.get("orderId");
        boolean success = paymentService.verifyPayment(orderId, userDetails.getId());
        
        return success ? ResponseEntity.ok(Map.of("status", "Payment verified")) 
                       : ResponseEntity.badRequest().body("Payment failed");
    }
}
