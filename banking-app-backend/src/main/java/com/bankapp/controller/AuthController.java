package com.bankapp.controller;

import com.bankapp.model.User;
import com.bankapp.service.AuthService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin
public class AuthController {

    private final AuthService service;

    public AuthController(AuthService service) {
        this.service = service;
    }

  
    @PostMapping("/register")
    public User register(@RequestBody User user) {
        return service.register(user);
    }

    
    @PostMapping("/login")
    public User login(@RequestBody User user) {
        return service.login(user.getEmail(), user.getPassword());
    }

    
    @PutMapping("/change-password")
    public String changePassword(@RequestParam String userId,
                                 @RequestParam String oldPassword,
                                 @RequestParam String newPassword) {

        return service.changePassword(userId, oldPassword, newPassword);
    }
}