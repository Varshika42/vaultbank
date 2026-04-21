package com.bankapp.service;

import com.bankapp.model.Transaction;
import com.bankapp.model.User;
import com.bankapp.repository.TransactionRepository;
import com.bankapp.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TransactionService {

    private final UserRepository userRepo;
    private final TransactionRepository txnRepo;

    public TransactionService(UserRepository userRepo, TransactionRepository txnRepo) {
        this.userRepo = userRepo;
        this.txnRepo = txnRepo;
    }

    
    public User deposit(String userId, double amount) {

        User user = userRepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setBalance(user.getBalance() + amount);
        userRepo.save(user);

        Transaction txn = new Transaction();
        txn.setUserId(userId);
        txn.setAmount(amount);
        txn.setType("DEPOSIT");
        txn.setBalanceAfterTransaction(user.getBalance());

        txnRepo.save(txn);

        return user;
    }

    
    public User withdraw(String userId, double amount) {

        User user = userRepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getBalance() < amount) {
            throw new RuntimeException("Insufficient balance");
        }

        user.setBalance(user.getBalance() - amount);
        userRepo.save(user);

        Transaction txn = new Transaction();
        txn.setUserId(userId);
        txn.setAmount(amount);
        txn.setType("WITHDRAW");
        txn.setBalanceAfterTransaction(user.getBalance());

        txnRepo.save(txn);

        return user;
    }

    
    public List<Transaction> getHistory(String userId) {

        return txnRepo.findByUserId(userId);
    }
}