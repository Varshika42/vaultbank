package com.bankapp.controller;

import com.bankapp.model.Transaction;
import com.bankapp.model.User;
import com.bankapp.service.TransactionService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transaction")
@CrossOrigin
public class TransactionController {

    private final TransactionService service;

    public TransactionController(TransactionService service) {
        this.service = service;
    }

   
    @PostMapping("/deposit")
    public User deposit(@RequestParam String userId,
                        @RequestParam double amount) {
        return service.deposit(userId, amount);
    }

    
    @PostMapping("/withdraw")
    public User withdraw(@RequestParam String userId,
                         @RequestParam double amount) {
        return service.withdraw(userId, amount);
    }

    
    @GetMapping("/history")
    public List<Transaction> history(@RequestParam String userId) {
        return service.getHistory(userId);
    }
}