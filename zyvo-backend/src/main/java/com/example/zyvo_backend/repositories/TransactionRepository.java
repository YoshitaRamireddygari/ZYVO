package com.example.zyvo_backend.repositories;

import com.example.zyvo_backend.models.Transaction;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface TransactionRepository extends MongoRepository<Transaction, String> {
    List<Transaction> findByWalletIdAndType(String walletId, String type);
}
