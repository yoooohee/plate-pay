package com.pcarchu.platepay.member.domain.repository;

import com.pcarchu.platepay.member.domain.Member;
import com.pcarchu.platepay.member.dto.MemberRequestDto;

import java.util.Optional;

public interface MemberRepository {
    Optional<Member> findByEmail(String email);
    Optional<Member> findByMemberUid(Long memberId);
    // Optional<Member> updateByMemberUid(Long memberId, MemberRequestDto.UpdateMember newMember);
}
