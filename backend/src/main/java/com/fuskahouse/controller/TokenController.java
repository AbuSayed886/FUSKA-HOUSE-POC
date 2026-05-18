package com.fuskahouse.controller;

import com.fuskahouse.dto.TokenDto;
import com.fuskahouse.dto.TokenStatusUpdate;
import com.fuskahouse.service.TokenService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tokens")
@RequiredArgsConstructor
public class TokenController {

    private final TokenService tokenService;

    @GetMapping
    public ResponseEntity<List<TokenDto>> getTodayTokens() {
        return ResponseEntity.ok(tokenService.getTodayTokens());
    }

    @GetMapping("/board")
    public ResponseEntity<Map<String, List<TokenDto>>> getKitchenBoard() {
        return ResponseEntity.ok(tokenService.getKitchenBoard());
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('KITCHEN') or hasRole('ADMIN')")
    public ResponseEntity<TokenDto> updateStatus(@PathVariable Long id,
                                                  @Valid @RequestBody TokenStatusUpdate update) {
        return ResponseEntity.ok(tokenService.updateStatus(id, update.getStatus()));
    }
}
