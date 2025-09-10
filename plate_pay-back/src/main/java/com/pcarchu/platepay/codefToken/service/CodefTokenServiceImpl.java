package com.pcarchu.platepay.codefToken.service;

import com.pcarchu.platepay.codefToken.domain.CodefToken;
import com.pcarchu.platepay.codefToken.repository.CodefTokenRepository;
import com.pcarchu.platepay.util.CodefUtil;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class CodefTokenServiceImpl implements CodefTokenService {
    @Value("${codef.api.client-id}")
    private String clientId;
    @Value("${codef.api.client-secret}")
    private String clientSecret;

    private final CodefUtil codefUtil;
    private final CodefTokenRepository codefTokenRepository;

    @Override
    @Transactional
    public Optional<CodefToken> create() {
        Map<String, Object> res = codefUtil.publishToken(clientId, clientSecret);

        res.get("accessToken");
        //return codefTokenRepository.save(codefToken);
        return null;
    }

    @Override
    @Transactional
    public Optional<CodefToken> getToken() {
        return codefTokenRepository.findById("global");
    }
}
