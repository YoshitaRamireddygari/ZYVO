package com.example.zyvo_backend.services;

import com.example.zyvo_backend.models.Payment;
import com.example.zyvo_backend.models.Transaction;
import com.example.zyvo_backend.models.Wallet;
import com.example.zyvo_backend.repositories.PaymentRepository;
import com.example.zyvo_backend.repositories.TransactionRepository;
import com.example.zyvo_backend.repositories.WalletRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class PaymentService {

    @Value("${razorpay.api.key:}")
    private String razorpayKey;

    @Value("${razorpay.api.secret:}")
    private String razorpaySecret;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private WalletRepository walletRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    public String createRazorpayOrder(String userId, double amount, String type) {
        if (razorpayKey == null || razorpayKey.isEmpty()) {
            Payment mockPayment = new Payment();
            mockPayment.setUserId(userId);
            mockPayment.setAmount(amount);
            mockPayment.setStatus("PENDING");
            mockPayment.setType(type);
            mockPayment.setRazorpayOrderId("mock_order_" + System.currentTimeMillis());
            paymentRepository.save(mockPayment);
            return mockPayment.getRazorpayOrderId();
        }

        try {
            RazorpayClient client = new RazorpayClient(razorpayKey, razorpaySecret);
            JSONObject options = new JSONObject();
            options.put("amount", amount * 100); 
            options.put("currency", "INR");
            options.put("receipt", "txn_" + System.currentTimeMillis());
            
            Order order = client.orders.create(options);
            
            Payment payment = new Payment();
            payment.setUserId(userId);
            payment.setRazorpayOrderId(order.get("id"));
            payment.setAmount(amount);
            payment.setStatus("PENDING");
            payment.setType(type);
            paymentRepository.save(payment);
            
            return payment.getRazorpayOrderId();
        } catch (Exception e) {
            e.printStackTrace();
            return "mock_error_fallback";
        }
    }

    public boolean verifyPayment(String razorpayOrderId, String userId) {
        Payment payment = paymentRepository.findByRazorpayOrderId(razorpayOrderId).orElse(null);
        if (payment == null) return false;

        payment.setStatus("SUCCESS");
        paymentRepository.save(payment);
        
        if ("WALLET_TOPUP".equals(payment.getType())) {
            topUpWallet(userId, payment.getAmount());
        }
        return true;
    }

    private void topUpWallet(String userId, double amount) {
        Wallet wallet = walletRepository.findByUserId(userId).orElse(new Wallet());
        if (wallet.getUserId() == null) {
            wallet.setUserId(userId);
            wallet.setBalance(0);
        }
        wallet.setBalance(wallet.getBalance() + amount);
        walletRepository.save(wallet);

        Transaction txn = new Transaction();
        txn.setWalletId(wallet.getId());
        txn.setAmount(amount);
        txn.setType("CREDIT");
        txn.setDescription("Wallet Top-up");
        txn.setTimestamp(LocalDateTime.now());
        transactionRepository.save(txn);
    }

    public void processRevenueShare(String riderId, double fare) {
        double riderShare = fare * 0.80;
        topUpWallet(riderId, riderShare);
    }
}
