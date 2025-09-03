package com.pcarchu.platepay.member.service;

import com.pcarchu.platepay.member.domain.Member;

import java.util.Optional;

public interface MemberService {
    Optional<Member> getByEmail(String email);
}
