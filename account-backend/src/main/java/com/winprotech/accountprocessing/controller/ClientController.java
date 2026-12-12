package com.winprotech.accountprocessing.controller;

import com.winprotech.accountprocessing.dto.ApiResponse;
import com.winprotech.accountprocessing.dto.ClientResponse;
import com.winprotech.accountprocessing.dto.TradingCompanyResponse;
import com.winprotech.accountprocessing.service.ClientLookupService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clients")
public class ClientController {

    private final ClientLookupService clientLookupService;

    public ClientController(ClientLookupService clientLookupService) {
        this.clientLookupService = clientLookupService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ClientResponse>>> getAllClients() {
        return ResponseEntity.ok(ApiResponse.success("Clients retrieved.",
                clientLookupService.getAllClients()));
    }

    @GetMapping("/{clientName}/trading-companies")
    public ResponseEntity<ApiResponse<List<TradingCompanyResponse>>> getTradingCompanies(
            @PathVariable String clientName) {
        return ResponseEntity.ok(ApiResponse.success("Trading companies retrieved.",
                clientLookupService.getTradingCompaniesByClient(clientName)));
    }
}
