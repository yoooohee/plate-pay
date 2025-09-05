package com.pcarchu.platepay.member.infrastructure;

import com.pcarchu.platepay.member.domain.Member;
import com.pcarchu.platepay.member.domain.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class MemberRepositoryImpl implements MemberRepository {

    private final MemberRepositoryJpa memberRepositoryJpa;

    @Override
    public Optional<Member> findByEmail(String email) {
        return memberRepositoryJpa.findByEmail(email);
    }

    @Override
    public Optional<Member> findByMemberUid(Long memberId) {
        return memberRepositoryJpa.findById(memberId);
    }
}
