package com.pcarchu.platepay.security.filter;

import com.pcarchu.platepay.member.service.MemberService;
import com.pcarchu.platepay.security.provider.TokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter {
    private final MemberService memberService;
    //private final UserUserDetailsService userUserDetailsService;

    //private final TokenProvider tokenProvider;
}
