package com.pcarchu.platepay.common.service.oauth;

<<<<<<< HEAD
public class OAuth2UserService {
=======
import com.pcarchu.platepay.member.domain.entity.Member;
import com.pcarchu.platepay.member.domain.repository.MemberRepository;
import com.pcarchu.platepay.security.dto.CustomOAuth2User;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class OAuth2UserService extends DefaultOAuth2UserService {
    private final MemberRepository memberRepository;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        // 1) 원본 조회
        OAuth2User oAuth2User = super.loadUser(userRequest);

        // 2) 공통 준비
        String registrationId = userRequest.getClientRegistration().getRegistrationId(); // "kakao" | "ssafy"
        String nameAttributeKey = userRequest.getClientRegistration()
                .getProviderDetails().getUserInfoEndpoint().getUserNameAttributeName(); // kakao: "id", ssafy: "userId" 등

        Map<String, Object> raw = oAuth2User.getAttributes(); // 원본 속성
        Map<String, Object> normalized = new HashMap<>();     // 우리 서비스 표준 속성

        // 3) 프로바이더별 파싱
        String email = null;
        String nickname = null;
        String displayName = null; // 이름(실명) or 닉네임

        switch (registrationId) {
            case "kakao": {
                // Kakao 구조: { id, kakao_account: {email, profile:{nickname, profile_image_url...}}, properties:{nickname, profile_image,...}}
                Object acctObj = raw.get("kakao_account");
                Map<String, Object> kakaoAccount = acctObj instanceof Map ? (Map<String, Object>) acctObj : Map.of();
                Object profObj = kakaoAccount.get("profile");
                Map<String, Object> profile = profObj instanceof Map ? (Map<String, Object>) profObj : Map.of();
                Object propsObj = raw.get("properties");
                Map<String, Object> properties = propsObj instanceof Map ? (Map<String, Object>) propsObj : Map.of();

                email = (String) kakaoAccount.get("email");
                nickname = strOrNull(profile.get("nickname"));
                if (nickname == null) nickname = strOrNull(properties.get("nickname"));
                displayName = (nickname != null) ? nickname : "카카오사용자";

                normalized.put("providerId", String.valueOf(raw.get("id")));
                normalized.put("email", email);
                normalized.put("name", displayName);
                normalized.put("nickname", nickname);
                break;
            }
            case "ssafy": {
                // SSAFY 구조: { userId, email, name }
                email = strOrNull(raw.get("email"));
                displayName = strOrNull(raw.get("name"));
                nickname = displayName; // 닉네임이 없으니 이름으로 대체

                normalized.put("providerId", strOrNull(raw.get("userId")));
                normalized.put("email", email);
                normalized.put("name", displayName);
                normalized.put("nickname", nickname);
                break;
            }
            default:
                throw new OAuth2AuthenticationException("Unsupported provider: " + registrationId);
        }

        // 4) 회원 저장/업데이트
        //    - 이메일이 동의/제공되지 않았을 수도 있으니 예외 처리(정책에 맞게 바꿔도 됨)
        if (email == null || email.isBlank()) {
            throw new OAuth2AuthenticationException("Email consent is required for " + registrationId + " login.");
        }

        Member member = memberRepository.findByEmail(email)
                .orElseGet(() -> memberRepository.save(
                        Member.builder()
                                .email(email)
                                .nickname((nickname != null && !nickname.isBlank()) ? nickname : displayName)
                                .loginType(registrationId) // "kakao" | "ssafy"
                                .roles(List.of("ROLE_USER"))
                                .build()
                ));

        // 5) 권한 & 사용자 객체 구성
        Collection<? extends GrantedAuthority> authorities = AuthorityUtils.createAuthorityList("ROLE_USER");

        // 원본 속성 + 정규화 속성 둘 다 넣어두면 편합니다.
        Map<String, Object> mergedAttributes = new HashMap<>(raw);
        mergedAttributes.put("normalized", normalized);
        mergedAttributes.put("loginType", registrationId);

        return new CustomOAuth2User(authorities, mergedAttributes, nameAttributeKey, member);
    }

    private String strOrNull(Object o) {
        return (o == null) ? null : String.valueOf(o);
    }
>>>>>>> 4961db1fc82348ef74b72dccb7fe83640d410895
}
