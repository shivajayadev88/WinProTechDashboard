package com.winprotech.accountprocessing.service;

import com.winprotech.accountprocessing.dto.ClientResponse;
import com.winprotech.accountprocessing.dto.TradingCompanyResponse;
import com.winprotech.accountprocessing.repository.ClientTradingCompanyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ClientLookupService {

    private final ClientTradingCompanyRepository clientRepo;

    public ClientLookupService(ClientTradingCompanyRepository clientRepo) {
        this.clientRepo = clientRepo;
    }

    @Transactional(readOnly = true)
    public List<ClientResponse> getAllClients() {
        return clientRepo.findDistinctClientNames().stream()
                .map(ClientResponse::new)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TradingCompanyResponse> getTradingCompaniesByClient(String clientName) {
        return clientRepo.findTradingCompaniesByClientName(clientName).stream()
                .map(tc -> new TradingCompanyResponse(tc, clientName))
                .collect(Collectors.toList());
    }
}
