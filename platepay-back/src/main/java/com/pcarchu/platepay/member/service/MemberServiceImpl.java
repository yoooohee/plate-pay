package com.pcarchu.platepay.member.service;

import com.pcarchu.platepay.member.domain.Member;
import com.pcarchu.platepay.member.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class MemberServiceImpl implements MemberService {
    private final MemberRepository memberRespository;

    @Override
    public Optional<Member> getByEmail(String email) {
        return memberRespository.findByEmail(email);
    }
}
