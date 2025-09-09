package com.pcarchu.platepay.member.service;

<<<<<<< HEAD
import com.pcarchu.platepay.member.domain.Member;
import com.pcarchu.platepay.member.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
=======
import com.pcarchu.platepay.member.domain.entity.Member;
import com.pcarchu.platepay.member.domain.repository.MemberRepository;
import com.pcarchu.platepay.member.dto.MemberRequestDto;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.thymeleaf.util.StringUtils;
>>>>>>> 4961db1fc82348ef74b72dccb7fe83640d410895

import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class MemberServiceImpl implements MemberService {
<<<<<<< HEAD
    private final MemberRepository memberRespository;

    @Override
    public Optional<Member> getByEmail(String email) {
        return memberRespository.findByEmail(email);
=======
    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public Optional<Member> getMemberById(Long memberId) {
        return memberRepository.findByMemberUid(memberId);
    }

    @Override
    @Transactional
    public Optional<Member> getByEmail(String email) {
        return memberRepository.findByEmail(email);
    }

    @Override
    @Transactional
    public Optional<Member> updateById(Long memberId, MemberRequestDto.UpdateMember newMember) {
        return memberRepository.findByMemberUid(memberId)
                .map(member -> {
                    if (!StringUtils.isEmpty(newMember.getName()) && !member.getName().equals(newMember.getName())) { // 이름 변경
                        member.changeName(newMember.getName());
                    }
                    if (!StringUtils.isEmpty(newMember.getPhoneNum()) && !member.getPhoneNum().equals(newMember.getPhoneNum())) { // 전화번호 변경
                        member.changePhoneNum(newMember.getPhoneNum());
                    }
                    if (!StringUtils.isEmpty(newMember.getPayPwd()) && member.getPayPwd() != null && !passwordEncoder.matches(newMember.getPayPwd(), member.getPayPwd())) {
                        member.changePayPwd(
                                passwordEncoder.encode(newMember.getPayPwd())
                        );
                    }

                    memberRepository.save(member);
                    return member;
                });
    }

    @Override
    @Transactional
    public void withdraw(Long memberId) {
        Member member = memberRepository.findByMemberUid(memberId)
                .orElseThrow(() -> new IllegalArgumentException("회원 정보를 찾을 수 없습니다."));

        memberRepository.delete(member);
>>>>>>> 4961db1fc82348ef74b72dccb7fe83640d410895
    }
}
