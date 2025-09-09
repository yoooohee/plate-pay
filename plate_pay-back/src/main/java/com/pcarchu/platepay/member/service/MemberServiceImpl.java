package com.pcarchu.platepay.member.service;

import com.pcarchu.platepay.member.domain.Member;
import com.pcarchu.platepay.member.domain.repository.MemberRepository;
import com.pcarchu.platepay.member.dto.MemberRequestDto;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class MemberServiceImpl implements MemberService {
    private final MemberRepository memberRepository;

    @Override
    @Transactional
    public Optional<Member> getByEmail(String email) {
        return memberRepository.findByEmail(email);
    }

    @Override
    @Transactional
    public Optional<Member> updateById(Long memberId, MemberRequestDto.UpdateMember updateMember) {
        return memberRepository.findByMemberUid(memberId);
    }
}
