package com.example.zyvo_backend.controllers;

import com.example.zyvo_backend.models.Order;
import com.example.zyvo_backend.models.Transaction;
import com.example.zyvo_backend.models.Wallet;
import com.example.zyvo_backend.repositories.OrderRepository;
import com.example.zyvo_backend.repositories.TransactionRepository;
import com.example.zyvo_backend.repositories.WalletRepository;
import com.example.zyvo_backend.dto.EarningsResponse;
import com.example.zyvo_backend.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/rider")
public class RiderController {
    
    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private WalletRepository walletRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @GetMapping("/orders")
    @PreAuthorize("hasRole('RIDER')")
    public ResponseEntity<List<Order>> getRiderOrders() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();

        List<Order> orders = orderRepository.findByRiderId(userDetails.getId());
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/earnings")
    @PreAuthorize("hasRole('RIDER')")
    public ResponseEntity<EarningsResponse> getEarnings() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();

        Wallet wallet = walletRepository.findByUserId(userDetails.getId()).orElse(null);
        EarningsResponse response = new EarningsResponse();
        
        if (wallet == null) {
            return ResponseEntity.ok(response);
        }

        response.setTotalBalance(wallet.getBalance());

        List<Transaction> credits = transactionRepository.findByWalletIdAndType(wallet.getId(), "CREDIT");
        LocalDateTime now = LocalDateTime.now();
        
        double daily = 0;
        double weekly = 0;
        double monthly = 0;

        for (Transaction txn : credits) {
            if (txn.getTimestamp() == null) continue;
            
            if (txn.getTimestamp().toLocalDate().isEqual(now.toLocalDate())) {
                daily += txn.getAmount();
            }
            if (txn.getTimestamp().isAfter(now.minusDays(7))) {
                weekly += txn.getAmount();
            }
            if (txn.getTimestamp().getMonth() == now.getMonth() && txn.getTimestamp().getYear() == now.getYear()) {
                monthly += txn.getAmount();
            }
        }

        response.setDailyEarnings(daily);
        response.setWeeklyEarnings(weekly);
        response.setMonthlyEarnings(monthly);

        return ResponseEntity.ok(response);
    }
}
