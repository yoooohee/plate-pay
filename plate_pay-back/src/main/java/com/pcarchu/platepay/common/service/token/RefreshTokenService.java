package com.pcarchu.platepay.common.service.token;

import com.pcarchu.platepay.common.domain.token.RefreshToken;

import java.util.Optional;

public interface RefreshTokenService {
    void writeTokenInfo(String email, String accessToken, String refreshToken);
    void removeRefreshToken(String refreshToken);
    Optional<RefreshToken> getRefreshToken(String refreshToken);
    String reissue(String refreshToken);
}
