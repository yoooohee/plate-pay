package com.pcarchu.platepay.member.service;

import com.pcarchu.platepay.member.domain.Member;
import com.pcarchu.platepay.member.dto.MemberRequestDto;

import java.util.Optional;

public interface MemberService {
    Optional<Member> getByEmail(String email);
    Optional<Member> updateById(Long memberId, MemberRequestDto.UpdateMember updateMember);
}
